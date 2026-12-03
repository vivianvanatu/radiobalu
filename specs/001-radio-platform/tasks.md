# Tasks: Radio Balu Web and Mobile Platform

**Feature**: 001-radio-platform | **Generated**: 2026-11-24
**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md); constitution v1.0.0.
**Status**: Web implementation in progress; completed checkpoints are marked below. Mobile and participation remain deferred backlog.
**Tests**: Explicitly required by the specification. Write requested behavioral/contract tests before dependent implementation and demonstrate meaningful failures; cosmetic changes do not require mirrored tests.

## Current execution scope: web first

The user's delivery order is web -> Android -> iOS. For the current implementation, execute only T001–T071 and applicable web checks T087–T091 (76 tasks). These are small implementation/verification steps, not76 separate releases. The first demonstrable milestone is T001–T029: modernized shared foundation and reliable responsive web listening. Then add history/public pages/requests/admin and prepare Firebase deployment in increments.

Do not execute T072–T086 during the web stage. T092 is post-launch analytics observation, not a web implementation prerequisite. Retain their unchecked items as future backlog; they do not count as incomplete web scope and must not prevent reporting web readiness. Production cutover remains subject to its existing evidence and action-authorization gate.

Defer Capacitor installation/platform generation, plugin selection/spikes, native-only build targets, mobile identifiers/signing, Android/iOS toolchains, devices and store work. Keep a platform-neutral playback contract and shared source boundaries so mobile can reuse the web investment. Web tests and SSR/browser builds must not require mobile tools or plugins.

After the web milestone, implement Android first, including its physical-device acceptance and test-build preparation. Only after Android acceptance proceed to iOS integration and iPhone acceptance. The mobile tasks below are backlog for both platforms; refine them into platform-specific executable tasks before that stage. A missing iPhone/macOS does not block web or Android completion. Combined mobile tasks are not marked complete merely because their Android portion passes.

Voting, reminders, newsletter and expanded retention features remain a later product increment, outside the current web/Android/iOS platform-delivery scope unless separately prioritized. This staging does not add another frontend or remove any agreed requirement.
## Format and execution rules

Each task is an unchecked checklist item with sequential ID, optional [P], story label in story phases, and concrete repository-relative paths. [P] means a task may run alongside other ready tasks touching different files; it never overrides the prerequisite checkpoints below. It does not authorize spawning agents or deploying externally. All paths below are implementation destinations, not claims those files already exist.

Task phases are execution groups, distinct from the three product delivery phases. US1–US6 deliver the web/Firebase release, US7 is native mobile, and US8 is the explicitly gated future participation increment. Final release polish runs for whichever product release is selected; it need not wait for Phase3.

Model citations use the collection name as Entity (for example submissions.expiresAt resolves the submissions row and retention section in data-model.md). Editorial audit fields resolve its shared audit-field definition. The entity name “live snapshot” resolves data-model.md § Live snapshot (transport/cache). Citations in implementing tasks are authoritative; do not duplicate or relax canonical limits.

## Phase 1: Setup (shared infrastructure)

Preserve the working application while establishing compatible tools. Sequential major upgrades must build and pass relevant regressions at each checkpoint. These tasks do not deploy.

- [X] T001 Capture current provider responses, metadata failure fixtures and passing playback regressions in tests/fixtures/primcast.json, tests/fixtures/primcast-legacy.json and docs/validation/baseline.md; record the current build warnings and keep the existing src/app behavior as reference.
- [X] T002 Upgrade Angular 17 to 18 in package.json and package-lock.json using that major's supported temporary Node/TypeScript toolchain; run migrations, build and affected tests and record evidence in docs/validation/upgrades.md.
- [X] T003 Upgrade Angular 18 to 19 in package.json and package-lock.json with supported toolchain and passing migration checks; append results to docs/validation/upgrades.md.
- [X] T004 Upgrade Angular 19 to 20 in package.json and package-lock.json with supported toolchain and passing migration checks; append results to docs/validation/upgrades.md.
- [X] T005 Upgrade Angular 20 to 21 and finalize compatible TypeScript/Ionic web baseline (defer Capacitor installation and mobile tooling to the Android stage) in package.json, package-lock.json and .nvmrc; verify exact supported patch versions and record results in docs/validation/upgrades.md.
- [X] T006 Move the entire current src tree, including app code, bootstrap entry point, index, styles, assets and colocated tests, into apps/radio/src with history preserved; update every build/test/serve entry path, output path and asset reference while retaining a working Pages-compatible build artifact; configure Angular projects and npm workspace backend/shared-library boundaries in angular.json, tsconfig.json, package.json and apps/backend/package.json without adding Nx or a second frontend.
- [X] T007 Wire build, test:unit, test:emulator, test:e2e, dev:web and dev:emulators scripts in package.json with Vitest backend/shared tests, retained meaningful Angular tests, Playwright in playwright.config.ts and emulator test orchestration in scripts/test-emulators.mjs; fail closed for production IDs.
- [X] T008 [P] Document workspace commands, interim toolchains and emulator/Java prerequisites in README.md and docs/development.md; distinguish planned native commands from working web commands.

## Phase 2: Foundational (blocks story implementation)

Complete the common transport, authorization, datastore and rendering foundations before story work. Public editorial and request stories can use clearly synthetic emulator fixtures before their administration UI exists.

