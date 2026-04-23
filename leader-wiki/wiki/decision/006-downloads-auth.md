# Decision 006 — Downloads Auth

**Date:** 2026-04-20
**Status:** Decided

---

## Context

Driver downloads on the new site were originally planned as login-gated. After review, the decision was made to make downloads **publicly accessible** — no login required. The implementation should preserve the ability to re-introduce gating in the future without a structural change.

---

## Decision

### Downloads are public
All support assets (`SUPPORT_ASSET`) are publicly accessible. No authentication is required to download drivers, firmware, manuals, or utilities.

### Gate the route in middleware — disabled by default
The `/support/downloads` route should be wrapped in an auth middleware layer that is **toggled off**. When gating needs to be re-introduced, the toggle is switched on without requiring a structural refactor.

Implementation pattern in Next.js:

```ts
// middleware.ts
const DOWNLOADS_GATED = false; // flip to true to re-enable gating

if (DOWNLOADS_GATED && request.nextUrl.pathname.startsWith('/support/downloads')) {
  // redirect to login if no session
}
```

This keeps the door open without adding auth complexity now.

---

## Consequences

- No auth provider needed for downloads
- OQ-009 (reseller portal auth system) is closed — no longer relevant to this decision
- The admin dashboard auth (NextAuth + Google OAuth, per Decision 003) remains separate and unaffected
- If gating is re-introduced, the audience and credential decisions from the earlier discussion (open self-registration for customers, reseller SSO pending portal auth system) should be revisited
