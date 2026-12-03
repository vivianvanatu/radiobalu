# Quickstart and Validation

The web workspace commands below are implemented. Recorded results are in docs/validation; deployment and native commands remain gated future work.

## Setup

Final Node22.22.3+ within Node22 and locked dependencies; intermediate Angular upgrades use supported temporary toolchains. Install Java 21 for the pinned emulator tooling and Chrome for browser checks. Android/iOS tooling is deferred until the web release; iOS later requires macOS/Xcode and a physical iPhone. Use demo-radiobalu; no production credentials.

Working web script interface (Windows use npm.cmd to avoid npm.ps1 policy):

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run test:unit
npm.cmd run test:emulator
npm.cmd run test:e2e
npm.cmd run dev:emulators
# Second terminal:
# Run npm.cmd run dev:backend in a second terminal, then this in a third:
npm.cmd run dev:web
```

test:emulator starts emulators with fixtures, runs API/rules checks, then stops them. dev scripts are persistent. Automated tests reject production IDs. No unsolicited remote deploy.

## Q1 — Listening (US1; SC001–003)

Twenty healthy-provider attempts: >=19 audible within5s on reference10Mbps/100ms connection. Twenty route changes without restart/duplicate engines. Metadata change appears within10s of server receipt. Broken art->station logo; missing count->unavailable; metadata outage->stale indicator without audio pause. Failed play never sets playing or emits a start.

## Q2 — Archive/share (US2; SC004/007)

Replay >10-event fixture three times: one record/tuple, repeat songs retained; same-time variants flagged, malformed epochs rejected. Search prefixes/date bounds and continue through empty pages with hasMore. Verify case/diacritic insensitivity and AND semantics: black finds Blackberry Smoke, berry/blakberry do not. Unsupported query lengths give English guidance, not silently incomplete results. At exactly playedAt+90 days, omit event from results and show410 expiry notice with Listen Live and no song details for its signed link. Physically delete event, repeat link check, verify same410; forged reference404. Direct unexpired links state past airplay, never on-demand. Run24h preview ingestion, report uncertain gaps.

## Q3 — Publishing/schedules/admin (US3/5; SC007/008)

Trusted emulator seed creates admin; never public role grant. Publish fixture show/article and DST-edge occurrences. Initial direct HTML contains content/SEO before JS. Unpublish then test API/SSR/old slug: no leaked content. Draft/private direct requests denied. Owner and trusted admins have identical full content/request access. No restricted role UI exists. Non-admin authenticated token does not authorize writes; revoked/inactive admin denied. Fixture content never shipped as real.

## Q4 — Submissions (US4; SC008)

Valid request201 only after storage; same idempotency key/body repeats receipt, changed body409. Limit exceeded429/Retry-After; malformed400, invalid App Check403. Permission false default. No public submission reads even via direct SDK. Administrator only valid revision/state transitions; raw contact text absent logs/analytics. With a controllable clock test closure at day10 (expiry day100), closure at day170 (expiry day180), never closed (day180), and reopening (no extension). At exact expiry all list/detail/moderation calls deny private data before deletion. Run hourly cleanup with duplicate execution, partial failures and backlog recovery; confirm actual physical deletion of payload/contact copies within24h, not merely TTL configuration. Check alert thresholds at2h/12h and mark any24h breach as failure. Do not simulate expiry by waiting180 days.

## Q5 — Accessibility/usability (SC005/006/013)

320/768/1440px, keyboard/focus, screen-reader labels/status, contrast/reduced motion; axe plus manual checks. Four of five first-time visitors start listening and find past song within2min unassisted. Launch public/mobile navigation, editorial copy, validation errors and system messages are English, with no language switcher; preserve original artist/title text. Preview noindex; public HTML unique title/description/canonical/social tags. Automated passes alone do not prove WCAG.

## Q6 — Measurement/privacy (SC011/012)

No opt-in -> no optional SDK initialization/transmission/retroactive queue. Failed play zero starts; metadata/rebuffer no duplicate starts. Controlled pause/buffer excluded from measured duration. Separate provider-wide counts.30-day baseline only after authorized production activation.

## Q7 — Preview/rollback (US6; SC009)

Local release packaging is runnable with `npm.cmd run package:release -- tests/fixtures/deployment.preview.json`, then `npm.cmd run verify:candidate`, `npm.cmd run test:package` and `npm.cmd run test:functions-package`. Use Node22.22.3 and a fresh candidate output directory; preserve the previous candidate before rebuilding. This synthetic profile cannot deploy. Archive-extraction checks run with `python -m unittest discover -s scripts -p extract_candidate_test.py` (Python3.9+); deployment workflows use Linux Python3.

Project-URL testing now targets **https://radiobalu-abaa4.web.app** through the manual production workflow. See [staging setup](../../docs/operations/firebase-production.md); automatic Pages publishing has been disabled while the existing published site and domain remain in place. The production profile is now populated and passes environment/package validation. Master pushes and manual master verification runs now default to deployment/radiobalu.production.json; PRs/forks/other branches use synthetic fixtures. Deployment remains manual and requires RADIO_DEPLOY_ENABLED=true in radio-production. The scoped IAM grants have been explicitly approved, applied and verified; see docs/validation/production-backend-setup.md for the actual resource and validation record.

Manual preview/production workflows remain disabled until a separately inspected project, protected environments, OIDC identity and explicit enablement exist. See [Firebase operations](../../docs/operations/firebase-release.md) for the actual prerequisites and [local workflow evidence](../../docs/validation/deployment-workflows.md) for performed versus pending checks.

Run required checks; authorized non-production deploy points only at isolated data. Verify assets/deep routes/pinned revisions. Restore prior release and test compatible data/rules. Follow deployment contract for actual domain approval, never execute DNS from this guide automatically.

## Q8 — Native (US7; SC010)

After native target exists:

```powershell
npm.cmd run build:native
Set-Location apps/radio
npx.cmd cap sync
```

Sync from capacitor.config.ts directory; native build uses browser assets, never SSR output. Physical Android/iPhone:30min locked playback, title update without restart, headset/system controls, incoming calls, Wi-Fi/mobile transition, cancellation and native timer expiry within5s. Record OS/plugin/device versions. Missing devices/macOS = unverified, not passed.

## Q9 — Future participation (US8)

Before Phase3 define voting limits/identity, saved-reference persistence, reminder channel, newsletter delivery/consent. Test closed voting/limits, local saves, denied notifications, unsubscribe. Do not activate external delivery or paid service without authorization.

## Evidence

Record commit, environment, fixture/live source, browser/device/OS, timings, expected/actual and redacted logs. Separate provider outages from app defects. Link to [data-model](data-model.md), [HTTP contract](contracts/http-api.md), [playback](contracts/playback.md), [deployment](contracts/deployment.md).


## Analysis follow-up acceptance checks

- Migration: build/test/serve the migrated app with all original entry points/assets/tests preserved; verify the retained Pages output path before any master push can deploy it.
- Dependencies: do not start ingestion before T023/T032/T033 or home-content integration before T026/T044. Model/read-side tasks can still proceed independently.
- Media: verify approved GET/HEAD bytes and Content-Type/nosniff/no-store; wrong checksum/private/revoked media404 without Storage URL leakage. Revoke approval and repeat fetch immediately; validate conflict rejection and UI fallback. No client/service-worker cache may bypass the revocation policy.
- Measurement Q6: recording transport and controllable clock verify first/new versus returning session, fixed identity expiry/reset, route-refresh deduplication, registered attribution, invalid/private/full-URL value exclusion and zero optional identity/events before consent. Confirm vendor SDK automatic events obey the same policy before activation.
- Release: for the exact candidate complete T070 and applicable T087–T090, then T091 pre-release reconciliation, before T071 cutover. Record later cutover and30-day results separately; do not create a dependency cycle by requiring them in the pre-release report.

## Current-stage validation filter

For web implementation, run Q1–Q7 and applicable web accessibility/security/usability/measurement checks only. Q8 is deferred: Android acceptance first after web, then iOS acceptance after Android. Q9 remains a later participation increment. Mobile tools/plugins/build outputs are not prerequisites for web commands, CI or release readiness. Record deferred checks as outside the selected release, not web failures or fabricated passes.