- [X] T009 Implement environment validation and emulator-only test defaults in apps/backend/src/config.ts and apps/radio/src/environments/environment.ts; reuse supplied Firebase identifiers only for explicit production configuration and disable optional analytics by default.
- [X] T010 [P] Create validation/error/timestamp primitives in libs/contracts/src/common.ts and schema test setup in libs/contracts/src/common.spec.ts; enforce data-model.md Conventions and server-assigned UTC audit fields rather than trusting caller timestamps.
- [X] T011 Create gen2 API entrypoint, structured redacted errors, CORS/body limits and health projection in apps/backend/src/api/index.ts and apps/backend/src/api/middleware.ts per contracts/http-api.md; disallow arbitrary collection names and URL fetch destinations.
- [X] T012 [P] Add deny-by-default client Firestore/Storage policies and emulator configuration in firebase/firestore.rules, firebase/storage.rules and firebase.json; add direct anonymous/authenticated denial tests in tests/security/datastore.spec.ts.
- [X] T013 Implement Firebase token signature/audience/expiry/revocation plus active membership checks and trusted role provisioning in apps/backend/src/security/admin.ts and scripts/bootstrap-admin.mjs; cite data-model.md: administrators.active, administrators.role, administrators.updatedAt, administrators.updatedBy; no public role endpoint.
- [X] T014 Add direct API authorization and private-response cache tests in tests/security/api-auth.spec.ts covering anonymous, signed-in non-admin, revoked/inactive admin and forged roles; exercise handlers as well as datastore rules.
- [X] T015 [P] Add injectable clock, duration/expiry helpers and bounded retry/lease primitives in libs/contracts/src/time.ts and apps/backend/src/security/lease.ts; test exact UTC boundaries and repeat execution in apps/backend/src/security/lease.spec.ts.
- [X] T016 Configure Ionic standalone shell, server-safe providers, Angular SSR and server/browser build boundaries (defer the native packaging build target to T073) in apps/radio/src/app/app.config.ts, apps/radio/src/server.ts and angular.json; prove one server-rendered Ionic route hydrates without accessing browser/native APIs on server.
- [X] T017 Create English responsive navigation/footer, accessible focus behavior and permanent player outlet above routed content in apps/radio/src/app/shell/shell.component.ts and apps/radio/src/app/app.routes.ts; use honest empty states, no fabricated editorial content or language switcher.
- [X] T018 Implement redacted revision/audit support in apps/backend/src/content/audit.ts; cite data-model.md: auditEvents.actorUid, auditEvents.action, auditEvents.targetType, auditEvents.targetId, auditEvents.revision, auditEvents.at; prohibit request/contact payload copies.
- [X] T019 Create emulator-only fixture seeding in scripts/seed-emulators.mjs and tests/fixtures/content.json with explicit synthetic labels, active admin/non-admin identities and expired records; prevent seeding against production.

## Phase 3: User Story 1 — Start and continue listening (P1; product Phase 1, MVP)

**Goal**: Anonymous live listening survives navigation and metadata outages.

**Independent Test**: quickstart Q1/Q6: 19 of 20 controlled starts within five seconds, 20 route changes without restart, metadata recovery and no false playback starts. Tests below precede dependent implementation; verify meaningful failures first.

- [X] T020 [P] [US1] Add provider-normalization and unknown/stale field regression tests in libs/station/src/normalize.spec.ts using baseline fixtures and malicious endpoint cases.
- [X] T021 [P] [US1] Add adapter/controller behavior tests in libs/player/src/player-controller.spec.ts for late play promises, pause/stop cancellation, buffering/retry, source stability and exactly one playback owner; add consent/device-return/acquisition contract tests first in libs/player/src/measurement.spec.ts using contracts/measurement.md and demonstrate meaningful failures before T027.
- [X] T022 [US1] Implement station schemas/config projection in libs/contracts/src/station.ts and apps/backend/src/api/station.ts; cite data-model.md: stations.name, stations.description, stations.timeZone, stations.allowedStreamUrls, stations.metadataUrl, stations.branding, stations.revision; preserve canonical station identity.
- [X] T023 [US1] Implement current/legacy normalization in libs/station/src/normalize.ts; cite data-model.md Live snapshot: live snapshot.stationId, live snapshot.rawTitle, live snapshot.artist, live snapshot.title, live snapshot.artwork, live snapshot.listeners, live snapshot.live, live snapshot.streamUrl, live snapshot.providerUpdatedAt, live snapshot.fetchedAt, live snapshot.lastSuccessAt, live snapshot.stale; preserve original titles and distinguish branded fallback.
- [X] T024 [US1] Implement GET /live timeout/cache/staleness and safe upstream redirect allowlist in apps/backend/src/api/live.ts; test failures in apps/backend/src/api/live.spec.ts without tying audio availability to metadata success.
- [X] T025 [US1] Implement platform-neutral PlaybackAdapter and root controller plus web and SSR adapters in libs/player/src/playback-adapter.ts, libs/player/src/player-controller.ts, libs/player/src/web-adapter.ts and libs/player/src/server-adapter.ts per contracts/playback.md.
- [X] T026 [US1] Connect root player controls, current title/artwork, unavailable listener indicator and foreground polling/backoff in libs/ui/src/player/player.component.ts and apps/radio/src/app/pages/home/home.page.ts; browser volume is capability-based and metadata updates never recreate audio.
- [X] T027 [US1] Implement consent-only device/session identity, returning-session classification, registered campaign/referrer-category attribution and opt-in/support-gated event transport in libs/contracts/src/measurement.ts, libs/player/src/measurement.ts and apps/radio/src/app/shell/privacy-preferences.component.ts per contracts/measurement.md; cite data-model.md: MeasurementIdentity.installationId, MeasurementIdentity.createdAt, MeasurementIdentity.expiresAt, MeasurementIdentity.sessionId, MeasurementIdentity.sessionLastActivityAt, MeasurementIdentity.hasPriorSession; MeasurementEvent.type, MeasurementEvent.eventAt, MeasurementEvent.installationId, MeasurementEvent.sessionId, MeasurementEvent.platform, MeasurementEvent.returningDevice, MeasurementEvent.source, MeasurementEvent.campaignId, MeasurementEvent.entryRoute, MeasurementEvent.activeMs, MeasurementEvent.errorCode; preserve confirmed-start/duration semantics and never collect optional data before consent.
- [X] T028 [US1] Add persistent-route playback, outage recovery, failed-play and consent browser checks in tests/e2e/player.spec.ts and tests/e2e/measurement.spec.ts, and run the controlled-clock identity/session/attribution tests created in T021 in libs/player/src/measurement.spec.ts; cover first/return sessions, inactivity/identity expiry, invalid campaign removal, native unknown attribution, no private/full-URL payloads and opt-out state clearing per contracts/measurement.md; keep synthetic provider audio/metadata fixtures separate from explicit live trials.
- [ ] T029 [US1] Run quickstart Q1/Q6 including controlled live-stream trials when available and record timings/browser/provider limitations in docs/validation/listening.md; do not mark unavailable external checks passed.

