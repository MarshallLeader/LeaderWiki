# Decision 003 — Cart Storage & Order Intent Schema

**Date:** 2026-04-20
**Status:** Decided

---

## Context

The new Leader site uses a browse → configure → cart → "Order Now" → reseller routing flow. No payment is processed on-site. We needed to decide:

1. Where the cart is stored
2. Whether Leader records checkout data, and in what form
3. Where the analytics dashboard lives and who can access it

---

## Decisions


### 1. Cart is server-persisted as a `draft` ORDER_INTENT

When a user adds a product to cart, a `draft` ORDER_INTENT record is written to the database. The cart lives in `items` (jsonb) on that record. Customer fields are null in draft state. On checkout submission, the record is promoted to `submitted` and customer fields are populated.

**Rationale:** Leader sells configurable B2B products. Buyers may spend significant time building a workstation, involve an IT manager, or return the next day. localStorage would lose the cart on browser close. A draft ORDER_INTENT record persists the cart at no meaningful schema cost — the table already exists, and `draft` is just a new initial status.

**Supersedes:** The original localStorage-only decision (2026-04-20), which assumed no server-side cart was needed.

### 2. ORDER_INTENT table records each completed checkout

At the point the user submits the checkout form and is routed to a reseller, an `ORDER_INTENT` record is written to the database. This is the system of record for analytics and monthly staff reviews.

See [order-intent.md](../schema/order-intent.md) for the full table definition.

**What is captured:**
- Customer contact details (name, email, phone, postcode, address)
- State (derived from postcode, for geo reporting)
- Cart contents snapshot (jsonb — product SKU, name, quantity, variant, RRP)
- Total RRP inc GST
- Assigned reseller (FK to RESELLER, nullable if routing failed)
- Status (see below)
- Timestamps

**Items stored as jsonb snapshot:** Because the cart is session-only and product data may change over time, cart contents are snapshotted into a jsonb field at checkout time. This keeps the record self-contained and historically accurate without FK dependencies.

### 3. Status lifecycle for monthly staff review

| Status | Meaning |
|--------|---------|
| `submitted` | Checkout form submitted, routing attempted |
| `routed` | Successfully matched and redirected to a reseller |
| `routing_failed` | No active reseller found for area / category |
| `completed` | Reseller confirmed the sale (manually logged by Leader staff) |
| `cancelled` | Order did not proceed (manually logged) |

Staff can review the distribution of statuses monthly to understand where in the checkout funnel volume is concentrated and where drop-off occurs.

### 4. Admin dashboard as an `/admin` route on the same Next.js site

The analytics dashboard is an internal-only section of the same Next.js application, accessed at `/admin/dashboard`. It is not a separate tool or service.

**Auth:** NextAuth with Google OAuth. Assumes Leader staff use Google Workspace accounts. Only whitelisted Google accounts (or a specific Google Workspace domain) can access `/admin`.

**Rationale:** A single deployment is simpler to maintain. The dashboard queries the same database directly — no data pipeline, no separate service. A dedicated tool (Metabase, Retool) is not warranted at this scale.

---

## Consequences

- No CART or CART_ITEM table needed in the schema
- One new table: `ORDER_INTENT` (see [order-intent.md](../schema/order-intent.md))
- `draft` records must be cleaned up periodically — abandoned carts will accumulate. A scheduled job (e.g. delete drafts older than 30 days) is needed.
- Next.js app needs a protected `/admin` route group with NextAuth middleware
- Google OAuth credentials needed as an environment variable at deploy time
- `completed` and `cancelled` statuses require a simple admin UI to update records — a basic table view with a status dropdown is sufficient
