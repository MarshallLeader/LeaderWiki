# Open Questions

Questions and architectural risks requiring resolution before or during implementation.
Sources: wiki ingestion (2026-04-20), architecture review (2026-04-21).

---

## Auth & Reseller Portal

> **Critical path note:** OQ-011 through OQ-014 are collectively the highest-priority unresolved questions. Auth touches the routing structure, product detail pages, pricing display, and the configurator. Building product pages before these are resolved means rebuilding them when auth requirements land.

> **Contradiction with OQ-A001:** OQ-A001 (resolved 2026-04-20) said "no auth on the new site — portal is external." The questions below reopen this. If resellers need to see DBP pricing on the Leader site, the site must have its own auth layer. OQ-A001 may need to be revised once these are answered.

### OQ-011 — Does the new site need reseller auth at all? `[BLOCKING]`
OQ-A001 decided the portal is entirely external. But if DBP pricing needs to be visible on product pages to logged-in resellers, the site must have its own auth layer. Which is it — is DBP pricing only visible in the external portal, or should it appear inline on Leader product pages for authenticated resellers?

**Blocks:** Entire auth architecture, routing structure, pricing display logic

---

### OQ-012 — How do resellers authenticate? `[BLOCKING]`
Options: SSO via `web.leadersystems.com.au` (if it supports it), magic link, username/password, Clerk-managed accounts. The answer depends partly on OQ-011 — if the site needs its own auth, what mechanism fits the reseller relationship?

**Blocks:** Auth provider selection (NextAuth / Clerk / custom)

---

### OQ-013 — What does being logged in unlock? `[BLOCKING]`
Candidates: DBP pricing on product pages, order history (ORDER_INTENT records for their reseller account), account/profile management, download access (currently public — see Decision 006). Scope determines what the portal section needs to build.

**Blocks:** Portal feature scope, protected route design

---

### OQ-014 — Is the reseller portal a protected section of the same Next.js app, or a separate app? `[BLOCKING]`
Protected section (e.g. `/portal/...` route group) keeps deployment simple but couples reseller and public code. Separate app is cleaner isolation but adds infra complexity. Answer depends on OQ-013 scope — a thin DBP pricing layer doesn't warrant a separate app; a full account management portal might.

**Blocks:** Next.js routing structure, deployment architecture

---

## Data Model


### OQ-025 — Should `PRODUCT.specs` be replaced with a typed attribute registry? `[IMPORTANT]`
`specs` is an untyped jsonb blob. This has two downstream consequences:

1. **Catalogue filters are hardcoded.** The sidebar filter values (RAM: 4GB/8GB/16GB; CPU: i3/i5/i7/Core Ultra) are written as UI constants, not derived from product data. When a new product ships with 48GB RAM or a Core Ultra 9, the filter won't surface it until someone manually updates the component.

2. **SEO structured data is unreliable.** schema.org `Product` markup and faceted category URLs (e.g. `/products/notebooks?ram=16gb`) require queryable, typed attributes. An opaque blob cannot support either without parsing logic that accumulates per-product exceptions.

Options: enforce a Zod schema per category at the application layer; or migrate to a typed `PRODUCT_ATTRIBUTE` / `ATTRIBUTE_DEFINITION` table. The second option appears in `product.ts` as `AttributeDefinition` / `ProductAttributeValue` — if those types reflect a planned DB migration, that decision should be made and documented now.

**Blocks:** Catalogue filter implementation, SEO structured data, faceted URL design

---

### OQ-026 — Where does product marketing copy live? `[IMPORTANT]`
The product detail page specification defines 5 marketing content sections (hero tagline, performance block, display block, warranty block, "The Leader Advantage"). The Sanity/DB split rule says product descriptions live in the DB — but `PRODUCT` has only `specs` (jsonb) for structured data. `shortDescription` and `longDescription` exist in the TypeScript types but not in the documented DB schema.

Concretely: who edits "Nationwide Support, Local Expertise, Rapid Deployment"? If it is hardcoded in the React component it cannot be changed without a deploy. If it is in Sanity it conflicts with the split rule. If it is in the DB, the schema needs a `marketing_content` field or a separate `PRODUCT_CONTENT` table.

**Blocks:** Product detail page build, content editing workflow

---

## Data Fetching


## Configurator

> Answered: `PRODUCT.is_configurable` flag controls which products use the configurator. Zero-stock items show with a warning but remain selectable (Decision 007). Configurator output is a cart item fed into the ORDER_INTENT flow (Decision 003).

