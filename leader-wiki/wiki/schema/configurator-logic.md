# Schema: Configurator Logic

Covers the three tables that power the product configurator: option groups, option items, and pre-computed variants.

Only applies to products where `PRODUCT.is_configurable = true`.

---

## Tables

### OPTION_GROUP

Represents a single configurable dimension of a product — e.g. "RAM", "Storage", "CPU".

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| product_id | uuid FK | → PRODUCT |
| name | string | Display label, e.g. `"RAM"` |
| slug | string | URL/code-safe identifier, e.g. `"ram"` |
| sort_order | int | Controls display order of option groups |
| is_required | boolean | If true, user must select an item from this group |

Each configurable product has one or more option groups. Groups with `is_required = false` are optional upgrades or add-ons.

---

### OPTION_ITEM

A single selectable choice within an option group — e.g. "16GB" within the "RAM" group.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| option_group_id | uuid FK | → OPTION_GROUP |
| part_num | string | Component part number |
| name | string | Display label, e.g. `"16GB DDR5"` |
| is_default | boolean | Pre-selected option for this group |
| available_stock | int | Stock tracked at component level |
| dbp_delta_ex_gst | decimal | Price adjustment for dealers, ex-GST |
| rrp_delta_inc_gst | decimal | Price adjustment for consumers, inc-GST |
| is_active | boolean | Soft delete / availability flag |

**Delta pricing:** Option prices are offsets from the base product price, not absolute prices. A delta of `0` means no price change. Negative deltas are possible (e.g. downgrade option).

**Stock at component level:** `available_stock` is on the option item, not the variant. This means stock is tracked per component — a single RAM module's stock affects all variants that include it.

---

### PRODUCT_VARIANT

