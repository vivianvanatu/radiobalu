# Research: Radio Balu

**Date**: 2026-11-24. Decisions resolve technical design unknowns; project access and device behavior are not verified.

## R1 — Framework/workspace

**Decision**: Angular21 latest patch, TypeScript5.9, Ionic9, Capacitor8, Node22.22.3+ on final toolchain; npm workspaces and Angular libraries. Upgrade each Angular major under its compatible intermediate toolchain.
**Rationale**: Supported Angular/Ionic combination without adding TypeScript6 migration; small workspace does not need Nx.
**Alternatives**: Angular22 adds simultaneous TS6 work; React Native/Flutter replace existing frontend; Nx can be added when needed.
**Sources**: [Angular compatibility](https://angular.dev/reference/versions), [Ionic support](https://ionicframework.com/docs/angular/overview), [Capacitor environment](https://capacitorjs.com/docs/getting-started/environment-setup).

## R2 — Native audio

**Decision**: Acceptance spike for BSD-licensed @smartcompanion/native-audio-player; extend native adapter locally for missing metadata/timer capabilities, or reject candidate before release.
**Rationale**: Remote streaming documentation does not prove actual Primcast playback during JS suspension. Require physical30-minute trials, metadata without restart, controls/interruption/recovery, native-owned sleep deadline.
**Alternatives**: HTML audio alone does not prove mobile requirements; Capawesome Audio Player is a candidate requiring license/cost review before any purchase.
**Sources**: [Maintainer repository](https://github.com/smartcompanion-app/native-audio-player), [Capawesome](https://capawesome.io/docs/sdks/capacitor/audio-player/).

## R3 — Hosting and searchable public HTML

**Decision**: Firebase Hosting assets/routing, Cloud Run Angular SSR, gen2 API/ingestion Functions with Node22, Firestore Standard/Storage. Pin rewrites to backend revisions; no-store publication-sensitive HTML/JSON.
**Rationale**: SSR displays published content and denies unpublished URLs without a new site build. Node22 is documented for Functions; recheck lifecycle before deployment.
**Alternatives**: SPA-only weakens previews; static prerendering cannot immediately remove released content; App Hosting not needed for the explicit Hosting migration.
**Sources**: [Hosting rewrites/pinTag](https://firebase.google.com/docs/hosting/full-config), [Functions runtime](https://firebase.google.com/docs/functions/manage-functions), [Runtime lifecycle](https://docs.cloud.google.com/functions/docs/runtime-support).

## R4 — History

**Decision**: One-minute scheduled snapshots, expiring lease, idempotent station/time/title identities, gap health record. Separate live endpoint polled every5s by active clients.
**Rationale**: Collection must run without visitors; ten entries may be exhausted by rapid jingles/outages, so gaps are disclosed.
**Alternatives**: Client-only ingestion misses unattended periods; faster always-on workers require evidence/cost justification.
**Source**: [Scheduled functions/overlap](https://firebase.google.com/docs/functions/schedule-functions).

## R5 — Search

**Decision**: Indexed normalized word-prefix arrays with date bounds and stable server pagination. Search3–32-character words, maximum5 words, AND filter against bounded candidates. No arbitrary substring/fuzzy claim.
**Rationale**: Satisfies artist/title lookup without a search vendor. Firestore Enterprise text search is a separate edition, not assumed available in the user's project.
**Alternatives**: Enterprise/search vendor only if fuzzy ranking or arbitrary substrings become required.
**Source**: [Firestore text search](https://firebase.google.com/docs/firestore/enterprise/text-search).

## R6 — Security and environments

**Decision**: Deny direct client Firestore/Storage access; server handlers verify token/revocation/admin membership and return public projections only. App Check and rate limits for anonymous writes. Local emulator project by default; dedicated authorized non-production project for hosted previews.
**Rationale**: Admin SDK bypasses client rules; authorization belongs in handlers. Hosting channels do not isolate database/Auth. No public role-granting endpoint.
**Alternatives**: Direct client writes create duplicate validation/security paths; shared production preview data risks private records.
**Sources**: [Firestore access rules](https://firebase.google.com/docs/firestore/security/rules-conditions), [App Check](https://firebase.google.com/docs/app-check), [Hosting channels](https://firebase.google.com/docs/hosting/manage-hosting-resources).

## R7 — Delivery and defaults

**Decision**: GitHub OIDC Workload Identity Federation restricted to repository/branch/protected environments, separate deployment/runtime identities, no long-lived JSON keys. Fork PRs get tests only. Confirmed English-only launch, UTC storage/Bucharest display, one administrator role and 90-day public history; private expiry is the earlier of closure+90 days or submission+180 days. Analytics stays disabled until opt-in/privacy ready; artwork stays branded until approved.
**Rationale**: Secure release preparation without unapproved activation or invented content.
**Alternatives**: Production service credentials in CI or automatic domain edits are excluded.
**Source**: [Google GitHub auth action](https://github.com/google-github-actions/auth).


## R8 — Retention enforcement and expired share links (clarification follow-up)

**Decision**: Compute immutable maxExpiresAt=createdAt+180 days and initial expiresAt=maxExpiresAt. Closure sets expiresAt=min(existing expiresAt, closedAt+90 days, maxExpiresAt); reopening never extends it. Admin list/detail/moderation all reject expired records synchronously. Hourly scheduled cleanup performs idempotent bounded deletion with an overlap lease, retries and cleanup-age alerts; delete private related copies too. Optional TTL is defense in depth only.
**Rationale**: The confirmed policy requires immediate denial and deletion within24h. Firebase describes TTL deletion as typically within24h, not a deadline guarantee, and it does not remove subcollections. Alert when oldest deletion backlog reaches2h, escalate at12h and treat >=24h as a retention incident; release validation must demonstrate recovery capacity. No system can claim success during an unhandled service outage.
**Alternatives**: TTL-only cannot establish the required deadline; manual deletion does not implement the accepted policy.
**Sources**: [Firestore TTL](https://firebase.google.com/docs/firestore/ttl), [Deletion behavior](https://firebase.google.com/docs/firestore/manage-data/delete-data), [Scheduled functions](https://firebase.google.com/docs/functions/schedule-functions).

**Decision**: Preserve internal deterministic event hashes but expose versioned server-signed share references carrying eventHash, stationId and playedAt. Retain historical public verification keys; store signing private keys only as server secrets. A verified expired reference returns410 with a generic expiry notice and Listen Live even after deletion, without song details. Invalid references return404.
**Rationale**: A hash-only ID cannot establish whether a deleted record once existed. Signed references avoid keeping track titles or permanent database tombstones to support expired URLs.
**Alternatives**: Durable minimal tombstones would grow indefinitely; returning404 for every deleted link would lose the confirmed expiry experience.

## Resolution

No unresolved technical design marker remains. Runtime feasibility is an explicit native acceptance gate, not a promise of plugin capability. Existing project regions/billing, approved costs, named admins, content, privacy experience, production transition and mobile signing/devices remain release dependencies. Phase3 identity/delivery decisions remain outside the initial feature implementation.


## R9 — Analysis corrections: release gates, media and measurement

**Decision**: Require US1 parser/home task prerequisites explicitly for dependent US2/US3 integration. Require preview evidence and applicable accessibility/security/usability/final candidate checks before production cutover, excluding future cutover and post-launch observations from the pre-release gate.
**Rationale**: Task numbering and broad release descriptions are not sufficient dependency contracts. Preserve the full source tree and a Pages-compatible artifact during migration.
**Alternatives**: Treating polish as post-release or permitting parser consumers to race foundational story work contradicts the intended release process.

**Decision**: Serve approved uploaded media through live-checked GET/HEAD with no-store and explicit admin revocation; keep direct Storage denied. Configure immutable caching only for packaged application assets.
**Rationale**: Permanent public URLs/cache cannot support immediate revocation checks. An existing downloaded image cannot be remotely erased.
**Alternatives**: Long-lived public Storage URLs are excluded for revocable editorial uploads.

**Decision**: Define consent-only, fixed90-day local pseudonymous identity, inactivity-bounded sessions, device-session return rate and coarse allowlisted campaign/referrer attribution in contracts/measurement.md. No cross-device/person claims or raw URLs/private fields. Provider retention is configured separately before activation.
**Rationale**: Playback events alone do not define returning usage and acquisition. A no-op/recording transport permits local testing without activating production analytics.
**Alternatives**: Fingerprinting, administrator identity reuse and pre-consent event collection are excluded.

## R10 — Delivery order chosen by the owner

**Decision**: Web first, Android second, iOS last. Defer native tooling and plugin spikes from web implementation; refine combined mobile tasks before executing the Android stage. Keep the shared playback interface and one frontend.
**Rationale**: Focus implementation and validation on the website, then reuse working behavior on one mobile platform at a time. Android completion does not depend on Apple build/device availability.
**Alternatives**: Simultaneous Android/iOS work and an early native spike during the web stage are superseded by this explicit user preference. Participation stays later scope.
