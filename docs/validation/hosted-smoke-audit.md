# Hosted deployment audit — 2026-12-04

Target: `https://radiobalu-abaa4.web.app`. Read-only cloud inspection; no deployment, content publication or authentication changes performed.

## Deployment smoke

All five hosted routes were checked without stopping at the first failure:

| Route | Live result |
| --- | --- |
| `/` | 200, no-store, noindex; server-rendered home |
| `/api/v1/health` | 200 JSON, production/ok, no-store, noindex |
| `/api/v1/admin/submissions` | 401 JSON, UNAUTHENTICATED, no-store, noindex |
| `/tracks/forged-reference` | 404, no-store; missing HTTP noindex header in deployed revision |
| `/admin` | 200 private shell, no-store, noindex |

The SSR error-header fix must be included in the next deployed candidate. A fresh production package containing it passed inventory verification and standalone SSR checks outside workspace node_modules, including missing/forged routes, revision-tagged Host, untrusted forwarded headers and anonymous admin shells. All 116 unit tests passed.

`scripts/hosted-checks.mjs` now supplies the response assertions shared by hosted smoke and the corresponding standalone SSR checks. API checks also require JSON with the expected health/environment and anonymous authorization envelopes. Error responses require noindex even when the custom domain is enabled.

## Additional live checks

- Station, live metadata, history and a valid signed track link returned 200.
- All 13 referenced JS/CSS assets returned 200 with immutable caching.
- Shows, articles and schedule APIs returned valid empty lists.
- About, Contact, Privacy and Ways to Listen returned 404 because their page records are not published. Publish real station content through administration after enabling administrator access; do not seed demo content into production.
- All four scheduled jobs were enabled with recent attempts. No Cloud Run ERROR entries appeared in the inspected preceding two hours. This is not a long-term retention or monitoring acceptance exercise.

## Remaining functional blockers

1. Firebase Authentication project configuration and Google provider inspection both returned HTTP 404 `CONFIGURATION_NOT_FOUND` from the Identity Toolkit Admin API. Initialize Firebase Authentication, enable Google sign-in, authorize the project hosting domains and establish the first administrator's custom claim and active membership. Successful interactive sign-in has not been tested.
2. The deployed API has the expected App Check application ID but no `SUBMISSION_SOURCE_VERIFIED` or `SUBMISSION_TRUSTED_HOPS` settings. Public submission handling intentionally fails closed after App Check verification until the real ingress chain is verified. Do not guess the trusted hop count.
3. App Check token acquisition, authenticated mutations/uploads, actual audio playback, retention duration, rollback and alert delivery still need their hosted acceptance exercises. Read-only route checks do not prove these flows.

These functional blockers do not require weakening the hosted smoke assertions and are separate from the missing error-page HTTP header.
