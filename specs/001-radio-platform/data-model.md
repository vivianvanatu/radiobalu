# Data Model: Radio Balu

## Conventions

Firestore Standard; UTC timestamps internally, RFC3339 UTC at HTTP boundary. Text limits count trimmed Unicode code points. Reject NUL/control characters except message line breaks. Direct client Firestore/Storage access denied. Admin SDK handlers enforce authorization; public projections never include private fields. Expiry is checked synchronously in reads, not left to eventual cleanup.

## Records

| Path | Fields | Validation/relationships |
|---|---|---|
| stations/balu | name, description, timeZone, allowedStreamUrls, metadataUrl, branding, revision | Backend-configured HTTPS allowlist; no user-controlled fetch URL |
| ingestion/balu | leaseOwner, leaseUntil, lastAttemptAt, lastSuccessAt, newestAt, lastErrorCode | Server-only90s transaction lease; public exposes coarse health only |
| airplays/{id} | stationId, playedAt, rawTitle, artist?, title?, kind, artwork?, wordPrefixes[], observedAt, expiresAt, shareReference | rawTitle1–512; valid epoch; kind music/jingle/unknown; unknown parsing preserves original |
| ingestionGaps/{id} | stationId, startedAt, endedAt?, reason, completeness | Uncertainty record; never invented missing track count |
| shows/{id} | slug, title, summary, blocks[], presenterIds[], image?, status, revision, audit fields | title1–120; draft/published/archived; structured sanitized text |
| presenters/{id} | slug, displayName, biography, approvedImage?, status, revision, audit fields | Only real approved identities; public published projection |
| scheduleSeries/{id} | showId, weekdays[], localStart, durationMinutes, zone, exceptions[], revision | Admin-only; creates rolling90-day occurrences |
| scheduleOccurrences/{id} | showId, startsAt, endsAt, sourceZone, localDate, seriesId?, status, revision | end>start; published occurrence and referenced show required |
| articles/{id} | slug, title, excerpt, blocks[], featured, artistName?, approvedMedia[], status, revision, audit fields | excerpt<=300; valid structured body/assets before publication |
| pages/{key} | title, blocks[], status, revision, audit fields | about/contact/listening-help/privacy |
| submissions/{id} | kind, songText, message?, contactEmail?, displayName?, permissionToUse, status, createdAt, closedAt?, maxExpiresAt, expiresAt, revision, updatedAt | request/dedication; song1–200, message<=1000, name<=80, email<=254, permission false by default |
| administrators/{uid} | active, role, updatedAt, updatedBy | One role=admin with full content/request access; trusted operator grants it; no restricted presenter/editor/moderator roles at launch |
| slugReservations/{type-slug} | entityId, type | Transactional uniqueness; only explicitly validated old-slug redirects |
| requestKeys/{digest} | scope, payloadHash, responseId, expiresAt | HMAC idempotency key,24h expiry |
| abuseBuckets/{digest} | count, windowEndsAt, expiresAt | Rotated HMAC source identifier, no stored rawIP |
| auditEvents/{id} | actorUid, action, targetType, targetId, revision, at | No submission body/contact text; provisional90-day retention |
| media/{id} | storagePath, contentType, size, checksum, source, permissionReference, approvedAt?, ownerUid, revision | Private until approved; PNG/JPEG/WebP up to5 MiB, content-verified; revision-controlled approval/revocation |

Audit fields: createdAt, updatedAt, updatedBy, publishedAt where applicable. Server assigns them. Revision increments each write; optimistic concurrency prevents silent overwrites.

## Airplay identity and ingestion

ID = SHA256(canonical stationId, integer provider playedAt seconds, exact trimmed rawTitle). Same tuple creates once; repeat song later creates a distinct event. expiresAt=playedAt+90 elapsed UTC days. Create and retain a stable public shareReference at ingestion: version, verificationKeyId, canonical stationId/eventHash/playedAt payload and server signature. Ed25519 signing uses server-secret private keys; public verification keys for old links remain available after rotation. Reingestion does not replace existing references. Clients treat references as opaque. Different titles at one timestamp remain separate, flagged uncertain collision; provider corrections are not silently destructive.

Consume complete provider history, validate records, create-if-absent in bounded batches. Lease reduces overlap; deterministic IDs provide correctness. Reject impossible dates outside configured retention/future-skew allowance with metrics. Never substitute provider.updated or fetch time for an unknown song start.

Suspect a coverage gap on failed polls or non-overlapping ten-entry windows. This does not prove how many songs are missing. A24-hour run evaluates loss at station cadence. No guaranteed full backfill.

## Live snapshot (transport/cache)

stationId; rawTitle/artist/title nullable; artwork {url,source,isFallback}; listeners number|null; live boolean|null; streamUrl; providerUpdatedAt|null; fetchedAt; lastSuccessAt|null; stale.
Unknown count stays null. Foreground5s polling, backend cache max5s, stale30s since successful upstream fetch. Failed metadata never pauses playback. Validate endpoint and redirect hosts against backend allowlist.

## Search and indexes

Normalize NFKD, remove combining marks, lowercase, split letter/digit words. Store unique prefixes length3–32 of each word. Maximum8192 entries per512-code-point title; test worst-case document/index byte sizes and Firestore limits. Exempt body/contact fields from automatic indexing.

