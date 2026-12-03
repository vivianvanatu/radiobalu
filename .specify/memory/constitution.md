<!--
Sync Impact Report (temporary review note; remove before committing)
Version change: unratified template -> 1.0.0 (initial adoption)
Modified principles: all five placeholder principles replaced with:
  I. Continuous and Reliable Listening
  II. Shared Architecture with Explicit Platform Boundaries
  III. Accessible and Truthful Listener Experience
  IV. Private Data and Authorized Content Management
  V. Evidence-Based Delivery and Measurement
Added sections: Platform Constraints; Development and Release Workflow;
  completed Governance and adoption metadata.
Removed sections: template examples and unfilled placeholders only.
Dependent templates/commands: reviewed; no edits required or made.
  plan-template.md reads constitution gates at runtime.
  tasks-template.md permits tests explicitly required by the feature specification.
  The current specification already requests critical behavior and device tests.
Follow-up TODOs: none in this constitution. Feature-specific retention, budget,
  artwork, language, and platform decisions remain in the planning inputs.
-->

# Radio Balu Constitution

## Core Principles

### I. Continuous and Reliable Listening

Live listening MUST remain available without a listener account. Internal navigation,
metadata refreshes, missing artwork, and optional analytics failures MUST NOT interrupt
working playback. Each running application MUST have one playback owner; platform
adapters MUST prevent competing streams and respect explicit user pause or stop actions.

Provider data MUST be validated at the application boundary. Missing, stale, malformed,
and unavailable metadata MUST have explicit fallbacks. Temporary failures MUST permit
recovery without requiring an application restart. Mobile listening MUST be verified
against the actual station stream with background playback, system controls, audio
interruptions, and connectivity changes before mobile release.

Rationale: Radio Balu's primary product is a dependable listening session.

### II. Shared Architecture with Explicit Platform Boundaries

The project MUST use a lightweight monorepo and one shared Angular/Ionic application
for the initial web, Android, and iOS experience, with Capacitor mobile projects.
Station metadata, models, playback state, and reusable UI MUST have explicit ownership
and reusable boundaries. Browser and native playback MUST implement a common contract.
Native platform dependencies MUST stay behind their adapters.

Dependency upgrades MUST use compatible supported versions and preserve existing
verified behavior. New applications, packages, orchestration tools, or services MUST
be justified by a current requirement; abstractions MUST NOT be added solely for
hypothetical future features. Separate web/mobile applications require a documented
need and a migration plan for shared behavior.

Rationale: Shared behavior reduces maintenance while platform adapters support real
mobile audio requirements.

### III. Accessible and Truthful Listener Experience

Core public journeys MUST target WCAG 2.2 AA and support keyboard navigation,
visible focus, labeled controls, readable contrast, and appropriately announced status.
Public pages MUST work on mobile and desktop, with direct addresses, meaningful
content, descriptive metadata, and sharing previews for published editorial content.

Playback indicators MUST reflect observed playback rather than attempted playback.
Station branding MUST NOT be presented as an actual album cover. Missing audience
statistics MUST NOT be invented. Airplay history MUST distinguish separate plays,
identify displayed time zones, and preserve original titles when parsing is uncertain.
Past-airplay links MUST NOT imply on-demand playback.

Programming, presenters, reviews, and editorial content MUST be real and approved
before publication. Empty states MUST be honest. Requests MUST state that moderation
and airplay selection apply. Artwork MUST use an approved source with appropriate
usage rights; unavailable artwork MUST fall back without blocking listening.

### IV. Private Data and Authorized Content Management

Administrative writes and private submission reads MUST be authorized at the service
or data boundary, including direct requests outside the UI. A signed-in identity
alone MUST NOT grant administrative privileges. Draft content MUST remain private.
Public forms MUST validate input, render submitted text safely, and enforce abuse
controls appropriate to anonymous submissions.

Only data required for a defined purpose MUST be collected. Retention and deletion
behavior MUST be documented before production collection. Private submission text
and contact details MUST NOT enter analytics. Optional analytics MUST respect user
preferences and MUST remain disabled until its privacy experience is ready.
Server secrets and service-account credentials MUST stay out of source control and
client bundles. Firebase client configuration MUST NOT be treated as authorization.
Preview/test activity MUST NOT unintentionally change production records or metrics.

