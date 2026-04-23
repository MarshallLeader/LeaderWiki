# Leader Computers V2 — Website Redesign & Implementation Wiki

This repository contains the concept, system design, and implementation plan for the Leader Computers website redesign.

The goal is to modernise the B2B buying experience, improve product discoverability, and streamline reseller handoff. A working front-end concept has been developed and deployed for review.

---

## Prototype

**GitHub Pages:** *(https://marshallleader.github.io/Leader-Online/#/)*

This prototype demonstrates:
- UX flow (browse → configure → checkout → reseller routing)
- Updated layout and structure
- Core interaction patterns

> Note: This is a concept prototype, not production-ready code.

---

## How to Use This Repo

| Directory | Purpose |
|-----------|---------|
| `/wiki/` | Source of truth — finalised specs, decisions, architecture |
| `/raw/` | Early exploration, scratch work, non-final artifacts |
| `/docs/` | Experimental or planning documents |

**Suggested reading order:**
1. Prototype (above)
2. [Site Overview](wiki/site/overview.md)
3. [Features](#core-features)
4. [Architecture](#technical-architecture) *(if implementing)*

---

## Key Decisions (Summary)

Full decisions are documented in `/wiki/decision/`. Highlights:
- Content managed via headless CMS (Sanity)
- Pricing logic handled in backend (not frontend)
- Checkout routes users to resellers based on geo-location
- Configurator supports complex option dependencies
- Order intent captured for analytics (not direct e-commerce)

---

## Site (Current Live Site + Concept Prototype)

- [Overview](wiki/site/overview.md) — nav, branding, company, external systems, homepage structure, warranty tiers
- [Product Categories](wiki/site/product-categories.md) — all categories, full product listings, price ranges
- [Current Product Catalogue](wiki/site/products-current.md) — full product specs for pre-built and configurable products; part number conventions; EOL and legacy products
- [Checkout Flow](wiki/site/checkout-flow.md) — browse → configure → cart → geo-route to reseller
- [Content Gaps](wiki/site/content-gaps.md) — known issues and redesign opportunities

---

## Core Features

- [Configurator](wiki/features/configurator.md)
- [Reseller Finder](wiki/features/reseller-finder.md) — removed; replaced by checkout geo-routing
- [Support & Downloads](wiki/features/support-downloads.md)
- [Pricing Tiers](wiki/features/pricing-tiers.md)

---

## Technical Architecture

- [Sanity vs DB Split](wiki/architecture/sanity-vs-db-split.md)
- [Next.js Routing](wiki/architecture/nextjs-routing.md)
- [Auth / Reseller Portal](wiki/architecture/auth-reseller-portal.md)

---

## Data & Schema

- [Product Catalogue](wiki/schema/product.md) — PRODUCT_CATEGORY, PRODUCT, PRODUCT_IMAGE
- [Configurator Logic](wiki/schema/configurator-logic.md) — OPTION_GROUP, OPTION_ITEM, PRODUCT_VARIANT
- [Pricing](wiki/schema/pricing.md) — PRICING_TIER, PRICING_TIER_RULE
- [Resellers](wiki/schema/reseller.md) — RESELLER, RESELLER_CATEGORY
- [Support Assets](wiki/schema/support-assets.md) — SUPPORT_ASSET
- [Order Intent](wiki/schema/order-intent.md) — ORDER_INTENT (checkout analytics)

---

## Decisions

- [001 — Sanity for Content](wiki/decision/001-sanity-for-content.md)
- [002 — Pricing in Backend](wiki/decision/002-pricing-in-backend.md)
- [003 — Cart Storage & Order Intent Schema](wiki/decision/003-cart-and-order-intent.md)
- [004 — Reseller Geo-routing](wiki/decision/004-reseller-geo-routing.md)
- [005 — `selected_options` jsonb Shape](wiki/decision/005-selected-options-shape.md)
- [006 — Downloads Auth](wiki/decision/006-downloads-auth.md)
- [007 — Configurator Edge Cases](wiki/decision/007-configurator-edge-cases.md)
- [008 — Reseller Handoff Model](wiki/decision/008-reseller-handoff-model.md)

---

## Planning & Open Questions

- [Project Timeline](wiki/project-timeline.md) — 18-week phased build plan for a solo new-grad SWE
- [Open Questions](wiki/open-questions.md)
