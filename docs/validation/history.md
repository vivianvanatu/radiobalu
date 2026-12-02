# Archive validation

Recorded 2026-12-02. Local demo emulators only; no remote archive deployment.

- 51 unit/contract tests pass across 13 files, including prefixes, Unicode normalization, AND semantics, query limits, deterministic tuple IDs, impossible/expired dates, Ed25519 forgery and rotation, exact-expiry detail denial, cursor expiry/filter binding and empty candidate-page continuation.
- Four emulator tests pass. Archive coverage replays twelve events three times without duplicate records or reference replacement, records provider failure/gap state, executes actual Firestore prefix reads, retains same-time title variants with a collision gap, and physically deletes thirteen expired records.
- Nine Chrome browser checks pass overall. Archive cases verify initial rendered HTML without JavaScript, an empty 200-candidate AND page followed by a matching continuation, and actual 410/404 HTTP statuses with no expired song details.
- Server/backend compilation and production build pass; archive pages subsequently changed to lazy loading to keep their form code off the initial listening route.
- Scheduled gen2 function definitions exist for minute ingestion and hourly cleanup. Importing the function entry point does not contact Firebase or run jobs. Nothing was deployed.
- Development signing keys are generated only for demo mode and stored in ignored .tools/demo-archive-keys.json. Remote environments require explicit private/cursor secrets and a retained public verification-key registry; historical keys must remain through rotation.

## Pending external evidence

T040 remains open: the required 24-hour isolated ingestion trial has not run. Synthetic replay cannot establish provider completeness or real-world gap frequency. Emulator index behavior does not prove remote indexes have been built. Region, service access, costs, remote secret configuration and actual scheduling remain deployment-stage checks.

Canonical models are in libs/contracts/src/airplay.ts; ingestion and Firestore conversion are in apps/backend/src/ingestion; public handlers are in apps/backend/src/api/history.ts and track.ts.
