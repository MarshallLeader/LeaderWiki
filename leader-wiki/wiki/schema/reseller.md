# Schema: Resellers

Covers the two tables that support checkout geo-routing.

> **Note:** The public reseller finder has been removed from the new site. These tables exist to power **automatic reseller routing at checkout** — not a public directory. See [Decision 004](../decision/004-reseller-geo-routing.md).

---

## Tables

### RESELLER

Represents an authorised reseller of Leader Computers products.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| pricing_tier_id | uuid FK | → PRICING_TIER |
| company_name | string | Display name |
| slug | string | URL-safe identifier |
| contact_email | string | Contact email |
| phone | string | Contact phone |
| address | text | Full address (unstructured) |
| region | string | Broad region, e.g. `"Victoria"` |
| state | string | AU state code, e.g. `"VIC"` |
| lat | decimal | Latitude — geo-coded at import time |
| lng | decimal | Longitude — geo-coded at import time |
| is_active | boolean | Controls whether reseller is included in routing |

> **`lat` and `lng`** are not in the original schema — added per [Decision 004](../decision/004-reseller-geo-routing.md). Geo-coding is performed at import time. If a reseller's address changes, these must be re-coded.

**`region` vs `state`:** `state` is a short AU state code used for filtering and reporting. `region` may be a finer-grained display label.

**Pricing tier link:** Each reseller is assigned a `PRICING_TIER` for the reseller portal pricing system. Not used in checkout geo-routing.

---

### RESELLER_CATEGORY

A junction table recording which product categories each reseller is authorised to sell.

| Field | Type | Notes |
|-------|------|-------|
| reseller_id | uuid FK | → RESELLER |
| category_id | uuid FK | → PRODUCT_CATEGORY |

Many-to-many. Used by the checkout routing algorithm to filter resellers to those authorised for the cart's primary product category.

---

## How Checkout Geo-routing Works

1. User submits checkout form — location determined via browser geolocation or postcode fallback
2. Primary category identified from the first item in the cart
3. Query `RESELLER` joined to `RESELLER_CATEGORY` filtered by `is_active = true` and primary `category_id`
4. Haversine distance calculated from user coordinates to each candidate reseller's `lat`/`lng`
5. Nearest reseller selected — no distance cutoff, always produces a result
6. If no category-authorised reseller exists, fallback to nearest active reseller regardless of category
7. `ORDER_INTENT` written with `reseller_id` and status `routed`
8. User redirected to reseller

See [Decision 004](../decision/004-reseller-geo-routing.md) for full algorithm and rationale.

---

## Key Design Notes

- No public-facing reseller directory — routing is internal and automatic.
- The reseller portal (`web.leadersystems.com.au`) is an external system — the site links to it only.
- `lat`/`lng` must be populated at import time — routing breaks for any reseller missing coordinates.
- Multi-category carts route on the primary (first) item's category only.
