---
title: Project Timeline — V2 Build
last_updated: 2026-04-22
source_count: 0
---

# Project Timeline — Leader Computers V2

This timeline is written for a **single new-grad SWE** building the full site to production quality.
It is structured around delivering working, deployable software at the end of each phase rather than doing all design upfront.

**Total estimate:** ~18 weeks  
**Target audience:** Solo developer with working knowledge of React and Next.js, new to Sanity and PostgreSQL at production scale.

---

## Before You Start — Resolve Blocking Open Questions

These must be answered by the business **before writing a single line of code** for the affected features.
Pin this list to your project board and chase answers in week 1.

| # | Question | Blocks |
|---|----------|--------|
| OQ-011 | Does the site need reseller auth? | Auth architecture, pricing display, routing structure |
| OQ-012 | How do resellers authenticate? | Auth provider selection |
| OQ-013 | What does login unlock? | Portal scope, protected route design |
| OQ-014 | Is the portal a route group or a separate app? | Next.js routing, deployment |
| OQ-023 | Is there an existing ERP / product system? | Import pipeline strategy, ops model |
| OQ-032 | Who manages product/reseller/pricing data if there is no admin UI for it? | Ops model, admin build scope |
| OQ-033 | Do pre-built and configurable variants of the same model share a PRODUCT record? | DB schema, import script, product detail page |
| OQ-036 | Are add-on groups (Office, Antivirus, Monitor, ODD) standard OPTION_GROUPs or a cart-level extras mechanism? | DB schema, variant pre-computation, cart structure |

> **OQ-011 is the highest-priority question on this list.** Auth touches routing structure, product page rendering strategy (static vs dynamic), and pricing display. Building product pages before OQ-011 is resolved risks a full rebuild when auth requirements land. Do not start Phase 5 or 6 without an answer.

**Do not block yourself** — for questions marked `[IMPORTANT]` (not `[BLOCKING]`), make a provisional decision, document it as an ADR, and move forward. For `[BLOCKING]` questions, work on a different phase while you wait.

### Resolved — no longer blocking

The following were previously listed here and have since been answered:

| # | Question | Answer |
|---|----------|--------|
| OQ-016 | Is stock real-time or DB snapshot? | DB snapshot via sync/import. No real-time ERP call. |
| OQ-017 | How often does product data change? | Rarely. Fixed ISR interval (hourly) is sufficient. |
| OQ-018 | What does RESELLER_CATEGORY mean for visibility? | Routing-only. All products visible to all authenticated resellers. |
| OQ-021 | Where is this hosted? | Vercel. |
| OQ-022 | Where does PostgreSQL live? | Neon (serverless, Vercel-native). |

---

## Phase 0 — Environment & Tooling Setup (Week 1)

**Goal:** Working local dev environment. No features, just a running scaffold.

### Tasks

1. **Infrastructure is confirmed** — use Vercel (hosting) and Neon (serverless PostgreSQL). Resend is recommended for transactional email but not yet formally decided — confirm with the business before Phase 7.
2. **Bootstrap the Next.js project**
   ```bash
   npx create-next-app@latest leader-web \
     --typescript --tailwind --eslint --app --src-dir
   ```
3. **Configure Prettier + ESLint** with a shared config (airbnb-typescript or similar)
4. **Create a Neon project** (or chosen DB provider), copy the connection string
5. **Install Drizzle ORM** (recommended for Next.js + Neon) and configure `drizzle.config.ts`
6. **Create a Sanity project** at sanity.io — one dataset initially (`production`)
7. **Set up GitHub repository** with main and dev branches; enable branch protection on main
8. **Set up Vercel project** — connect to GitHub repo, configure env vars for DB and Sanity
9. **Write `.env.local`** from a committed `.env.example` template

### Decisions to document as ADRs

- ORM choice (Drizzle recommended — Neon-native, type-safe, no magic)
- Email provider (Resend recommended — generous free tier, simple API)

Hosting (Vercel) and DB (Neon) are already decided — write a brief ADR for each to record the rationale, but no decision meeting is needed.

### Done when