## Phase 4: User Story 2 — Find and share a song (P1; product Phase 1)

**Goal**: Search a retained archive and share stable links with truthful expiry.

**Independent Test**: quickstart Q2: replay more than ten events three times, search with pagination, verify exact 90-day expiry and signed-link notices after physical deletion.

- [X] T030 [P] [US2] Write ingestion identity/replay/collision/search normalization tests in apps/backend/src/ingestion/history.spec.ts and libs/station/src/search.spec.ts before implementing archival logic.
- [X] T031 [P] [US2] Write signature rotation/forgery, history boundary and deleted-record share contract tests in apps/backend/src/api/history.spec.ts and apps/backend/src/api/track.spec.ts.
- [X] T032 [US2] Implement archival schemas, deterministic identities and prefix indexing in libs/contracts/src/airplay.ts and libs/station/src/search.ts; cite data-model.md: airplays.id, airplays.stationId, airplays.playedAt, airplays.rawTitle, airplays.artist, airplays.title, airplays.kind, airplays.artwork, airplays.wordPrefixes, airplays.observedAt, airplays.expiresAt, airplays.shareReference; verify worst-case serialized/index sizes.
- [X] T033 [US2] Implement stable Ed25519 share references and historical verification-key registry in apps/backend/src/security/share-reference.ts; cite data-model.md: airplays.shareReference and airplays.playedAt; keep private signing material server-only and preserve existing reference on reingestion.
- [X] T034 [US2] After T023 and T032/T033, implement scheduled complete-window ingestion with create-if-absent writes, overlap lease and gap records in apps/backend/src/ingestion/history.ts; cite data-model.md: ingestion.leaseOwner, ingestion.leaseUntil, ingestion.lastAttemptAt, ingestion.lastSuccessAt, ingestion.newestAt, ingestion.lastErrorCode, ingestionGaps.stationId, ingestionGaps.startedAt, ingestionGaps.endedAt, ingestionGaps.reason, ingestionGaps.completeness.
- [X] T035 [US2] Add canonical history/date/prefix/cleanup indexes and text-field index exemptions in firebase/firestore.indexes.json; cite data-model.md Search and indexes and airplays.expiresAt; preserve single-field cleanup indexes needed by later retention workers.
- [X] T036 [US2] Implement bounded GET /history with signed filter-bound cursors, AND prefix matching and every-page expiry exclusion in apps/backend/src/api/history.ts; return continuation after empty candidate pages and English query guidance per contracts/http-api.md.
- [X] T037 [US2] Implement GET /tracks/{reference} and public SSR status handling in apps/backend/src/api/track.ts and apps/radio/src/app/pages/track/track.resolver.ts; verify signature before timestamps, return generic 410 expiry with Listen Live and no track details even after deletion.
- [X] T038 [US2] Build responsive date/search/history and share-detail pages in apps/radio/src/app/pages/history/history.page.ts and apps/radio/src/app/pages/track/track.page.ts; display labeled time zones and coverage uncertainty, preserve original jingles/titles, never imply on-demand playback.
- [X] T039 [US2] Add hourly idempotent airplay cleanup in apps/backend/src/retention/airplays.ts using data-model.md: airplays.expiresAt; do not delete signature verification material required by expired links.
- [ ] T040 [US2] Add archive/search/empty-continuation/expired-share browser coverage in tests/e2e/history.spec.ts; run emulator replay and 24-hour isolated ingestion trial, recording gap/health evidence and provider limits in docs/validation/history.md.

## Phase 5: User Story 3 — Discover programming and station identity (P1; product Phase 1)

**Goal**: Browse real published shows, schedule, discoveries and station information with searchable initial HTML.

**Independent Test**: quickstart Q3/Q5 using emulator fixture publishing without requiring the production admin UI: direct routes show correct metadata, unpublished content is denied, DST behavior is explicit.

