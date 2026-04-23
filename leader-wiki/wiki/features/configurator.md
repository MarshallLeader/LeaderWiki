# Feature: Configurator

Allows users to customise configurable products by selecting options (RAM, storage, CPU etc.) before adding to cart. Only applies to products where `PRODUCT.is_configurable = true`.

---

## Data Flow

1. **Page load** — fetch product, all `OPTION_GROUP` + `OPTION_ITEM` records, and all active `PRODUCT_VARIANT.selected_options` for this product
2. **Pre-select defaults** — select the `OPTION_ITEM` with `is_default = true` per group (lowest `sort_order` wins if multiple)
3. **Live price preview** — sum `OPTION_ITEM.rrp_delta_inc_gst` values against `PRODUCT.rrp_inc_gst` as user changes selections
4. **Block invalid combinations** — after each selection, disable any remaining items that lead to no valid variant
5. **Add to cart** — construct `selected_options` object, look up matching `PRODUCT_VARIANT`, store variant SKU + final price in localStorage
6. **Checkout** — variant SKU and `rrp_delta` snapshot included in `ORDER_INTENT.items`

---

## `selected_options` Shape

Keys are `OPTION_GROUP.slug`, values are `OPTION_ITEM.part_num`. Optional groups with no selection use explicit `null`.

```json
{ "ram": "MEM-16G-DDR5", "storage": "SSD-512-NVME", "warranty": null }
```

See [Decision 005](../decision/005-selected-options-shape.md).

---

## Pricing

- **Display price** — `PRODUCT.rrp_inc_gst` + sum of selected `rrp_delta_inc_gst` values (live preview only)
- **Authoritative price** — `PRODUCT_VARIANT.final_rrp_inc_gst` (used at add-to-cart and in ORDER_INTENT)
- If the two differ (e.g. base price changed after variants were generated), the variant's final price takes precedence

---

## Edge Case Handling

See [Decision 007](../decision/007-configurator-edge-cases.md) for full rationale.

| Scenario | Behaviour |
|----------|-----------|
| `available_stock = 0` | Item shown with "Out of Stock" warning — still selectable |
| Optional group, no selection | Key included with `null` value in `selected_options` |
| Combination has no variant | Blocked in real time — invalid items disabled as user selects |
| Multiple `is_default = true` in one group | Lowest `sort_order` selected; flagged as error at import |
| `is_active = false` on default item | Fall back to next available item in the group |
| All items in required group unavailable | Product treated as unconfigurable — guard at product level |
| Negative total price | Price floor enforced — cannot go below $0 |

---

## Catalogue Filters

The product catalogue has a sidebar filter panel. These are browse/display filters, not configurator options — they operate on base product records, not variants.

| Filter | Values |
|--------|--------|
| Max Price | Slider: $500 – $5,000 |
| RAM | All / 4GB / 8GB / 16GB |
| CPU Series | All / Core i3 / Core i5 / Core i7 / Core Ultra / Celeron |
| Graphics | All / RTX 4050 / RTX 4060 / RTX 4070 / Integrated |

These match on the product's base (default) configuration, not variants.

---

## Product Card Elements

Each card in the catalogue displays:
- Product image
- Compare toggle (adds product to side-by-side comparison)
- SKU code
- Product name
- RRP (inc. GST)
- 4 key spec highlights
- **Customise** button (opens product detail page)
- **Add to Cart** button (adds base configuration without customising)

The Compare toggle also appears on the product detail page.

---

## Example Customisation Deltas (SCE4-B1-C4P)

From the concept prototype — illustrates the price delta pattern:

| Option Group | Choice | Delta |
|---|---|---|
| RAM | 16GB DDR5 | base |
| RAM | 32GB DDR5 | +$200 |
| RAM | 64GB DDR5 | +$500 |
| Storage | 512GB NVMe SSD | base |
| Storage | 1TB NVMe SSD | +$150 |
| Storage | 2TB NVMe SSD | +$350 |
| OS | Windows 11 Home | base |
| OS | Windows 11 Professional | (delta TBC — listed as a choice, no price shown) |

> These are illustrative only. Authoritative deltas live in `OPTION_ITEM.rrp_delta_inc_gst`.

---

## Product Detail Page Structure

The product detail page has two content tabs below the configurator panel:
- **Product Details** — marketing content sections (see below)
- **Technical Specification** — structured spec table

### Technical Specification Fields (example: SCE4-B1-C4P)
Processor, Memory, Storage, Graphics, Display (size + panel + resolution), Ports (enumerated), Card Reader, Connectivity (Wi-Fi + BT), Battery (hours + spec), Weight, Dimensions, OS, Warranty.

### Product Detail Marketing Sections (5 sections)
1. Hero tagline block
2. Performance block (processor & memory highlights)
3. Display quality block (panel specs)
4. Warranty & production block (onsite warranty, local assembly, burn-in testing)
5. "The Leader Advantage" block (Nationwide Support, Local Expertise, Rapid Deployment)

---

## Schema Reference

- [Configurator Logic](../schema/configurator-logic.md) — OPTION_GROUP, OPTION_ITEM, PRODUCT_VARIANT
- [Decision 005](../decision/005-selected-options-shape.md) — `selected_options` jsonb shape
- [Decision 007](../decision/007-configurator-edge-cases.md) — edge case handling
