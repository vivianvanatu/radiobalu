# Test the new Radio Balu on its Firebase URL

Owner-selected target, 2026-12-03:

- Project/Hosting site: radiobalu-abaa4
- Test URL: https://radiobalu-abaa4.web.app
- Alternate Firebase URL: https://radiobalu-abaa4.firebaseapp.com
- Public configuration: deployment/radiobalu.staging.json
- Workflow: .github/workflows/staging.yml
- Protected GitHub environment: radio-staging

The supplied Firebase app identifiers are preserved exactly. Staging runs the real backend in this selected project, with noindex headers, disabled optional analytics and Firebase-only API origins. Generated canonical/social URLs use the project's web.app host. This is the same resource project intended for eventual production, as explicitly requested by the owner; staging and later production will share its data. Separate preview mode remains isolated.

The legacy Pages publisher no longer runs on master pushes. Its workflow is an informational manual job with read-only permissions. Existing gh-pages files and DNS were not changed, so the existing site can continue serving while Firebase is tested. Firebase deployment is still manual and is not triggered by merging.

## What is configured and what is missing

The project target and public Firebase identifiers are configured. The staging deployment workflow hardcodes this exact project and rejects artifacts for other projects or environments. Local emulators still default to demo-radiobalu.

Read-only inspection on 2026-12-03 found that the current Firebase CLI account does not list radiobalu-abaa4. A Firestore database-list request returned HTTP403, SERVICE_DISABLED. This does not establish project readiness, database existence/location, billing approval or deploy permissions.

The public SDK configuration alone does not configure Firestore, Functions, SSR, App Check, administrator access, signing secrets or GitHub OIDC. No API was enabled, paid service activated, admin granted, resource created or DNS record changed.

## Finish setup before deployment

1. Sign in to Firebase CLI with an account that can access radiobalu-abaa4, or grant the intended deploy/operator account the required access. Verify the selected project is visible.
2. Inspect/approve billing and resources, choose the actual Firestore/Storage region, and configure the required backend services. europe-west1 in the profile is only the proposed region until inspection. Follow the detailed IAM, cost and retention procedure in firebase-release.md.
3. Register App Check for the supplied web app and Firebase hosts. Enter its real public reCAPTCHA Enterprise site key in appCheckSiteKey. Its current empty value deliberately prevents packaging for deployment.
4. Add the inspected imageRepository, functionServiceAccount and ssrServiceAccount, plus active shareKeyId and retained Ed25519 sharePublicKeys, to the staging profile. Create the required private secrets only in the approved project secret store; do not paste them into Git or this profile.
5. Configure the repository/branch variables and radio-staging protected environment with OIDC/deploy-account settings. The staging workflow fixes the target to radiobalu-abaa4. Leave production transition authorization unset.
6. Commit the reviewed public configuration and run Web verification manually with profile deployment/radiobalu.staging.json. It must pass all checks and produce a clean, deployable candidate.
7. Record actual project/IAM/cost/key/retention prerequisite evidence for that application SHA in a tracked file, then dispatch Deploy reviewed Firebase project URL with the successful CI run ID, full candidate SHA and evidence path.
8. Test the returned web.app URL: live audio/metadata fallback, history/search, published pages, requests, Google admin login/App Check and privacy. Rehearse expiry/cleanup and safe rollback. A successful smoke alone is not full release acceptance.

To check the profile locally once completed:

```powershell
node scripts/verify-environment.mjs deployment/radiobalu.staging.json staging --remote
npm.cmd run package:release -- deployment/radiobalu.staging.json
```

Use Node22.22.3 and a fresh candidate output directory. With the current missing site key, validation is expected to stop with an App Check configuration error. No placeholder key, runtime identity or fake approval has been inserted to bypass that requirement.

Later, after testing and explicit domain-transition approval, enable the reviewed production profile/workflow and connect the actual domain using Firebase's generated DNS/TLS instructions. No domain migration is included in staging setup.