- `npm run dev` serves a blank Next.js page
- `npx drizzle-kit push` connects to DB without error
- Sanity Studio loads at `http://localhost:3333`
- Vercel preview URL is live from a push to dev

---

## Phase 1 — Database Schema & Seed Data (Weeks 2–3)

**Goal:** Full schema in PostgreSQL, seeded with realistic test data.

### Tasks

1. **Translate the full DB schema to Drizzle table definitions**

   Tables to define (in dependency order):
   - `PRODUCT_CATEGORY` — 8 categories
   - `PRODUCT` — all product fields including `is_configurable`, `rrp_inc_gst`, `system_code`
   - `PRODUCT_IMAGE` — linked to PRODUCT
   - `OPTION_GROUP` — per-product config groups (RAM, storage, OS, etc.)
   - `OPTION_ITEM` — per-group options with `rrp_delta_inc_gst`, `available_stock`
   - `PRODUCT_VARIANT` — all active combinations, `selected_options` as jsonb
   - `PRICING_TIER` + `PRICING_TIER_RULE` — reseller pricing tiers (DBP)
   - `RESELLER` — including `lat`, `lng` columns
   - `RESELLER_CATEGORY` — join table
   - `SUPPORT_ASSET` — driver/firmware downloads
   - `ORDER_INTENT` — capture at checkout, status lifecycle

2. **Write and run the initial migration** via `drizzle-kit generate` + `drizzle-kit push`
3. **Write a seed script** (`scripts/seed.ts`) with:
   - All 8 categories
   - 2–3 representative products per category (at least one configurable, one non-configurable)
   - Full OPTION_GROUP + OPTION_ITEM data for configurable products
   - At least 3 RESELLER records with real AU coordinates (geocoded by hand from real addresses)
   - 3–5 SUPPORT_ASSET records
4. **Write a geocoding helper** (`scripts/geocode-resellers.ts`) that takes a street address and returns lat/lng using the Google Maps Geocoding API or a free alternative (Nominatim). Run once at import time — not at request time.
5. **Add a postcode dataset** for the geo-routing postcode fallback — the `australia-post` npm package or a static CSV in `data/postcodes.json`

### Notes

- `selected_options` is `jsonb` in PostgreSQL. In Drizzle, use `json()` column type.
- `PRICING_TIER_RULE` has nullable FK columns (`product_id`, `category_id`). Add a DB-level check constraint ensuring at least one is set. Precedence between product-level and category-level rules for the same cart item is unresolved — document a provisional rule as an ADR rather than leaving it implicit in code.
- **OQ-036 must be resolved before writing the OPTION_GROUP / OPTION_ITEM / PRODUCT_VARIANT tables.** If add-on groups (Office, Antivirus, Monitor, ODD) are treated as standard OPTION_GROUPs they will multiply variant counts significantly. If they are a cart-level extras mechanism, OPTION_GROUP stays clean and the variant table stays manageable. Do not pre-compute variants until this is decided.
- **OQ-033 must be resolved before writing the seed script.** If pre-built SS45-I5/I7 and SS45_CUSTOM share a PRODUCT record, the seed data and `is_configurable` flag logic are different than if they are separate records.
- Confirm OQ-023 (ERP sync) before finalising the import strategy. If an ERP exists, you need a sync pipeline — this is a significant scope addition.

### Done when

- `npx tsx scripts/seed.ts` runs clean against the Neon dev database
- All foreign key relationships verified with a quick Drizzle query test
- A `SELECT` from `ORDER_INTENT` returns an empty table (schema ready, no data)

---

## Phase 2 — API Layer (Data Access Functions) (Week 4)

**Goal:** All data fetching functions written and tested. No UI yet.

This is your data layer — pure TypeScript functions that query the DB. Next.js server components
will call these directly (no separate API routes needed for most reads).

### Functions to write (`src/lib/db/`)

