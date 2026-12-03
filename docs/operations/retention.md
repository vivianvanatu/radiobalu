# Retention during release, rollback and restore

Preparation record, 2026-12-02. Local emulator coverage exists; remote cleanup/alert delivery and restore rehearsals have not been performed.

Public airplays expire after 90 days. Signed share references include expiry and remain verifiable with retained historical Ed25519 public keys. An authentic expired reference returns 410 without song details even after physical record deletion. Keep those public keys through rotations and every rollback candidate; never roll back to a binary/registry that treats known expired links as unknown or exposes removed data.

Private submissions expire at the earliest of creation plus 180 days, closure plus 90 days and any previously assigned earlier expiry. Reopening must not extend expiry. Administrative get/list/write paths deny at exact expiry before cleanup. Physical removal is bounded to 24 hours after expiry, including payload copies and related private data.

Hourly cleanup is bounded, leased and idempotent, with retry and recorded sweep health. Investigate two hours without a successful sweep; escalate at twelve hours so the 24-hour deletion deadline can still be met. Inspect oldest overdue records and last breach evidence after a late successful sweep; do not clear a breach just because the latest job succeeds. Remote alert routing is still an activation prerequisite.

No restore or rollback may extend expiresAt, revive expired private content, bypass publication/media approval, change archive retention or discard historical verification keys. Preserve the current cleanup implementation when restoring Hosting. Hosting pinning does not revert database records, Scheduler jobs, rules, indexes or secrets.

If a datastore restore is ever authorized: keep public/admin access disabled during reconciliation; recompute/retain the minimum expiry from restored and current lifecycle evidence; remove already-expired payloads; re-establish cleanup/leases/indexes; run expiry, closure/reopen and physically-deleted-link exercises; then independently approve access restoration. Do not import real private payloads into a test project for rehearsal. Retention contract version 1 in an artifact is a compatibility gate, not evidence that a remote restore was tested.

Signing-key private material is only in the selected project's approved secret store. The retained public registry is not private data. Cursor/HMAC secret changes invalidate their scoped capabilities as documented; do not copy live keys into fixtures or evidence. Logs and alerts must contain safe IDs/counts/ages, never request bodies, contact details, tokens or raw IP addresses.