- [X] T041 [P] [US3] Add public-projection, publication-status and slug/DST validation tests in apps/backend/src/content/public.spec.ts and apps/backend/src/content/schedule.spec.ts.
- [X] T042 [US3] Implement shared editorial validators in libs/contracts/src/content.ts; cite data-model.md: shows.slug, shows.title, shows.summary, shows.blocks, shows.presenterIds, shows.image, shows.status, shows.revision; presenters.slug, presenters.displayName, presenters.biography, presenters.approvedImage, presenters.status, presenters.revision; articles.slug, articles.title, articles.excerpt, articles.blocks, articles.featured, articles.artistName, articles.approvedMedia, articles.status, articles.revision; pages.key, pages.title, pages.blocks, pages.status, pages.revision.
- [X] T043 [US3] Implement recurrence/occurrence validation and materialization in apps/backend/src/content/schedule.ts; cite data-model.md: scheduleSeries.showId, scheduleSeries.weekdays, scheduleSeries.localStart, scheduleSeries.durationMinutes, scheduleSeries.zone, scheduleSeries.exceptions, scheduleSeries.revision; scheduleOccurrences.showId, scheduleOccurrences.startsAt, scheduleOccurrences.endsAt, scheduleOccurrences.sourceZone, scheduleOccurrences.localDate, scheduleOccurrences.seriesId, scheduleOccurrences.status, scheduleOccurrences.revision.
- [X] T044 [US3] Implement published-only shows/article/page/schedule queries with projections and referenced-presenter/show validation in apps/backend/src/api/content.ts; add canonical content/schedule indexes in firebase/firestore.indexes.json.
- [X] T045 [US3] Implement server-safe public content resolvers, canonical/social metadata, no-store headers and real 404 handling in apps/radio/src/app/pages/content/content.resolver.ts and apps/radio/src/server.ts; prevent draft/private data in serialized hydration state and preview indexing.
- [X] T046 [US3] Build responsive show listings/details, published schedule, presenter biographies and discovery listings/details with honest empty states in the shared apps/radio/src/app/pages/content/content-view.component.ts; keep route-specific collection data in apps/radio/src/app/app.routes.ts.
- [X] T047 [US3] Build owner-managed About, Contact/artist instructions, Ways to Listen and Privacy routes using apps/radio/src/app/pages/content/content-view.component.ts and content.resolver.ts with published pages records; show mobile store links only when published and do not invent contact information.
- [X] T048 [US3] After T026 and T044, connect published upcoming show/featured discovery to apps/radio/src/app/pages/home/home.page.ts and finalize public route registration in apps/radio/src/app/app.routes.ts without remounting the player.
- [X] T049 [US3] Add direct-initial-HTML, canonical/share metadata, missing-content, DST and unpublish browser scenarios in tests/e2e/content.spec.ts; verify English launch copy and original song/artist preservation; record results in docs/validation/content.md.

## Phase 6: User Story 4 — Submit a request or dedication (P1; product Phase 1)

**Goal**: Anonymous moderated submission with accurate receipt, private storage and bounded retention.

**Independent Test**: quickstart Q4: durable receipt/idempotency, abuse rejection, no public/private cross-access, expiry before deletion and cleanup within the required deadline. Administrator API tokens from the trusted emulator seed suffice before US5 UI.

- [X] T050 [P] [US4] Write submission schema/idempotency/rate-limit contract tests in apps/backend/src/api/submissions.spec.ts and expiry/reopen/cleanup failure tests in apps/backend/src/retention/submissions.spec.ts and tests/security/submissions.spec.ts.
- [X] T051 [US4] Implement submission validators and immutable expiry calculation in libs/contracts/src/submission.ts; cite data-model.md: submissions.kind, submissions.songText, submissions.message, submissions.contactEmail, submissions.displayName, submissions.permissionToUse, submissions.status, submissions.createdAt, submissions.closedAt, submissions.maxExpiresAt, submissions.expiresAt, submissions.revision, submissions.updatedAt.
- [X] T052 [US4] Implement verified App Check, trusted-network HMAC source buckets, idempotency conflict handling and global circuit breaker in apps/backend/src/security/submission-guard.ts; cite data-model.md: requestKeys.scope, requestKeys.payloadHash, requestKeys.responseId, requestKeys.expiresAt, abuseBuckets.count, abuseBuckets.windowEndsAt, abuseBuckets.expiresAt; never store raw IP or duplicate private payload.
- [X] T053 [US4] Implement POST /submissions plus authorized submission list/detail/moderation handlers in apps/backend/src/api/submissions.ts; enforce transitions/revisions/expiry inside transactions, deny public receipt lookup and emit success only after durable persistence.
- [X] T054 [US4] Implement hourly leased/retryable private cleanup, related-copy inventory and expiry-age alerts in apps/backend/src/retention/submissions.ts and apps/backend/src/retention/health.ts; add cleanup/list indexes to firebase/firestore.indexes.json and enforce data-model.md: submissions.expiresAt, submissions.maxExpiresAt, requestKeys.expiresAt, abuseBuckets.expiresAt and auditEvents.at; remove expired auxiliary records without retaining private payloads, and do not use TTL as sole deadline proof.
- [X] T055 [US4] Build English accessible anonymous request/dedication form with permission default, moderation expectations, safe errors and idempotent retry in apps/radio/src/app/pages/requests/requests.page.ts.
- [X] T056 [US4] Add private submission browser and direct-boundary security scenarios in tests/e2e/requests.spec.ts and tests/security/submissions.spec.ts; exercise exact expiry, closure near maximum, reopening, delayed cleanup and direct Admin SDK-backed API access; record deletion evidence in docs/validation/retention.md.

## Phase 7: User Story 5 — Manage station content (P1; product Phase 1)

**Goal**: The owner and trusted admins share full editing/publishing/moderation access; sign-in alone grants none.