### OQ-027 — How are pre-computed variants kept in sync when prices change? `[IMPORTANT]`
`PRODUCT_VARIANT.final_rrp_inc_gst` and `final_dbp_ex_gst` are pre-computed at import time. When `PRODUCT.rrp_inc_gst` or any `OPTION_ITEM.rrp_delta_inc_gst` is updated, all variants for that product become stale. The configurator spec acknowledges this divergence can occur and says the variant price takes precedence — but there is no documented trigger, regeneration job, or staleness flag.

This is a routine operational risk: pricing corrections are applied to the base product or option items, but the stored variant prices do not update automatically. The admin dashboard has no variant regeneration capability.

Options: a `variants_dirty` flag per product triggering a regeneration job; a DB trigger; or scheduled nightly recomputation with a monitoring alert for drift.

**Blocks:** Pricing accuracy post-launch, ops update workflow

---

### OQ-028 — Is there a combinatorial limit on option groups and items per product? `[IMPORTANT]`
Variants are pre-computed for every valid combination. A product with 4 option groups × 5 choices per group = 625 variants. A fifth group doubles it. There is no documented guard at import time.

Should the import pipeline enforce a maximum (e.g. ≤ 3 groups, ≤ 6 items each)? Or is the expectation that product managers will keep combinations manageable in practice? If the latter, a monitoring alert on variant count per product is advisable.

**Blocks:** Import pipeline design, DB size expectations

---

## Cart & Checkout


## Analytics & Reporting

### OQ-031 — Is the `ORDER_INTENT.items` jsonb sufficient for product-level reporting? `[IMPORTANT]`
`items` is a jsonb snapshot with no FK to `PRODUCT` or `PRODUCT_VARIANT`. The documented reporting queries (monthly volume, status distribution, top resellers, geographic distribution) work with this. But "how many units of SKU X were ordered in Q2" requires `jsonb_array_elements` parsing — not a simple JOIN.

If product-level demand reporting is a Leader business need (informing stock, production runs, or ERP inputs), a normalised `ORDER_INTENT_ITEM` table should be added alongside the jsonb snapshot. If reporting stays at the order/reseller/region level, jsonb is sufficient.

**Blocks:** Reporting scope decision, schema addition if needed

---

## Operations

### OQ-032 — What is the data management model if there is no ERP and no admin UI for products? `[BLOCKING]`
The admin dashboard covers ORDER_INTENT review only. There is no documented UI for: adding or editing products, managing option groups and items, updating reseller records, adjusting pricing tiers, or regenerating stale variants (see OQ-027).

If the answer to OQ-023 (ERP) is "no ERP", and all data is managed directly in the DB, then either: (a) an admin UI for product/reseller/pricing management must be built and scoped; or (b) the ops model is SQL queries and CSV imports, which limits who can operate the system and creates risk. This should be an explicit decision, not an implicit one.

**Depends on:** OQ-023 (ERP or no ERP)
**Blocks:** Ops model, admin build scope, staff capability requirements

---

## Reseller Visibility

## Sanity & Content

## Infrastructure & Deployment

### OQ-023 — Is there an existing ERP or product management system? `[BLOCKING]`
If product data (SKUs, specs, pricing, variants) originates in an ERP or other system, the DB needs a sync/import pipeline from that source. If the DB is the source of truth and data is entered directly, only an admin import UI is needed. This fundamentally changes the import strategy. `PRODUCT.system_code` being retained as a "legacy" field suggests ERP origin was anticipated.

**Blocks:** Product data import strategy, `system_code` relevance, OQ-032 (ops model)

---

## Schema

### OQ-004 — `PRICING_TIER_RULE` — constraint, precedence, and type enforcement `[IMPORTANT]`
Three related gaps in the pricing rule design:

1. **Mutual exclusivity not enforced.** A rule targets either a specific product or a category, but both `product_id` and `category_id` are nullable with no `CHECK` constraint requiring exactly one to be set. Are both genuinely nullable? Is there validation elsewhere?

2. **Precedence undefined.** When both a product-level rule and a category-level rule match the same cart item for the same reseller tier, which takes precedence? This is not a rare edge case — it is the normal operating mode for resellers with a specific product deal that also falls under a category discount. Without a documented precedence rule, the application layer will implement this inconsistently.

