Owner correction (2026-12-03): radiobalu-abaa4 is production immediately, using the radio-production environment and production profile on the Firebase URL. customDomainEnabled:false defers domain activation only. Earlier references to staging for this project are superseded; independent preview isolation remains.

# Implementation Plan: Radio Balu Platform

**Date**: 2026-11-24 | **Spec**: [spec.md](spec.md)
**Branch**: actual Git branch master; Spec Kit feature identity 001-radio-platform. No branch created.
**Status**: Web-first delivery selected: web, then Android, then iOS. Design updated; implementation and deployments not performed.
**Input**: brief.md, planning-input.md, constitution v1.0.0.

## Summary

Keep one responsive Angular/Ionic application with a root-owned player and Capacitor mobile targets. Upgrade the current Angular17 application incrementally. Firebase Hosting serves assets and rewrites public HTML to Angular SSR on Cloud Run; gen2 Firebase Functions provide API and scheduled ingestion. Firestore stores history, editorial content and private requests. Firebase Authentication is for administrators, not basic listening.

SSR checks current publication state on every request. Publication-sensitive HTML and JSON use no-store, avoiding stale public copies after unpublishing. Native packages use a browser-only build of the same application, never the SSR server bundle.

## Technical Context

**Language/Version**: TypeScript5.9, Angular21 latest compatible patch, Node22.22.3+ within Node22, RxJS7.8. Upgrade Angular17 through each major with each release's supported temporary Node/TypeScript combination.
**Primary Dependencies**: Ionic9, Capacitor8, Angular SSR, modular Firebase SDK, Admin SDK, Functions v2, firebase-tools; pin compatible patches during implementation.
**Storage**: Firestore Standard, Cloud Storage for approved media; local preference storage.
**Testing**: preserve meaningful Jasmine coverage during upgrades; Vitest for backend/contracts, Playwright/axe for browser journeys, Firebase emulators for authorization and API checks, physical Android/iPhone tests for native audio.
**Target Platform**: current/previous stable Chrome, Edge, Firefox, Safari; mobile Chrome/Safari. Proposed native minimum Android API24/iOS15, raised to the higher requirement of pinned Capacitor/audio dependencies before native implementation. Recheck store target SDK at release.
**Project Type**: lightweight npm-workspace monorepo; one Angular workspace frontend plus backend.
**Performance Goals**: spec SC-001–013: 19/20 healthy-stream starts within5s;20 route changes without restart; metadata visible within10s of server receipt;30-minute locked-device playback.
**Constraints**: anonymous listening, WCAG2.2 AA, approved artwork only, privacy-respecting analytics, no production cutover or store publication from planning.
**Scale/Scope**: one station; seven page families plus privacy/admin/details; rolling90-day archive, approximately45,000 music events at500/day plus jingles. This is an estimate, not a hard history cap.
**Environments**: production radiobalu-abaa4; demo-radiobalu emulators for local/CI. Owner update (2026-12-03): project-URL staging uses radiobalu-abaa4 before custom-domain activation, with noindex/disabled analytics and no custom-domain CORS. Separate preview mode still requires a dedicated non-production project. Hosting channels alone do not isolate data.
**Region/budget**: propose europe-west1 co-located with an EU Firestore database; inspect existing location first. No billing/access inspected. Owner-approved cost estimate and alerts precede paid remote activation.

## Constitution Check

| Principle | Before research | Post-design evidence |
|---|---|---|
| I. Reliable listening | PASS: preserve live stream | PASS: singleton player, exclusive adapters, stale metadata, native acceptance spike |
| II. Shared architecture | PASS: shared Angular/Ionic | PASS: workspace boundaries, no Nx or duplicate frontend |
| III. Accessible/truthful | PASS: real content and direct pages | PASS: English launch copy, word-prefix search, signed expired-link notices, SSR visibility checks, unknown counts=null and accessibility checks |
| IV. Privacy/authorization | PASS: private moderation and confirmed retention | PASS: one explicitly granted admin role, expiry checks on reads/lists/writes, hourly cleanup with 24-hour deadline, consent and abuse limits |
| V. Evidence-based delivery | PASS: acceptance-led design | PASS: emulator, browser, ingestion, rollback and physical-device validation |

No exceptions. These gates assess design compliance, not completed runtime tests.

## Project Structure

### Documentation (this feature)

plan.md, research.md, data-model.md, quickstart.md and contracts/{http-api,playback,deployment}.md. Existing brief/spec/planning-input/checklists remain. tasks.md is generated later by the tasks command.

### Source Code (proposed, not created)

```text
apps/radio/
  src/app/{shell,pages,admin}/
  src/environments/
  src/server.ts
  android/
  ios/
  capacitor.config.ts
apps/backend/src/{api,ingestion,content,security,retention}/
libs/{station,player,ui,contracts}/src/
tests/{e2e,security,fixtures}/
firebase/{firestore.rules,firestore.indexes.json,storage.rules}
firebase.json
.firebaserc
.github/workflows/{ci,preview,release}.yml
```

**Structure Decision**: Angular libraries and npm workspace backend, root scripts for orchestration. Move the entire existing src tree (application, bootstrap/index/styles/assets and colocated tests), updating build/test/serve paths and preserving behavior/history plus the Pages-compatible artifact until cutover. Browser/native APIs are platform guarded; SSR has non-playing providers. No Nx until multiple independent targets justify it.

## Architecture and Delivery

