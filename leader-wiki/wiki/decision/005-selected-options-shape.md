# Decision 005 — `selected_options` jsonb Shape

**Date:** 2026-04-20
**Status:** Decided

---

## Context

`PRODUCT_VARIANT.selected_options` is a jsonb field that encodes which `OPTION_ITEM` was chosen for each `OPTION_GROUP` in a configurable product. The agreed shape determines how the configurator constructs the payload, how the API matches it to a variant record, and how the cart stores the configuration.

---

## Decision

**Use `{ group_slug: part_num }` — human-readable string keys.**

```json
{ "ram": "MEM-16G-DDR5", "storage": "SSD-512-NVME" }
```

- **Key:** `OPTION_GROUP.slug` — e.g. `"ram"`, `"storage"`, `"cpu"`
- **Value:** `OPTION_ITEM.part_num` — e.g. `"MEM-16G-DDR5"`, `"SSD-512-NVME"`

---

## Rationale

- Slugs and part numbers are stable, human-readable identifiers — easy to debug and verify
- UUIDs offer no integrity advantage in jsonb (no FK enforcement regardless)
- The front end constructs this naturally as the user selects options — no translation step needed
- Matching a user's selection to a `PRODUCT_VARIANT` record is a straightforward jsonb equality query

---

## Usage

### Configurator → cart (front end)
As the user selects options, the front end builds the object incrementally:
```js
{ ram: "MEM-16G-DDR5", storage: "SSD-512-NVME" }
```

### Cart → variant lookup (API)
At checkout, match the cart's selected_options to a PRODUCT_VARIANT:
```sql
SELECT * FROM product_variant
WHERE product_id = $productId
AND selected_options = $selectedOptions::jsonb
AND is_active = true;
```

### Cart snapshot in ORDER_INTENT
The `items` jsonb in `ORDER_INTENT` includes `variant_sku` — the matched variant's SKU — not the raw `selected_options` object. The options object is only used during the matching step.

---

## Constraints

- `OPTION_GROUP.slug` values must be unique within a product
- `OPTION_ITEM.part_num` values must be unique within an option group
- Both must be treated as stable identifiers — changing a slug or part number after variants are generated will break matching