```
products.ts
  getProductsByCategory(categorySlug)
  getProductBySlug(categorySlug, productSlug)
  getConfiguratorData(productId) → { groups, items, variants }

categories.ts
  getAllCategories()

configurator.ts
  getValidVariants(productId)
  getVariantByOptions(productId, selectedOptions)

checkout.ts
  findNearestReseller(lat, lng, categoryId)
  createDraftIntent(items)              ← called at add-to-cart time; customer fields nullable
  updateDraftIntentItems(intentId, items)
  promoteIntentToSubmitted(intentId, customerDetails, resellerId, routingDistanceKm)
  getOrderIntent(intentId)

support.ts
  getSupportAssets(filters)

admin.ts
  listOrderIntents(filters, pagination)
  updateOrderIntentStatus(intentId, status)
```

### Geo-routing implementation

Write the Haversine distance function once in `src/lib/geo.ts`. Keep it pure (no DB calls) — it takes two `{ lat, lng }` pairs and returns distance in km.

The reseller finder:
1. Queries all `is_active = true` resellers with matching category (RESELLER_CATEGORY join)
2. Calculates Haversine distance from user's location for each
3. Returns the nearest one
4. Falls back to nearest active reseller regardless of category if no authorised match

### Done when

- All functions return correct data against the seeded DB (write quick test scripts, not formal tests yet)
- `getConfiguratorData` returns the full group/item/variant tree for a configurable product
- `findNearestReseller` correctly returns the nearest seeded reseller for a test coordinate

---

## Phase 3 — Design System & Shared Layout (Weeks 5–6)

**Goal:** Header, footer, cart drawer, and a component library skeleton. Every subsequent phase builds on this.

### Tasks

1. **Set up Tailwind design tokens** in `tailwind.config.ts`:
   - Brand blue: `#003087` (derive from the live site or concept)
   - Font: `Open Sans` via `next/font/google`
   - Spacing, border-radius, shadow scales

2. **Install shadcn/ui** as a component base:
   ```bash
   npx shadcn@latest init
   ```
   Use shadcn for: Button, Input, Select, Dialog, Sheet (for cart drawer), Badge, Skeleton, Tabs

3. **Build the `Header` component** (`src/components/layout/Header.tsx`)
   - Logo + wordmark
   - Primary nav: Home | Products | Copilot+ | Support | Cart icon
   - Mega-menu for Products (8 category links)
   - Cart icon with item count badge from CartProvider

4. **Build the `Footer` component** with all nav links, social icons, legal text

5. **Implement `CartProvider`** (`src/context/CartContext.tsx`)
   - State: `CartItem[]` (productId, variantId, name, sku, price, quantity, selectedOptions) + `draftIntentId: string | null`
   - **Not localStorage** — per OQ-029, the cart is persisted server-side as a `draft` ORDER_INTENT record. `draftIntentId` is stored in a cookie or sessionStorage (for session continuity only — not the cart data itself).
   - On `addItem`: call `POST /api/cart/add` → upserts the draft ORDER_INTENT via `createOrUpdateDraftIntent`; response returns `intentId` which is stored in context.
   - On `removeItem` / `updateQuantity`: call `PATCH /api/cart/[intentId]` → updates `items` jsonb on the draft record.
   - On page load: if a `draftIntentId` cookie exists, call `GET /api/cart/[intentId]` to rehydrate cart state from the draft record.
   - Actions: `addItem`, `removeItem`, `updateQuantity`, `clearCart`

6. **Build `CartDrawer`** using shadcn `Sheet` — slides in from the right, shows line items, total, Checkout button

7. **Set up the two route groups** in `src/app/`:
   ```
   app/
     (public)/
       layout.tsx  ← Header + Footer + CartProvider + CartDrawer
       page.tsx    ← placeholder
     (admin)/
       layout.tsx  ← admin nav only
       leader-admin/
         page.tsx  ← placeholder
   ```

8. **Global loading and error UI** — `loading.tsx` and `error.tsx` at the route group level

### Done when

- Navigating to `/` shows a page with the full header and footer
- Cart drawer opens when the icon is clicked, shows "Your cart is empty"
- Adding a mock item creates a `draft` ORDER_INTENT in the DB and shows the item in the drawer with the correct badge count
- Refreshing the page rehydrates the cart from the draft record (not from localStorage)
- The admin layout renders at `/leader-admin` without the public header/footer

---

## Phase 4 — Homepage & Sanity Integration (Week 7)

