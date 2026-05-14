import { Router, type IRouter } from "express";
import { db, newsletterTable } from "@workspace/db";
import { SubscribeNewsletterBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/newsletter", async (req, res): Promise<void> => {
  const parsed = SubscribeNewsletterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    await db.insert(newsletterTable).values({ email: parsed.data.email });
    res.json({ success: true, message: "Welcome to the crew! You're now subscribed." });
  } catch (err: any) {
    if (err?.code === "23505") {
      res.json({ success: true, message: "You're already part of the crew!" });
      return;
    }
    throw err;
  }
});

export default router;
