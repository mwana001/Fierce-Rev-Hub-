import { Router, type IRouter } from "express";
import { eq, and, sql, ilike, gte, lte, count } from "drizzle-orm";
import { db, productsTable, categoriesTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  GetProductParams,
  GetBestSellersQueryParams,
  GetRelatedProductsParams,
  GetRelatedProductsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { categoryId, featured, trending, search, minPrice, maxPrice, limit = 20, offset = 0 } = parsed.data;

  const conditions = [];
  if (categoryId != null) conditions.push(eq(productsTable.categoryId, categoryId));
  if (featured != null) conditions.push(eq(productsTable.isFeatured, featured));
  if (trending != null) conditions.push(eq(productsTable.isTrending, trending));
  if (search != null) conditions.push(ilike(productsTable.name, `%${search}%`));
  if (minPrice != null) conditions.push(gte(productsTable.price, String(minPrice)));
  if (maxPrice != null) conditions.push(lte(productsTable.price, String(maxPrice)));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [products, totalResult] = await Promise.all([
    db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        description: productsTable.description,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        imageUrl: productsTable.imageUrl,
        images: productsTable.images,
        categoryId: productsTable.categoryId,
        categoryName: categoriesTable.name,
        inStock: productsTable.inStock,
        stockCount: productsTable.stockCount,
        isFeatured: productsTable.isFeatured,
        isTrending: productsTable.isTrending,
        isBestSeller: productsTable.isBestSeller,
        badge: productsTable.badge,
        rating: productsTable.rating,
        reviewCount: productsTable.reviewCount,
        createdAt: productsTable.createdAt,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(productsTable.createdAt),
    db.select({ count: count() }).from(productsTable).where(whereClause),
  ]);

  const formatted = products.map((p) => ({
    ...p,
    price: Number(p.price),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    rating: Number(p.rating),
    images: JSON.parse(p.images),
    categoryName: p.categoryName || "",
  }));

  res.json({ products: formatted, total: totalResult[0]?.count ?? 0 });
});

router.get("/products/best-sellers", async (req, res): Promise<void> => {
  const parsed = GetBestSellersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { limit = 8 } = parsed.data;

  const products = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      originalPrice: productsTable.originalPrice,
      imageUrl: productsTable.imageUrl,
      images: productsTable.images,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      inStock: productsTable.inStock,
      stockCount: productsTable.stockCount,
      isFeatured: productsTable.isFeatured,
      isTrending: productsTable.isTrending,
      isBestSeller: productsTable.isBestSeller,
      badge: productsTable.badge,
      rating: productsTable.rating,
      reviewCount: productsTable.reviewCount,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.isBestSeller, true))
    .limit(limit);

  const formatted = products.map((p) => ({
    ...p,
    price: Number(p.price),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    rating: Number(p.rating),
    images: JSON.parse(p.images),
    categoryName: p.categoryName || "",
  }));

  res.json(formatted);
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const [product] = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      originalPrice: productsTable.originalPrice,
      imageUrl: productsTable.imageUrl,
      images: productsTable.images,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      inStock: productsTable.inStock,
      stockCount: productsTable.stockCount,
      isFeatured: productsTable.isFeatured,
      isTrending: productsTable.isTrending,
      isBestSeller: productsTable.isBestSeller,
      badge: productsTable.badge,
      rating: productsTable.rating,
      reviewCount: productsTable.reviewCount,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json({
    ...product,
    price: Number(product.price),
    originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
    rating: Number(product.rating),
    images: JSON.parse(product.images),
    categoryName: product.categoryName || "",
  });
});

router.get("/products/:id/related", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const parsed = GetRelatedProductsQueryParams.safeParse(req.query);
  const limit = parsed.success ? parsed.data.limit ?? 4 : 4;

  const [product] = await db
    .select({ categoryId: productsTable.categoryId })
    .from(productsTable)
    .where(eq(productsTable.id, id));

  if (!product) {
    res.json([]);
    return;
  }

  const related = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      originalPrice: productsTable.originalPrice,
      imageUrl: productsTable.imageUrl,
      images: productsTable.images,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      inStock: productsTable.inStock,
      stockCount: productsTable.stockCount,
      isFeatured: productsTable.isFeatured,
      isTrending: productsTable.isTrending,
      isBestSeller: productsTable.isBestSeller,
      badge: productsTable.badge,
      rating: productsTable.rating,
      reviewCount: productsTable.reviewCount,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(and(eq(productsTable.categoryId, product.categoryId), sql`${productsTable.id} != ${id}`))
    .limit(limit);

  const formatted = related.map((p) => ({
    ...p,
    price: Number(p.price),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    rating: Number(p.rating),
    images: JSON.parse(p.images),
    categoryName: p.categoryName || "",
  }));

  res.json(formatted);
});

router.get("/store/stats", async (_req, res): Promise<void> => {
  const [totalProducts] = await db.select({ count: count() }).from(productsTable);
  const [totalCategories] = await db.select({ count: count() }).from(categoriesTable);
  const [featuredCount] = await db.select({ count: count() }).from(productsTable).where(eq(productsTable.isFeatured, true));
  const [trendingCount] = await db.select({ count: count() }).from(productsTable).where(eq(productsTable.isTrending, true));

  res.json({
    totalProducts: totalProducts?.count ?? 0,
    totalCategories: totalCategories?.count ?? 0,
    featuredCount: featuredCount?.count ?? 0,
    trendingCount: trendingCount?.count ?? 0,
  });
});

export default router;
