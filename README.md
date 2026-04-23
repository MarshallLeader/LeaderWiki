# Leader Computers Website Redesign — Concept

CLICK HERE TO VIEW: https://marshallleader.github.io/Leader-Online/

> A redesign concept for leader-online.com.au, built around a reseller-driven commerce model where users browse products, configure what they want, and are routed to an authorised reseller at checkout to complete the purchase.

---

## What Is This Project?

This is a front-end concept and planning repository for a redesign of the **Leader Computers** website.

Leader is a **channel-exclusive B2B business**:

- No direct consumer sales
- All purchases flow through **1,000+ authorised resellers**
- The website acts as a product discovery and purchase-intent platform

This redesign introduces a structured shopping experience that supports reseller conversion without violating the channel model. It shapes everything — the UX, UI, copy, and architecture:

Cart behaviour is intent-based, not transactional.

Prices shown publicly are formatted as: `RRP $X,XXX`

External portals (support, reseller) are **linked**, not embedded.

---

## Current Status

> **Early-stage concept / planning**

- No production frontend yet
- Architecture, schema, and decisions documented in `leader-wiki/`
- Ready for Next.js scaffolding

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js (v14+, App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v3 |
| Components | shadcn/ui + custom components |
| Database | PostgreSQL (Neon — serverless, Vercel-native) |
| ORM | Drizzle |
| CMS | Sanity (homepage hero + Copilot+ feature section only) |
| Auth | NextAuth v5 (admin dashboard — Google OAuth whitelist) |
| Forms | React Hook Form + Zod |
| Email | Resend (transactional — reseller notification on checkout) |
| Carousel | embla-carousel |
| Unit/Integration Tests | Vitest |
| E2E Tests | Playwright |
| Error Monitoring | Sentry |
| Hosting | Vercel |

---

## Running the App

Once the frontend is scaffolded:

```bash
npm install
npm run dev        # Start development server
npm run build      # Production build
npm run lint       # Run ESLint
npm run test       # Run unit + integration tests (Vitest)
```

**End-to-End Testing (Playwright)**

```bash
npx playwright test
npx playwright test tests/e2e/checkout.spec.ts
```

---

## Directory Structure

```
app/
  (public)/
    page.tsx                     # Homepage
    products/[category]/         # Category listing pages
    products/[category]/[sku]/   # Product detail + inline configurator
    checkout/                    # Checkout form + geo-routing
    order/[intent-id]/           # Order confirmation (per ORDER_INTENT)
    copilot-plus/                # Copilot+ feature section
    support/downloads/           # Drivers, firmware, manuals
  (admin)/
    leader-admin/                # Admin dashboard (NextAuth protected)

components/
  ui/                            # shadcn/ui base components
  layout/                        # Header, Footer, CartDrawer
  products/                      # ProductCard, ProductGrid, ConfiguratorPanel
  forms/                         # CheckoutForm, zod schemas

lib/
  db/                            # Drizzle schema + queries
  sanity/                        # Sanity client + queries
  geo/                           # Haversine routing
  cart.ts                        # Cart state (client-side only)
  utils.ts

types/
  product.ts                     # All DB-aligned types (source of truth)
```

---

## Key Features

### Product Pages
- Category listing pages with sidebar filters (URL search params)
- SKU-based dynamic routing
- Public pages show RRP; authenticated resellers see DBP
- Product comparison toggle on category pages

### Configurator
Inline on the product detail page — no separate `/configure` route.
User selects from pre-defined option groups (RAM, Storage, OS, Warranty, add-ons).
Price updates live from option deltas. Confirmed combination resolves to a `PRODUCT_VARIANT`.

### Cart (Intent Drawer)
Slide-out drawer — no dedicated cart page.
Multi-product intent basket. No payments. No checkout on this screen.
CTA: "Proceed to Checkout" → opens the checkout form.

### Checkout + Reseller Geo-routing
React Hook Form / Zod checkout form collects customer details.
Browser geolocation → postcode fallback → Haversine nearest-reseller lookup.
Category-aware routing: routes to resellers authorised for the cart's primary category.
On submission: `ORDER_INTENT` written, reseller notified via Resend email.
Reseller contacts the customer directly — no redirect away from the Leader site.

### Admin Dashboard
`/leader-admin` route, protected by NextAuth v5 (Google OAuth, email whitelist).
Displays `ORDER_INTENT` records by status. Leader staff update orders to `completed` or `cancelled`.

### Support / Downloads
Single page at `/support/downloads`. Category anchors, no sub-routes.
Filterable by asset type (driver, firmware, manual, utility) and OS.
Login-gated for reseller-specific assets (provisionally open for end customers).

---

## Architecture Principles

| Principle | Detail |
|---|---|
| **Static-first** | Product and informational pages are ISR pre-rendered |
| **Intent-based commerce** | Cart captures interest, not payment |
| **Reseller-first routing** | All conversion paths lead to authorised dealers |
| **No direct checkout** | Zero payment processing in frontend |
| **Channel integrity** | Maintains manufacturer → reseller → customer model |
| **Pricing split** | RRP shown publicly; DBP shown to authenticated resellers only |

---

## Naming Conventions

| Type | Convention | Example |
|---|---|---|
| Components | PascalCase | `ProductCard.tsx` |
| Hooks | camelCase prefix | `useCart.ts` |
| Pages | Next.js App Router | `page.tsx` |
| Unit tests | Co-located | `*.test.tsx` |
| E2E tests | Dedicated folder | `tests/e2e/` |

---

## Reference Material

- `leader-wiki/` — canonical architecture, schema, and decision records
- `src/assets/` — product images organised by category/SKU
- `docs/` — earlier architecture exploration (see notes in each file)
