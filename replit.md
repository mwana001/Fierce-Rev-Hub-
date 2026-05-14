# Fierce Rev Gear Hub

## Overview

Premium automotive eCommerce platform built around car culture, performance lifestyle, and street-driven identity. Dark-themed with red accents, aggressive typography, and high-energy product presentation across products, service bookings, and B2B garage programs.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS v4 + wouter (routing) + TanStack React Query
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle for API), Vite (frontend)

## Architecture

- `artifacts/fierce-rev/` — React + Vite frontend (served at `/`)
- `artifacts/api-server/` — Express API server (served at `/api`)
- `lib/api-spec/` — OpenAPI specification (source of truth)
- `lib/api-client-react/` — Generated React Query hooks
- `lib/api-zod/` — Generated Zod validation schemas
- `lib/db/` — Drizzle ORM schema and database connection

## Database Schema

- **categories** — Product, service, and B2B categories (Car Accessories, Interior Mods, Exterior Mods, Performance Gear, Services, B2B Garage Supply)
- **products** — Product catalog and bookable/service/B2B offers with pricing, stock/slots, badges, ratings
- **carts** — Session-based shopping carts
- **cart_items** — Cart line items
- **testimonials** — Customer testimonials
- **newsletter_subscribers** — Email subscriptions

## API Endpoints

- `GET /api/products` — List/filter products and offers
- `GET /api/products/:id` — Get product or offer details
- `GET /api/products/best-sellers` — Best selling products and offers
- `GET /api/products/:id/related` — Related products and offers
- `GET /api/categories` — List categories
- `GET /api/cart?sessionId=` — Get cart
- `POST /api/cart/items` — Add to cart
- `PATCH /api/cart/items/:itemId` — Update cart item
- `DELETE /api/cart/items/:itemId` — Remove from cart
- `GET /api/testimonials` — List testimonials
- `POST /api/newsletter` — Subscribe to newsletter
- `GET /api/store/stats` — Store statistics

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
