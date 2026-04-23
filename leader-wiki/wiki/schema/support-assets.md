# Schema: Support Assets

Covers the `SUPPORT_ASSET` table, which backs the Support / Downloads section of the site.

---

## Table

### SUPPORT_ASSET

Represents a downloadable file — driver, firmware, manual, or utility — associated with a product category.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| category_id | uuid FK | → PRODUCT_CATEGORY |
| title | string | Display name of the asset |
| asset_type | string | e.g. `"driver"`, `"firmware"`, `"manual"`, `"utility"` — unenforced |
| version | string | Version string, e.g. `"2.1.0"` |
| file_url | string | Direct URL to the hosted file |
| os_compatibility | string | OS slug, e.g. `"win11"` — one record per OS version; filtered by exact match |
| released_at | timestamp | Used for sorting latest vs older versions |
| is_active | boolean | Controls visibility on the downloads page |

---

## Design Decisions

**Category-scoped, not product-scoped:** Assets are linked to a `PRODUCT_CATEGORY`, not individual products. A driver for the "Workstations" category applies to all workstation products. This reduces duplication but means you cannot have a driver for only one specific product within a category without creating a sub-category.

**`asset_type` is unenforced:** The schema uses a plain string. Application-level validation or an agreed enum is required to keep filtering consistent. Expected values: `driver`, `firmware`, `manual`, `utility`.

**`os_compatibility` is a single slug:** e.g. `"win11"`. If a driver supports multiple OS versions, create one record per version. The downloads UI filters by exact slug match.

**`released_at` for versioning:** Multiple versions of the same asset can coexist. The UI should default to showing the most recent (`released_at DESC`) and allow users to access older versions if needed.

---

## How the Downloads Page Works

1. User navigates to Support / Downloads
2. User selects a product category
3. Assets are filtered by `category_id` and `is_active = true`
4. User optionally filters by `asset_type` (e.g. "Drivers only") and/or OS
5. Results are sorted by `released_at DESC` to surface the latest version first
6. User clicks `file_url` to download

---

## Key Design Notes

- No per-product asset scoping — assets are category-wide.
- Both `asset_type` and `os_compatibility` use plain strings with no DB-level constraint — requires application-layer enforcement.
- Map-based or product-serial-based driver lookup is not supported by this schema.
