# Feature Specification: Radio Balu Web and Mobile Platform

**Feature Branch**: Not created (no git extension hook configured)

**Feature Directory**: specs/001-radio-platform

**Created**: 2026-11-24

**Status**: Clarified - implementation plan aligned with all five accepted decisions

**Input**: User description: Evolve Radio Balu into a responsive web, Android, and iOS radio platform and migrate hosting to the supplied Firebase project. Full input: [brief.md](brief.md).

## Clarifications

### Session 2026-11-24

- Q: Which languages should Radio Balu support at launch? → A: English only initially (Option A); additional languages are deferred.
- Q: Who should manage station content and listener requests at launch? → A: The owner and trusted administrators share one administrator role with access to all station content and listener requests (Option A).
- Q: How long should recently played tracks remain searchable and available through shared links? → A: 90 days; older track links show an expiry notice (Option A).
- Q: How long should private listener requests and dedications be kept? → A: Delete 90 days after closure or 180 days after submission, whichever comes first (Option A).
- Q: How should song-history search match what listeners type? → A: Match words and word beginnings; arbitrary substring and typo-tolerant matching are excluded (Option A).

## User Scenarios & Testing *(mandatory)*

Evolve Radio Balu into a responsive radio platform for web, Android, and iOS, with a recognizable country, southern rock, and classic rock identity. Help visitors start listening, discover music, participate in station programming, and return for scheduled shows. Preserve the working live stream and current Primcast metadata support.

### User Story 1 - Start and continue listening (P1, Phase 1)

A visitor opens Radio Balu, understands its music identity, starts the live stream without an account, and browses other pages without interrupting playback.

**Why this priority**: Reliable live listening is the essential first-release value.

**Independent Test**: Open the public site, start playback, visit every primary navigation destination, pause, and resume.

**Acceptance Scenarios**:

1. Given a supported browser and available stream, when the visitor selects Play, the player reports loading or buffering until playback actually begins and then reports Playing.
2. Given active playback, when the visitor navigates internally, audio continues without creating another player or restarting the stream.
3. Given a failed play attempt, the player reports failure and offers recovery; it does not display Playing or record a successful playback start.
4. Given missing or failed artwork, the station logo appears without being described as the actual album cover.
5. Given missing listener statistics, the UI reports unavailability rather than an invented zero.
6. Given a metadata failure during working playback, audio continues, stale data is identified, and later metadata requests can recover.

### User Story 2 - Find and share a song (P1, Phase 1)

A listener finds a recently aired song by title, artist, date, or time and shares a stable public link.

**Why this priority**: Finding and sharing music gives listeners a reason to revisit the station.

**Independent Test**: Ingest more than ten distinct airplay events, locate an older event with search and date filters, and open its shared URL in a new browser session.

**Acceptance Scenarios**:

1. History preserves available provider titles, including jingles, and displays timestamps in an identified time zone.
2. Repeated ingestion of the same event does not create duplicate history entries; separate airplays of the same song remain separate events.
3. Search matches words and word beginnings in artist or title text, case-insensitively and ignoring diacritics; all entered words must match. For example, black matches Blackberry Smoke, but berry and the misspelling blakberry do not. Date/time filters apply consistently in the displayed time zone.
4. A direct track link loads without requiring a prior visit and states that the track was previously aired; its live-listening action does not promise playback of that track.
5. Ingestion gaps and unavailable historical data do not produce fabricated entries.
6. Optional artist or music-service links are shown only when a valid destination is available.
7. Given an airplay event reaches 90 days of age, when a listener searches or opens its shared link, then it is excluded from results and the link shows an expiry notice with a Listen Live action.

### User Story 3 - Discover programming and station identity (P1, Phase 1)

A visitor explores real shows, presenters, music discoveries, and the station story, then returns to live listening.

**Why this priority**: Published programming and original stories establish the station identity.

**Independent Test**: An administrator publishes one show, a schedule entry, and a discovery article; an anonymous visitor opens their direct URLs and finds the next scheduled broadcast.

**Acceptance Scenarios**:

