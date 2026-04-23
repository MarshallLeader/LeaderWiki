# Schema: Pricing

Covers the two tables that define tiered and volume-based pricing rules.

---

## Tables

### PRICING_TIER

A named pricing tier that can be assigned to resellers and referenced by pricing rules.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| name | string | Display name, e.g. `"Gold Reseller"` |
| code | string | Short code for internal reference, e.g. `"GOLD"` |
| description | text | Human-readable description |

Tiers are the top-level grouping. A reseller is assigned one tier, and that tier's rules determine what discounts they receive.

---

### PRICING_TIER_RULE

Defines a discount that applies when a reseller in a given tier purchases a specific product or category.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| pricing_tier_id | uuid FK | → PRICING_TIER |
| product_id | uuid FK | → PRODUCT (nullable?) |
| category_id | uuid FK | → PRODUCT_CATEGORY (nullable?) |
| discount_type | string | e.g. `"percentage"`, `"fixed"` — values not enforced by schema |
| discount_value | decimal | The discount amount or percentage |
| min_quantity | int | Minimum quantity required to activate this rule |

**Scope — product vs category:** A rule targets either a specific product or an entire category. Both FKs appear optional at the schema level — whether exactly one must be set is unresolved ([OQ-004](../open-questions.md#oq-004)).

**`discount_type`:** The schema uses a plain string with no enum constraint. Expected values are likely `"percentage"` and `"fixed"`, but this should be confirmed and validated at the application layer.

**Volume discounts:** `min_quantity` enables tiered volume pricing. A rule with `min_quantity = 10` only applies when 10 or more units are ordered.

---

## How Pricing Tiers Work

1. A `RESELLER` is assigned a `PRICING_TIER`
2. When a reseller views or quotes a product, the system looks up `PRICING_TIER_RULE` records matching their tier
3. Rules are matched by `product_id` (specific product) or `category_id` (all products in category)
4. If `min_quantity` is set, the rule only applies at or above that quantity
5. The applicable discount is applied to the base `PRODUCT.dbp_ex_gst` price

**Consumer pricing (RRP):** The `rrp_inc_gst` on `PRODUCT` and `OPTION_ITEM` is the public retail price. Pricing tier rules apply to the DBP (dealer/business price) path only.

---

## Key Design Notes

- Pricing tiers are reseller-facing — there is no consumer account or loyalty tier system.
- `discount_type` is unenforced at the DB level — application-level validation is required.
- The interaction between product-level and category-level rules (e.g. which takes precedence) is not defined in the schema and will need to be specified ([OQ-004](../open-questions.md#oq-004)).
