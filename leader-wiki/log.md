# Wiki Log

---

## [2026-04-22] session | project-timeline.md corrected — resolved OQs, cart draft pattern, new blocking OQs

- Removed 5 resolved OQs (OQ-016–018, OQ-021–022) from the "Before You Start" blocking table; moved them to a "Resolved" sub-table with their answers
- Added 4 genuinely blocking questions that were missing: OQ-032 (ops model), OQ-033 (pre-built vs configurable shared record), OQ-036 (add-on groups), and elevated OQ-023
- Added explicit warning: do not start Phase 5/6 before OQ-011 (auth) is answered
- Phase 3 CartProvider rewritten to reflect OQ-029 — server-persisted draft ORDER_INTENT instead of localStorage; documented cookie-based `draftIntentId` pattern and API routes
- Phase 3 "Done when" updated to verify draft DB write on add-to-cart and page-refresh rehydration
- Phase 2 data access functions updated: `createOrderIntent` split into `createDraftIntent`, `updateDraftIntentItems`, and `promoteIntentToSubmitted`
- Phase 7 checkout handler updated: draft is promoted at submission, not a new write; added guard to fail fast if draft is missing
- Phase 7 "Done when" updated to verify no duplicate ORDER_INTENT record; added draft cleanup job to post-launch backlog
- Phase 5 ISR strategy simplified — OQ-017 is resolved, removed conditional branching
- Phase 13 Sanity staging caveat resolved — single dataset confirmed (OQ-020); added coordination note for UAT window
- Phase 15 post-launch backlog: elevated reseller auth portal and ops/admin UI from "nice to have" to High priority; added draft cleanup job; removed real-time stock from High priority

---

## [2026-04-21] session | Open questions resolved — cart, routing, catalogue

- **OQ-029** — Cart is now server-persisted as a `draft` ORDER_INTENT (not localStorage). Supersedes Decision 003 cart storage clause. Draft cleanup job needed (delete drafts >30 days old).
- **OQ-030** — No distance cutoff. If nearest reseller is >50km, confirmation page shows "contact Leader directly" fallback. `routing_distance_km` added to ORDER_INTENT. Still status=`routed`.
- **OQ-035** — SV558, SV561, SV772 assigned to Desktops category.
- **OQ-037** — 44 legacy products (no spec data) carried forward as active inventory. Product detail pages render without spec tab.
- **OQ-038** — SN15 and SN17 mini-PCs sold simultaneously as separate active SKUs.

Updated: `wiki/schema/order-intent.md`, `wiki/decision/003-cart-and-order-intent.md`, `wiki/decision/004-reseller-geo-routing.md`, `wiki/site/checkout-flow.md`.

---

## [2026-04-21] session | Open questions resolved — infra, Sanity, stock, reseller visibility

Resolved 7 open questions via direct answers from user.

- **OQ-016** — `available_stock` is sync/import-based. No real-time ERP call. Configurator reads from DB at render time.
- **OQ-017** — Product data changes rarely. Fixed ISR interval is sufficient.
- **OQ-018** — `RESELLER_CATEGORY` is routing-only. Authenticated resellers see all products regardless of category authorisation.
- **OQ-019** — Internal marketing team edits Sanity. Studio needs user-friendly configuration (labels, validation, custom inputs).
- **OQ-020** — Single Sanity dataset. No staging environment.
- **OQ-021** — Hosted on Vercel.
- **OQ-022** — PostgreSQL on Neon (serverless, Vercel-native).

Still open: OQ-004, OQ-011–014, OQ-023–032, OQ-033–038.

---

## [2026-04-21] session | Product catalogue ingestion (raw/site/)

**Sources ingested:**
- `raw/site/leader online current products (1).txt` — pre-built non-configurable products with full specs
- `raw/site/ss45_custom.md`, `sv558_custom.md`, `sv561_custom.md`, `sv772_custom.md`, `sn17-i5_custom.md`, `sn17-i7_custom.md` — 6 configurable products with all option groups, part numbers, stock levels, and delta pricing

### What was extracted

**New page created:**
- `wiki/site/products-current.md` — comprehensive product catalogue covering all pre-built products by category, all 6 configurable products with full option group tables, part number naming conventions, and the 44 legacy products without spec data

