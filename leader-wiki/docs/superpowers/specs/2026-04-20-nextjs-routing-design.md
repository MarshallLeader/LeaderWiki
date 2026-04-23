# Next.js Routing Design

**Date:** 2026-04-20
**Status:** Approved
**Project:** Leader Computers Website Rebuild V2

---

## Context

Leader Computers is a channel-only B2B PC manufacturer. The new site is a browse-configure-capture-route system — no direct sales, no payments. Users browse and configure products, then are geo-routed to their nearest authorised reseller at checkout.

Tech stack: Next.js (App Router), React, Sanity (content), PostgreSQL (pricing/resellers).

---

## Decisions Made

- **Configurator** is inline on the product detail page — no separate `/configure` route
- **Product URLs** include category: `/products/[category]/[product]`
- **Cart** is a slide-out drawer — no dedicated cart page
- **Checkout** is a dedicated page
- **Copilot+ PCs** get a top-level feature route (`/copilot-plus`), not a category under `/products`
- **Admin** lives at `/leader-admin` (less guessable than `/admin`)

---

## Route Tree

### Public Routes

| Route | Purpose |
|-------|---------|
| `/` | Homepage — hero carousel, trust badges, Copilot+ teaser, product catalogue preview |
| `/copilot-plus` | Copilot+ feature section — marketing content + product listing |
| `/products/[category]` | Category listing page (notebooks, 2-in-1, mini-pc, corporate, pc-stick, aio) |
| `/products/[category]/[product]` | Product detail page — includes inline configurator for `is_configurable` products |
| `/checkout` | Checkout form — customer details (name, email, phone, postcode, address) + cart summary |
| `/order/[intent-id]` | Order confirmation — shown after ORDER_INTENT written and reseller assigned |
| `/support` | Support landing — links to downloads, external ticket system |
| `/support/downloads` | Driver/firmware downloads — all categories on one page with anchor links |

### Admin Routes

| Route | Purpose |
|-------|---------|
| `/leader-admin` | Dashboard — ORDER_INTENT list, status summary |
| `/leader-admin/orders/[intent-id]` | Order detail — customer info, cart snapshot, reseller assigned, status |

---

## Next.js App Router Structure

```
app/
├── (public)/                           Shared header + footer layout
│   ├── layout.tsx                      Public layout (nav, footer, cart slide-out)
│   ├── page.tsx                        /
│   ├── copilot-plus/
│   │   └── page.tsx                    /copilot-plus
│   ├── products/
│   │   └── [category]/
│   │       ├── page.tsx                /products/[category]
│   │       └── [product]/
│   │           └── page.tsx            /products/[category]/[product]
│   ├── checkout/
│   │   └── page.tsx                    /checkout
│   ├── order/
│   │   └── [intent-id]/
│   │       └── page.tsx                /order/[intent-id]
│   └── support/
│       ├── page.tsx                    /support
│       └── downloads/
│           └── page.tsx                /support/downloads
└── (admin)/                            Isolated admin layout (no public nav)
    ├── layout.tsx                      Admin layout (auth gate, admin nav)
    └── leader-admin/
        ├── page.tsx                    /leader-admin
        ├── sign-in/
        │   └── page.tsx                /leader-admin/sign-in
        └── orders/
            └── [intent-id]/
                └── page.tsx            /leader-admin/orders/[intent-id]
```

---

## Notes

- **No `/products` index** — the mega-menu links directly to `/products/[category]`. A bare `/products` request redirects to `/`.
- **Cart slide-out** is a component mounted in the `(public)` layout, toggled via state — available on every public page, no dedicated route.
- **`/order/[intent-id]`** rather than `/checkout/confirmation` — each order gets a linkable URL tied to its ORDER_INTENT record.
- **`/support/downloads`** is a single page with sections per driver category (anchor links) — not sub-routes. Only ~8 categories, sub-routes would be overkill.
- **Admin auth** — NextAuth + Google OAuth (Decision 003). Only whitelisted Google accounts can access `(admin)` routes. Layout is fully isolated from the public site.
- **Reseller management, product management, and pricing** are all handled outside this app (Sanity + direct DB) — no admin routes needed for those.
- **Copilot+ PCs** appear only at `/copilot-plus`, not duplicated under `/products/copilot-plus`. Each product has one `category_id` in the DB.

---

## Open Questions

None blocking routing. Existing open questions (OQ-002, OQ-004, OQ-005, OQ-006, OQ-009) do not affect route structure.