Composite indexes:
- airplays: stationId ASC, playedAt DESC, documentID DESC.
- airplays: stationId ASC, wordPrefixes ARRAY, playedAt DESC, documentID DESC.
- scheduleOccurrences: status ASC, startsAt ASC.
- shows/articles/presenters: status ASC, slug ASC.
- articles: status ASC, publishedAt DESC.
- submissions: status ASC, createdAt DESC.

Use first query prefix array-contains plus station/date constraints; AND-filter other prefixes on server. Scan max200 candidates/page; return max50 matches. Cursor advances past last examined candidate, even on zero matches. Date range default7/max90 days. Exact date browsing without q works. No fuzzy/arbitrary substring claim; never download full archive to browser.

## Transitions and retention

Content draft -> published -> draft/archived; publish validates content/media/references. Every SSR/API request rechecks published state. no-store prevents server/CDN stale copies after unpublishing. Already downloaded user copies cannot be erased. History queries exclude playedAt <= now-90 days, regardless of requested bounds or cleanup lag; exact expiry also denies detail. Valid signed references at/after expiry return410 with generic expiry notice and Listen Live, including after deletion. Forged/invalid references and valid unexpired references with no record return404. No title, artist or artwork is serialized in the expired HTML/API response. Drafts/unknown content detail404.

Submissions received -> reviewed -> selected/declined -> closed; reopen before expiry only. Selection never queues audio. Moderation permission does not automatically publish a dedication. maxExpiresAt=createdAt+180 elapsed UTC days is immutable, and initial expiresAt=maxExpiresAt. On closure, expiresAt=min(existing expiresAt, closedAt+90 days, maxExpiresAt). Reopening cannot extend expiry. Every admin list/detail/export/moderation operation checks now<expiresAt, including inside mutation transactions. Expired private data returns404 without content; lists omit it even before deletion. Refresh active admin views at expiry and clear expired detail from application state; do not persist private responses offline.

Schedule materializes90-day occurrences using series/local-date deterministic IDs, stored UTC and source zone. Reject nonexistent DST times and require explicit offset for ambiguous times. Editing series replaces future occurrences with exceptions/cancellations while retaining past audit.

Phase3 entities: votingCampaign/vote, local savedTrackReference, reminderPreference, newsletterConsent. Define their identity/delivery/retention contracts before enabling them; no provider or account provisioned now.


## Retention execution and localization

Hourly trusted cleanup queries expiresAt<=now in bounded batches, deletes records idempotently, and retries failures under an expiring lease. Index submissions.expiresAt and airplays.expiresAt for cleanup. Measure oldest pending deletion age and successful cleanup time; alert at2h, escalate at12h, and treat24h overdue as an incident. Private submission content and personal details must be physically removed within24h of expiry, not merely hidden. TTL may be a fallback, never the only worker.

Keep private submissions flat. Any later private attachment, duplicate payload, related record or subcollection must be explicitly enumerated and deleted by the same retention job. Audit entries contain only action metadata, never copies of message/contact text. Request-key rows retain hashes/receipt IDs only and expire24h after request. Do not introduce private payload exports/backups without defining retention for those copies; restoration must apply expiry before data is served. Privacy denial still works during cleanup outages, but a missed physical deadline is a failed acceptance criterion, not a guaranteed cloud capability.

All launch navigation, editorial authoring fields, forms and system messages are English. No locale switcher or translated content schema is required. Artist names and raw provider titles remain original. Prefix search ignores case/diacritics and requires every entered word to match; black matches Blackberry, berry and blakberry do not. Overlong/short/too-many query words produce guidance instead of silent truncation.

## Media visibility

media.revision increments on approval/revocation, with If-Match conflict checks. media.approvedAt is cleared on revocation. The public image address includes media.checksum; byte replacement creates a new version. GET/HEAD media lookup verifies approval/checksum and serves no-store bytes without private paths or permanent Storage URLs. Direct Storage access remains denied. This narrows the earlier general media allowlist and separates revocable editorial media from immutable application assets.

## Optional measurement entities (not public Firestore collections)

MeasurementIdentity fields: installationId (cryptographically random, device/browser-profile scoped, consent-only), createdAt (UTC), expiresAt (createdAt+90 elapsed days, immutable), sessionId (random), sessionLastActivityAt (UTC), hasPriorSession (boolean). Reset at identity expiry, storage clearing or opt-out; never reconstruct identity. New session after30 minutes without observed activity/playback. No account or cross-device linkage. Raw identity is not placed in public records or server request logs.

MeasurementEvent fields: type (visit_session_start/playback_start/playback_failure/listening_interval), eventAt (UTC), installationId (consent-only identity reference), sessionId (current measurement session), platform (web/android/ios), returningDevice (boolean, session-start only), source (direct/search/social/email/partner/other/unknown), campaignId (nullable, registered allowlist only), entryRoute (known route template only), activeMs (nonnegative measured monotonic duration, interval only), errorCode (sanitized application enum, failure only). Unknown fields rejected. No full URLs, query strings, personal submission text or administrator IDs. Transport/provider retention is separate from local identity expiry and must be documented before activation. See contracts/measurement.md for acquisition and return definitions.