**Goal:** Production-quality homepage pulling live data from Sanity for the hero and static sections.

### Sanity schema to define

In `sanity/schemaTypes/`:

```
heroSlide.ts
  title: string
  subtitle: string
  image: image (with alt)
  ctaLabel: string
  ctaUrl: string

homepageSettings.ts (singleton)
  heroSlides: array of heroSlide
  copilotPlusHeadline: string
  copilotPlusBody: text
```

### Homepage sections

1. **Hero Carousel** — 5 slides from Sanity, auto-advance + dot nav + prev/next controls
   - Use `embla-carousel-react` (lightweight, accessible)
   - Image: `next/image` with Sanity CDN URL via `@sanity/image-url`

2. **Trust Badges Strip** — 4 hardcoded badges (these never change, no need for CMS)

3. **Copilot+ PC Feature Block** — headline + body from Sanity, "Shop Copilot+ PCs" CTA link

4. **Product Catalogue Preview** — category tab switcher, link to `/products/[category]` for each tab
   - 3–4 featured product cards per tab (call `getProductsByCategory` from the DB)
   - This is a preview only — not the full filter experience

### Done when

- Homepage loads in < 1s on Vercel preview (check Lighthouse)
- Hero slides load from Sanity — changing slide content in Studio refreshes the page via ISR
- Product cards link correctly to `/products/desktops/[product-slug]`

---

## Phase 5 — Product Catalogue (Weeks 8–9)

**Goal:** Category listing pages with working filter panel and product cards.

### Routes

- `/products/[category]` — category page, SSG + ISR
- `/products` → redirect to `/` (add in `next.config.ts` redirects)

### Product Card component

```tsx
// src/components/product/ProductCard.tsx
// Renders:
//   - Product image (next/image)
//   - SKU code (small, muted)
//   - Product name
//   - RRP inc GST
//   - 4 spec highlights (from product.specs jsonb)
//   - Compare toggle (checkbox, state managed by CompareContext)
//   - "Customise" button → links to /products/[category]/[product]
//   - "Add to Cart" button → adds base configuration, no modal
```

### Filter panel

Client component (sidebar). Filters operate on the **base product record** (not variants).

```
Filters:
  Max Price: range slider ($500–$5000), filters rrp_inc_gst
  RAM:       checkbox group, filters spec field
  CPU Series: checkbox group
  Graphics:  checkbox group
```

Filter state lives in URL search params (`?ram=16gb&cpu=i7`) so filtered views are shareable/bookmarkable.
Use `useSearchParams` + `useRouter` from `next/navigation`.

### Compare feature

`CompareContext` tracks up to 4 products. A sticky "Compare (N)" bar at the bottom of the screen
opens a full-width drawer showing a side-by-side spec table.

This is a known UI feature from the concept — build it now while you have the product card infrastructure.

### ISR strategy

Use `revalidate: 3600` (hourly). Product data changes rarely — a fixed ISR interval is confirmed sufficient (OQ-017 resolved). On-demand revalidation is in the post-launch backlog if requirements change.

### Done when

- `/products/desktops` shows all seeded Desktop products
- Filtering by RAM=16GB hides products below that threshold
- Compare drawer opens with side-by-side specs for 2 products
- URL updates on filter change; copying and pasting the URL reproduces the same filter state

---

## Phase 6 — Product Detail Page & Configurator (Weeks 10–11)

**Goal:** Full product detail page with inline configurator.

### Route

`/products/[category]/[product]` — SSG + ISR

### Page sections

1. **Product hero** — main image, name, SKU, base RRP, short marketing tagline
2. **Configurator panel** (client component) — only rendered when `PRODUCT.is_configurable = true`
3. **Two-tab content area** — "Product Details" | "Technical Specification"

### Configurator component architecture

```
ConfiguratorPanel (client)
  useConfigurator(productId, groups, items, variants)  ← custom hook
    state: selectedOptions, currentPrice, validItemIds
    actions: selectOption(groupSlug, partNum)

  OptionGroup (one per group)
    OptionItem (button per item)
      - shows rrp_delta formatted as "+$200" or "Included"
      - disabled if partNum not in validItemIds
      - "Out of Stock" badge if available_stock === 0

  PriceDisplay — live sum of base + deltas
  AddToCartButton — resolves variant, calls CartContext.addItem
```

