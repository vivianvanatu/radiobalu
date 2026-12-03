# Local release packaging

2026-12-02. This is local preparation; no cloud deployment, domain change, commit or push was performed.

The release packager builds a clean, separate Angular source workspace and compiles the Functions backend into .release/candidate. It generates an explicit environment profile, pinned API-before-SSR Hosting rewrites, cache policy and SHA-256 file inventory. Private keys, build sources, tests, unlisted files and changed bytes fail verification. Synthetic profiles and dirty source trees cannot pass remote promotion checks.

SSR calls the selected Hosting origin, keeping its API requests on the Hosting-pinned API revision during rollback. Static HTML is excluded from Hosting assets so it cannot bypass SSR. The standalone SSR smoke passed after copying only browser/server output outside the repository, without workspace node_modules. The candidate contains 182 verified files.

The public fixture profile is synthetic and cannot be deployed. A real separate preview project, inspected regions, runtime identity and App Check configuration are still required. Root firebase deploy commands deliberately fail a predeploy guard; future deployment must consume reviewed packaged output.

The new CI workflow performs a locked install, unit/Angular/emulator/browser checks and standalone package validation, with read-only repository permission and no cloud credentials. Actions are pinned to commit SHAs. Hosted CI has not yet been executed. The existing GitHub Pages deployment workflow is unchanged and regression checked by its canonical hash.

The Zod security update increased the initial browser bundle to approximately 1.04 MB (about 240 kB estimated transfer). Narrow Ionic imports and separation of backend station schema validation reduce unnecessary browser dependencies. The hard size ceiling is explicitly revised from 1 MB to 1.1 MB; the 500 kB warning remains. Further reduction is pending; this is not claimed as a performance improvement.

Prepared commands (Node 22.22.3):

```powershell
npm.cmd run package:release -- tests/fixtures/deployment.preview.json
npm.cmd run verify:candidate
npm.cmd run test:package
npm.cmd run test:functions-package
```

Packaging refuses an existing candidate directory to avoid mixing outputs. Preserve or move the previous candidate before rebuilding. Manual, disabled-by-default preview and production promotion workflows now verify trusted CI origin and archive digest before candidate inventory checks. T067/T068 preparation is complete; hosted CI, remote rollback and cutover checks remain unperformed. See [Firebase operations](../operations/firebase-release.md).

Final local checks: production browser/server/backend build passed; 10 tooling tests, 74 unit tests, seven Angular regressions, 13 emulator checks and 25 browser journeys passed. Two hosted-preview checks were explicitly skipped. Standalone Functions installed 258 production packages from its own lockfile outside the repository, imported all five endpoint exports and decoded a real PNG with sharp. Shared libraries now explicitly compile as ES modules; this fixes the isolated package failure caused by the previous implicit CommonJS boundary. No hosted CI or remote release result is claimed.