**Existing pages updated:**
- `wiki/site/product-categories.md` — category overview updated to reflect new-site 8-category structure; Desktops added as a new category with SV558/SV561/SV772; SN17 mini-PCs and SS45_CUSTOM added to existing categories with configurable flags
- `wiki/schema/configurator-logic.md` — extended with live-data examples: option group type taxonomy (core component, service, add-on, metadata), delta pricing patterns (negative-delta downgrades, multiple zero-delta defaults, DBP/RRP mismatch), and EOL item handling notes

### Key discoveries

**Configurable products confirmed:** SS45 (Corporate S45 slim desktop, base DBP $1,280), SV558 (Visionary 558 desktop, DDR4 i5-12400), SV561 (Visionary 561 desktop, DDR5 i5-13400), SV772 (Visionary 772 desktop, DDR4 i7-12700), SN17-i5 (mini PC, i5-13420H), SN17-i7 (mini PC, i7-13620H, base DBP $1,720)

**Warranty downgrade pattern:** Corporate/Mini-PC products default to the *premium* warranty (3yr 4hr corporate onsite). Cheaper 1yr/2yr tiers appear as negative-delta options. This is the opposite of the consumer products (which default to 1yr and offer upgrades).

**No OS option:** SN17 mini-PCs offer a "NONE" OS at -$218 DBP / -$299 RRP — indicates B2B customers with volume OS licensing.

**EOL items in live data:** SV561's default SSD (Crucial P3 1TB Gen3) is EOL. The default configuration of a live product has no stock.

**Add-on groups observed:** Microsoft Office, Kaspersky antivirus, Leader monitor, optical drive — present on desktop products as optional extras. These may not be suitable for standard OPTION_GROUP treatment due to combinatorial explosion (see OQ-036).

**Part number prefix taxonomy documented** — 25+ prefix patterns across memory, storage, CPU, mainboard, OS, software, peripherals, warranty.

### New open questions raised

- **OQ-033** — Do configurable and pre-built products of the same model share a PRODUCT record? (SS45 pre-built vs SS45_CUSTOM; SN15 vs SN17) [IMPORTANT]
- **OQ-034** — How should EOL OPTION_ITEMs be handled? SV561 default SSD is EOL with 0 stock [IMPORTANT]
- **OQ-035** — Which category (Desktops vs Workstations) do SV558/SV561/SV772 belong to? [IMPORTANT]
- **OQ-036** — Should add-on groups (Office, Antivirus, Monitor, ODD) be standard OPTION_GROUPs or a separate cart-level mechanism? [IMPORTANT]
- **OQ-037** — Are the 44 legacy products without spec data carried forward to the new site? [IMPORTANT]
- **OQ-038** — Are SN15 and SN17 mini-PCs sold simultaneously, or is SN15 being deprecated? [IMPORTANT]

---

## [2026-04-21] session | Architecture review + open-questions.md expanded

Full architecture review against B2B platform requirements. Findings merged into `open-questions.md`.

New open questions added:
- **OQ-024** — TypeScript types in `src/types/product.ts` do not match the DB schema (blocking)
- **OQ-025** — `PRODUCT.specs` jsonb makes catalogue filters hardcoded and SEO structured data unreliable (important)
- **OQ-026** — Product marketing copy (5 sections on detail page) has no defined home in DB, Sanity, or components
- **OQ-027** — Pre-computed variants have no invalidation strategy when base prices or deltas change
- **OQ-028** — Variant combinatorial explosion has no import-time guard
- **OQ-029** — localStorage-only cart is wrong for multi-session B2B buying behaviour
- **OQ-030** — Geo-routing "always routes" with no distance threshold produces low-quality leads
- **OQ-031** — `ORDER_INTENT.items` jsonb prevents SQL-level product demand reporting
- **OQ-032** — No admin UI for products/resellers/pricing means ops model is undocumented

Existing questions updated:
- **OQ-004** expanded to include pricing rule precedence (product vs category overlap) and `discount_type` enforcement
- **OQ-A001**, **OQ-A007**, **OQ-A016** annotated with cross-references to questions that reopen or extend them
- Duplicate OQ-A002 numbering in answered section corrected (OQ-A011 through OQ-A016)

Architecture assessed as sound at routing/rendering layer. Problems concentrated in data model, type layer, and unresolved auth.

---

## [2026-04-21] session | Project timeline written

Created `wiki/project-timeline.md` — 18-week phased build plan targeting a solo new-grad SWE.

