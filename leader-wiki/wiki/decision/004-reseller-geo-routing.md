# Decision 004 — Reseller Geo-routing

**Date:** 2026-04-20
**Status:** Decided

---

## Context

At checkout, the user clicks "Order Now" and the backend must automatically route them to their nearest authorised reseller. No manual reseller selection is presented to the user. We needed to decide how location is determined, how routing works, and how edge cases are handled.

---

## Decisions

### 1. User location — browser geolocation with postcode fallback

The system attempts to get the user's precise coordinates via the browser Geolocation API. If the user denies permission or geolocation fails, the postcode collected in the checkout form is used instead.

**Postcode → coordinates:** A static Australian postcode-to-lat/lng lookup dataset (not a live API call) converts the postcode to approximate coordinates. This avoids a runtime dependency on a geocoding API at checkout time.

### 2. Routing is category-aware

Only resellers authorised for the relevant product category (via `RESELLER_CATEGORY`) are considered. This ensures users are routed to a reseller who actually sells what they're buying.

**Multi-category carts:** If the cart contains products from more than one category, routing is determined by the **first/primary item** in the cart. Authorisation for additional categories is not checked.

### 3. Always route — no dead ends

The nearest authorised reseller is selected regardless of distance. There is no maximum radius cutoff. Every checkout always produces a routed reseller.

**Edge case — no authorised reseller for the category:** If no active reseller exists for the cart's primary category, fall back to the nearest active reseller regardless of category authorisation.

**Distance threshold — buyer-facing fallback:** If the nearest reseller is >50km from the buyer, the order confirmation page shows a "contact Leader directly" message alongside the reseller details. The order is still `routed` — the threshold does not change the routing outcome or the ORDER_INTENT status. `routing_distance_km` is stored on the ORDER_INTENT record for admin visibility and to drive this UI condition.

### 4. Distance calculation — Haversine formula

Distance between the user and each candidate reseller is calculated using the Haversine formula (great-circle distance from lat/lng coordinates). This runs in the backend at checkout time against the set of active, category-authorised resellers.

PostgreSQL supports this natively or via a lightweight helper function — no PostGIS extension required for this use case.

---

## Schema Change — RESELLER table

Two fields added to `RESELLER`:

| Field | Type | Notes |
|-------|------|-------|
| lat | decimal | Latitude — geo-coded at reseller import time |
| lng | decimal | Longitude — geo-coded at reseller import time |

Geo-coding is performed once at import, not at query time. If a reseller's address changes, lat/lng must be re-coded.

---

## Routing Algorithm

```
1. Get user coordinates
   → Try browser Geolocation API
   → On failure/denial: look up postcode in static AU postcode dataset

2. Identify primary category
   → First item in cart → PRODUCT.category_id

3. Find candidate resellers
   → RESELLER WHERE is_active = true
   → JOIN RESELLER_CATEGORY WHERE category_id = primary_category_id

4. Calculate distance
   → Haversine(user_lat, user_lng, reseller.lat, reseller.lng) for each candidate

5. Select nearest
   → ORDER BY distance ASC LIMIT 1

6. Fallback (no category-authorised reseller found)
   → Repeat steps 3–5 without the RESELLER_CATEGORY filter

7. Write ORDER_INTENT
   → reseller_id = selected reseller
   → routing_distance_km = calculated distance
   → status = 'routed'

8. Notify reseller by email

9. Show confirmation page
   → If routing_distance_km > 50: show "contact Leader directly" message
```

---

## Consequences

- `RESELLER` table needs `lat` and `lng` fields added
- Reseller import process must include a geo-coding step
- A static AU postcode dataset must be bundled or stored for the postcode fallback
- The checkout API endpoint must handle the geolocation → postcode fallback gracefully
- Multi-category cart routing is intentionally simplified — primary item wins
