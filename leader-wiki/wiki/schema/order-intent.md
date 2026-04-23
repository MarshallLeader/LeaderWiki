# Schema: ORDER_INTENT

Records each completed checkout submission for analytics and monthly internal review.

> This table does not exist in the original schema — added per [Decision 003](../decision/003-cart-and-order-intent.md).

---

## Table

| Field | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| created_at | timestamp | Record creation time (draft or submitted) |
| updated_at | timestamp | Tracks when status last changed |
| reseller_id | uuid FK nullable | → RESELLER — null if `draft` or `routing_failed` |
| customer_name | string nullable | Null in `draft` state |
| customer_email | string nullable | Null in `draft` state |
| customer_postcode | string nullable | Null in `draft` state |
| customer_phone | string nullable | Null in `draft` state |
| customer_address | text nullable | Null in `draft` state |
| state | string nullable | AU state code derived from postcode — null in `draft` state |
| items | jsonb | Cart snapshot — written at add-to-cart, updated on cart changes |
| total_rrp_inc_gst | decimal nullable | Sum of item RRPs — null in `draft` state |
| routing_distance_km | decimal nullable | Distance in km to assigned reseller — null if not yet routed |
| status | string | See status lifecycle below |

---

## Status Lifecycle

| Status | Set by | Meaning |
|--------|--------|---------|
| `draft` | System | Cart written to DB at add-to-cart — customer fields null, no reseller assigned |
| `submitted` | System | Checkout form submitted, routing in progress |
| `routed` | System | Reseller assigned and notified — `routing_distance_km` populated |
| `routing_failed` | System | No active reseller found for area / category |
| `completed` | Leader staff (admin UI) | Reseller confirmed the sale |
| `cancelled` | Leader staff (admin UI) | Order did not proceed |

**Distance threshold:** If `routing_distance_km > 50`, the order confirmation page shows a "contact Leader directly" message alongside the reseller details. The order is still `routed` — no separate status.

---

## `items` jsonb Structure

Array of objects, one per cart line:

```json
[
  {
    "sku": "SCU4-C1-U732P",
    "name": "LEADER AI Companion Copilot+ PC SCU4-C1",
    "quantity": 1,
    "variant_sku": "SCU4-C1-U732P-16G-512",
    "rrp_inc_gst": 2999.00
  }
]
```

- `variant_sku` is null for non-configurable products
- `rrp_inc_gst` is the price at the time of checkout — snapshot, not a live FK

---

## Reporting Queries

**Monthly volume:**
```sql
SELECT DATE_TRUNC('month', created_at) AS month, COUNT(*) AS checkouts
FROM order_intent
GROUP BY month ORDER BY month DESC;
```

**Status distribution:**
```sql
SELECT status, COUNT(*) FROM order_intent GROUP BY status;
```

**Top routed resellers:**
```sql
SELECT r.company_name, COUNT(*) AS referrals
FROM order_intent oi JOIN reseller r ON oi.reseller_id = r.id
WHERE oi.status IN ('routed', 'completed')
GROUP BY r.company_name ORDER BY referrals DESC;
```

**Geographic distribution:**
```sql
SELECT state, COUNT(*) FROM order_intent GROUP BY state ORDER BY count DESC;
```

---

## Relationships

- `reseller_id` → `RESELLER` (nullable — null when `routing_failed`)
- No FK to `PRODUCT` or `PRODUCT_VARIANT` — cart contents are a jsonb snapshot