- **15 phases** from environment setup to production deployment
- Phase 0: resolve blocking OQs (OQ-011–014, OQ-021–023), scaffold Next.js + Neon + Sanity
- Phase 1–2: DB schema (Drizzle), seed data, geocoding helper, full data access layer
- Phase 3: Design system (Tailwind + shadcn/ui), Header, Footer, CartProvider, CartDrawer
- Phase 4: Homepage with Sanity hero carousel + DB product preview
- Phase 5: Category listing pages, sidebar filters (URL search params), Compare feature
- Phase 6: Product detail + inline configurator (client-side variant resolution, no round-trips)
- Phase 7: Full checkout — react-hook-form/zod, geo-routing, ORDER_INTENT write, Resend email
- Phase 8: Admin dashboard — NextAuth v5 + Google OAuth whitelist, ORDER_INTENT management
- Phase 9–10: Support/Downloads + Copilot+ feature section (parallel)
- Phase 11: SEO (metadata API, sitemap, robots.txt), Lighthouse ≥90, WCAG AA accessibility
- Phase 12: Vitest unit + integration tests, Playwright E2E for 5 critical paths
- Phase 13–14: Staging UAT checklist, production deployment (custom domain, Sentry, analytics)
- Phase 15: Post-launch backlog — reseller auth portal, ERP sync, on-demand ISR revalidation
- Recommended stack documented: Next.js 14, Drizzle, Neon, Sanity, NextAuth v5, Resend, embla-carousel, Playwright, Vitest, Sentry

---

## [2026-04-20] session | Open questions expanded — auth, data fetching, infra

Added 13 new open questions across 6 areas. Several reopen or extend earlier decisions.

- **Auth (OQ-011–014) [BLOCKING]:** OQ-A001 ("no auth on site") may need revision. If DBP pricing appears on Leader product pages for resellers, auth is required. Four questions: does site need auth at all, login mechanism, what auth unlocks, separate app vs protected section.
- **Data fetching (OQ-015–017):** RRP display trigger [BLOCKING], stock real-time vs DB [IMPORTANT], ISR revalidation frequency [IMPORTANT].
- **Configurator:** All questions already answered by existing decisions — no new OQs.
- **Reseller visibility (OQ-018) [IMPORTANT]:** What does RESELLER_CATEGORY authorisation mean for product page visibility?
- **Sanity (OQ-019–020) [IMPORTANT]:** Who edits content, single vs multi-environment dataset.
- **Infrastructure (OQ-021–023):** Hosting [IMPORTANT], DB provider [IMPORTANT], ERP sync [BLOCKING].

---

## [2026-04-20] session | Open questions resolved

- **OQ-006** — Flat category hierarchy confirmed intentional. Eight categories: Desktops, Workstations, Notebooks, Copilot+ PCs, Servers, Mini PCs, All-in-Ones, Resistance Gaming.
- **OQ-002** — `system_code` is a legacy field. Retained in schema but not surfaced in UI or import logic.
- **OQ-005** — `os_compatibility` is a single slug (e.g. `"win11"`). One record per OS version, filtered by exact match.
- **OQ-004** — Tabled. Needs clarification on whether pricing rules target specific products or categories only, and precedence rules if both FKs are set.

---

## [2026-04-20] session | Decision: Reseller handoff model

Resolved OQ-010. Wrote [Decision 008](wiki/decision/008-reseller-handoff-model.md). Updated `wiki/site/checkout-flow.md`.

- **Notification model adopted** — user stays on Leader site after checkout; reseller receives automated email with customer details + cart snapshot; reseller contacts customer directly
- Redirect model rejected — most resellers have no compatible web intake infrastructure
- Checkout flow updated: now 9 explicit steps including confirmation page and reseller-contacts-customer step
- ORDER_INTENT status model unchanged in structure; `routed` now means "reseller notified"
- Transactional email provider TBD (Resend / SendGrid — not in scope to decide yet)

---

## [2026-04-20] session | Concept prototype ingestion (ai-studio-concept-md.md)

**Source:** `raw/decisions/ai-studio-concept-md.md` — CLAUDE.md for the AI Studio concept SPA at marshallleader.github.io/Leader-Online/

### What was extracted

