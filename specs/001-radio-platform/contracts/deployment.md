Owner correction (2026-12-03): radiobalu-abaa4 is production immediately, using the radio-production environment and production profile on the Firebase URL. customDomainEnabled:false defers domain activation only. Earlier references to staging for this project are superseded; independent preview isolation remains.

# Deployment Contract

## Environments

Local/CI demo-radiobalu emulators, synthetic fixture content, no real delivery/analytics. Explicit live stream read-only trial is separate. Automated tests fail closed on production project IDs.
Owner update (2026-12-03): use radiobalu-abaa4 in explicit staging mode on https://radiobalu-abaa4.web.app before connecting the custom domain. Staging is noindex, analytics-disabled and excludes custom-domain API origins. It shares the eventual production project's resources by explicit owner choice; future independent previews remain separate.
Hosted preview requires authorized dedicated non-production project/dataset/Auth/backend. Hosting channels alone isolate hosting releases, not databases. Preview noindex and non-production analytics disabled.
Production radiobalu-abaa4, supplied app identifiers. Inspect region/services/billing first; proposed europe-west1 only if compatible with existing database. No automatic resource creation/relocation.

## Routing and release

Hosting: hashed assets, then /api/** gen2 Function rewrite, then Angular SSR Cloud Run public HTML/admin shell. Use pinTag revision binding and actual404 for missing content. Private/dynamic HTML/JSON and uploaded editorial media no-store; only packaged application assets use immutable caching. Public media GET/HEAD must check live approval/version and deny revoked images without a permanent Storage URL. Validate Ionic SSR/hydration early.
Pin backend revisions and keep rollback tags; monitor tag limits. Hosting rollback does not roll back data/rules/index migrations.
GitHub OIDC Workload Identity Federation restricted by repo/branch/protected environment; distinct deploy/runtime identities; no long-lived key JSON. Pin action revisions in implementation. Fork PRs test without deploy credentials.
Required CI: install locked dependencies, builds, unit/contracts, emulator security, Playwright and preview smoke. Intended post-cutover master release uses protected production environment and recorded authorization. As authorized on 2026-12-03, freeze Pages publishing during Firebase project-URL testing while keeping the already published site and DNS in place. Custom-domain/production activation remains a separate later transition.

## Cutover and rollback

1. Record actual current DNS, Pages release/configuration, known-good artifact and rollback owner.
2. Confirm project access, cost approval, region and IAM; validate isolated preview audio/routes/assets/SSR/private access/TLS readiness.
3. Rehearse restoring prior Hosting and pinned backend revision in preview; verify data/rules compatibility and record timings.
4. Prepare exact Firebase-generated domain verification/DNS instructions and domain/SSL checks. Do not invent IP records or execute DNS edits under planning authorization.
5. After approved action validate external production audio, deep routes, admin denial, requests, published metadata, certificate/canonical/redirect behavior.
6. Rollback triggers: private-data exposure immediately disables affected endpoint; audio fails five controlled checks over5min or critical routes fail. Restore known-good hosting/backends; use retained Pages artifact/recorded DNS if host reversal needed, allowing propagation time.
7. Retain Pages and release history until agreed observation period completes. Mobile publication, optional production analytics and paid-service activation need their applicable authorization.

## Cost/operations

Monitor ingestion age/gaps, oldest expired-private-record deletion age and hourly cleanup health, upstream/API/SSR failures, abuse limits, datastore reads/writes, storage/egress and spending alerts. Proposed max instances API5/SSR3/ingestion1 plus lease, tuned in preview. Alerts/caps are not hard monthly spending guarantees. Owner confirms monthly budget before paid activation. Redact tokens, request text/contact details and rawIP from logs.


## Confirmed retention release gate

Deploy hourly cleanup with indexed expiresAt queries, bounded idempotent deletes, retries/lease and alerts at2h/12h; verify deletion within24h and immediate admin/API denial. TTL-only setup is insufficient. No private payload copies may bypass cleanup. Restore/release rollback must reapply current expiry before serving records; an older binary that lacks the confirmed expiry enforcement is not a safe rollback target. Signed public share references require server-secret signing material and retained historical public verification keys; losing those keys breaks expired-link notices. Test key rotation and410 after airplay deletion before release.

## Explicit candidate promotion gate

T071 production cutover depends on T070 isolated preview/rollback evidence and applicable T087–T090 accessibility/cleanup/usability/security results consolidated by T091 for the same candidate commit. T091 is pre-release evidence, not a dependency on future cutover, later product phases or the30-day baseline. Changed code/assets invalidate affected checks. Actual production-transition authorization is also required. Append production results after cutover rather than using unchecked future evidence to pass the gate.
