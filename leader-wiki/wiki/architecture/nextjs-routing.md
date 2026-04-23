---
title: Next.js Routing
last_updated: 2026-04-20
source_count: 1
---

# Next.js Routing

See full spec: `docs/superpowers/specs/2026-04-20-nextjs-routing-design.md`
See implementation plan: `docs/superpowers/plans/2026-04-20-nextjs-routing-scaffold.md`

---

## Route Groups

Two route groups in `app/`:

| Group | Layout | Purpose |
|-------|--------|---------|
| `(public)` | Header, footer, cart drawer | All public-facing pages |
| `(admin)` | Isolated admin nav | `/leader-admin/*` — auth-gated |

---

## Public Routes

| Route | Purpose |
|-------|---------|
| `/` | Homepage — hero, Copilot+ teaser, value props, contact form |
| `/copilot-plus` | Copilot+ feature section — marketing + product listing |
| `/products/[category]` | Category listing |
| `/products/[category]/[product]` | Product detail + inline configurator |
| `/products` | Redirects to `/` |
| `/checkout` | Checkout form — customer details + cart summary |
| `/order/[intent-id]` | Order confirmation — after ORDER_INTENT written + reseller assigned |
| `/support` | Support landing |
| `/support/downloads` | Driver/firmware downloads — single page, category anchors |

## Admin Routes

| Route | Purpose |
|-------|---------|
| `/leader-admin` | Dashboard — ORDER_INTENT list + status |
| `/leader-admin/orders/[intent-id]` | Order detail |
| `/leader-admin/sign-in` | Google OAuth sign-in |

Admin protected by NextAuth v5 middleware. Only whitelisted Google accounts can access.

---

## Rendering Strategy

| Route | Strategy | Reason |
|-------|----------|--------|
| `/products/[category]` | SSG + ISR | RRP is public and static — no client-side price fetch needed |
| `/products/[category]/[product]` | SSG + ISR | Same — RRP shown on page load to all visitors |
| `/` | SSG + ISR | Mostly static content |
| `/checkout` | Dynamic (SSR or client) | User-specific: cart, geo-routing |
| `/order/[intent-id]` | Dynamic | Per-order data |
| `/leader-admin/*` | Dynamic | Auth-gated, real-time data |

**RRP is public and static:** All visitors see RRP inc GST on product cards and detail pages without login or interaction. This means product listing and detail pages can be fully statically rendered — no client-side price fetching. DBP is never shown on the public site. See OQ-A015.

---

## Key Decisions

- **Configurator is inline** on the product detail page — no separate `/configure` route
- **Copilot+ is top-level** at `/copilot-plus`, not a category under `/products`. Reflects its "feature section" status (see [[product-categories]])
- **Cart is a slide-out drawer** — no dedicated cart page. `CartProvider` wraps the `(public)` layout; `CartDrawer` is always mounted
- **`/order/[intent-id]`** gives each order a linkable URL tied to its `ORDER_INTENT` record
- **`/support/downloads`** is a single page with anchor links per category — not sub-routes (~8 categories, sub-routes not warranted)
- **Admin at `/leader-admin`** — less guessable than `/admin`
- **No `/products` index** — mega-menu links directly to category pages; bare `/products` redirects to `/`

---

## Related

- [[sanity-vs-db-split]]
- [[auth-reseller-portal]]
- [[configurator]]
- [[checkout-flow]]
- [[order-intent]]