1. Schedule entries show their applicable dates and clearly labeled times, including daylight-saving transitions.
2. The home page shows the next published scheduled show and featured discovery when available; absent content has an honest empty state.
3. Only published content is publicly accessible, including via direct URLs.
4. Public editorial pages expose meaningful initial content, unique titles, descriptions, canonical URLs, and social sharing metadata to crawlers.
5. Ways to Listen shows mobile store links only after those apps are published.

### User Story 4 - Submit a request or dedication (P1, Phase 1)

A visitor submits a song suggestion with an optional dedication and understands how the station handles it.

**Why this priority**: Requests let listeners participate without creating an account.

**Independent Test**: Submit a valid request anonymously, verify its receipt in administration, and confirm that another anonymous visitor cannot read it.

**Acceptance Scenarios**:

1. The form explains moderation and that airplay is not guaranteed; it does not promise a broadcast time.
2. Invalid submissions receive accessible, actionable feedback; success is shown only after confirmed receipt.
3. Submission text and private contact details are not publicly readable or included in analytics events.
4. Abuse controls limit repeated submissions and report rejection without revealing private information.
5. Moderators can review and change request status. Publication or on-air use of dedications follows an explicit permission choice.
6. Given a private submission reaches the earlier of 90 days after closure or 180 days after submission, when an administrator requests it, then its content and personal details are inaccessible and automated cleanup deletes them within 24 hours.

### User Story 5 - Manage station content (P1, Phase 1)

An authorized administrator manages shows, schedules, discovery content, and requests while public users have read-only access to published content.

**Why this priority**: Content and private requests require an accountable editorial workflow.

**Independent Test**: Exercise content creation, editing, publishing, unpublishing, and request moderation as an administrator, then repeat unauthorized operations through direct backend requests.

**Acceptance Scenarios**:

1. Only authorized administrators can create or change station content and read private submissions.
2. A signed-in user without the administrator role cannot perform administrative actions.
3. Drafts remain private. Unpublishing removes content from public listings and direct public access.
4. Validation prevents malformed schedules and unsafe editorial content; edits identify their latest editor and update time.

### User Story 6 - Deploy and operate the web platform (P1, Phase 1)

A maintainer reviews a working preview, validates the release, and deploys to the designated Firebase environment with a documented production transition and rollback path.

**Why this priority**: A validated hosting transition protects the existing listening service.

**Independent Test**: Produce a preview from CI, verify direct page routes and assets, and rehearse deployment and rollback without changing production DNS.

**Acceptance Scenarios**:

1. CI runs required checks before deployment and reports failures without publishing a failed build.
2. Preview and production are distinguishable. Preview activity does not pollute production analytics or alter production records unintentionally.
3. A failed candidate can be replaced by the last known working release using documented steps.
4. The production migration preserves radiobalu.com and specifies DNS, TLS, route, cache, and validation checks, plus a rollback decision point.
5. Preparation does not disable the working GitHub Pages production site before an explicitly authorized cutover.

### User Story 7 - Listen on Android and iOS (P1 within Phase 2)

A mobile listener starts the station, locks their phone, controls playback from system controls, and resumes after an interruption.

**Why this priority**: Background listening and system controls are essential to the mobile release.

**Independent Test**: Run the real stream on supported physical Android and iOS devices through screen locking, backgrounding, headset commands, incoming calls, and Wi-Fi/mobile transitions.

**Acceptance Scenarios**:

1. User-started playback continues for at least 30 minutes while the screen is locked under normal network conditions.
2. Native media controls show the station and latest available track metadata; play/pause commands update both audio and application state.
3. Calls and competing audio pause or duck playback according to platform policy; resumption respects user intent and does not override an explicit stop.
4. After a temporary network loss, the app reports recovery status and reconnects when possible, without multiple concurrent streams.
5. The sleep timer can be set, canceled, or replaced, and stops playback within five seconds of expiry, including while backgrounded.

### User Story 8 - Participate and return (P2, Phase 3)

A listener votes in a curated music selection, saves a track, opts into a show reminder, or subscribes to station updates.

**Why this priority**: These retention features follow a proven core listening experience.

**Independent Test**: Complete each enabled participation flow and verify persistence, consent, and cancellation behavior.

