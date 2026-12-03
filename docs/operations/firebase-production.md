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

Blaze billing is active. The owner approved europe-west1, and Firestore, Firebase Storage and the image registry were created there. Google identity and App Check registration are configured. The remaining scoped runtime/data and deployment-metadata IAM grants require approval of scripts/configure-production-runtime-iam.ps1; the combined IAM operation was rejected by automatic approval review and was not executed. Main deployment roles were subsequently found already present. Google sign-in/provider settings, administrator membership and alert delivery still need hosted validation.

## Build and deploy

1. Approve/apply the remaining IAM plan, then commit the completed public deployment/radiobalu.production.json.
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

Production environment validation and a fresh local production package now pass. Commit the public profile and use a new clean CI verification run; a locally dirty artifact cannot be promoted. Use a fresh candidate output directory when packaging.

## Custom domain later

customDomainEnabled:false keeps API origins, SSR allowed hosts and canonical/social URLs on the Firebase project hosts, with noindex during project-URL testing. The backend still runs in production mode and shares the final production data; this is not a staging project. Analytics remains disabled.

When ready, explicitly authorize domain cutover, set customDomainEnabled:true, set RADIO_PRODUCTION_TRANSITION_AUTHORIZED=true on radio-production, and build/test a new candidate. Then connect the actual domain using Firebase's generated DNS/TLS instructions. Hosting configuration alone does not change domain registration or DNS. See firebase-release.md and retention.md for rollback and data-retention requirements.
