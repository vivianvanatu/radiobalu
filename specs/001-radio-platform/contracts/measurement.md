# Measurement Contract

## Scope and consent

Implements FR-012/013 without requiring listener accounts. Optional measurement is disabled until explicit opt-in and SDK/platform support checks. No persistent analytics identity, optional SDK initialization or event transmission before opt-in. No retroactive replay of pre-consent activity. Opt-out clears queued optional events and local measurement identity/session records. Unsupported platforms remain fully usable without telemetry.

## Device-scoped identity and return definition

After opt-in, generate a cryptographically random pseudonymous installation/browser-profile ID; never use administrator UID, advertising ID, email, IP or fingerprint. Keep it in consent-gated local preferences with a fixed90-day expiry from creation, not a sliding expiry. At expiry delete/reset identity; classify the next opted-in session as new. Clearing storage, reinstalling or withdrawing consent resets identity and must not be reconstructed.

A measurement session starts on the first opted-in visit and a new session starts after30 minutes without observed interaction or playback. Confirmed ongoing playback keeps the session active; background observation limitations in the playback contract apply. Repeated foreground route changes or metadata refreshes do not create sessions. Returning means this same unexpired local identity has a prior distinct measurement session, not that a verified person or account returned. Concurrent tabs reconcile the shared local session rather than inventing cross-device identity. Native and browser identities remain separate.

Emit visit_session_start once per session with returningDevice boolean. Playback starts/failures/active intervals retain the playback contract's definitions. Return rate is returning opted-in device sessions / all opted-in device sessions in the selected period; report consent, storage-reset and cross-device limitations. Never describe it as a unique-person return rate.

## Acquisition

Capture once at session entry: source is direct/search/social/email/partner/other/unknown. campaignId is nullable and accepted only from a configured registry of owner-approved campaign IDs, not arbitrary user-entered query text. entryRoute is a known route template, not a full URL, query string, fragment or track reference. Classification uses an allowlisted referrer-host map and registered campaign links; discard raw referrer/URL/query values after local classification. A top-level visit without campaign or referrer is direct; native cold launch with no attributable registered deep link is unknown. Internal navigation does not overwrite session attribution. Unsupported/invalid campaign values are discarded, not logged.

Do not send request/dedication text, contact fields, administrator identity, full URLs or raw network source. Configure any selected analytics SDK's automatic collection so it cannot bypass this allowlist/consent contract. Optional measurement transport is a no-op until production activation is authorized; emulator tests use an in-memory recording transport, not a production analytics project. Document the provider's actual data retention/privacy configuration before activation rather than claiming the90-day local identity expiry deletes vendor event history.

## Event schema and validation

MeasurementEvent fields are defined in data-model.md. Allow only visit_session_start, playback_start, playback_failure and listening_interval. Events carry session/installation references only after consent; listening intervals use monotonic measured milliseconds while actually playing. A failed Play emits no successful start. Platform is web/android/ios. Provider-wide station listener count is never a substitute for these events.

Validation uses a controllable clock and recording transport: zero optional writes/events before consent; no retroactive queue; first session new; later session after inactivity returning; no new session from route/title refresh; expired/reset identity new; known campaign maps correctly; invalid campaign/full URL/private text absent; native un-attributed launch unknown; opt-out clears state and blocks later transmission. Separately verify SDK/network output conforms before production activation.