**Acceptance Scenarios**:

1. Votes are accepted only for an active published selection, follow a disclosed voting limit, and are counted without implying automatic playout changes.
2. Saved tracks remain references to music and past airplay, not playable on-demand copies.
3. Reminders are opt-in and can be canceled; denied notification permission does not block listening.
4. Newsletter subscriptions record the applicable consent and provide a working unsubscribe flow.
5. Cross-device identity and account requirements are defined before implementing these features; basic listening remains anonymous.

### Edge Cases

- Missing or stale metadata and failed artwork must not interrupt working audio.
- Unavailable listener counts must not be reported as invented zeros.
- Duplicate metadata snapshots must not duplicate history; repeat airplays remain separate events.
- History gaps and absent editorial content must not be filled with invented records.
- Daylight-saving transitions and visitor time zones must not change scheduled instants.
- Direct links must enforce publication status and private-data access restrictions.
- Calls, headset disconnection, network transitions, and timer expiry must respect user intent and avoid competing streams.
- Denied analytics or notification permission must not prevent listening.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Support the current provider song titles, history titles and timestamps, listener statistics, and secure listening addresses. Preserve useful existing legacy compatibility.
- **FR-002**: Maintain one playback owner throughout internal navigation; support platform-appropriate volume control and accessible play/pause actions.
- **FR-003**: Distinguish loading, buffering, playing, paused, offline, unavailable, and recoverable failure states from actual playback and connection events.
- **FR-004**: Use an explicit staleness policy for metadata and audience statistics. Label audience statistics as station-wide provider data when appropriate.
- **FR-005**: Persist airplay events independently of individual visitor sessions, beyond the provider's ten-entry window. Preserve UTC instants and original provider titles. Use the station identity and airplay timestamp to distinguish events; define collision handling in planning.
- **FR-006**: Make ingestion idempotent, observable, and retryable. Record gaps and ingestion health. Historical backfill is limited to data actually available from the provider or a verified archive.
- **FR-007**: Deliver all Phase 1 public pages and stable shareable URLs. Use Listen, Recently Played, Shows, and Discover as primary navigation, with accessible requests and footer links for contact, privacy, and help.
- **FR-008**: Provide responsive, keyboard-accessible navigation and persistent player behavior for mobile and desktop.
- **FR-009**: Provide protected administration for content and submissions, with published/draft visibility enforced by authorization for direct requests as well as the interface.
- **FR-010**: Provide moderated requests, dedications, and artist-submission contact instructions, with documented data retention and deletion behavior.
- **FR-011**: Use artwork only from an approved source with appropriate usage rights; fall back to station branding whenever valid artwork is unavailable. Artwork-provider failure must not prevent listening.
- **FR-012**: Measure confirmed playback starts, failures, actively playing duration, returning usage where permitted, and acquisition sources. Exclude paused/buffering time and avoid duplicate starts from metadata refreshes.
- **FR-013**: Distinguish instrumented web/app activity from station-wide streaming-server statistics. Respect analytics preferences and unsupported environments; analytics failure must not block playback.
- **FR-014**: Implement the Phase 2 native controls, background audio, interruption handling, reconnection, and sleep timer described above.
- **FR-015**: Keep user-generated text safe for rendering and enforce authorization and abuse controls on server operations.
- **FR-016**: Provide reviewable preview releases, a documented transition to the designated hosting project, and a tested rollback path while preserving radiobalu.com. Exact user-supplied settings are retained in planning-input.md.
- **FR-017**: Public editorial pages must expose meaningful content, unique titles, descriptions, canonical addresses, and sharing previews on direct visits.
- **FR-018**: Basic browsing, requests, and live listening require no listener account; administrative access remains restricted.

- **FR-019**: All launch public pages and mobile interfaces MUST use English for navigation, station-authored editorial content, forms, and system messages. No language switcher is required at launch; original artist names and track titles MUST be preserved.

- **FR-020**: Launch administration MUST use one explicitly granted administrator role for the owner and trusted administrators. Every administrator can manage all station content and requests; signing in alone MUST NOT grant this role. Restricted presenter/editor/moderator roles are deferred.