**New information added to wiki:**
- Homepage section structure: 5-slide hero carousel, trust badges strip, Copilot+ feature block → `wiki/site/overview.md`
- Catalogue sidebar filter options (price/RAM/CPU/graphics) → `wiki/features/configurator.md`
- Product card element spec (Compare toggle, 4 specs, dual CTA buttons) → `wiki/features/configurator.md`
- Example customisation price deltas for SCE4-B1-C4P (RAM +$200/$500, Storage +$150/$350) → `wiki/features/configurator.md`
- Product detail page structure: 2 tabs, 5 marketing sections, tech spec fields → `wiki/features/configurator.md`
- Warranty tiers: 1 Year Onsite (entry), up to 5 Years Onsite (premium) → `wiki/site/overview.md`
- Two new external links: leadermarketing.com.au/aileaderpc/, leaderexpo.com.au → `wiki/site/overview.md`

### Contradiction flagged

**OQ-010 raised** — Reseller handoff mechanic is ambiguous:
- The concept describes "reseller contacts the customer" (notification model — user stays on Leader site)
- The wiki checkout flow says "route/redirect user to reseller" (redirect model)
- These are meaningfully different UX flows. Needs explicit decision before checkout is implemented.

### Non-issue noted

The concept's nav omits Copilot+ as a separate section (SCU6-C1 AI Companion appears under Notebooks; dedicated Copilot+ SKUs not present). This is a prototype artefact — the concept predates the Copilot+ feature section decision (OQ-A002). No wiki changes needed.



Chronological record of ingestion sessions and significant wiki updates.

---

## [2026-04-20] session | Next.js routing design

Designed and documented the full Next.js App Router route structure.

### Decisions
- **Configurator inline** — no separate `/configure` route; options appear on the product detail page
- **Product URLs nested** — `/products/[category]/[product]`
- **Cart is a slide-out drawer** — no dedicated cart page; `CartProvider` wraps `(public)` layout
- **Checkout is a dedicated page** — `/checkout`
- **Copilot+ gets a top-level route** — `/copilot-plus`, not `/products/copilot-plus`; reflects its "feature section" status
- **Admin at `/leader-admin`** — less guessable than `/admin`
- **`/products` redirects to `/`** — mega-menu links directly to category pages
- **Order confirmation at `/order/[intent-id]`** — linkable URL per ORDER_INTENT record
- **`/support/downloads` is a single page** — category anchors, no sub-routes

### Artefacts
- Routing design spec: `docs/superpowers/specs/2026-04-20-nextjs-routing-design.md`
- Implementation plan: `docs/superpowers/plans/2026-04-20-nextjs-routing-scaffold.md`
- Filled: `wiki/architecture/nextjs-routing.md`

### Not started yet
- Implementation (plan written, ready to execute next session)

---

## 2026-04-20 — Decision: Configurator edge cases

Wrote [Decision 007](wiki/decision/007-configurator-edge-cases.md). Filled `wiki/features/configurator.md`.

- Out of stock: show with warning, still selectable
- Optional group unselected: explicit `null` in `selected_options`
- Invalid combination: block during selection using pre-loaded valid variants
- Multiple defaults: reject at import + lowest `sort_order` fallback in front end

---

## 2026-04-20 — Decision: Downloads auth (partial)

Partially decided. Wrote [Decision 006](wiki/decision/006-downloads-auth.md). Raised OQ-009.

- End customers: open self-registration — unblocked
- Resellers: same credentials as web.leadersystems.com.au — blocked on OQ-009 (need to know what auth system the portal uses)
- Provisional: build end-customer auth first, add reseller SSO once portal system is confirmed

---

## 2026-04-20 — Decision: `selected_options` jsonb shape

Resolved OQ-003. Wrote [Decision 005](wiki/decision/005-selected-options-shape.md). Updated `configurator-logic.md`.

- Structure: `{ group_slug: part_num }` — e.g. `{ "ram": "MEM-16G-DDR5" }`
- Keys: OPTION_GROUP.slug — Values: OPTION_ITEM.part_num
- Slugs and part numbers are stable identifiers — must not change after variants are generated

---

## 2026-04-20 — Decision: Reseller geo-routing

Resolved OQ-007. Wrote [Decision 004](wiki/decision/004-reseller-geo-routing.md). Updated `wiki/schema/reseller.md`.

- `lat` and `lng` added to RESELLER table, geo-coded at import time
- Browser geolocation → postcode fallback using static AU postcode dataset
- Category-aware routing via RESELLER_CATEGORY, primary cart item determines category
- Haversine distance, no cutoff — always routes
- Fallback: nearest active reseller regardless of category if no authorised reseller found

---

## 2026-04-20 — Decision: Sanity vs DB split

