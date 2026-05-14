import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartTable, cartItemsTable, productsTable } from "@workspace/db";
import {
  GetCartQueryParams,
  AddToCartBody,
  UpdateCartItemParams,
  UpdateCartItemBody,
  RemoveCartItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getOrCreateCart(sessionId: string) {
  let [cart] = await db.select().from(cartTable).where(eq(cartTable.sessionId, sessionId));
  if (!cart) {
    [cart] = await db.insert(cartTable).values({ sessionId }).returning();
  }
  return cart;
}

async function getCartResponse(cartId: number, sessionId: string) {
  const items = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      productName: productsTable.name,
      productImage: productsTable.imageUrl,
      price: productsTable.price,
      quantity: cartItemsTable.quantity,
    })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.cartId, cartId));

  const formattedItems = items.map((item) => ({
    id: item.id,
    productId: item.productId,
    productName: item.productName || "",
    productImage: item.productImage || "",
    price: Number(item.price || 0),
    quantity: item.quantity,
    subtotal: Number(item.price || 0) * item.quantity,
  }));

  return {
    id: cartId,
    sessionId,
    items: formattedItems,
    totalItems: formattedItems.reduce((sum, i) => sum + i.quantity, 0),
    totalPrice: formattedItems.reduce((sum, i) => sum + i.subtotal, 0),
  };
}

router.get("/cart", async (req, res): Promise<void> => {
  const parsed = GetCartQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const cart = await getOrCreateCart(parsed.data.sessionId);
  const response = await getCartResponse(cart.id, cart.sessionId);
  res.json(response);
});

router.post("/cart/items", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { sessionId, productId, quantity = 1 } = parsed.data;
  const cart = await getOrCreateCart(sessionId);

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.cartId, cart.id), eq(cartItemsTable.productId, productId)));

  if (existing) {
    await db
      .update(cartItemsTable)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({ cartId: cart.id, productId, quantity });
  }

  const response = await getCartResponse(cart.id, cart.sessionId);
  res.json(response);
});

router.patch("/cart/items/:itemId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId;
  const itemId = parseInt(raw, 10);
  if (isNaN(itemId)) {
    res.status(400).json({ error: "Invalid item ID" });
    return;
  }

  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  if (parsed.data.quantity <= 0) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  } else {
    await db.update(cartItemsTable).set({ quantity: parsed.data.quantity }).where(eq(cartItemsTable.id, itemId));
  }

  const [cart] = await db.select().from(cartTable).where(eq(cartTable.id, item.cartId));
  const response = await getCartResponse(cart.id, cart.sessionId);
  res.json(response);
});

router.delete("/cart/items/:itemId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId;
  const itemId = parseInt(raw, 10);
  if (isNaN(itemId)) {
    res.status(400).json({ error: "Invalid item ID" });
    return;
  }

  const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));

  const [cart] = await db.select().from(cartTable).where(eq(cartTable.id, item.cartId));
  const response = await getCartResponse(cart.id, cart.sessionId);
  res.json(response);
});

export default router;
