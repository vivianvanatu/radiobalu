# Web listening validation

Recorded 2026-12-02 on Windows, Node 22.22.3 and Chrome Headless 158.

## Verified locally

- Angular browser/SSR production build and backend TypeScript compilation pass. Initial browser bundle 921.43 kB; existing 500 kB warning remains below the unchanged 1 MB error budget. Removed unused Bootstrap JavaScript; Bootstrap CSS is retained.
- 38 shared/backend unit tests pass, including saved current/legacy provider fixtures, unsafe URLs/redirects, metadata caching/staleness, single audio ownership, late play cancellation, system pause, reconnect intent and failed-play accounting.
- Seven retained Angular player/service regressions pass.
- Six Playwright Chrome checks pass: route continuity with exactly one audio owner; mobile layout at 390px; failed-play retry; metadata outage/network recovery; consent withdrawal with disabled remote analytics; hidden-page polling suspension without audio pause.
- Consent tests verify no pre-consent identifier/events, first/return sessions, inactivity and identity expiry, removal on opt-out, coarse attribution, unknown campaigns/native attribution, monotonic active duration and rejection of tampered stored identity.
- A privacy regression failed before validation was added: unknown fields from tampered local storage reached the recording transport. Strict identity and event schemas now reject that input.
- A system-pause regression failed before pause events cleared reconnect intent. It now passes.

## Live provider probe

Read-only probe, not a listening benchmark:
- Metadata endpoint returned HTTP 200 in 186 ms, with the current song/history schema, ten history entries and no cover-art field.
- Approved CDN returned HTTP 200, audio/aac, with a first 4096-byte chunk in 90 ms. The response was then canceled.
- No album image is inferred from this data. The station badge is a labeled fallback.

## Still unverified

T029 remains open. This probe does not establish audible playback, twenty healthy-provider attempts on the reference network, 19/20 starts within five seconds, or twenty route changes with real audio. Synthetic media events in browser tests are deliberately separate from live listening acceptance.

Full accessibility/manual usability checks and the remaining history/content/admin/Firebase release checks are later tasks. No production deployment or analytics activation occurred.