3. **`discount_type` unenforced.** The field is a plain string with no DB enum. Expected values are `"percentage"` and `"fixed"` but this is not validated at the schema level. Application-layer validation (Zod or equivalent) must enforce this, but no such schema is documented.

**Source:** Schema ingestion 2026-04-20; expanded architecture review 2026-04-21
**Blocks:** Pricing rule API, admin tooling, reseller pricing accuracy

---

---

## Product Catalogue (from raw/site/ ingestion 2026-04-21)

### OQ-033 — Do configurable products and their pre-built counterparts share a PRODUCT record? `[IMPORTANT]`
SS45 appears both as pre-built fixed-spec SKUs (SS45-I5, SS45-I7 from the live site) and as a configurable product (SS45_CUSTOM with base DBP $1,280). Similarly, SN15 mini-PCs appear as pre-built products while SN17 is a newer configurable variant of the same platform.

Concrete questions:
1. Are SS45-I5 and SS45-I7 just named configurations of SS45_CUSTOM (i.e. the same `PRODUCT` record with `is_configurable = true`), or are they separate non-configurable `PRODUCT` records?
2. If they are separate records, how are they presented on the new site — as separate product pages, or as a "standard build / custom build" choice on one page?
3. Does the same apply to SN15 vs SN17?

**Blocks:** Product import strategy, product detail page design, how `is_configurable` is set per product

---

### OQ-034 — How should EOL OPTION_ITEMs be handled in import and display? `[IMPORTANT]`
Live config sheets prefix end-of-life items with `"EOL ->"` in the product name (e.g. `"EOL -> Crucial P3 1TB Gen3"`). These have `available_stock = 0`. At least one product (SV561_CUSTOM) has an EOL item as its **default SSD option** — meaning the default configuration is unavailable.

Options:
- Import as `is_active = false`, display as "discontinued" in the configurator
- Exclude from import entirely
- Import normally but flag the product for manual review if its default item is EOL

**Blocks:** Import pipeline design, configurator display for unavailable defaults, OQ-028 (variant combinatorial guard)

---


### OQ-036 — Are "add-on" option groups (Office, Antivirus, Monitor, ODD) handled as standard OPTION_GROUPs? `[IMPORTANT]`
Live configurable desktops (SV558, SV561, SV772) include optional add-on groups for: Microsoft Office subscriptions, Kaspersky antivirus, a Leader-branded monitor, and an optical disc drive. These are peripherals and software licences, not system components.

Implications:
1. These items would be included in `PRODUCT_VARIANT.selected_options` — but a variant where the monitor is included vs excluded is a meaningfully different SKU.
2. The combinatorial explosion from add-ons is significant: 4 add-on groups × 2–3 options each multiplies all variant counts. See OQ-028.
3. Add-ons may be better handled as a separate "extras" mechanism at the cart level (added as separate cart items), rather than as option groups that inflate the variant table.

**Blocks:** Import pipeline, variant pre-computation strategy, cart item structure, OQ-028

---


## Answered

### OQ-024 — TypeScript types in `src/types/product.ts`
**Question:** Are the TypeScript types in `src/types/product.ts` intentional or a placeholder? The concern was that the file modelled a different system (a `Price` table with `customerType`/`region`/`validFrom`, an `Inventory` table with `warehouseId`/`stockQty`, `SystemModel`/`ComponentSlot`/`CompatibleComponent` for the configurator, and `"draft" | "published" | "archived"` for product status).
**Answer:** The file is correct and fully aligned with the DB schema. All listed mismatches are absent. The file uses `PricingTier`/`PricingTierRule`, `available_stock` on `OptionItem`, `OptionGroup`/`OptionItem`/`ProductVariant`, and `is_active: boolean`. It also reflects OQ-029 (`draft` status on `OrderIntent`) and OQ-030 (`routing_distance_km`).
**Resolved:** 2026-04-21

---

### OQ-029 — Server-persisted cart
**Question:** Should the cart be server-persisted rather than localStorage-only?
**Answer:** Yes. Cart is written to the DB as a `draft` ORDER_INTENT at add-to-cart time. `customer_*` fields are nullable in draft state. On checkout submission, the record is promoted to `submitted`. Supersedes the localStorage-only decision in Decision 003.
**Resolved:** 2026-04-21

---

### OQ-030 — Geo-routing distance threshold
**Question:** Should the routing algorithm have a distance cutoff?
**Answer:** No hard cutoff — routing always finds a reseller. However, if the nearest reseller is >50km from the buyer, the order confirmation page shows a "contact Leader directly" fallback message alongside the reseller details. `routing_distance_km` is stored on ORDER_INTENT for admin visibility and to drive the UI condition.
**Resolved:** 2026-04-21

