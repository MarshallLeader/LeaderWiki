# Decision 001 — Sanity for Marketing Content

**Date:** 2026-04-20
**Status:** Decided

---

## Context

The new site needs a content layer for marketing-owned pages (homepage, Copilot+ feature section) and a product data layer for everything structured (products, pricing, configurator, resellers, support assets). We needed to decide where the boundary sits and whether a CMS is warranted.

**Constraints that shaped this decision:**
- Site is developer-managed — no non-technical editors require a CMS UI
- About page scrubbed from new site
- PDF catalogue scrubbed from new site
- Product descriptions / marketing copy lives with the product record in the DB (managed by the catalogue team)
- No category landing pages — product marketing lives on individual product detail pages only

---

## Decision

**Use Sanity as the CMS, but scope it narrowly to the homepage and Copilot+ feature section.**

Sanity is kept not because it is needed today, but to avoid retrofitting it later as the site grows. The infrastructure is set up from the start.

---

## Content Split

### Sanity — marketing/presentation layer

| Content | Notes |
|---------|-------|
| Homepage hero | Copy, images, CTAs |
| Copilot+ feature section | Curated presentation framing — product data still comes from DB |
| Future marketing content | Promotions, news, announcements if/when needed |

### Product DB — structured data layer

| Content | Notes |
|---------|-------|
| Product listings | All fields including marketing copy / descriptions |
| Product detail pages | All copy and specs come from the product record |
| Pricing, configurator options | Fully DB-driven |
| Reseller data | Fully DB-driven |
| Support assets | Fully DB-driven |
| Order intent records | Fully DB-driven |

---

## Page Architecture

| Page | Data source |
|------|-------------|
| Homepage | Sanity |
| Copilot+ feature section | Sanity (framing) + DB (product data) |
| Product listing pages | DB only |
| Product detail pages | DB only |
| Support / Downloads | DB only |
| Checkout / Admin | DB only |

No page mixes Sanity editorial content and DB content except the Copilot+ feature section, which uses Sanity for the surrounding presentation and DB for the actual product records it showcases.

---

## Consequences

- Sanity project must be set up and GROQ/API access configured in the Next.js app
- Homepage and Copilot+ section are built as Sanity-driven components
- All other pages are pure DB queries — no CMS dependency
- If the team later wants to add a blog, news feed, or promotional banners, Sanity is already in place