### Variant resolution algorithm (client-side)

1. Load all variants into memory at page load (for a typical product: < 50 records)
2. After each option selection, recompute valid items:
   - Filter variants to those where every **locked** group's value matches current selection
   - Collect all `part_num` values that appear in remaining variants
   - Disable any item not in that set
3. "Add to Cart" resolves the exact variant by matching `selected_options` object

This approach avoids a round-trip API call on every option change — fast and offline-capable.

### Product Details tab

5 hardcoded marketing sections per the concept spec:
1. Hero tagline block
2. Performance (processor + memory)
3. Display (panel specs)
4. Warranty + local assembly
5. "The Leader Advantage"

These sections are driven by product fields in the DB (not Sanity — see Decision 001).
Design them as reusable layout components that render differently based on product data.

### Technical Specification tab

A clean two-column spec table from `PRODUCT.specs` (jsonb field). Define a fixed spec key order
in a `SPEC_KEY_LABELS` constant so the table always renders in a predictable order.

### Done when

- Navigating to a configurable product shows option groups with live price updates
- Invalid combinations are greyed out in real time
- "Add to Cart" with a specific configuration adds the correct variant to the cart drawer
- Non-configurable product shows the page without the configurator panel
- Out-of-stock item shows a badge but remains selectable

---

## Phase 7 — Checkout Flow (Weeks 12–13)

**Goal:** Full checkout: form capture → geo-routing → ORDER_INTENT → email → confirmation page.

### Routes

- `/checkout` — dynamic (SSR or client-rendered)
- `/order/[intent-id]` — dynamic, server-rendered

### Checkout page

Multi-step form (can be a single page with sections, not separate routes):

**Step 1 — Cart summary review**
- Line items from `CartContext`
- "Edit" links back to product page
- Subtotal

**Step 2 — Customer details form**
```
Fields: First Name, Last Name, Email, Phone, Postcode, Street Address
```
- Client-side validation with `react-hook-form` + `zod`
- Postcode field triggers the geo-routing preview (optional — show "Finding your nearest reseller...")

**Step 3 — Review & submit**
- Summary of details + cart
- "Place Order" button → calls `/api/checkout` POST endpoint

### `/api/checkout` POST handler (Route Handler)

```
1. Validate request body (zod schema) — includes draftIntentId from CartContext
2. Load the existing draft ORDER_INTENT by draftIntentId (fail fast if not found or not draft status)
3. Geo-locate: try browser lat/lng from request body, fall back to postcode lookup
4. Find nearest reseller (findNearestReseller from Phase 2)
5. Promote draft → submitted: call promoteIntentToSubmitted(draftIntentId, customerDetails, resellerId, routingDistanceKm)
6. Send reseller notification email (Resend)
7. Return { intentId, resellerId }
```

> Do not create a new ORDER_INTENT at checkout — the draft was written at add-to-cart time. Checkout promotes it.

### Reseller email template

Plain HTML email (no framework needed for v1):
```
Subject: New Order Intent — [Customer Name] — [ORDER_INTENT ID]
Body:
  Customer: [name], [email], [phone]
  Order ref: [intent-id]
  Items:
    - [product name] [SKU] ×[qty] — RRP $[price]
      Config: RAM: 16GB, Storage: 1TB
  Please contact the customer to arrange payment and collection.
```

Use Resend SDK: `resend.emails.send({ to: reseller.email, subject, html })`

### Confirmation page — `/order/[intent-id]`

Server-rendered. Shows:
- "Your order has been received"
- Order reference number
- Cart summary (from ORDER_INTENT.items jsonb)
- Assigned reseller name and suburb
- "Your reseller will be in touch shortly to arrange payment and collection."

### Done when

- Complete checkout flow works end-to-end in staging (place an order, see confirmation, check DB, check email inbox)
- A bad postcode shows an error, not a server crash
- The draft `ORDER_INTENT` (created at add-to-cart) is promoted to `routed` status — no duplicate record is created
- Reseller receives the notification email
- Draft records older than 30 days are cleaned up by a scheduled job (add to post-launch backlog if not implemented pre-launch)