---

### OQ-035 — Category for SV558, SV561, SV772
**Question:** Desktops or Workstations?
**Answer:** Desktops. All three tower PCs (SV558, SV561, SV772) are assigned to the Desktops category.
**Resolved:** 2026-04-21

---

### OQ-037 — Legacy products (no spec data) — carry forward or exclude?
**Question:** Are the 44 legacy products with no spec data included in the new site?
**Answer:** Carried forward as active inventory. Product detail pages for these products will not have a spec tab — the page renders without it.
**Resolved:** 2026-04-21

---

### OQ-038 — SN15 and SN17 mini-PCs — simultaneous or phased?
**Question:** Are SN15 and SN17 sold at the same time, or is SN15 being phased out?
**Answer:** Sold simultaneously as separate SKUs. Both remain active in the Mini PCs category — pre-configured SN15 alongside build-to-order SN17.
**Resolved:** 2026-04-21

---

### OQ-016 — Stock availability source of truth
**Question:** Is `available_stock` updated via sync/import, or does it need a real-time ERP API call?
**Answer:** Updated via sync/import. `available_stock` in the DB is the source of truth — no real-time API call required. Configurator reads from DB at render time.
**Resolved:** 2026-04-21

---

### OQ-017 — How often does product data change?
**Question:** Does product data change frequently enough to require on-demand ISR revalidation?
**Answer:** Product data changes rarely. Fixed ISR interval (hourly or daily) is sufficient — no on-demand webhook pipeline needed.
**Resolved:** 2026-04-21

---

### OQ-018 — What does "authorised for a category" mean for product visibility?
**Question:** Are products outside a reseller's authorised categories hidden from them, or just unpriced?
**Answer:** `RESELLER_CATEGORY` is for checkout routing only — not for filtering product visibility. Authenticated resellers have full access to all products regardless of category authorisation.
**Resolved:** 2026-04-21

---

### OQ-019 — Who edits content in Sanity?
**Question:** Internal marketing, agency, or developers only?
**Answer:** Internal marketing team. Sanity Studio will need user-friendly configuration — field labels, validation, and likely custom inputs. Not left as default.
**Resolved:** 2026-04-21

---

### OQ-020 — Does Sanity need separate environments?
**Question:** Single dataset or separate dev/staging/prod?
**Answer:** Single dataset. One Sanity project, one dataset shared across dev and production.
**Resolved:** 2026-04-21

---

### OQ-021 — Where is the site hosted?
**Question:** Vercel, Netlify, or other?
**Answer:** Vercel.
**Resolved:** 2026-04-21

---

### OQ-022 — Where does PostgreSQL live?
**Question:** Supabase, Railway, Neon, AWS RDS, or other?
**Answer:** Neon (serverless Postgres, Vercel-native). Good fit with the Vercel hosting decision.
**Resolved:** 2026-04-21

---

### OQ-A015 — Pricing on public pages
**Question:** Does pricing appear on public (unauthenticated) pages? How and where?
**Answer:** RRP (inc GST) is shown to all visitors on product grid cards — no login, no interaction required. DBP is not shown on the public site. Because RRP is static data, product listing pages can be statically rendered (SSG/ISR) with no client-side price fetch.
**Resolved:** 2026-04-20

---

### OQ-A005 — `os_compatibility` format
**Question:** What format does `SUPPORT_ASSET.os_compatibility` use?
**Answer:** Single slug string (e.g. `"win11"`). One record per OS version. The downloads page filters by exact slug match.
**Resolved:** 2026-04-20

---

### OQ-A002 — `system_code` purpose
**Question:** What system does `PRODUCT.system_code` come from? Does it need to be surfaced in the UI?
**Answer:** Legacy system code. Retained in the schema for potential future use or deletion — not surfaced in the UI, not used in import logic. Internal-only field.
**Resolved:** 2026-04-20

---

### OQ-A006 — Single-level category hierarchy
**Question:** Is the flat `PRODUCT_CATEGORY` hierarchy intentional, or are there sub-categories to accommodate?
**Answer:** Intentional. The complete category list is: Desktops, Workstations, Notebooks, Copilot+ PCs, Servers, Mini PCs, All-in-Ones, Resistance Gaming. One level only — no sub-categories in the new site.
**Resolved:** 2026-04-20