**Independent Test**: quickstart Q3/Q4 using US3 content repositories and US4 request API: create/edit/publish/unpublish content, moderate requests and reject unauthorized direct operations.

- [X] T057 [P] [US5] Write revision-conflict, slug reservation, media approval/revocation/public-GET/version/cache checks and immediate unpublish API tests in apps/backend/src/api/admin-content.spec.ts and apps/backend/src/api/media.spec.ts and real privileged API cases in tests/security/admin.spec.ts.
- [X] T058 [US5] Implement validated content create/edit/publish/unpublish transactions and slug uniqueness in apps/backend/src/content/editor.ts and apps/backend/src/api/admin-content.ts; cite data-model.md: slugReservations.entityId, slugReservations.type, shows.revision, presenters.revision, articles.revision, pages.revision and server audit constraints from data-model.md: shows.createdAt, shows.updatedAt, shows.updatedBy, shows.publishedAt, presenters.createdAt, presenters.updatedAt, presenters.updatedBy, presenters.publishedAt, articles.createdAt, articles.updatedAt, articles.updatedBy, articles.publishedAt, pages.createdAt, pages.updatedAt, pages.updatedBy, pages.publishedAt.
- [X] T059 [US5] Implement private bounded upload/finalize/approval and approved public asset serving in apps/backend/src/api/media.ts; cite data-model.md: media.storagePath, media.contentType, media.size, media.checksum, media.source, media.permissionReference, media.approvedAt, media.ownerUid, media.revision; implement GET/HEAD /media/{id}/{checksum} and revision-checked admin revoke exactly as contracts/http-api.md specifies, without permanent Storage URLs; enforce canonical content-verified MIME/size limits and no-store approval/version checks.
- [X] T060 [US5] Implement Google sign-in, single-role route guards and noindex administration shell in apps/radio/src/app/admin/admin-shell.component.ts and apps/radio/src/app/admin/admin-auth.service.ts; backend remains authoritative and no separate role selector is introduced.
- [X] T061 [US5] Build structured show/presenter/article/page/schedule editors with revision-conflict and DST feedback in apps/radio/src/app/admin/content-editor.page.ts and apps/radio/src/app/admin/schedule-editor.page.ts; no arbitrary HTML rendering.
- [X] T062 [US5] Build private moderation queue/detail in apps/radio/src/app/admin/requests.page.ts; clear expired data at deadline, disable offline persistence and preserve permission-to-use boundaries; expose no automatic broadcast queue insertion.
- [X] T063 [US5] Add admin publishing/unpublishing/media/moderation flows in tests/e2e/admin.spec.ts and privileged handler denial cases in tests/security/admin.spec.ts; verify both owner/trusted admin have identical full access and unpublishing also denies old links; record evidence in docs/validation/admin.md.

## Phase 8: User Story 6 — Deploy and operate the web platform (P1; product Phase 1)

**Goal**: Reviewable isolated previews and reproducible Firebase release/rollback while current Pages remains available.

**Independent Test**: quickstart Q7 using completed US1–US5: preview deep routes, API/private denial and pinned backend rollback. Remote actions require existing authorization covering the specific environment/cost; record a blocked release task instead of marking an unperformed deployment complete.

- [ ] T064 [P] [US6] Write build-output/env/route/rewrite checks in tests/deployment/config.spec.ts and preview smoke in tests/e2e/preview.spec.ts, including expired signed links after key rotation and privacy-preserving rollback.
- [x] T065 [US6] Prepare explicit environment aliases, asset/API/SSR rewrite precedence, pinTag and cache/noindex settings in firebase.json, .firebaserc and apps/radio/Dockerfile; preserve supplied production identifiers and do not provision regions/databases automatically.
- [x] T066 [US6] Add locked install/build/unit/emulator/Playwright CI in .github/workflows/ci.yml with compatible Node and no deploy credentials for forks; package scripts must pass the quickstart surface.
- [x] T067 [US6] Prepare repository/environment-scoped OIDC deployment workflow and non-production isolation assertions in .github/workflows/preview.yml and scripts/verify-environment.mjs; require authorized non-production project configuration rather than falling back to production.
- [x] T068 [US6] Prepare protected-environment promotion of tested artifacts in .github/workflows/release.yml and scripts/release.mjs; keep .github/workflows/deploy.yml serving Pages until approved cutover and never silently activate live deployment on master during preparation.
- [ ] T069 [US6] Document actual project inspection, cost/region/IAM prerequisites, DNS/TLS steps, signing-key retention, compatible schema/rules rollback and incident thresholds in docs/operations/firebase-release.md and docs/operations/retention.md; distinguish alerts from hard budget guarantees.
- [ ] T070 [US6] When remote preview/project activation is authorized, deploy isolated candidate, run all relevant web/security/retention scenarios and rehearse pinned-revision rollback; record measured evidence and pending prerequisites in docs/validation/firebase-preview.md; otherwise leave this task open.
- [ ] T071 [US6] Only after T070 and all applicable T087/T088/T089/T090/T091 pre-release checks have passed for the exact candidate commit, and actual production-transition authorization covers the action, execute recorded domain/hosting migration, validate external production routes/audio/privacy, and transition .github/workflows/deploy.yml to the reviewed Firebase release flow; record DNS/SSL verification and rollback outcome in docs/validation/production-cutover.md; leave open until performed.

## Phase 9: DEFERRED User Story 7 — Android first, then iOS (product Phase 2)

**Goal**: Native background listening, system controls and native-owned sleep timer through the shared player.

