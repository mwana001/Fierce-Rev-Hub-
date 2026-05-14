import { Router, type IRouter } from "express";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, cartTable, cartItemsTable, productsTable, ordersTable, orderItemsTable } from "@workspace/db";

const router: IRouter = Router();

const createOrderSchema = z.object({
  sessionId: z.string().min(1),
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(7),
  vehicle: z.string().optional().default(""),
  address: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [cart] = await db.select().from(cartTable).where(eq(cartTable.sessionId, parsed.data.sessionId));
  if (!cart) {
    res.status(400).json({ error: "Cart not found" });
    return;
  }

  const cartItems = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      quantity: cartItemsTable.quantity,
      productName: productsTable.name,
      price: productsTable.price,
    })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.cartId, cart.id));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Your cart is empty" });
    return;
  }

  const items = cartItems.map((item) => {
    const price = Number(item.price || 0);
    const subtotal = price * item.quantity;
    return {
      productId: item.productId,
      productName: item.productName || "Unknown product",
      price,
      quantity: item.quantity,
      subtotal,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const shipping = 0;
  const total = subtotal + shipping;
  const orderNumber = `FR-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  const [order] = await db
    .insert(ordersTable)
    .values({
      orderNumber,
      sessionId: parsed.data.sessionId,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      customerPhone: parsed.data.customerPhone,
      vehicle: parsed.data.vehicle,
      address: parsed.data.address,
      notes: parsed.data.notes,
      subtotal: subtotal.toFixed(2),
      shipping: shipping.toFixed(2),
      total: total.toFixed(2),
    })
    .returning();

  await db.insert(orderItemsTable).values(
    items.map((item) => ({
      orderId: order.id,
      productId: item.productId,
      productName: item.productName,
      price: item.price.toFixed(2),
      quantity: item.quantity,
      subtotal: item.subtotal.toFixed(2),
    })),
  );

  await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));

  res.json({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    subtotal,
    shipping,
    total,
    items,
  });
});

export default router;