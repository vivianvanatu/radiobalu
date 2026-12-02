# Playback Contract

One root PlayerController owns one adapter: WebAdapter (one HTMLAudioElement), NativeAdapter (native engine only), or SSR non-playing implementation. Never play native/browser engines together.

Commands initialize(approvedStation), play, pause, stop, setVolume(0..1) when supported, setMetadata(snapshot), setSleepDeadline(UTC|null), dispose.
Observed snapshot: state,userIntent,stationId,volumeCapability,errorCode,lastTransitionAt,sleepDeadline,metadataAge.
Command success is not proof of playing. UI follows actual events.

State: idle -> loading -> playing; playing <-> buffering; active/loading -> paused/offline/error; unavailable for provider-confirmed offline. Retry loading only while intent=play. Pause/stop invalidate old promises/retries via generationID. Late events cannot resume stopped audio.

Foreground metadata5s; failure backoff5/10/20/30s, reset on success; stale30s since successful upstream fetch. Same-source title changes never reload audio. Network recovery performs one bounded retry under unchanged intent.
Approved stream https://listen.radio.primcast.com/c/media2/281/CountryMusic.
Metadata https://media2.streambrothers.com:2020/json/stream/8016.
Audio direct from provider, metadata via API; endpoint/redirect HTTPS host allowlist is backend-owned.

Native metadata changes update OS controls without restarting stream. Background metadata/timer must work under native lifecycle rules; do not depend on suspended JS intervals. Native-owned deadline stops within5s, survives backgrounding, can be canceled/replaced, reconciles on resume and never auto-resumes timed-out audio.
Calls/audio focus follow OS policy, headphone removal pauses, explicit user pause blocks interruption auto-resume. System/headset actions use the same engine.

Measurement starts once after confirmed user-intended playback; rebuffering/title changes do not duplicate starts. Count monotonic intervals only while playing. Native engine reports native intervals after JS resumes; browser cannot extrapolate unobserved background time as verified listening. Failed play emits failure but no start. Opt-out disables transmission and clears queued optional analytics.

Native spike: actual stream decode,30-minute screen lock on both physical platforms, live metadata without source restart, controls/headsets/calls/network switch, no competing streams, native timer expiry. Record OS/device/plugin versions and redacted logs. Extend/reject candidate if gaps remain; emulator passes never substitute for physical evidence.