---

### OQ-A010 — Reseller handoff mechanic
**Question:** Does the user get redirected to the reseller's site, or does the user stay on Leader and the reseller gets notified?
**Answer:** Notification model. User completes their journey on the Leader order confirmation page. An automated email is sent to the assigned reseller with customer details and cart snapshot. Reseller contacts customer directly to finalise payment and collection. Redirect model was rejected — most resellers have no compatible web intake infrastructure.
**Resolved:** 2026-04-20 — see [Decision 008](../decision/008-reseller-handoff-model.md)

---

### OQ-A001 — Reseller auth / portal login
**Question:** Is reseller login handled by this site or externally?
**Answer:** The new website has no auth for resellers. The reseller portal is a separate external system at `web.leadersystems.com.au`. The site surfaces a link/redirect to it only.
**Note:** OQ-011 through OQ-014 reopen this question in the context of DBP pricing visibility. OQ-A001 may need revision.
**Resolved:** 2026-04-20

---

### OQ-A011 — Copilot+ PCs category overlap with Notebooks
**Question:** Several products appear under both Copilot+ PCs and Notebooks on the live site. How is this handled in the new site given the flat single-category schema?
**Answer:** Copilot+ PCs have their own designated section as a feature product category. They are not treated as a subset of Notebooks.
**Resolved:** 2026-04-20

---

### OQ-A012 — Resistance Gaming category
**Question:** Resistance Gaming appears in driver categories but not in main nav. In or out of new site?
**Answer:** Included for now but may be removed. Treat as provisional.
**Resolved:** 2026-04-20

---

### OQ-A013 — Public reseller finder
**Question:** Is the map/geo reseller finder (Google Maps, radius search) carried over to the new site?
**Answer:** No. The public reseller finder is removed. Reseller routing is handled automatically at checkout — the backend uses the user's location to find and route them to their nearest Leader reseller.
**Resolved:** 2026-04-20

---

### OQ-A014 — Cart purpose
**Question:** The live nav has a Cart but the business model is channel-only with no direct sales. What is the cart for?
**Answer:** End users browse and configure products, add to cart, then hit "Order Now". The checkout captures their product selections (including configurator customisations) and contact details, then routes them to their nearest reseller for payment and collection. No payment is processed on the Leader site.
**Resolved:** 2026-04-20

---

### OQ-A009 — Downloads auth / gating
**Question:** Are downloads login-gated? If so, who can access them and how?
**Answer:** Downloads are publicly accessible — no login required. Route is wrapped in a disabled middleware toggle so gating can be re-enabled without structural change. See [Decision 006](../decision/006-downloads-auth.md).
**Resolved:** 2026-04-20

---

### OQ-A008 — `selected_options` jsonb shape
**Question:** What structure does `PRODUCT_VARIANT.selected_options` use?
**Answer:** `{ group_slug: part_num }` — e.g. `{ "ram": "MEM-16G-DDR5", "storage": "SSD-512-NVME" }`. Keys are `OPTION_GROUP.slug`, values are `OPTION_ITEM.part_num`. See [Decision 005](../decision/005-selected-options-shape.md).
**Resolved:** 2026-04-20

---

### OQ-A007 — Reseller geo-routing algorithm
**Question:** How does checkout routing find the nearest reseller? What geo data does RESELLER need?
**Answer:** `lat` and `lng` added to RESELLER, geo-coded at import time. Browser geolocation with postcode fallback. Category-aware routing via RESELLER_CATEGORY. Haversine distance. Always routes — no cutoff. Multi-category carts use primary item's category. See [Decision 004](../decision/004-reseller-geo-routing.md).
**Note:** OQ-030 raises a follow-on question about whether the "no cutoff" behaviour is appropriate.
**Resolved:** 2026-04-20

---

### OQ-A016 — Cart storage and ORDER_INTENT schema
**Question:** Where is the cart stored? Does Leader record checkout data?
**Answer:** Cart is localStorage only — no DB table. An `ORDER_INTENT` record is written at checkout time capturing customer details, cart snapshot, assigned reseller, and status. Used for monthly analytics via an `/admin` dashboard on the same Next.js site, gated by NextAuth + Google OAuth.
**Note:** OQ-029 reopens the localStorage decision in the context of B2B multi-session buying behaviour.
**Resolved:** 2026-04-20 — see [Decision 003](../decision/003-cart-and-order-intent.md)
