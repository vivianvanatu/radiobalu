# Original Feature Brief

Evolve Radio Balu from its existing Angular radio website into a responsive radio platform for web, Android, and iOS, with a recognizable country, southern rock, and classic rock identity.

Preserve the working live stream and support the current Primcast metadata format. Reuse existing application logic where practical.

Architecture and platforms
- Organize the project as a lightweight monorepo with shared station metadata, playback logic, models, and UI components.
- Use Angular with Ionic for the responsive interface and Capacitor for Android and iOS.
- Upgrade Angular to a version compatible with the chosen Ionic release.
- Start with one shared application, adapting navigation and layouts for desktop and mobile.
- Separate playback behind a common interface with browser and native implementations.
- Public editorial pages must be discoverable by search engines and have unique titles, descriptions, canonical URLs, and social sharing previews.

Listening experience
- Provide a persistent player that continues playing during internal navigation.
- Show the current artist and song, available artwork, playback state, volume where supported, and listener count.
- Use the Radio Balu logo when artwork is missing or fails to load. Do not present fallback artwork as the actual album cover.
- Support loading, buffering, offline, unavailable-stream, and recoverable-error states.
- Recover gracefully from temporary metadata and network failures.
- Mobile playback must continue when the screen is locked or the application is in the background.
- Provide native lock-screen, notification, and headset playback controls, current-track metadata, and appropriate handling of audio interruptions.
- Include a sleep timer.
- Validate native playback against the real station stream on Android and iOS.

Public pages
1. Home / Listen Live:
   Station identity, prominent play action, current track, recent songs, upcoming scheduled show, and featured discovery.
2. Recently Played:
   Searchable track history with date/time filtering and available artist or music-service links.
3. Shows & Schedule:
   Weekly schedule, individual show pages, presenter information, clear time zones, and optional reminders.
4. Requests & Dedications:
   Song suggestions and optional messages, with submission feedback and a clear explanation that requests are moderated and not guaranteed.
5. Discover:
   Original artist spotlights, weekly music picks, interviews, and shareable editorial pages.
6. About & Contact:
   Station story, music philosophy, presenters, contact details, and artist-submission information.
7. Ways to Listen:
   Web listening instructions, mobile store links when published, and troubleshooting.

Use Listen, Recently Played, Shows, and Discover as primary navigation. Make requests easy to find. Include contact, privacy, and listening-help links in the footer.

Listener participation
- Allow listeners to share a recently played song or show through a dedicated public link.
- Shared track pages must distinguish past airplay from live or on-demand playback.
- Support a moderated weekly discovery feature and listener-selected programming.
- Introduce voting, saved tracks, show reminders, and newsletter subscriptions as later capabilities after the core release.
- Basic listening and browsing must not require an account.
- Do not display invented programming, presenters, listener counts, reviews, or editorial content as real.

Firebase migration
- Replace GitHub Pages hosting and deployment with Firebase Hosting using the existing Firebase project radiobalu-abaa4.
- Use the supplied Firebase web application configuration:
  authDomain: radiobalu-abaa4.firebaseapp.com
  projectId: radiobalu-abaa4
  storageBucket: radiobalu-abaa4.firebasestorage.app
  messagingSenderId: 565036617862
  appId: 1:565036617862:web:acd4dbd968adf2785c0107
  measurementId: G-VDDJMXZQTK
- Use the supplied API key during implementation; do not invent replacement credentials.
- Preserve radiobalu.com as the public domain and document the domain cutover and rollback procedure.
- Replace the GitHub Pages workflow with tested Firebase deployment automation using secure CI authentication.
- Provide a preview/staging process before production deployment.
- Use Firebase-backed persistence and server-side capabilities where needed for historical tracks, editorial content, schedules, and moderated submissions.
- Restrict administrative writes to authorized administrators. Public users must not be able to modify station content or read private submissions.
- Protect submission endpoints against spam and abuse.
- Keep service-account credentials and other server secrets out of client code and source control.

Content management and history
- Provide a protected administrative interface for shows, schedules, discovery articles, and request moderation.
- Persist track history beyond the provider’s current ten-entry response.
- Define deduplication, ingestion reliability, timestamp handling, and archive retention.
- Preserve jingles accurately and distinguish them from music where reliable.
- Obtain real artwork only through an approved source with appropriate usage rights.

Measurement
- Measure successful playback starts, playback failures, listening duration, return visits, and acquisition sources.
- Avoid counting failed play attempts as successful listening.
- Define how web/app analytics differ from station-wide streaming-server statistics.
- Handle analytics preferences and platform support appropriately.

Delivery priorities
Phase 1: Angular modernization, shared structure, responsive Ionic UI, reliable web player, core public pages, basic administration, history persistence, Firebase Hosting, and CI migration.
Phase 2: Android and iOS applications with verified background playback, native media controls, and sleep timer.
Phase 3: Voting, saved tracks, reminders, newsletter integration, and expanded discovery features.

Specify user journeys, scope boundaries, dependencies, measurable acceptance criteria, accessibility requirements, and meaningful automated and device tests. Identify unresolved product decisions explicitly. Do not treat this specification as authorization to publish mobile apps or cut over the production domain.