### V. Evidence-Based Delivery and Measurement

Each delivered feature MUST trace to a specified user journey and testable acceptance
criteria. Verification MUST target consequential behavior: provider normalization,
playback state and recovery, history deduplication, authorization, content visibility,
private submissions, and release reliability. Low-impact cosmetic changes do not
require tests that merely duplicate implementation details.

Changes to critical behavior MUST include regression coverage appropriate to that
behavior. Browser checks MUST exercise persistent playback and direct public routes.
Mobile release evidence MUST include physical Android and iOS device scenarios;
simulators alone are insufficient for background-audio acceptance. Unavailable devices
or external services MUST be reported as verification limits, never claimed as passes.

Measurement MUST distinguish confirmed playback from failed attempts, exclude paused
and buffering time from active listening duration, and distinguish instrumented
web/app sessions from station-wide provider statistics. Growth targets MUST use a
measured baseline; implementation MUST NOT be described as guaranteeing audience growth.

## Platform Constraints

- Firebase Hosting MUST replace GitHub Pages using the existing designated project,
  `radiobalu-abaa4`, while preserving `radiobalu.com`. Supplied application identifiers
  and configuration MUST be reused; credentials MUST NOT be invented.
- Persistence and server capabilities MUST support the specified history, editorial,
  schedule, and moderation requirements. Service selection, regions, operating costs,
  retention, and environment isolation MUST be documented during planning.
- Public listening and browsing MUST remain anonymous. Identity requirements for
  future cross-device features MUST be specified before those features are implemented.
- Delivery MUST preserve the three agreed product phases: web/Firebase foundation;
  native mobile listening; then expanded participation and retention. Later-phase
  capabilities MUST NOT appear as working features before they are implemented.
- Exact versions, endpoints, device support, and provider choices belong in maintained
  plans and configuration rather than fixed constitutional version requirements.

## Development and Release Workflow

1. Specifications MUST state user outcomes, scope, acceptance criteria, assumptions,
   and exclusions. Plans MUST record technical decisions and evaluate all five
   principles as explicit constitution gates before research and after design.
2. Tasks MUST trace to the specification and plan, order prerequisite work before
   dependent journeys, and include the verification required by those artifacts.
3. Changes MUST preserve unrelated work. Required builds and relevant checks MUST pass
   before a candidate is declared ready. Failures, skipped checks, external outages,
   and remaining risks MUST be reported with their practical effect.
4. Hosting migration MUST provide a reviewable preview, secure CI authentication,
   direct-route and asset verification, and a documented rollback procedure before
   production transition. The working production site MUST remain available during
   preparation; GitHub Pages MUST NOT be disabled prematurely.
5. Production DNS changes, production domain cutover, mobile store publication, and
   activation of new paid services MUST have authorization covering the actual action.
   Existing explicit authorization MUST be honored without repeatedly asking for it.
   Specification or planning commands alone do not authorize those release actions.
6. Development work, preview validation, production rollout, and mobile publication
   MUST be reported separately so a completed preparatory step is not mistaken for
   a published release.

## Governance

This is the first adopted Radio Balu constitution, derived from the agreed platform
brief on 2026-11-24. It governs project specifications, plans, tasks, and reviews.
Explicit user instructions and higher-priority execution rules take precedence;
conflicts MUST be recorded rather than silently interpreted as approval.

Every implementation plan and relevant review MUST state compliance with the five
principles. Proposed exceptions MUST identify the affected rule, user impact,
rationale, rejected simpler alternatives, validation, and migration or removal path.
An exception MUST be explicitly accepted by the project owner before dependent work
violates a principle; routine choices within the rules do not require new approval.

Amendments MUST record the reason, changed rules, impact on existing artifacts, and
any required migration. Preserve the original ratification date and update the last
amendment date whenever governance changes. Apply semantic versioning: MAJOR for
incompatible removals or redefinitions, MINOR for new principles or materially expanded
obligations, and PATCH for clarifications without changed obligations.

Feature-specific unresolved decisions MUST remain in feature planning records rather
than becoming implicit constitutional defaults. Dependent commands read this file at
runtime. The temporary Sync Impact Report above MUST be removed before committing;
that removal alone does not change the constitution version.

**Version**: 1.0.0 | **Ratified**: 2026-11-24 | **Last Amended**: 2026-11-24
