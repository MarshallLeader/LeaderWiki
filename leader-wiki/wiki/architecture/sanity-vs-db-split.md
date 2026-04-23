# Architecture: Sanity vs DB Split

The site has two data sources. Understanding which content lives where determines how every page is built.

See [Decision 001](../decision/001-sanity-for-content.md) for the full rationale.

---

## Rule of Thumb

> **If marketing owns it → Sanity. If the catalogue/ops team owns it → DB.**

---

## Split at a Glance

| Content | Source |
|---------|--------|
| Homepage hero | Sanity |
| Copilot+ feature section framing | Sanity |
| Future promotions / news | Sanity |
| Product names, specs, descriptions | DB |
| Product images | DB (`PRODUCT_IMAGE`) |
| Pricing | DB |
| Configurator options | DB |
| Reseller data | DB |
| Support assets / downloads | DB |
| Order intent records | DB |

---

## Page Data Sources

| Page | Source(s) |
|------|-----------|
| `/` (Homepage) | Sanity |
| `/copilot-plus` (Feature section) | Sanity + DB |
| `/products/[category]` (Listing) | DB |
| `/products/[category]/[slug]` (Detail) | DB |
| `/support` | DB |
| `/checkout` | DB |
| `/admin/*` | DB |

---

## Copilot+ Feature Section — Mixed Source

This is the only page that combines both sources:

- **Sanity** provides: hero copy, intro text, section layout/ordering, editorial framing
- **DB** provides: the actual product records surfaced in the feature section (queried by category)

The Sanity document for this section references product SKUs or category slugs. The Next.js page fetches both in parallel at build/request time and merges them.

---

## Next.js Data Fetching Pattern

- **Sanity pages** → `sanityClient.fetch()` with GROQ at build time (SSG) or request time (SSR)
- **DB pages** → direct DB query via API route or server component
- **Mixed pages** → parallel fetch from both, merged in the server component before render