A pre-computed record representing one specific combination of options for a configurable product.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| product_id | uuid FK | → PRODUCT |
| sku | string | Unique identifier for this combination |
| selected_options | jsonb | The option combination — shape TBC, see [OQ-003](../open-questions.md#oq-003) |
| final_dbp_ex_gst | decimal | Pre-computed dealer price for this combination |
| final_rrp_inc_gst | decimal | Pre-computed retail price for this combination |
| is_active | boolean | |
| created_at | timestamp | |

**Pre-computation:** Rather than summing deltas at query time, final prices are stored on the variant. This simplifies pricing lookups but means variants must be regenerated when base prices or deltas change.

**`selected_options` jsonb:** Structure decided in [Decision 005](../decision/005-selected-options-shape.md). Keys are `OPTION_GROUP.slug`, values are `OPTION_ITEM.part_num`:
```json
{ "ram": "MEM-16G-DDR5", "storage": "SSD-512-NVME" }
```

---

## How the Configurator Works

1. User lands on a configurable product page
2. Front end loads all `OPTION_GROUP` + `OPTION_ITEM` records for the product
3. Defaults (`is_default = true`) are pre-selected
4. As user selects options, the UI sums deltas against the base `PRODUCT.rrp_inc_gst` / `dbp_ex_gst` to show a live price
5. On confirmation, the selected combination is matched to a `PRODUCT_VARIANT` record (by `selected_options`) to get the canonical SKU and final price
6. Stock availability is checked via `OPTION_ITEM.available_stock` for each selected item

---

## Key Design Notes

- Stock is not tracked at the variant level — it's at the component (`OPTION_ITEM`) level.
- Variants are pre-computed, not generated on the fly — this is a **materialised combinations** approach.
- The `selected_options` jsonb shape is `{ group_slug: part_num }` — see [Decision 005](../decision/005-selected-options-shape.md).

---

## Live Data: Option Group Types

Observed from live configurable products (SS45, SV558, SV561, SV772, SN17-i5, SN17-i7). See [[site/products-current]].

### Core Component Groups
These map directly to system components and must be selected for the build to be valid. `is_required = true`.

| Group name (live) | Slug (suggested) | Notes |
|---|---|---|
| Memory | `memory` | UDIMM for desktops, SODIMM for mini-PCs |
| SSD / M.2 NVMe SSD / 3.5" HDD - SATA | `storage` | Label varies; slug should be consistent |
| CPU | `cpu` | Some products have only one CPU option (no real choice) |
| Mainboard | `mainboard` | Single option on all observed products |
| Case | `case` | Single option — primarily a stock-tracking record |
| Power Supply - Additional | `psu` | Single option |
| Barebone Chassis | `barebone` | Mini-PC only; replaces Case + Mainboard + PSU |
| Operating System | `os` | Required; includes "NONE" (no OS) option on mini-PCs |

### Service Groups
`is_required = true`. Warranty always has a default option.

| Group name (live) | Slug (suggested) | Notes |
|---|---|---|
| Warranty | `warranty` | Corporate products default to premium (3yr 4hr); cheaper tiers have **negative deltas** |

### Optional Add-On Groups
`is_required = false`. All items in these groups have positive (or zero) deltas — no base included in system price.

| Group name (live) | Slug (suggested) | Notes |
|---|---|---|
| Keyboard & Mouse | `keyboard-mouse` | Desktop products; includes Logitech and Gigabyte options |
| Microsoft Office | `office` | M365 Personal or Family subscriptions |
| Security/Antivirus Software | `antivirus` | Kaspersky products |
| Monitor | `monitor` | Leader-branded 23.8" VA only |
| ODD | `odd` | ASUS internal 24x DVD writer |
| Cables | `cables` | AU power cable variants |

**Schema implication:** Optional add-on groups need `is_required = false` on `OPTION_GROUP`. The configurator must support the concept of "not selected" — Decision 007 confirms this uses an explicit `null` in `selected_options`.

### Metadata Groups (not user-facing)
These appear in import sheets but are not customer-selectable. They should not be imported as `OPTION_GROUP` records — their values are part of the system's build metadata.

| Group name (live) | Notes |
|---|---|
| Serial | Auto-assigned at build time; not configurable |
| System Code / Stock Code | Internal classification; maps to `PRODUCT.system_code` |

---

## Live Data: Delta Pricing Patterns

From live configuration data:

**Downgrade options (negative delta):** Warranty and OS groups both support negative-delta items. On corporate/mini-PC products, the default warranty is the *most expensive* tier (3yr 4hr corporate onsite). Cheaper warranty tiers appear as negative deltas (e.g. -$154 DBP for 1yr). The same applies to OS: "No OS" on SN17 mini-PCs is -$218 DBP ex GST.

**Zero-delta default:** The base/default option for each required group always has `dbp_delta_ex_gst = 0` and `rrp_delta_inc_gst = 0`. The product's `PRODUCT.dbp_ex_gst` is the total price when all groups are at their default (zero-delta) selections.

**Multiple zero-delta options:** The SN17-i5 has two zero-delta SSD options (Acer MA200 512GB and Acer FA100 512GB — both at $0). Both are valid defaults. See Decision 007: if multiple `is_default = true` items exist, import should reject; the frontend falls back to the lowest `sort_order`.

**RRP/DBP delta mismatch:** Many options have different absolute delta values in DBP (ex GST) vs RRP (inc GST). This is not simply a 10% GST conversion — it reflects separate wholesale and retail margin adjustments. Both values must be stored and used in their respective pricing contexts.

---

## Live Data: EOL Items

Several items in the SV561 storage group are prefixed `"EOL ->"` in their product name (e.g. `"EOL -> Crucial P3 1TB Gen3 NVMe SSD"`). These items have zero stock (`available_stock = 0`).

**Import rule:** EOL items should be imported as `is_active = false` with `available_stock = 0`. The front end will apply the Decision 007 "out of stock" behaviour (show with warning, still selectable) — but for EOL items specifically, the recommendation is to not show them at all or show them as "discontinued". This requires a decision. See [[open-questions#oq-034]].

**Note:** The SV561 default SSD (`Crucial P3 1TB Gen3`) is itself an EOL item with 0 stock. This means the product's default option is unavailable. The import pipeline must either update the default to a non-EOL item or flag the product for manual review.