**Independent Test**: quickstart Q8 with actual Primcast stream on physical Android/iPhone. Native work begins after the web stage; perform the Android spike/implementation/acceptance first, then iOS. No native spike is a web prerequisite.

- [ ] T072 [P] [US7] Define adapter contract and physical-device acceptance cases in libs/player/src/native-adapter.spec.ts and docs/validation/native-matrix.md, including metadata without restart, deadline under suspended JS, explicit-stop intent and sole engine ownership.
- [ ] T073 [US7] Add browser-only native build target/scripts and explicit Capacitor8 configuration in apps/radio/capacitor.config.ts, angular.json and package.json; generate apps/radio/android and apps/radio/ios with real app identifiers only when supplied and document tool/device requirements in docs/mobile/setup.md.
- [ ] T074 [US7] Run candidate native-audio plugin feasibility trial through apps/radio/src/app/native/audio-spike.ts and record exact versions/real-device results in docs/validation/native-spike.md; reject/extend candidate if streaming, metadata, interruption or timer requirements fail; no paid plugin activation assumed.
- [ ] T075 [US7] Implement accepted native engine adapter and platform selection in libs/player/src/native-adapter.ts and apps/radio/src/app/native/player-provider.ts; add minimal native extensions under apps/radio/android/app/src/main/java and apps/radio/ios/App/App only for demonstrated gaps.
- [ ] T076 [US7] Implement native-owned sleep deadline, background metadata/system controls and interruption/headset/network reconciliation in apps/radio/src/app/native/media-session.ts and its required Android/iOS native bridge files; no suspended-JS timer assumption or browser engine fallback.
- [ ] T077 [US7] Add English sleep-timer control and platform-capability settings in apps/radio/src/app/pages/settings/settings.page.ts and libs/ui/src/player/sleep-timer.component.ts; reconcile state after resume without restarting stopped audio.
- [ ] T078 [US7] Execute physical Android/iPhone 30-minute lock, calls/headsets/system controls/network switch/metadata and timer acceptance, recording timings/versioned redacted evidence in docs/validation/native-devices.md; missing macOS/devices remain explicit open verification.
- [ ] T079 [US7] Prepare signed test builds, privacy/store metadata and independent publication checklist in docs/mobile/release.md with signing material outside source control; record distributable artifacts in docs/validation/mobile-builds.md and do not publish to stores under implementation-only authorization.

## Phase 10: DEFERRED User Story 8 — Participate and return (product Phase 3, future increment)

**Goal**: Voting, saved references, opt-in reminders and newsletter with honest delivery/consent.

**Independent Test**: quickstart Q9 after the Phase3 design gate; verify campaign limits, local saves, denied permissions and unsubscribe. Existing design intentionally defers identity/delivery choices: implementation below cannot start until the first task updates the relevant design/contracts. These future tasks are not part of the web/mobile MVP completion claim.

- [ ] T080 [US8] Resolve voting window/limits/abuse identity, local versus cross-device saved behavior, reminder channels and newsletter provider/consent/retention in specs/001-radio-platform/contracts/participation.md and specs/001-radio-platform/data-model.md; record required owner decisions and validate the plan before implementing provider-dependent features.
- [ ] T081 [US8] After T080, add executable acceptance tests in tests/e2e/participation.spec.ts and apps/backend/src/api/participation.spec.ts against the resolved contract; cover duplicate/closed voting, references without on-demand audio, permission denial and unsubscribe.
- [ ] T082 [US8] After T080, implement local saved airplay references and expiry-aware display in apps/radio/src/app/pages/saved/saved.page.ts and libs/station/src/saved-tracks.ts; use the newly resolved data-model.md savedTrackReference fields, not private or playable music copies.
- [ ] T083 [US8] After T080, implement curated campaign administration, limited anonymous vote API and public voting page in apps/backend/src/api/votes.ts and apps/radio/src/app/pages/voting/voting.page.ts using the newly resolved votingCampaign/vote constraints; never imply automatic broadcast scheduling.
- [ ] T084 [US8] After T080, implement the selected opt-in reminder channel in apps/radio/src/app/pages/shows/reminder.component.ts and apps/backend/src/api/reminders.ts where needed; denied permission must leave listening usable and cancellation must stop delivery.
- [ ] T085 [US8] After T080 and provider activation authorization, implement subscribe/consent/unsubscribe flow in apps/backend/src/api/newsletter.ts and apps/radio/src/app/pages/newsletter/newsletter.component.ts; use provider sandbox before production delivery and keep credentials server-only.
- [ ] T086 [US8] Run resolved participation scenarios and record consent/delivery/cancellation results in docs/validation/participation.md; do not mark provider-dependent tests passed without actual sandbox evidence.

## Phase 11: Polish and cross-cutting release evidence

Run applicable T087–T091 before each selected product release, not after publication and not only after Phase3. Numbering does not override the explicit dependency gate before T071. Runtime checks are not performed by task generation; release gates remain open until evidenced.

