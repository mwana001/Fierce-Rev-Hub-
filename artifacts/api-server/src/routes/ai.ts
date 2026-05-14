import { Router, type IRouter } from "express";
import { z } from "zod";
import { and, eq, ilike, or } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import { db, productsTable, categoriesTable } from "@workspace/db";

const router: IRouter = Router();

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  sessionId: z.string().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      }),
    )
    .optional()
    .default([]),
});

function formatProduct(product: {
  id: number;
  name: string;
  description: string;
  price: string;
  originalPrice: string | null;
  imageUrl: string;
  images: string;
  categoryId: number;
  categoryName: string | null;
  inStock: boolean;
  stockCount: number;
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  badge: string | null;
  rating: string;
  reviewCount: number;
  createdAt: Date;
}) {
  return {
    ...product,
    price: Number(product.price),
    originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
    rating: Number(product.rating),
    images: JSON.parse(product.images),
    categoryName: product.categoryName || "",
  };
}

router.post("/openai/chat", async (req, res): Promise<void> => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const message = parsed.data.message.trim();
  const words = message
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .slice(0, 8);

  const wantsGarage = /\bgarage|mechanic|service|wrap|detail|detailing|body|diagnostic|tune|install|near|location|locate\b/i.test(message);
  const keywordConditions = words.flatMap((word) => [ilike(productsTable.name, `%${word}%`), ilike(productsTable.description, `%${word}%`)]);
  const searchCondition = keywordConditions.length > 0 ? or(...keywordConditions) : undefined;
  const garageCondition = wantsGarage ? or(eq(categoriesTable.slug, "services"), eq(categoriesTable.slug, "b2b-garage-supply")) : undefined;
  const whereClause = searchCondition && garageCondition ? and(searchCondition, garageCondition) : searchCondition ?? garageCondition;

  const recommendations = await db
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
    .limit(8);

  const formattedRecommendations = recommendations.map(formatProduct);
  const catalogContext = formattedRecommendations
    .map((product) => `${product.name} (${product.categoryName}) - $${product.price.toFixed(2)}: ${product.description}`)
    .join("\n");

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content:
            "You are Fierce Rev Gear Hub's automotive shopping assistant. Recommend parts, services, and B2B garage programs from the provided catalog context. For garage location requests, explain that Fierce Rev can help route the customer to service partners and ask for their city/area if missing. Keep answers practical, confident, and concise. Include contact email fiercerevhub@gmail.com when a human follow-up is useful.",
        },
        ...parsed.data.history.slice(-6).map((entry) => ({ role: entry.role, content: entry.content })),
        {
          role: "user",
          content: `Customer question: ${message}\n\nRelevant catalog options:\n${catalogContext || "No exact product matches were found. Use the categories and ask one helpful follow-up question."}`,
        },
      ],
      max_completion_tokens: 8192,
    });

    res.json({
      reply: completion.choices[0]?.message?.content || "I can help with parts, services, and garage programs. Tell me your vehicle and what you want to improve.",
      recommendations: formattedRecommendations,
    });
  } catch (err) {
    req.log.error({ err }, "AI assistant request failed");
    res.status(503).json({
      error: "AI assistant is temporarily unavailable. Please contact fiercerevhub@gmail.com for help with parts or garage services.",
    });
  }
});

export default router;