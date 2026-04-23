# Schema: Product Catalogue

Covers the core product tables: categories, products, and images.

---

## Tables

### PRODUCT_CATEGORY

The top-level grouping for all products. Categories are **flat** — one level only, no sub-categories. The full list: Desktops, Workstations, Notebooks, Copilot+ PCs, Servers, Mini PCs, All-in-Ones, Resistance Gaming.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| name | string | Display name |
| slug | string | URL-safe identifier |

**Relationships:**
- One category contains many `PRODUCT` records
- One category has many `SUPPORT_ASSET` records (see [support-assets.md](support-assets.md))
- One category can appear in many `PRICING_TIER_RULE` records
- One category can be linked to many resellers via `RESELLER_CATEGORY`

---

### PRODUCT

The central table of the schema. Represents a single orderable or configurable product.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| category_id | uuid FK | → PRODUCT_CATEGORY |
| sku | string | Primary product identifier |
| name | string | Display name |
| system_code | string | Legacy system code — retained for future use or deletion; not surfaced in UI |
| is_configurable | boolean | If true, product uses the option/variant system |
| rrp_inc_gst | decimal | Retail price, GST-inclusive |
| dbp_ex_gst | decimal | Dealer/business price, ex-GST |
| specs | jsonb | Flexible product attributes (untyped) |
| is_active | boolean | Soft delete / visibility flag |
| created_at | timestamp | |

**Dual pricing:** All products carry both an RRP (consumer-facing, inc GST) and a DBP (reseller/business, ex GST). This reflects the AU market B2B+B2C split.

**Configurable products:** When `is_configurable = true`, the base price in this table is the starting price. The actual final price is computed from option deltas and stored in `PRODUCT_VARIANT`. See [configurator-logic.md](configurator-logic.md).

**`specs` jsonb:** Stores arbitrary key-value product specifications. The shape is not enforced at the database level — front-end rendering should treat this defensively.

**Relationships:**
- Belongs to one `PRODUCT_CATEGORY`
- Has many `PRODUCT_IMAGE` records
- Has many `OPTION_GROUP` records (configurable products only)
- Generates many `PRODUCT_VARIANT` records (configurable products only)
- Can be targeted by `PRICING_TIER_RULE` records

---

### PRODUCT_IMAGE

Stores one or more images per product.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| product_id | uuid FK | → PRODUCT |
| url | string | Hosted image URL |
| alt_text | string | Accessibility / SEO |
| context | string | Usage hint, e.g. `"hero"`, `"gallery"`, `"thumbnail"` |
| sort_order | int | Display ordering |
| is_primary | boolean | Identifies the default display image |

**`context` field:** Intended to let the front end select the right image for different display contexts without relying solely on sort order.

---

## Key Design Notes

- Categories are a single flat level — no subcategories. Eight categories total (see above).
- `system_code` is a legacy field — retained but not used in UI or import logic.
- There is no `USER`, `CART`, or `ORDER` table — this is a catalogue schema, not a full e-commerce schema ([OQ-001](../open-questions.md#oq-001)).
