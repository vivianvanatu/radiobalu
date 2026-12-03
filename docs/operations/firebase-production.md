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
| RADIO_WIF_PROVIDER | Your real projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/POOL_ID/providers/PROVIDER_ID resource path |
| RADIO_DEPLOY_SERVICE_ACCOUNT | Your real deploy-account email ending @radiobalu-abaa4.iam.gserviceaccount.com |

RADIO_DEPLOY_PROJECT is already fixed to radiobalu-abaa4 in the workflow; do not add another project variable. No reviewer evidence JSON is required. GitHub supplies the artifact-download token automatically; use short-lived OIDC, not a long-lived JSON key or Firebase token. If you already created radio-staging, configure these settings on radio-production instead. Local code cannot move your GitHub environment variables or update provider-side IAM conditions; ensure OIDC trusts the radio-production environment subject.

## Remaining project setup

The Firebase SDK identifiers are preserved exactly. The public App Check Enterprise site key is still empty and intentionally blocks packaging. The profile also needs the inspected imageRepository, functionServiceAccount, ssrServiceAccount, active shareKeyId and retained public verification-key registry. Private signing/cursor/submission secrets belong only in the approved project secret store.

The last read-only inspection did not establish access: the CLI account did not list this project, and the Firestore request returned SERVICE_DISABLED. Verify account access, billing, actual database/Storage location, backend APIs/resources, Auth/App Check, runtime/deploy identities, IAM and signing secrets before deploying. europe-west1 remains a proposed profile region until inspection. No missing key, identity or resource was fabricated.

## Build and deploy

1. Complete and commit deployment/radiobalu.production.json.
2. Run Web verification with profile deployment/radiobalu.production.json.
3. After successful verification, open Deploy Radio Balu production and enter that CI run ID and its full candidate commit SHA.
4. Deployment uses radio-production and the selected project, then publishes Hosting last with pinned API/SSR revisions.
5. Test the production Firebase URL, including audio, history, public pages, requests, Google admin login/App Check, privacy, expiry/cleanup and safe rollback.

An older synthetic or staging-mode artifact cannot be deployed as production. Build a new candidate using the production profile.

Local profile check (Node22.22.3):

```powershell
node scripts/verify-environment.mjs deployment/radiobalu.production.json production --remote
npm.cmd run package:release -- deployment/radiobalu.production.json
```

With the currently missing site key, validation is expected to stop at the App Check error. Use a fresh candidate output directory when packaging.

## Custom domain later

customDomainEnabled:false keeps API origins, SSR allowed hosts and canonical/social URLs on the Firebase project hosts, with noindex during project-URL testing. The backend still runs in production mode and shares the final production data; this is not a staging project. Analytics remains disabled.

When ready, explicitly authorize domain cutover, set customDomainEnabled:true, set RADIO_PRODUCTION_TRANSITION_AUTHORIZED=true on radio-production, and build/test a new candidate. Then connect the actual domain using Firebase's generated DNS/TLS instructions. Hosting configuration alone does not change domain registration or DNS. See firebase-release.md and retention.md for rollback and data-retention requirements.
