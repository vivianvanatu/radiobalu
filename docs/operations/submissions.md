# Requests and dedications

## Local use

Start the demo emulators, then restart npm run dev:backend after code changes. Open /requests in the web app. Submissions go only to demo-radiobalu. Permission defaults to false. There is no public receipt lookup or automatic broadcast insertion.

Local App Check uses an explicit demo token, accepted only when backend configuration validates the demo project. The hosted path rejects that token.

## Hosted prerequisites

Before enabling hosted submissions:
- Configure the public App Check site key in the selected frontend environment and register its actual web app with Firebase App Check.
- Configure APP_CHECK_ALLOWED_APP_IDS for preview. Production defaults to the supplied Radio Balu web app ID; foreign app IDs are rejected.
- Bind RADIO_SUBMISSION_HMAC_KEY as a separate base64 secret containing at least 32 random bytes. Keep it stable throughout the 24-hour idempotency window; rotation needs a migration/acceptance pause so existing receipt keys remain effective.
- Verify the real ingress chain in isolated preview. Set SUBMISSION_SOURCE_VERIFIED=true and SUBMISSION_TRUSTED_HOPS only after proving which suffix entry is platform supplied. Missing/unverified configuration disables hosted submissions. Local mode uses the socket source and ignores forwarded headers.

The extraction policy deliberately does not trust a caller-supplied leftmost address. Consult the actual platform and proxy configuration: [Cloud Run functions request headers](https://docs.cloud.google.com/functions/docs/reference/headers), [Google load balancer forwarded headers](https://docs.cloud.google.com/load-balancing/docs/https#x-forwarded-for_header). These documents do not establish this project's eventual Hosting/Functions ingress; preview evidence must do that.

## Storage and abuse controls

Only submissions stores the message/contact payload, flat in one document. requestKeys stores a keyed payload digest and receipt ID for 24 hours. abuseBuckets stores keyed source/global window identifiers and counters, never raw IP addresses. Audit rows contain only actor/action/target/revision/time.

Initial limits use aligned fixed windows: five accepted requests per source per ten minutes; one hundred accepted globally per minute. Unchanged retries return the original receipt without consuming another acceptance. Changed bodies under an existing key return 409. Concurrent acceptance and counters are transactional.

Submission JSON is limited to 16 KiB before the general editorial parser. Unknown caller-controlled server fields are rejected.

## Retention and operations

Read/list/moderate deny at exact expiry before cleanup. Closure and reopening cannot extend min(original 180-day maximum, existing expiry, closure plus 90 days). The hourly worker removes expired submissions, expired request keys/source buckets, and audit metadata older than 90 days, with bounded batches and a retryable lease.

No private attachment, subcollection, export, backup copy, browser persistence or private SSR projection is introduced. Any later copy requires an explicit deletion inventory and restore policy.

retentionHealth/submissions records attempts, successful sweeps, oldest pending deletion age, cleanup failure and the last deadline breach. Structured PRIVATE_RETENTION_ALERT logs report two-hour warning, twelve-hour critical and twenty-four-hour breach thresholds. A successful later sweep preserves lastBreachAt. Actual scheduler activation, monitoring alert delivery and production deletion deadlines require deployment evidence; local tests alone do not prove them.

Cleanup function definitions depend on database context, not on archive signing secrets or a functioning public API. No remote function or alerting resource has been deployed.
