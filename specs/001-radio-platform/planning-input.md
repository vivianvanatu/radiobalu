# Planning Input: Radio Balu Platform

Explicit user constraints, preserved for implementation planning.

## Required Technologies and Deployment Target

These are explicit constraints from the supplied brief; detailed implementation choices belong in the implementation plan.

- Use an Angular/Ionic shared application, Capacitor Android/iOS projects, and a lightweight monorepo with shared station, playback, model, and UI boundaries. Choose compatible supported versions during planning.
- Separate browser and native playback implementations behind a common contract.
- Replace GitHub Pages deployment with Firebase Hosting and Firebase-backed persistence/server capabilities where required. Preserve the existing repository history and working app behavior.
- Use the existing Firebase project and supplied web configuration:

| Setting | Value |
|---|---|
| Project ID | `radiobalu-abaa4` |
| Auth domain | `radiobalu-abaa4.firebaseapp.com` |
| Storage bucket | `radiobalu-abaa4.firebasestorage.app` |
| Messaging sender ID | `565036617862` |
| App ID | `1:565036617862:web:acd4dbd968adf2785c0107` |
| Measurement ID | `G-VDDJMXZQTK` |

- Use the API key supplied in the conversation during implementation; do not invent credentials. Client Firebase configuration does not grant administrative authorization. Keep server secrets and service-account credentials out of client bundles and source control.
- Prepare secure CI authentication, preview validation, hosting routes, and production rollout/rollback documentation. Do not change production DNS or publish mobile applications under specification-only authorization.

## Verification Planning

- Unit tests: provider normalization, missing/stale fields, history identity/deduplication, time-zone conversions, playback transitions, timer behavior, and measurement calculations.
- Integration/security tests: ingestion retries, content visibility, administration roles, private submissions, abuse controls, and analytics preferences.
- Browser journeys: real navigation with persistent playback, metadata outage recovery, direct public routes, search/filter/share, request submission, and administrator publishing.
- Deployment checks: production build, preview configuration, public metadata, assets, route refresh, environment separation, and rollback rehearsal.
- Device tests: actual stream on physical Android/iOS devices, foreground/background transitions, lock screen, headsets, calls, competing audio, connectivity changes, and sleep timer expiry.
- Use simulated provider failures and controlled fixtures alongside real-stream tests so external availability does not obscure application behavior.

## Decisions for Planning

These decisions do not prevent specification creation, but must be resolved before the relevant implementation or release milestone.

1. **Public language and audience**: English confirmed for public web/mobile launch; no switcher. Original artist names/titles preserved. Final positioning and real copy remain owner-supplied.
2. **Content operations**: One full-access administrator role confirmed for owner/trusted admins. Named identities, real programming, content owners and publishing cadence remain launch inputs.
3. **History and submission retention**: Confirmed90-day public archive and expired-link notices; private submissions expire at earlier of closure+90 days or submission+180 days, inaccessible immediately and physically deleted within24h. Reopening cannot extend expiry. Word/word-prefix AND search confirmed; no substring/fuzzy matching.
4. **Artwork**: approved provider, usage conditions, cost limits, and caching policy before external artwork lookup is enabled.
5. **Infrastructure**: Firebase location, service choices, cost budget/alerts, ingestion frequency, preview-data isolation, and deploy trigger branch during planning.
6. **Privacy and analytics**: consent experience, chosen events/retention, and handling of cross-device identity before production analytics activation.
7. **Platform support**: browser/OS/device matrix, mobile identifiers, signing ownership, and native audio integration before Phase 2 implementation is finalized.
8. **Future participation**: voting limits and abuse policy, local versus account-backed saved tracks, reminder channels, newsletter provider, and cross-device behavior before Phase 3.
9. **Release operations**: production approver, domain cutover window, rollback thresholds, and whether both mobile stores launch together before release.

## Governance

Constitution v1.0.0 was adopted on2026-11-24; planning gates are evaluated against it. No git extension hooks are configured, so no feature branch is created by this specification run.
