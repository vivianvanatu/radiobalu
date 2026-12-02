# Private submission validation

Recorded 2026-12-02, using isolated demo emulators and synthetic messages only.

## Verified

- Shared validation rejects caller-controlled status/timestamps, invalid email, overlong values and missing permission.
- Real Firestore-backed HTTP tests verify App Check rejection, 16 KiB body limit, durable receipt, unchanged retry without duplication, changed retry conflict and source/global acceptance limits.
- Public receipt reads return 404; anonymous admin access returns 401.
- The actual runtime accepts the demo-only verification token and serves private detail only after real emulator sign-in/token verification and live administrator membership.
- Controlled-clock tests verify closure at day 10, fixed day-100 expiry on reopening, closure at day 170, reopening without extending day 180, and exact-expiry detail/list/moderation denial before physical deletion.
- An injected delete failure records cleanup failure and releases the lease. A later real deletion succeeds and repeat cleanup remains safe.
- A synthetic 25-hour-overdue row is physically removed while preserving deadline-breach evidence.
- Auxiliary receipt records contain keyed hashes/IDs rather than message/contact copies.
- Browser checks verify permission false, safe failure/limit messages, stable retry key for unchanged content, a new key after editing, and no private message in localStorage.

## Limits

Expiry is exercised with a controllable clock, not a 180-day wait. Synthetic HTTP/browser fixtures are separate from Firestore-backed security tests. Production scheduling, alert delivery, trusted ingress configuration and physical deletion within 24 hours after deployment remain release acceptance work.

The administrator moderation API exists; the administrator sign-in/editor/moderation UI is the next implementation phase. No production submissions were written, sent to anyone or broadcast.