- [ ] T087 [P] Run axe plus manual keyboard/screen-reader/contrast/reduced-motion checks across launch routes at required widths in tests/e2e/accessibility.spec.ts and record WCAG2.2 AA gaps/remediation in docs/validation/accessibility.md.
- [x] T088 Remove redundant Bootstrap layout/assets only after Ionic route migration is verified in apps/radio/src/styles.css and angular.json; audit English copy, empty states, public metadata and mobile-store link visibility without adding mirrored cosmetic tests.
- [ ] T089 Run five-person first-visit listening/history usability check and record unassisted task completion in docs/validation/usability.md; track failures rather than fabricating participant evidence.
- [ ] T090 Audit no private SSR/log/analytics/offline copies, credential handling, query bounds, signatures and retention restore behavior; add meaningful missing regression cases in tests/security/release.spec.ts and evidence in docs/validation/security-review.md.
- [ ] T091 Before T071, run implemented quickstart scenarios for the selected candidate and reconcile applicable FR/SC against pre-release evidence in docs/validation/release-evidence.md, requiring completed T070 and applicable T087–T090 results; explicitly separate future cutover/mobile/Phase3/post-launch observations so this gate has no dependency cycle; update specs/001-radio-platform/quickstart.md only to match actual runnable commands and leave unperformed remote/device checks open.
- [ ] T092 After authorized production analytics activation, establish the 30-day conversion/active-listening/return/acquisition baseline in docs/validation/audience-baseline.md with consent limitations and separate provider-wide statistics; do not claim growth from implementation alone.

## Owner correction: production project (2026-12-03)

radiobalu-abaa4 is production now, using radio-production, release.yml and deployment/radiobalu.production.json. The default Firebase URL is its current production host; customDomainEnabled:false delays custom-domain origins/canonical/indexing until actual cutover. The staging workflow/profile/alias were removed. This supersedes earlier staging classification, not the requirement to keep old Pages content/DNS intact or verify the deployed app. No cloud environment was renamed remotely.

## Owner update: deployment inputs (2026-12-03)

The solo owner removed the committed reviewer evidence JSON requirement. Deployment workflows now accept only the tested CI run ID and candidate SHA; no evidence path, reviewer attestation or JSON acceptance booleans are checked by the release script. Existing artifact integrity, explicit project/branch/environment configuration and production-transition authorization checks remain. Operational/test documentation remains useful but is not a pipeline input.

## Owner update: project-URL testing (2026-12-03)

Use radiobalu-abaa4 in explicit staging mode on its web.app URL before custom-domain cutover. Freeze automatic Pages publishing now while preserving the deployed legacy site and DNS. The staging workflow is manual, pins this exact project and retains cloud prerequisite checks. Local/emulator mode stays demo-only; separate preview mode stays isolated from radiobalu-abaa4. T069/T070/T071 remain open until actual inspection, hosted acceptance and later domain transition. This supersedes earlier instructions to retain automatic Pages publishing during preparation, not the requirement to preserve the existing public site.

## Dependencies and execution order

### Phase graph

```text
Setup T001–T008
  -> Foundation T009–T019
     -> US1 T020–T029 (first demonstrable MVP)
     -> US2 tests/models T030–T033/T035 (independent work can start)
US1 parser T023 + US2 models/signatures T032/T033 -> US2 ingestion T034
US2 endpoints/UI/cleanup -> US2 validation T040
     -> US3 read-side T041–T047 (can use emulator content)
US1 homepage/player T026 + US3 public content T044 -> US3 integration T048 -> T049
     -> US4 T050–T056 (API moderation uses foundation auth)
US3 + US4 -> US5 T057–T063
US1 + US2 + US3 + US4 + US5 -> US6 T064–T071
Web completion -> Android work/acceptance in US7 -> iOS work/acceptance in US7 (T072–T079 deferred during web)
Core web/mobile + Phase3 design gate T080 -> US8 T081–T086
Selected candidate -> applicable pre-release checks T087–T090 -> evidence gate T091
T070 + T091 + production-transition authorization -> T071 (production cutover)
Authorized production analytics + 30 days -> T092
```

No story depends on a later story for its independent test. US2 ingestion explicitly requires the US1 parser T023, and US3 home integration explicitly requires T026; their independent read-side/model work may start earlier: public content uses synthetic seeding before US5 editing UI, and US4 moderation tests call the authenticated API before US5 queue UI. Production US6 acceptance deliberately integrates US1–US5. US7 needs the shared playback contract, not completed production DNS.

### Within-phase prerequisites

- T002 -> T003 -> T004 -> T005 -> T006 -> T007; T008 follows actual workspace commands.
- Foundation: T009/T010 precede T011; T012 is independent of transport; T013 precedes T014; T015 precedes lease/time consumers; T016 precedes T017; T018 uses common validation; T019 follows model-independent emulator/security setup. Seed additional entity fixtures as their models are implemented.
- Story tests precede the implementation they exercise. A failing test due only to an unrelated toolchain failure is not acceptance evidence.
- US1: T022/T023 -> T024; T021/T025 -> T026; T021 measurement tests -> T027 -> T028; T029 follows working UI/tests. T027 may use a no-op consent-controlled transport until remote analytics activation is authorized; tests use the recording transport and never require production analytics.
- US2: T032 -> T033/T035; T023 + T032/T033 -> T034; T035 and T033 -> T036/T037; endpoints -> T038; cleanup and all archive checks -> T040. T034 must reuse the normalized provider parser rather than inventing a second interpretation.
- US3: T042 -> T043/T044; T044 -> T045/T046/T047; T026 + T044 -> T048 integrates US1; T049 validates complete public routes.
- US4: T051/T052 -> T053; T051/T053 -> T054; T055 consumes the agreed API; T056 validates the whole path and cleanup. File conflicts in firestore.indexes.json are serialized after US2/US3 index changes.
- US5: T058/T059 -> T061; T060 -> T061/T062; request UI uses T053; T063 validates public denial immediately after changes.
- US6: T065/T066 -> T067/T068; T069 precedes T070; T070 plus all applicable T087–T090 results precede T091; T091 precedes T071. T091 is pre-release evidence and does not require the future cutover result. T070/T071 stay unchecked without actual authorized execution. Prepare config/workflows without automatically replacing the active Pages workflow.
- US7 (deferred): after web completion, refine T072–T079 into platform-specific tasks; complete Android config/spike/adapter/controls/timer/device checks/build preparation before starting the equivalent iOS work. No mobile task or toolchain is a dependency of T071 or web T091. Candidate capability must still be proven on the real stream.
- US8: T080 must resolve and document the deferred policies and model/contracts before T081–T086. After T081, independent feature work can be scheduled separately with its own provider authorization. Do not mark Phase3 complete because only local saved references work.
- T087/T088/T089/T090 run on the selected release candidate after its core stories are integrated; T088 changes invalidate affected earlier checks and require reruns. Complete these checks and T070 before the pre-release T091 evidence gate, then T071. T091 excludes future T071 results, later-phase/device work outside the selected release, and post-launch T092; their open status must be explicit. Append actual cutover results after T071, without making pre-release evidence depend on cutover. T092 is post-launch observation, not a cutover prerequisite.

