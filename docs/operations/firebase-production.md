# Firebase production setup

The owner selected **radiobalu-abaa4 as production**, not staging. The production app initially uses https://radiobalu-abaa4.web.app. Connecting radiobalu.com later does not require a separate staging environment.

- GitHub environment: radio-production
- Workflow: Deploy Radio Balu production (.github/workflows/release.yml)
- Public profile: deployment/radiobalu.production.json
- Firebase alias: production
- Domain setting: customDomainEnabled:false until custom-domain cutover

The old staging workflow and profile were removed. Existing published GitHub Pages files and DNS are unchanged. Pages publishing remains disabled on master pushes. Firebase deployment remains manual; no cloud deployment or environment settings were changed locally.

## GitHub variables

Repository variables in Settings → Secrets and variables → Actions → Variables:

| Name | Value |
|---|---|
| RADIO_DEPLOY_REPOSITORY | vivianvanatu/radiobalu |
| RADIO_RELEASE_BRANCH | master |

Environment variables in Settings → Environments → radio-production:

| Name | Value |
|---|---|
| RADIO_DEPLOY_ENABLED | true when ready to deploy |

The real Google OIDC provider and deploy service-account identifiers are now wired directly into release.yml and check-google-auth.yml; no RADIO_WIF_PROVIDER or RADIO_DEPLOY_SERVICE_ACCOUNT environment variables are needed. They are public resource names, not private keys. See [connection details](google-github-connection.md).

RADIO_DEPLOY_PROJECT is already fixed to radiobalu-abaa4 in the workflow; do not add another project variable. No reviewer evidence JSON is required. GitHub supplies the artifact-download token automatically; use short-lived OIDC, not a long-lived JSON key or Firebase token. If you already created radio-staging, configure these settings on radio-production instead. The configured provider trusts the radio-production environment subject, master branch and production/check-auth workflow identities.

## Remaining project setup

The Firebase SDK identifiers are preserved exactly. The production profile is now complete with the registered App Check Enterprise key, verified image repository/runtime accounts and derived public signing registry. Private signing/cursor/submission secrets were created directly in Secret Manager, never in the profile. See [verified setup](../validation/production-backend-setup.md).

Blaze billing is active. The owner approved europe-west1, and Firestore, Firebase Storage and the image registry were created there. Google OIDC deployment identity and App Check registration are configured. Firebase Authentication is separate: the 2026-12-04 hosted audit returned CONFIGURATION_NOT_FOUND for its project configuration and Google provider; initialize Authentication before testing administrator sign-in. The owner approved the scoped runtime/data and deployment-metadata IAM plan; all10 bindings were applied and verified. The renderer has no data/bucket/secret access. Main deployment roles were already present. Firebase CLI also needs the enabled firebaseextensions.googleapis.com API and the deploy account’s read-only roles/firebaseextensions.viewer; these prerequisites were added and verified after the first Functions preparation attempt. Google sign-in/provider settings, administrator membership and alert delivery still need hosted validation.

## Build and deploy

1. Commit the completed public deployment/radiobalu.production.json and current workflow/script changes.
2. Push to master: Web verification automatically builds deployment/radiobalu.production.json. A manual master run also defaults to that production profile; pull requests/forks/other branches keep synthetic fixtures. An explicit manual profile override is available on master.
3. Ensure RADIO_DEPLOY_ENABLED=true is set under GitHub Settings → Environments → radio-production → Environment variables. After successful verification, open Deploy Radio Balu production and enter that new CI run ID and its full candidate commit SHA. Older synthetic runs cannot be promoted or converted by rerunning deployment.
4. Deployment uses radio-production and the selected project, then publishes Hosting last with pinned API/SSR revisions.
5. Test the production Firebase URL, including audio, history, public pages, requests, Google admin login/App Check, privacy, expiry/cleanup and safe rollback.

An older synthetic or staging-mode artifact cannot be deployed as production. Build a new candidate using the production profile.

Local profile check (Node22.22.3):

```powershell
node scripts/verify-environment.mjs deployment/radiobalu.production.json production --remote
npm.cmd run package:release -- deployment/radiobalu.production.json
```

Production environment validation and a fresh local production package now pass. Commit the public profile and use a new clean CI verification run; a locally dirty artifact cannot be promoted. Use a fresh candidate output directory when packaging.

## Custom domain later

customDomainEnabled:false keeps API origins, SSR allowed hosts and canonical/social URLs on the Firebase project hosts, with noindex during project-URL testing. The backend still runs in production mode and shares the final production data; this is not a staging project. Analytics remains disabled.

When ready, explicitly authorize domain cutover, set customDomainEnabled:true, set RADIO_PRODUCTION_TRANSITION_AUTHORIZED=true on radio-production, and build/test a new candidate. Then connect the actual domain using Firebase's generated DNS/TLS instructions. Hosting configuration alone does not change domain registration or DNS. See firebase-release.md and retention.md for rollback and data-retention requirements.

## Functions discovery and runtime identity

The runtime service account is a Firebase deployment parameter so discovery retains it before dotenv loading. Keep functionServiceAccount and the packaged RADIO_RUNTIME_SERVICE_ACCOUNT value aligned. See [runtime-account validation](../validation/functions-runtime-identity.md). A candidate built before this fix must be replaced with a fresh verified candidate; the deploy account does not need secret-policy administrator permission.

## Functions build-image cleanup

The Functions build repository gcf-artifacts now has the versioned policy deployment/functions-artifact-cleanup.json in dry-run mode: proposed30-day deletion with the latest20 versions kept per package. This clears the pinned CLI cleanup setup check without deleting any images. The separate SSR repository radio is unchanged. See [cleanup validation](../validation/functions-artifact-cleanup.md); automatic deletion is not active.
