# GitHub to Google connection

Configured on 2026-12-03 for production project radiobalu-abaa4 (project number565036617862).

- Identity pool: radio-github-prod
- Provider: projects/565036617862/locations/global/workloadIdentityPools/radio-github-prod/providers/github
- Deploy service account: radio-github-deploy@radiobalu-abaa4.iam.gserviceaccount.com
- GitHub repository: vivianvanatu/radiobalu, numeric ID1036527295
- Repository owner numeric ID:108132884
- Branch: master
- GitHub environment: radio-production

The real provider/account names are embedded directly in release.yml and check-google-auth.yml. No corresponding GitHub variables or private key JSON are needed. These are public identifiers; authentication still uses GitHub-issued OIDC and short-lived Google tokens.

## What was performed

Google project access became available through the signed-in project account. Enabled only the IAM, IAM Credentials and STS authentication APIs; created the deploy service account, dedicated workload identity pool/provider and a service-account-scoped roles/iam.workloadIdentityUser binding for the exact production environment subject.

The provider was read back and verified against its exact condition, issuer and attribute mapping. The impersonation binding was read back and verified. The first attempt encountered transient NOT_FOUND immediately after pool creation; an idempotent rerun succeeded and reused the created account/pool.

Admission requires the immutable repository and owner IDs, exact repository name, refs/heads/master, workflow_dispatch event and repo:vivianvanatu/radiobalu:environment:radio-production subject. Only release.yml and check-google-auth.yml on master are accepted. Fork/PR/other-branch/other-workflow identities do not satisfy the condition.

No service-account key was generated. No Owner/Editor or application deployment roles were granted; no database, application service, domain, DNS or app deployment was changed. Google-side trust is configured; a real GitHub token exchange has not yet been run.

## Check the connection

Push/merge the workflow changes through your normal Git process. In GitHub Actions, run **Check Google deployment connection** from master. It uses radio-production and requests a300-second token with the pinned Google authentication action, without printing that token or deploying the app.

A green result verifies the real GitHub→STS→service-account exchange. The check has no build artifact inputs and does not require the Firebase application profile to be complete. Newly created IAM resources can take time to propagate.

The production deployment still uses repository variables RADIO_DEPLOY_REPOSITORY=vivianvanatu/radiobalu and RADIO_RELEASE_BRANCH=master, plus environment variable RADIO_DEPLOY_ENABLED=true when ready. Runtime/deployment roles, App Check, registry, secrets and backend resources remain separate application setup work; successful authentication alone does not grant those permissions.

## Repeatable setup

scripts/connect-google-github.ps1 performs read-only project/repository inspection by default; -Apply creates/reuses the exact configured authentication resources. It refuses incompatible existing provider settings. It never grants project-wide application roles.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/connect-google-github.ps1
```

The generated nonsecret plan/variables are stored under ignored .tools files. Future changes to repository, branch, environment or allowed workflow paths must update both the Google provider condition and workflow configuration.

References: [Google federation setup](https://cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines), [Google GitHub authentication action](https://github.com/google-github-actions/auth).
