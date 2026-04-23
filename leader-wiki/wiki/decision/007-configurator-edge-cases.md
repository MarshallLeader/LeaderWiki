# Decision 007 — Configurator Edge Case Handling

**Date:** 2026-04-20
**Status:** Decided

---

## Context

The configurator has several edge cases arising from the schema design that need explicit handling decisions before implementation. These cover stock display, optional group representation, invalid combinations, and default selection conflicts.

---

## Decisions

### 1. Out of stock option items — allow with warning

When `OPTION_ITEM.available_stock = 0`, the item remains visible and selectable. A visible "Out of Stock" warning is shown on the item. The user can still select it and add to cart (backorder-style intent).

**Rationale:** Hiding removes product awareness. Disabling blocks legitimate intent. Allowing with a warning gives users full information and lets them proceed if they choose.

**Implementation note:** The warning must also be surfaced clearly at the add-to-cart step so the user understands the item may not be immediately available.

---

### 2. Optional group with no selection — explicit null in `selected_options`

When `OPTION_GROUP.is_required = false` and the user makes no selection, the group's key is included in `selected_options` with a `null` value:

```json
{ "ram": "MEM-16G-DDR5", "storage": null }
```

**Rationale:** A missing key and a null value behave differently in jsonb equality matching. Explicit null makes the intent unambiguous and ensures consistent variant lookup behaviour.

**Constraint:** `PRODUCT_VARIANT.selected_options` records for products with optional groups must also use `null` for unselected groups — not a missing key.

---

### 3. Invalid combinations — block during selection

The front end loads all active `PRODUCT_VARIANT.selected_options` records on page load. As the user selects options, any item that would result in no valid variant is **disabled in real time** — the user cannot reach an invalid combination.

**Rationale:** Failing at lookup (add-to-cart time) is a worse UX. Blocking during selection prevents the error state entirely.

**Implementation note:**
- On page load: fetch all `selected_options` from active variants for the product
- On each option change: compute which remaining options still lead to at least one valid variant
- Disable items with no valid path forward
- This requires an efficient front-end intersection algorithm — for products with many options, consider pre-computing valid option sets server-side

---

### 4. Multiple defaults in one group — validate at import + sort_order fallback

**At import time:** If more than one `OPTION_ITEM` has `is_default = true` within the same `OPTION_GROUP`, the import is flagged as a data error and rejected. Clean data is enforced at the source.

**In the front end:** Defensively, if multiple defaults are present (data slipped through), the item with the lowest `sort_order` is selected. Silent recovery, no crash.

**Rationale:** Validation at import catches the problem before it reaches users. The front-end fallback ensures the configurator never breaks even if bad data exists.

---

## Summary

| Edge case | Decision |
|-----------|----------|
| Out of stock item | Show with warning — selectable |
| Optional group unselected | Explicit `null` in `selected_options` |
| No matching variant | Block during selection using pre-loaded valid combinations |
| Multiple defaults in group | Reject at import + lowest `sort_order` fallback in front end |
