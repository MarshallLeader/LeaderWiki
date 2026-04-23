# Feature: Support & Downloads

---

## Overview

The Support page provides customers with access to drivers, firmware, manuals, and utilities for their Leader devices. Downloads are **login-gated** on both the current and new site.

An external support ticket system handles warranty and service requests at `support.leader-online.com.au`.

---

## Driver Categories (live site)

Downloads are organised by product category, mirroring the `SUPPORT_ASSET.category_id` FK in the schema:

- All In One
- Corporate PC / NUC
- Desktops
- Notebooks
- Tablets
- PC on Stick
- Small Form Factor
- Resistance Gaming

Note: these driver categories are broader than the main nav categories — they include types (e.g. "Small Form Factor", "Desktops") not present in the product mega-menu.

---

## Auth / Login Gate

Downloads are **publicly accessible** on the new site — no login required. The route is wrapped in a disabled auth middleware so gating can be re-enabled in future without a structural change. See [Decision 006](../decision/006-downloads-auth.md).

---

## Contact / Support Form

The live site surfaces a contact form with the following fields:
- Department (Sales / Service Support)
- Name
- Email
- Device Model
- Serial Number
- Post Code
- Comments

This form exists on both the homepage and the Support page.

---

## Schema Backing

See [support-assets.md](../schema/support-assets.md) for the full `SUPPORT_ASSET` table documentation.

Key points:
- Assets are linked to `PRODUCT_CATEGORY`, not individual products
- `asset_type` and `os_compatibility` are unenforced plain strings
- [OQ-005](../open-questions.md#oq-005) — `os_compatibility` format unresolved

---

## Service Network

260+ authorised service agents across Australia handle physical warranty and repair work. These are distinct from the 1,000+ sales resellers.
