# HTTP API Contract v1

Base /api/v1 on web; explicit environment HTTPS origin on native. JSON UTF-8, RFC3339 UTC timestamps. Shared validation schemas live in libs/contracts. No arbitrary provider URLs accepted.

## Transport

Detail {data:object}; list {data:object[],page:{nextCursor:string|null,hasMore:boolean}}.
Error {error:{code,message,fields?},requestId}; never stack/private values.
400 invalid;401 bad identity;403 unauthorized/invalid required App Check;404 absent/unpublished;409 revision/idempotency conflict;410 expired public track;429 limit with Retry-After;503 unavailable.
HTML/content/live/private JSON no-store initially; immutable packaged application assets may cache. Uploaded editorial media follows the separate no-store/revocation contract below. Reject unknown write fields. Body max16KiB submissions/256KiB editorial. CORS allowlist includes explicit web/preview/Capacitor origins, but Origin is not authorization. Admin writes use bearer tokens, not ambient cookies.

## Public endpoints

| Method/path | Input | Behavior |
|---|---|---|
| GET /station | none | Public identity/branding/timezone/approved contact/listening links |
| GET /live | none | Model live snapshot; backend5s cache; stale response on temporary failure,503 if no usable snapshot |
| GET /history | from,to,q,cursor,limit optional | UTC inclusive from/exclusive to; default7/max90 days; limit1–50 default20; q<=80, max5 words each3–32 normalized chars |
| GET /tracks/{reference} | Opaque versioned server-signed reference | Public past-airplay detail; verified expired reference410 even after deletion, no track details; invalid404 |
| GET /shows | cursor,limit | Published summaries |
| GET /shows/{slug} | safe slug | Published detail and published presenter projections |
| GET /schedule | from,to optional | Max31-day interval/default7; resolved UTC occurrences/source zone |
| GET /articles | cursor,limit | Published summaries newest first |
| GET /articles/{slug} | safe slug | Published structured body/assets/SEO |
| GET /pages/{key} | about/contact/listening-help/privacy | Published editorial content |
| GET /media/{id}/{checksum} | Opaque media ID and exact approved checksum | Binary approved image response; live approval/version checks, no-store;404 for private, revoked, mismatched or unknown media |
| POST /submissions | body below | 201 receipt only after durable write |

All paginated limits max50. Cursors are opaque/signed, expire1h and bind filters/order/page size and last examined boundary. History may return empty results with hasMore=true after200 candidate scans; UI offers continuation and must not imply exhaustive search from one page. No entire-archive downloads. Other lists use deterministic order plusID tie-breaker.
History excludes events at or beyond90 days from playedAt on every page, including cursor continuations. Match complete words/prefixes with AND semantics, case/diacritic-insensitive; black matches Blackberry, berry/blakberry do not. Unsupported query lengths receive400 plus English field guidance; no silent truncation. Public responses omit unpublished content, editor identities, submissions, private media paths, internal health errors and abuse state. Schedule omits unpublished show references.

## Anonymous request contract

Headers X-Firebase-AppCheck, Idempotency-Key random16–128 ASCII.
Body {kind:'request'|'dedication',songText,message?,contactEmail?,displayName?,permissionToUse:boolean}.
Model limits apply. Permission default false in UI; submission explicitly records it.
Initial source limit five accepted/10min, global circuit breaker100 accepted/min; configurable after preview. Trust only platform-validated network source, store rotated HMAC not rawIP. Shared-network limits explain retry.
Identical idempotency key/body returns original receipt24h, no new acceptance slot. Different body same key409. No public receipt-reading endpoint. Invalid App Check403 even if request schema valid. Emulator debug credentials forbidden in production. App Check is not identity or rate limiting.

## Admin contract

Verify Firebase bearer token signature, audience, expiry and revocation; require admin=true claim AND administrators/{uid}.active. App Check required on browser admin writes. Bootstrap via trusted operator, never public role assignment. The owner and trusted administrators share this one full-access role; no separate presenter/editor/moderator permissions.

| Operation | Behavior |
|---|---|
| GET /admin/{resource} and /{id} | Allowed resource enum: shows,presenters,articles,pages,schedule-series,submissions; private no-store |
| POST /admin/{resource} | Create validated draft/series, excludes submissions and roles |
| PATCH /admin/{resource}/{id} | If-Match revision required; stale409; server audit fields |
| POST /admin/{resource}/{id}/publish or /unpublish | Editorial resources only; validate references; transactional visibility |
| POST /admin/submissions/{id}/moderate | expectedRevision/status; permitted transitions only |
| POST /admin/media/uploads | Short-lived bounded private upload authorization |
| POST /admin/media/{id}/approve | Verify stored MIME/size/checksum, source/permission and approved state |
| POST /admin/media/{id}/revoke | Require If-Match revision; revoke approval immediately and deny subsequent public image requests |

No generic arbitrary-collection access or public role changes. Content archived rather than deleted; private retention sweep handles expiry. Every admin submission list/detail/moderation validates now<expiresAt; expired rows are omitted or return404 without private fields, even if stored physically. Closure/reopening obey the immutable180-day maximum and cannot extend an earlier expiry. No private offline cache/export is enabled. Server SDK authorization tests are mandatory because datastore rules do not protect Admin SDK operations.

## Public HTML

Routes in plan.md return initial server-rendered published content, unique title/description/canonical/social metadata; unpublished/missing actual404, not200 SPA shell. Verified expired track references return actual410 with English expiry notice and Listen Live, without song/artist/artwork metadata; invalid references404. This behavior survives physical airplay deletion through the signed playedAt payload. Preview noindex. Admin shell noindex and contains no private SSR data. Hydration/internal routing preserves root player; no audio on server or without user intent.


## Language and retention guarantees

Launch content and validation/system messages are English; original track/artist text is preserved. No language parameter or switcher is required. Private submissions become inaccessible at min(createdAt+180d, closedAt+90d) and are physically deleted within24h. An hourly retryable sweeper enforces deletion; TTL alone is not deadline evidence. For full equations, reopening behavior and signature key handling see [data-model.md](../data-model.md).

## Approved media delivery

GET /media/{id}/{checksum} returns200 with validated image bytes and the stored allowed image Content-Type, X-Content-Type-Options:nosniff, Cache-Control:no-store and no redirect to a long-lived Storage URL. It is the binary exception to the JSON success envelope. HEAD uses the same approval/version checks without a body. Unapproved, revoked, unknown or mismatched-version requests return404 without exposing storage paths. Source/permission fields and owner identifiers are not part of the response.

Approval verifies MIME by content rather than caller declaration. Initial upload types are PNG/JPEG/WebP with maximum5 MiB; reject SVG/HTML. Revocation is an administrator operation with revision conflict protection and audit. Each public fetch checks current approval; do not issue permanent public Storage download URLs. Direct client Storage reads remain denied. New image content uses a new checksum/version; do not mutate approved bytes in place.

Revoking an approved image clears its public approval and denies later API requests immediately after commit. Stored private bytes may remain for administration under the media policy, but cannot be accessed publicly. Already downloaded copies cannot be erased. The UI removes or falls back when media is unavailable; do not cache editorial media in a service worker. Immutable long-lived caching applies only to packaged public application assets, not these revocable uploads.