---

## Phase 8 — Admin Dashboard (Week 14)

**Goal:** Gated admin dashboard for viewing and managing ORDER_INTENTs.

### Auth setup — NextAuth v5

```bash
npm install next-auth@beta
```

Configure Google OAuth provider. Whitelist specific Google accounts (Leader staff) using a
`signIn` callback that checks `session.user.email` against an allowlist in env vars.

```
NEXTAUTH_ADMIN_EMAILS=marshall@leader.com.au,theo@leader.com.au
```

### Admin routes

| Route | Page |
|-------|------|
| `/leader-admin/sign-in` | Google OAuth sign-in button |
| `/leader-admin` | ORDER_INTENT list table |
| `/leader-admin/orders/[intent-id]` | Order detail + status update |

### Dashboard features

1. **Order list table** — columns: date, customer name, email, reseller, status, cart total
   - Filter by status (`submitted`, `routed`, `completed`, `cancelled`)
   - Pagination (50 per page)
   - Click row → order detail

2. **Order detail page**
   - Full customer details
   - Cart snapshot (items, config, prices)
   - Assigned reseller
   - Status dropdown + "Update Status" button
   - Timestamps

3. **Auth middleware** — `middleware.ts` protecting all `/leader-admin/*` routes

### Done when

- Visiting `/leader-admin` unauthenticated redirects to `/leader-admin/sign-in`
- After Google sign-in with a whitelisted email, dashboard loads
- ORDER_INTENTs placed in Phase 7 appear in the list
- Status can be changed from `routed` to `completed`

---

## Phase 9 — Support & Downloads (Week 15)

**Goal:** Support landing page and downloads page.

### Routes

- `/support` — support landing
- `/support/downloads` — single page, category anchor links

### Support landing page

- Links to external support ticket system (`support.leader-online.com.au`)
- Links to `/support/downloads`
- Warranty information summary
- Contact details / service agent info

### Downloads page

Loaded from `SUPPORT_ASSET` DB table. Structure:

```
/support/downloads
  #desktops       ← anchor
  #notebooks
  #servers
  ... (one section per category)

Each section:
  Category heading
  Filter by OS: [All] [Windows 11] [Windows 10] [Linux]
  Table: Asset name | Type | OS | Download button → links to SUPPORT_ASSET.download_url
```

OS filter is client-side (no round-trip). The full asset list for all categories is loaded at
render time (small dataset — hundreds of rows, not thousands).

Per Decision 006, downloads are **public** (no login required). The middleware toggle stub is
already in the architecture — just don't enable it.

### Done when

- `/support/downloads` shows all seeded assets grouped by category
- OS filter hides/shows rows without page reload
- Download links open correctly

---

## Phase 10 — Copilot+ Feature Section (Week 15, parallel with Phase 9)

**Goal:** Dedicated `/copilot-plus` marketing + listing page.

This is a hybrid page mixing Sanity content (marketing framing) with DB product data (the Copilot+ product listing).

### Sanity schema additions

```
copilotPlusPage.ts (singleton)
  headline: string
  body: portableText
  heroImage: image
  microsoftPartnerBadge: image
```

### Page structure

1. Marketing hero — headline + body + Microsoft partner badge (from Sanity)
2. Feature highlights — AI capabilities, NPU performance, all-day battery (from Sanity)
3. Product listing — all products in the "Copilot+ PCs" category (from DB, same ProductCard component as Phase 5)

### Done when

- `/copilot-plus` page loads with both Sanity content and DB products
- Updating headline in Sanity Studio triggers ISR refresh on next visit

---

## Phase 11 — SEO, Performance, Accessibility (Week 16)

**Goal:** Production-ready quality across the full site.

### SEO

1. **Metadata API** — add `generateMetadata()` to all page routes
   ```ts
   // Per product:
   title: `${product.name} | Leader Computers`
   description: product.shortDescription
   openGraph: { image: product.primaryImageUrl }
   ```
