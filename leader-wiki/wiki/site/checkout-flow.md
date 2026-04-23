# Checkout Flow

The new Leader site does not process payments. Instead it acts as a **browse-configure-capture-route** system that hands the user off to their nearest authorised reseller.

---

## Flow Overview

```
Browse products
      ↓
Configure (optional — configurable products only)
      ↓
Add to cart
      ↓
"Order Now" → checkout form (name, email, phone, postcode, address)
      ↓
Backend: geo-locate user → find nearest active reseller
      ↓
ORDER_INTENT written → reseller notified by email
      ↓
User sees Leader order confirmation page
      ↓
Reseller contacts customer to finalise payment + collection
```

---

## Step Detail

### 1. Browse
User browses product categories and product pages. All prices shown are RRP inc GST.

### 2. Configure (configurable products)
For products where `PRODUCT.is_configurable = true`, the user selects options via the configurator. See [configurator-logic.md](../schema/configurator-logic.md).

### 3. Add to Cart
User adds product (with any selected configuration) to cart. A `draft` ORDER_INTENT record is written to the database with the cart contents in `items` (jsonb). Customer fields remain null until checkout. See [Decision 003](../decision/003-cart-and-order-intent.md).

### 4. Order Now
User initiates checkout. The site collects:
- Name, email, phone, postcode, address
- Confirmation of cart contents

### 5. Geo-routing
The backend uses the user's location (derived from postcode or browser geolocation) to identify the nearest active reseller:

1. Query `RESELLER` where `is_active = true`
2. Calculate distance from user's location to each reseller using stored lat/lng
3. Select nearest reseller (category-aware — see [Decision 004](../decision/004-reseller-geo-routing.md))

### 6. ORDER_INTENT Written
At the point of routing, an `ORDER_INTENT` record is written to the database capturing the customer's details, cart snapshot, assigned reseller, and status (`routed`). This is the system of record for analytics. See [order-intent.md](../schema/order-intent.md).

### 7. Reseller Notified
An automated email is sent to the assigned reseller containing:
- Customer name, email, phone
- Cart contents (product name, SKU, quantity, configuration, RRP)
- ORDER_INTENT reference number

The user is **not redirected** to the reseller's site. See [Decision 008](../decision/008-reseller-handoff-model.md).

### 8. Order Confirmation Page
The user remains on the Leader site and sees a confirmation page showing:
- Order reference number
- Cart summary
- Assigned reseller name
- "Your reseller will be in touch shortly"
- If the nearest reseller is >50km away: an additional "contact Leader directly" message with Leader's contact details

### 9. Reseller Contacts Customer
The reseller contacts the customer directly (phone or email) to finalise payment, invoicing, and collection. Leader staff manually update the ORDER_INTENT status to `completed` or `cancelled` via the admin dashboard.

---

## What the Leader Site Does NOT Do

- Process payments
- Issue invoices
- Manage stock allocation
- Track order fulfilment post-handoff

---

## Key Design Decisions

- **No direct sales** — the channel-exclusive model is enforced at the architecture level, not just policy.
- **Geo-routing is automatic** — users are not shown a reseller finder or asked to select manually. The system picks for them at checkout.
- **Reseller RESELLER_CATEGORY matters** — the routing logic should ideally match the user to a reseller authorised for the category they're buying, not just the geographically nearest one.

---

## Open Questions

- [OQ-007](../open-questions.md#oq-007) — RESELLER table missing lat/lng
