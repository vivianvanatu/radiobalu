# Project-URL staging configuration

2026-12-03 owner instruction: target radiobalu-abaa4 for testing on its Firebase URL, then connect the actual domain later. Public SDK identifiers are preserved in deployment/radiobalu.staging.json.

Implemented explicit staging mode across environment validation, backend configuration, SSR API selection, artifact release planning and hosted smoke. Staging permits only the selected project, denies emulator flags, excludes custom-domain API origins and generates noindex Hosting headers. Packaged canonical/social URLs use the Firebase project origin. Separate preview mode and final production acceptance gates remain in place.

The staging workflow hardcodes radiobalu-abaa4 for deploy context and OIDC project, uses radio-staging, and accepts manual dispatch only. The legacy Pages workflow has been replaced locally with a read-only informational manual job; after merge, master pushes cannot overwrite gh-pages through that workflow. Existing deployed gh-pages content and DNS were not changed. No commit/push/workflow dispatch or cloud mutation was performed.

Read-only inspection:
- Authenticated Firebase projects:list completed, but did not list radiobalu-abaa4 for the current CLI account.
- Firestore database-list returned HTTP403 SERVICE_DISABLED.
- Project access, database existence/location, billing approval, IAM and backend readiness have not been established. No resource/API was enabled automatically.

Validation:
- 91 Vitest checks across 26 files passed, including staging project restrictions, no custom-domain origins, noindex, backend/SSR targets, blocked emulators, protected-environment separation and fixed workflow project.
- Production Angular browser/server plus backend build passed. Existing 500kB bundle warning remains; approximately1.04MB initial bundle is below the reviewed1.1MB ceiling.
- Four affected content/SSR/browser journeys passed using cloned fixtures on temporary ports18877/14200 with an explicit local SSR origin and test proxy. Existing user development servers on8787/4200 were preserved. The initial standard-port test attempt could not start because8787 was occupied; a temporary-port attempt initially used the normal SSR API port and returned404, then passed after setting the isolated SSR origin.
- Staging profile verification intentionally fails with the missing public App Check site-key error. No fake key, runtime identity, private signing key or prerequisite approval was invented.
- git diff --check passed.

This is configuration/build evidence, not a deployed preview or completed T069/T070/T071 acceptance. Required account access, App Check, region/resource setup, runtime/deploy identities, signing secrets/registry and reviewed prerequisite evidence are documented in ../operations/firebase-staging.md.
