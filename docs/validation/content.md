# Public content validation

Recorded 2026-12-02. Fixtures are clearly synthetic and confined to tests/demo seed data.

## Verified

- 58 unit/contract tests pass overall, including strict editorial fields, safe structured blocks/slugs, published-only projections, private audit/presenter exclusion, immediate unpublication, and DST validation/materialization.
- Five emulator checks pass overall. Editorial coverage uses actual Admin SDK queries against seeded published article/show data, verifies timestamp-based list queries, and omits schedule occurrences after their referenced show becomes a draft.
- Thirteen Chrome checks pass overall. Editorial cases verify direct rendered show/article HTML, canonical/Open Graph metadata, preview noindex, no private fields, real missing/unpublished 404 responses, immediate schedule removal, information pages, home-page discovery cards and an ambiguous Bucharest occurrence displayed at the selected UTC instant.
- Production browser/SSR build and backend compilation pass. Initial browser bundle: 960.75 kB, below the unchanged 1 MB error budget; the 500 kB warning remains. Archive/editorial views are lazy-loaded.
- A separate production-server smoke check at local port 4002 confirmed actual rendered show content, dynamic HTML no-store, expired-track HTTP 410/no-store, packaged HTML no-store/noindex and immutable caching for hashed JavaScript.
- Published public pages share one structured content view in apps/radio/src/app/pages/content/content-view.component.ts. Shows include the published schedule and presenter biographies; Discover includes article details; station information uses owner-managed page records. No invented contact addresses or app-store links are shipped.
- Home enrichment runs after rendering and uses only published API responses, so editorial outages do not block the initial player.

## Still pending

Authoring/publishing UI and trusted administrator mutations belong to US5. Real station copy/images/presenters must be entered and published through that workflow; synthetic fixtures are not a production content source.

Full manual accessibility/first-user acceptance, actual deployment/index readiness and authorized release checks remain later tasks. No production content was written and no remote service was activated.