1. Capture provider fixtures and regression checks; upgrade Angular one major at a time with compatible toolchains, building/testing each checkpoint.
2. Establish workspace, Ionic shell and root PlayerController; incrementally replace Bootstrap markup, removing Bootstrap assets only after migration. Playback survives routed pages.
3. Build emulator-backed API, history ingestion, searchable archive, submissions and administration. SSR public routes: /, /recently-played, /tracks/:id, /shows, /shows/:slug, /discover, /discover/:slug, /requests, /about, /contact, /listen, /privacy. Admin under /admin is noindex and never SSR-serializes private data.
4. Browser/native clients use HTTPS API. Foreground live polling every5s uses a backend cache no older than5s and an8s upstream timeout. Metadata stale after30s; failed polls back off to30s. Audio streams directly from Primcast.
5. Scheduled ingestion every minute reads all provider history entries, with an expiring lease and idempotent event identities. Record suspected gaps; no guaranteed backfill. Run24h trial before tuning ingestion frequency.
6. Confirmed search uses case/diacritic-insensitive words and word beginnings with AND semantics, max five words of 3-32 characters and 80 characters total; unsupported input gives guidance. Firestore Standard uses bounded indexed pagination, not fuzzy/substring search or browser archive downloads. History/detail enforce 90-day expiry on every request. Versioned signed share references preserve generic expiry notices after record deletion; no indefinite song tombstone archive.
7. Admin Google sign-in requires admin claim AND active server-side membership; verified revoked-token checks on each request. Public requests require App Check, validation, idempotency and rate limits. Datastore/Storage deny direct client access.
8. Add hourly idempotent retention sweeps with leases, bounded retry batches and cleanup-age alerts; Firestore TTL is optional fallback, not the sole 24-hour deadline mechanism. Include related private copies in deletion and avoid private subcollections. Prepare Firebase Hosting asset/API/SSR rewrites with pinned revisions, isolated previews and rollback. Keep Pages production working through preparation.
9. Defer all native implementation until the web stage is complete. Then perform Android feasibility/integration/physical acceptance first, followed by iOS integration/iPhone acceptance, before plugin-specific commitments on each platform. Candidate @smartcompanion/native-audio-player must prove real stream, metadata updates without restart, native timer under JS suspension, controls/calls/headsets/network recovery. Add minimal native extension if required; no paid plugin assumed.
10. Phase3 stays separate: define voting policy, local saved references, reminder channel, newsletter provider and identity before enabling features. No nonfunctional controls in Phase1.

## Release Dependencies and Verification

English is confirmed for launch; additional languages and a switcher are deferred. Europe/Bucharest remains the station time zone. The owner and trusted administrators share one full-access administrator role. History expires at playedAt + 90 days. Private submissions expire at min(createdAt + 180 days, first applicable closedAt + 90 days), with expiry never extended on reopening. Expired private data is inaccessible immediately and physically deleted within 24 hours. Real content/admin identities, artwork approval, budget/region/project access, privacy experience and mobile signing/devices gate their dependent activation. They do not block local implementation.

All spec journeys map to quickstart Q1–Q9. Optional acquisition/return identity and transport tests follow contracts/measurement.md and task T027/T028. Required evidence covers provider normalization, ingestion replay/gaps, direct-route SSR and unpublish, failed-play metrics, unauthorized direct access, responsive/keyboard/screen-reader behavior, preview rollback and physical-device audio. No runtime verification is claimed by this command.

## Complexity Tracking

No constitutional violations. SSR is required for searchable initial HTML and immediate unpublishing; scheduled ingestion retains history without visitors; the trusted backend protects moderation. Dedicated search vendors, Nx, listener accounts and separate mobile frontend are unnecessary at current scope.


## Analysis Remediation and Explicit Release Dependencies

US2 ingestion requires the normalized provider parser T023 and archival identity/signature tasks T032/T033; only independent tests/models start before those dependencies. US3 read-side content can start independently, but home integration requires the US1 player/homepage T026 and public content T044. Serialize shared routing/index changes.

Production cutover T071 requires T070 preview/rollback evidence, applicable accessibility/cleanup/usability/security tasks T087–T090, and T091 pre-release evidence for the exact candidate, plus authorization covering the transition. T091 does not require future cutover results, later product phases or the30-day baseline; record them as pending and append their evidence later. A changed artifact invalidates affected earlier verification. These design gates preserve constitutional release checks without a dependency cycle.

Approved media is served through GET /api/v1/media/{id}/{checksum}; live approval/version checks and no-store delivery allow revocation without a public storage bypass. Attribution/return measurement follows contracts/measurement.md; it is consent-dependent, device-scoped and does not imply unique people or cross-device identity.

## Selected implementation stage

Current scope is web only: T001–T071 plus web-appropriate T087–T091. T072–T086 are future mobile/participation backlog; T092 is post-launch observation. The first demonstration is the reliable responsive web player after shared setup, then remaining web journeys are delivered incrementally. Mobile build targets, Capacitor installation, plugins, device/signing and store tasks are not web prerequisites; defer native-specific pieces of the proposed source tree.

Next is Android, reusing the web application's UI, station contracts and playback state. Complete Android background-audio/device acceptance and test builds before proceeding to iOS-specific integration, macOS/Xcode/iPhone checks and test builds. Refine the combined US7 backlog into platform-specific tasks before implementing that stage. This is sequencing inside the existing mobile product phase, not a second frontend or an expansion of web completion criteria.