- **FR-021**: Public history MUST retain searchable airplay events for 90 days from their played-at instant. At or after expiry, shared links MUST show an expiry notice and a Listen Live action without exposing the expired track details, even if physical cleanup has not yet run.

- **FR-022**: Private requests and dedications MUST expire at the earlier of 90 days after closure or 180 days after submission. Unclosed submissions MUST expire at 180 days. At expiry, their content and personal details MUST become inaccessible to administrators immediately, and an automated cleanup MUST delete them within 24 hours. Reopening MUST NOT extend the 180-day maximum.

- **FR-023**: Song-history search MUST match complete words and word beginnings in artist/title text, ignoring case and diacritics and requiring every entered word to match. Arbitrary substring and typo-tolerant matching are out of scope. Queries support up to five words of 3-32 normalized characters each and 80 characters total; unsupported input MUST receive clear guidance rather than silently returning incomplete results.

### Key Entities *(include if feature involves data)*

- **Station**: identity, description, branding, stream endpoints, provider identifiers, station time zone.
- **Live metadata snapshot**: current raw title, safely derived artist/title when reliable, artwork reference, listener count, provider timestamp, fetch time, staleness state.
- **Airplay event**: stable identity, station, played-at instant, original title, optional artist/title classification, optional artwork, ingestion provenance. Repeated songs have separate events.
- **Show / presenter / schedule occurrence**: published descriptive content, presenter associations, recurrence or occurrence timing, time zone, exceptions, publication status.
- **Discovery article**: slug, title, original body, approved media, optional featured artist, publication status/time, author/editor attribution.
- **Submission**: request or dedication content, optional private contact details, permission choice, moderation status, timestamps, retention/deletion metadata.
- **Administrator**: an explicitly authorized owner or trusted administrator with the same full access to station content, schedules, discovery articles, and private request moderation. Launch has one administrator role; presenter-only, editor-only, and moderator-only roles are out of scope.
- **Measurement event**: event type, playback session reference where permitted, timestamp, coarse acquisition context, consent state; excludes private submission text.
- **Phase 3 entities**: voting campaign and vote, saved-track reference, reminder preference, newsletter consent record; identity and retention policies to be finalized before that phase.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On a documented reference connection of at least 10 Mbps and RTT at most 100 ms, with a healthy provider, 95% of 20 controlled Play attempts produce audible playback within five seconds. Report provider outages separately rather than silently removing failures.
- **SC-002**: Active audio survives 20 consecutive internal navigation actions without restart or duplicate streams on each supported web platform.
- **SC-003**: Once ingestion receives updated provider data, the visible foreground player reflects it within ten seconds under normal connectivity.
- **SC-004**: Replaying an recorded history sample three times produces exactly one record per original airplay event; a 24-hour preview run reports ingestion health and any missing intervals.
- **SC-005**: Requests, show details, articles, and history work at viewport widths from 320 to 1440 CSS pixels without unintended horizontal scrolling or obscured player controls.
- **SC-006**: Core public flows meet WCAG 2.2 AA, verified with automated checks and manual keyboard/screen-reader testing. Include focus visibility, labeled controls, readable contrast, non-color status cues, reduced motion, and unobtrusive live announcements.
- **SC-007**: All direct public content URLs load on refresh. Published pages expose correct metadata; drafts and private submissions are unavailable to unauthorized clients.
- **SC-008**: Authorization tests deny anonymous and non-administrator writes and private reads, including direct requests outside the interface. Abuse tests cover repeated and malformed submissions.
- **SC-009**: Release checks pass before deployment; public addresses and assets work in preview, and restoration of the previous release is demonstrated before production cutover.
- **SC-010**: Phase 2 passes the physical-device background playback, controls, interruption, connectivity, and timer scenarios on the agreed supported OS versions.
- **SC-011**: A failed Play attempt produces zero successful-start events; controlled listening sessions exclude paused/buffering intervals from listening duration. Opt-out prevents optional analytics transmission.
- **SC-012**: Establish a baseline for playback conversion, engaged listening, returning usage, and acquisition during the first 30 production days. Set growth targets from that baseline; do not claim implementation alone guarantees audience growth.
- **SC-013**: At least four of five first-time test visitors can start listening and find a previously played track without assistance within two minutes.