2. **Sitemap** — add `app/sitemap.ts` (Next.js built-in) listing all category and product pages
3. **robots.txt** — add `app/robots.ts` blocking `/leader-admin/*`
4. **Canonical URLs** — ensure Next.js sets the canonical for paginated or filtered pages

### Performance

1. **Lighthouse audit** — run against every main route, target 90+ on all categories
2. **Image optimisation** — all images through `next/image` with correct `sizes` attribute
3. **Font optimisation** — `next/font` with `display: swap`
4. **Bundle analysis** — `@next/bundle-analyzer`. Identify and lazy-load any heavy client components.
5. **ISR revalidation** — confirm all static pages have correct `revalidate` values set

### Accessibility

1. **Keyboard navigation** — test every interactive element with tab + enter/space
2. **ARIA labels** — cart drawer, mega-menu, filter panel, configurator option groups
3. **Colour contrast** — check brand blue against white backgrounds (WCAG AA minimum)
4. **Screen reader test** — use macOS VoiceOver or Windows Narrator through a product purchase flow
5. **Focus management** — cart drawer should trap focus when open; return focus on close

### Done when

- Lighthouse scores ≥ 90 on Performance, Accessibility, Best Practices, SEO for all key routes
- Tab-through of the configurator and checkout works without a mouse

---

## Phase 12 — Testing (Week 17)

**Goal:** Confidence that nothing breaks silently.

New grads often skip testing under time pressure. Don't. You're building a production site —
these tests will save you from a broken checkout at 2am.

### What to test

**Unit tests** (Vitest — faster than Jest, works natively with TypeScript):
- `src/lib/geo.ts` — Haversine function against known distances
- `src/lib/configurator.ts` — valid variant resolution algorithm
- Cart context reducer / actions

**Integration tests** (against a test DB):
- `findNearestReseller` — given seeded resellers, returns correct nearest
- `createOrderIntent` — writes correct record, returns intentId
- `getConfiguratorData` — returns full group/item/variant tree

**End-to-end tests** (Playwright — 5–10 critical paths only):
```
1. Browse Desktops → open product → add base to cart → see in drawer
2. Configure product → change RAM → price updates → add to cart → correct variant in cart
3. Full checkout → fill form → submit → see confirmation page → ORDER_INTENT in DB
4. Admin sign-in → view order → update status
5. Downloads page → filter by OS → correct rows shown
```

### Done when

- `npm test` passes with no failures
- Playwright E2E suite passes against the staging environment

---

## Phase 13 — Staging Deployment & UAT (Week 17–18)

**Goal:** Full feature-complete build deployed to staging, reviewed by stakeholders.

### Staging environment

- Vercel preview branch (auto-deploys from `dev` branch)
- Separate Neon database (staging dataset — same schema, realistic seed data)
- **Single Sanity dataset** (OQ-020 resolved — no staging environment). This means content edits in Sanity Studio during UAT will affect production content. Coordinate with the marketing team to avoid publishing unreviewed content during the UAT window.

### UAT checklist (for the business to sign off)

- [ ] Homepage hero slides display correctly
- [ ] All 8 product categories load
- [ ] A configurable product can be customised and added to cart
- [ ] A non-configurable product can be added to cart directly
- [ ] Cart persists across page refresh
- [ ] Checkout form validates required fields
- [ ] Order confirmed → reseller receives email
- [ ] ORDER_INTENT appears in admin dashboard
- [ ] Admin can update order status
- [ ] Downloads page shows all asset categories
- [ ] Site works on mobile (375px), tablet (768px), desktop (1280px)
- [ ] Lighthouse performance score ≥ 90 on homepage and product page

### Known open questions at this stage

OQ-011–014 (reseller auth) are deferred to v2 of the portal if not yet resolved.
Document the deferral explicitly in the ADR log.

---

## Phase 14 — Production Deployment (Week 18)

**Goal:** Go live.

### Pre-launch checklist