Resolved content architecture. Wrote [Decision 001](wiki/decision/001-sanity-for-content.md) and [architecture/sanity-vs-db-split.md](wiki/architecture/sanity-vs-db-split.md).

- Sanity kept for homepage hero and Copilot+ feature section framing — future-proofing
- All product content (including marketing copy on product detail pages) lives in DB
- No category landing pages — product marketing is per-product-detail only
- About page and PDF catalogue scrubbed from new site
- Clean page split: only Copilot+ feature section mixes both sources

---

## 2026-04-20 — Decision: Cart storage & ORDER_INTENT schema

Resolved OQ-001. Created [Decision 003](wiki/decision/003-cart-and-order-intent.md).

- Cart: localStorage only, no DB table
- New table: `ORDER_INTENT` — written at checkout, captures customer details, cart snapshot, reseller assignment, and status
- Status lifecycle: `submitted → routed / routing_failed → completed / cancelled`
- Admin dashboard: `/admin` route on the same Next.js app, NextAuth + Google OAuth
- Updated `checkout-flow.md`, `open-questions.md`, `index.md`

---

## 2026-04-20 — Site content ingestion

**Source:** `raw/site/site-content.md` (scraped 2026-04-08 from leader-online.com.au)
**Front-end concept:** https://marshallleader.github.io/Leader-Online/

Created 4 site pages:
- `wiki/site/overview.md`
- `wiki/site/product-categories.md`
- `wiki/site/checkout-flow.md`
- `wiki/site/content-gaps.md`

Filled 2 existing feature pages:
- `wiki/features/reseller-finder.md`
- `wiki/features/support-downloads.md`

**Key clarifications captured:**
- Copilot+ PCs are a designated feature section, not a Notebooks sub-filter (OQ-A002)
- Resistance Gaming: included provisionally, may be removed (OQ-A003)
- Public reseller finder removed — replaced by automatic checkout geo-routing (OQ-A004)
- Cart/checkout flow: browse → configure → cart → "Order Now" → geo-route to nearest reseller (OQ-A005)
- Downloads remain login-gated in new site
- Resellers geo-coded at import time (lat/lng fields TBD on schema)

**Open questions raised:** OQ-007 (RESELLER lat/lng), OQ-008 (downloads auth)
**OQ-001** updated — cart is confirmed undesigned, not just uncertain

---

## 2026-04-20 — Session summary

Full wiki bootstrap and architectural decision session.

### Built
- 6 schema pages: product, configurator-logic, pricing, reseller, support-assets, order-intent
- 4 site pages: overview, product-categories, checkout-flow, content-gaps
- 3 feature pages: configurator, reseller-finder, support-downloads
- 1 architecture page: sanity-vs-db-split
- 7 decision records (001, 003–007)
- open-questions.md: 9 questions raised, 9 answered, 4 remaining

### Decisions
| # | Topic | Outcome |
|---|-------|---------|
| 001 | CMS | Sanity for homepage + Copilot+ only. All product content in DB. |
| 003 | Cart & checkout | localStorage cart. ORDER_INTENT table for analytics. `/admin` dashboard with NextAuth + Google OAuth. |
| 004 | Geo-routing | Geolocation → postcode fallback. Category-aware. Haversine. lat/lng added to RESELLER. |
| 005 | `selected_options` | `{ group_slug: part_num }` |
| 006 | Downloads auth | Public. Disabled middleware stub for future gating. |
| 007 | Configurator edge cases | Out of stock: warn. Optional unselected: null. Invalid combo: block. Multi-default: import error + sort_order fallback. |

### Schema changes vs original
- `RESELLER` — added `lat`, `lng`
- New table: `ORDER_INTENT`
- No CART table needed

### Remaining open questions
- OQ-002 — `system_code` purpose
- OQ-004 — PRICING_TIER_RULE nullable FKs
- OQ-005 — `os_compatibility` format
- OQ-006 — flat category hierarchy intentional?

---

## 2026-04-20 — Schema ingestion

**Source:** `raw/schema/leader_computers_full_schema.html`

Created 5 schema pages:
- `wiki/schema/product.md`
- `wiki/schema/configurator-logic.md`
- `wiki/schema/pricing.md`
- `wiki/schema/reseller.md`
- `wiki/schema/support-assets.md`

**Key clarifications captured:**
- Reseller portal is an external system — no auth on the new site (OQ-A001)
- SUPPORT_ASSET given its own page (category-scoped downloads, distinct from reseller domain)

**Open questions raised:** OQ-001 through OQ-006
