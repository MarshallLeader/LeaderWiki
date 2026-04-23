# Decision 008 — Reseller Handoff Model: Notification

**Date:** 2026-04-20
**Status:** Decided

---

## Context

After a user submits the checkout form on the Leader site, their order must be handed off to their nearest authorised reseller. Two models were considered:

**Notification model:** The user completes their journey on the Leader site (order confirmation page). The reseller receives an automated email notification with the customer's details and cart. The reseller then contacts the customer directly to finalise payment and collection.

**Redirect model:** After geo-routing, the user is redirected to the reseller's own website or intake page with order details pre-filled. The user's journey ends on the reseller's site.

---

## Decision

**Notification model.**

The Leader site shows an order confirmation page after checkout. An automated email is sent to the assigned reseller with the customer's contact details and cart snapshot. The reseller contacts the customer to complete the sale.

---

## Rationale

- **Redirect model is not viable at scale:** Most resellers do not have web infrastructure capable of accepting pre-filled order parameters. Dependency on each reseller's site would be inconsistent and unmaintainable.
- **Notification model is self-contained:** Leader controls the entire user journey. No dependency on third-party reseller sites.
- **Aligns with the business model:** "Reseller contacts customer" is the correct description of the channel relationship — Leader introduces the sale, the reseller closes it.
- **Confirmed by concept prototype:** The AI Studio concept prototype described this mechanic explicitly as "reseller contacts the customer to finalise the purchase."

---

## Consequences

### Checkout flow (updated)
```
User submits checkout form
      ↓
Backend: geo-locate → find nearest active reseller
      ↓
ORDER_INTENT written (status: submitted → routed)
      ↓
Email sent to reseller (customer details + cart snapshot)
      ↓
User sees Leader order confirmation page
      ↓
Reseller contacts customer directly (phone / email)
      ↓
Staff manually updates ORDER_INTENT status (completed / cancelled)
```

### ORDER_INTENT status model (unchanged in structure, updated in meaning)

| Status | Meaning |
|--------|---------|
| `submitted` | Checkout form submitted, routing attempted |
| `routed` | Reseller found and notified by email |
| `routing_failed` | No active reseller found for area / category |
| `completed` | Reseller confirmed the sale (manually logged by staff) |
| `cancelled` | Order did not proceed (manually logged by staff) |

### Confirmation page
The Leader order confirmation page should display:
- Order reference (ORDER_INTENT ID or a human-readable code)
- Summary of cart contents
- The assigned reseller's name (and optionally phone/email if Leader policy permits surfacing this)
- Expected next step: "Your reseller will be in touch shortly"

### Reseller email notification
The email sent to the reseller must include:
- Customer name, email, phone
- Cart contents (product name, SKU, quantity, configuration, RRP)
- ORDER_INTENT reference number
- Timestamp

Implementation: transactional email via a provider (Resend, SendGrid, etc.) — not in-scope to decide the provider now, but the trigger is server-side at checkout submission.

### What this does NOT require
- No reseller-side intake form or URL
- No redirect away from the Leader site
- No webhook infrastructure per reseller
- No reseller portal integration at this stage

---

## Open questions created

None. This decision is self-contained.
