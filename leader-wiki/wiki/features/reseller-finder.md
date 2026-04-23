# Feature: Reseller Finder

## Status: Removed from new site

The public reseller finder (map-based, radius search) that exists on the live site is **not carried forward** to the new Leader site.

---

## Live Site (for reference)

The current `Where to Buy` page features:
- Address-based search with browser geolocation
- Google Maps API integration
- Radius filtering (5–100 km)
- Store detail cards: name, contact, hours, directions

## New Site Approach

Reseller discovery is handled **automatically at checkout**, not via a public-facing directory. When a user clicks "Order Now", the backend:

1. Determines the user's location (postcode or browser geolocation)
2. Queries the nearest active, category-authorised reseller
3. Routes the user directly to that reseller

Users are never shown a list of resellers or asked to choose. The routing is invisible to the end user.

See [checkout-flow.md](../site/checkout-flow.md) for the full flow.

---

## Schema Implications

The `RESELLER` table still exists and is used — but for internal routing logic, not a public finder UI. Key gap: the table currently has no lat/lng fields for geo-routing. See [OQ-007](../open-questions.md#oq-007).