- [ ] Production env vars set in Vercel (never in code)
- [ ] Custom domain configured (`leader-online.com.au`) — DNS CNAME to Vercel
- [ ] SSL certificate auto-provisioned by Vercel
- [ ] Production DB has full product data imported (coordinate with business on data migration)
- [ ] Sanity content published (hero slides, Copilot+ page copy)
- [ ] `robots.txt` allows all on production (confirm no blanket `Disallow: /`)
- [ ] Analytics configured — Vercel Analytics (free) at minimum; GA4 if the business wants it
- [ ] Error monitoring — Sentry free tier, wrap `app/global-error.tsx`
- [ ] Transactional email sending domain verified with Resend (SPF/DKIM records in DNS)
- [ ] Admin Google OAuth redirect URI updated to production domain

### Launch

1. Merge `dev` → `main`
2. Vercel auto-deploys to production
3. Smoke test every route on the production domain
4. Monitor Sentry for the first 24 hours

---

## Phase 15 — Post-Launch (Week 19+, ongoing)

These are not "nice to haves" — plan for them in the backlog immediately after launch.

| Item | Priority | Notes |
|------|----------|-------|
| Reseller auth portal (OQ-011–014) | **High** — resolve before launch if DBP pricing must appear on the site | Separate scoping session required. Affects routing and product page architecture. |
| ERP sync pipeline (OQ-023) | **High** if ERP exists | May replace manual data import entirely. Confirm existence in week 1. |
| Product / reseller / pricing admin UI (OQ-032) | **High** | Without this, all data updates require raw SQL. Decide ops model before launch. |
| Draft ORDER_INTENT cleanup job | **Medium** | Delete `draft` records older than 30 days. Simple cron or Neon scheduled query. |
| On-demand ISR revalidation webhook | Low | Only needed if product data starts changing more frequently than monthly. |
| PDF catalogue page | Low | Currently removed from scope. |
| Stock real-time integration | Low — depends on ERP | Only relevant if `available_stock` needs sub-hourly accuracy. |

---

## Phased Summary

| Phase | Scope | Weeks |
|-------|-------|-------|
| 0 | Environment + tooling | 1 |
| 1 | DB schema + seed data | 2–3 |
| 2 | Data access functions (API layer) | 4 |
| 3 | Design system + shared layout | 5–6 |
| 4 | Homepage + Sanity integration | 7 |
| 5 | Product catalogue + filters + compare | 8–9 |
| 6 | Product detail + configurator | 10–11 |
| 7 | Checkout flow + geo-routing + email | 12–13 |
| 8 | Admin dashboard + auth | 14 |
| 9 | Support + Downloads | 15 |
| 10 | Copilot+ feature section | 15 |
| 11 | SEO + performance + accessibility | 16 |
| 12 | Testing | 17 |
| 13 | Staging + UAT | 17–18 |
| 14 | Production deployment | 18 |
| 15 | Post-launch backlog | 19+ |

---

## Tech Stack Reference

| Layer | Choice | Reason |
|-------|--------|--------|
| Framework | Next.js 15 App Router | SSG/ISR, server components, first-class TypeScript |
| Styling | Tailwind CSS + shadcn/ui | Fast iteration, accessible primitives |
| ORM | Drizzle | Type-safe, Neon-native, no magic |
| Database | Neon (PostgreSQL) | Serverless Postgres, Vercel-native, generous free tier |
| CMS | Sanity | Homepage hero + Copilot+ only — all product data in DB (Decision 001) |
| Auth | NextAuth v5 | Admin dashboard only; Google OAuth whitelist |
| Email | Resend | Simple API, great deliverability, free to 3k/month |
| Forms | react-hook-form + zod | Performant, type-safe validation |
| Carousel | embla-carousel-react | Lightweight, accessible, no jQuery |
| E2E tests | Playwright | Industry standard, great DX |
| Unit tests | Vitest | Faster than Jest, native TypeScript |
| Hosting | Vercel | Zero-config Next.js, ISR support, preview URLs |
| Monitoring | Sentry (free tier) | Error tracking post-launch |

---

## Related Wiki Pages

- [[nextjs-routing]] — full route structure
- [[sanity-vs-db-split]] — what lives in Sanity vs DB (Decision 001)
- [[configurator]] — option groups, variants, edge cases
- [[checkout-flow]] — 9-step browse-capture-route flow
- [[auth-reseller-portal]] — auth decisions (OQ-011–014 still open)
- [[open-questions]] — unresolved questions