## Assumptions

- The current Primcast stream and metadata endpoints remain available; no assumption is made that they provide full historical backfill, accurate song splitting, or artwork.
- Station ownership will supply and approve branding, biographies, show schedules, articles, contact information, and public language choices.
- An initial station time zone of Europe/Bucharest is assumed; storage uses UTC and public display labels the selected time zone.
- Firebase project access, service enablement, billing where required, domain/DNS access, and CI identity configuration are available during implementation/deployment preparation.
- Apple/Google developer access, signing configuration, a macOS build environment, and physical devices will be available for Phase 2.
- Artwork sources, media permissions, analytics policy, and an operating budget must be approved before their dependent integrations are activated.
- English is the confirmed launch language for the public website and Android/iOS applications, including navigation, station-authored editorial content, forms, and system messages. Additional languages and a language switcher are deferred; artist names and original track titles remain unchanged.
- Public airplay history has a confirmed rolling 90-day retention window. Events older than 90 days are excluded from search, and their shared links show an expiry notice with a Listen Live action. Private requests and dedications expire at the earlier of 90 days after closure or 180 days after submission, including their personal details. An unclosed submission expires at 180 days; reopening does not extend its maximum lifetime.
- Optional analytics remains disabled until the privacy and preference experience is ready. External artwork lookup remains disabled until a source is approved.
- Phase 3 saved tracks may initially be local to a device; cross-device synchronization is not promised without an identity specification.
- Detailed costs, supported-platform versions, content ownership, and release operations are planning decisions, not authorization to release.

## Delivery Scope

### Phase 1 — Web platform and Firebase foundation

Modernize the existing application, establish shared platform boundaries, introduce a responsive interface, deliver reliable web listening and the core public pages, persist track history, provide basic administration, and prepare Firebase Hosting and deployment automation.

Core public pages include Home / Listen Live, Recently Played, Shows & Schedule and individual show pages, Requests & Dedications, Discover and published article pages, About & Contact, Ways to Listen, and privacy information. Track-sharing pages are included. Editorial pages may show honest empty states until real content is supplied.

### Phase 2 — Native listening: Android first, then iOS

After the web stage is complete, package and validate Android first, with background audio, system media controls, interruption handling, network recovery and a sleep timer. Complete Android physical-device acceptance and test-build preparation before starting iOS-specific integration and equivalent iPhone acceptance. Reuse the shared application; missing Apple tooling must not block web or Android completion. Provide platform-specific test builds and release documentation. Store publication remains a separate action.

### Phase 3 — Participation and retention

Add listener voting, saved tracks, show reminders, newsletter subscriptions, and expanded discovery features. These capabilities are future scope: Phase 1 must not show nonfunctional participation controls or imply that they are available.

### Explicit exclusions

- On-demand playback of previously aired music, downloads, and music purchasing.
- Replacing the station's broadcasting, playout, or scheduling provider.
- Automatically inserting listener requests into the broadcast queue.
- A second independently maintained mobile UI in the initial architecture.
- Invented shows, presenters, audience numbers, reviews, or published editorial content.
- Automatic production domain cutover or mobile store publication under this specification.
- Guarantees of audience growth, search ranking, or app store acceptance.

## Planning Handoff

See [planning-input.md](planning-input.md) for binding user-mandated Angular, Ionic, Capacitor, monorepo, and Firebase constraints, verification inputs, and planning decisions.

## Authorization Boundary

This document specifies the desired product. It does not itself authorize production DNS changes, production migration, analytics activation, new paid services, or mobile store publication. Implementation planning must prepare concrete reviewable rollout artifacts and distinguish development/testing from those release actions.

## Delivery sequencing update — 2026-11-24

The owner selected web first, Android second, and iOS last. Current implementation is limited to the web scope; retain mobile/participation requirements as deferred backlog rather than treating all92 tasks as one release. Shared interfaces remain reusable, but no mobile installation, native spike, device or Apple tooling is required to complete the web stage. Existing web production authorization and validation boundaries remain unchanged.
