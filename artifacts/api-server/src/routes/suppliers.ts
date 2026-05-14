import { Router, type IRouter } from "express";
import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { db, suppliersTable } from "@workspace/db";

const router: IRouter = Router();

const ADMIN_SECRET = process.env.ADMIN_SECRET || "fiercerevsecret2024";

function requireAdmin(req: import("express").Request, res: import("express").Response): boolean {
  const key = req.headers["x-admin-key"] || req.query.adminKey;
  if (key !== ADMIN_SECRET) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

const supplierSchema = z.object({
  companyName: z.string().min(2).max(200),
  contactName: z.string().min(2).max(200),
  email: z.string().email().max(200),
  phone: z.string().max(50).default(""),
  website: z.string().max(300).default(""),
  country: z.string().max(100).default(""),
  city: z.string().max(100).default(""),
  categories: z.string().max(500).default(""),
  productTypes: z.string().max(500).default(""),
  minOrderValue: z.string().max(100).default(""),
  leadTime: z.string().max(100).default(""),
  certifications: z.string().max(500).default(""),
  notes: z.string().max(2000).default(""),
});

router.post("/suppliers", async (req, res): Promise<void> => {
  const parsed = supplierSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [supplier] = await db
    .insert(suppliersTable)
    .values({ ...parsed.data, status: "pending", approved: false })
    .returning();

  res.json({ success: true, id: supplier.id, message: "Application received. Fierce Rev will review and follow up within 3–5 business days." });
});

router.get("/admin/suppliers", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const suppliers = await db
    .select()
    .from(suppliersTable)
    .orderBy(desc(suppliersTable.createdAt));

  res.json(suppliers);
});

router.patch("/admin/suppliers/:id/approve", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [updated] = await db
    .update(suppliersTable)
    .set({ approved: true, status: "approved", updatedAt: new Date() })
    .where(eq(suppliersTable.id, id))
    .returning();

  if (!updated) { res.status(404).json({ error: "Supplier not found" }); return; }
  res.json(updated);
});

router.patch("/admin/suppliers/:id/reject", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [updated] = await db
    .update(suppliersTable)
    .set({ approved: false, status: "rejected", updatedAt: new Date() })
    .where(eq(suppliersTable.id, id))
    .returning();

  if (!updated) { res.status(404).json({ error: "Supplier not found" }); return; }
  res.json(updated);
});

router.delete("/admin/suppliers/:id", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.delete(suppliersTable).where(eq(suppliersTable.id, id));
  res.json({ success: true });
});

export default router;