### Parallel execution examples per story

| Story | Ready work that can proceed separately | Join point |
|---|---|---|
| US1 | T020 parser tests and T021 player-state tests | Implementation consumes both contracts before T028 |
| US2 | T030 ingestion/search tests and T031 share/API tests | T032–T037 fulfill the tested contracts |
| US3 | T041 tests before implementation; after T044, page UI T046 and server metadata T045 touch separate primary files | Serialize app.routes.ts/server integration before T049 |
| US4 | After submission schema/transport are stable, T055 form work can proceed alongside T054 cleanup | Both must finish before T056 |
| US5 | After T058/T059, T061 content UI and T062 moderation UI use separate pages | Shared admin navigation changes must be serialized before T063 |
| US6 | After T065/T066, preview T067 and release T068 workflow authoring use different files | T069/T070 verify integration; no simultaneous production mutations |
| US7 | After T075, T076 native media logic and T077 timer/settings UI can proceed against the same stable adapter contract | Physical acceptance T078 joins both |
| US8 | Only after T080/T081: saved references T082 and voting T083 use separate modules | Shared navigation/provider configuration integrated before T086 |

Parallel examples require their named prerequisites and ownership coordination; tasks lacking [P] remain sequential by default. No simultaneous edits to package.json, angular.json, app.routes.ts or shared Firebase indexes.

## Requirement and scenario traceability

| Requirement group | Implementing task coverage | Validation |
|---|---|---|
| FR-001–004, FR-018 | T022–T026; foreground status and anonymous access | T020/T021/T028/T029, Q1 |
| FR-005–006 | T032–T040; archive identity, independent ingestion and gaps | T030/T031/T040, Q2 |
| FR-007–008, FR-017, FR-019 | T016/T017/T026/T038/T042–T049/T055 | T049/T087/T089, Q3/Q5 |
| FR-009, FR-015, FR-020 | T012–T014/T018/T052–T063 | T014/T056/T063/T090, Q3/Q4 |
| FR-010, FR-022 | T051–T056/T062; bounded private lifecycle | T050/T056/T090, Q4 |
| FR-011 | T023/T026/T059; approved media or station fallback | T020/T028/T057/T063 |
| FR-012–013 | T027/T028/T092; consent-only device returns, registered acquisition and accurate playback | Q6, measurement contract tests and post-activation baseline |
| FR-014 | T072–T079; native audio/controls/timer | Q8 physical-device evidence |
| FR-016 | T064–T071; isolated Firebase release and rollback | Q7 |
| FR-021 | T032/T033/T036–T040; expiry and signed links | T031/T040/T064/T070 |
| FR-023 | T032/T036/T038 | T030/T040, Q2 |
| US8 later features | T080–T086 | Q9 |
| SC-001–004 | T029/T040 | Controlled startup/route and 24h ingestion evidence |
| SC-005–008, SC-013 | T049/T056/T063/T087/T089/T090 | Responsive/accessible/publication/security/usability results |
| SC-009–010 | T070/T071/T078/T079 | Hosted rollback and physical-device evidence |
| SC-011–012 | T027/T028/T092 | Consent/active-duration and 30-day baseline |

All constrained model records have implementing ownership: station/live T022/T023; ingestion/gaps T034; airplay/search/shares T032/T033; editorial T042/T058; schedule T043; submissions T051/T053/T054; administrators T013; slug reservations T058; request keys/abuse T052; audit T018; media T059. Phase3 entity field constraints must first be defined by T080; they are not invented by later implementation tasks.

## Implementation strategy

1. Complete Setup/Foundation, then US1 and applicable accessibility/security checks for the first working web MVP. Demonstrate locally; this is not the complete web release.
2. Add US2, US3 and US4 as independent increments; add US5 administration. Re-run prior listening checks after each integration.
3. Prepare US6, complete T070 plus applicable T087–T090 checks and T091 pre-release evidence, then execute T071 only under actual transition authorization. Local completeness is reported separately from production transition.
4. After the web stage, refine and complete Android work and physical-device acceptance; then implement iOS and run iPhone acceptance. No early native spike during web implementation. Store preparation does not authorize publication.
5. Defer US8 execution until its design gate and the later product phase. No stub buttons pretending those features work.
6. Keep tasks unchecked until their code and required evidence are complete. External prerequisites/device absence create explicit remaining work; they are never substituted with fabricated passes. Do not auto-commit or publish based solely on this task document.
