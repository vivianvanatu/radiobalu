# CI production candidate selection fix — 2026-12-03

Run47136780786 / commit8f268184a2d7d89aed9751632609da8033f04684 was inspected through GitHub metadata and its exact ci.yml source. It was a successful master push. That workflow unconditionally defaulted DEPLOYMENT_PROFILE to tests/fixtures/deployment.preview.json, so its successful artifact was intentionally non-deployable. The supplied deployment log also showed an empty RADIO_DEPLOY_ENABLED.

Changed:
- Production master push/manual runs in vivianvanatu/radiobalu select deployment/radiobalu.production.json by default.
- Pull requests, forks, other branches and unknown events select the synthetic fixture. Explicit profile overrides apply only to trusted manual master runs and must be repository JSON paths.
- CI exports the selected profile before the remaining checks/package step; permissions remain read-only and no deploy credentials were added.
- Deployment checks RADIO_DEPLOY_ENABLED before artifact download. A missing/false flag explains the exact GitHub environment setting instead of failing after package inspection.
- Candidate errors separately identify synthetic artifacts, uncommitted changes and outdated retention/routing contracts. Integrity checks were retained; strict boolean metadata is required for promotion.

All104 Vitest tests across30 files pass. Coverage includes default profile selection, untrusted contexts, path rejection, workflow wiring/order, missing enablement, CLI preflight without an artifact and distinct rejection reasons. No application source or cloud IAM/resource was changed; no workflow was remotely dispatched and no app was deployed.

After committing/pushing the fix, use the new master verification run and its new SHA. The old synthetic artifact remains non-deployable. RADIO_DEPLOY_ENABLED=true must be configured by the owner in radio-production; it is not enabled by these source changes.
