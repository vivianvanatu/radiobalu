# Firebase release preparation

Owner correction (2026-12-03): radiobalu-abaa4 is the production project now. Use radio-production, release.yml and deployment/radiobalu.production.json. The production profile sets customDomainEnabled:false while the app uses its Firebase URL; connecting the domain remains a later action. Earlier staging references below are superseded by [production setup](firebase-production.md).

Updated 2026-12-03: the owner selected radiobalu-abaa4 for project-URL staging now and custom-domain cutover later. Read-only inspection attempts did not establish access: the Firebase CLI account does not list this project, and Firestore returned HTTP403 SERVICE_DISABLED. Database region, billing, IAM and readiness remain unverified. No resources were provisioned or workflow remotely executed. T069/T070/T071 remain open. See [project-URL staging](firebase-staging.md).

## Current behavior

Pages publishing on master is now disabled; the existing gh-pages site remains served until domain cutover. The preview.yml and release.yml workflows accept manual dispatch only and require explicit repository and protected-environment variables. Committing these files does not turn on Firebase deployment. Do not enable production while its acceptance gates are open. Default local Firebase alias remains demo-radiobalu.

Web verification CI produces a candidate only after locked installs, build, unit, Angular, emulator, browser and isolated SSR/Functions packaging checks. The default profile is synthetic and cannot deploy. A deployment selects an exact successful CI run and full source SHA, rejects fork/PR/other-workflow runs, checks the GitHub archive digest, extracts bounded regular files, then checks the candidate file inventory. It never rebuilds TypeScript or frontend assets. Docker packages the tested SSR output. Functions use the tested independent lockfile. Deployments use immutable container digests.

The deployment workflow source may be newer than the application candidate. The selected CI run must match the exact candidate SHA and configured release branch. The owner chooses the tested build; no committed reviewer evidence JSON is required.

## Required project inspection before activation

Record the operator, UTC time, actual project ID/number, project ownership, enabled services, Firebase app identifiers, default Hosting site, default Firestore database location/mode, Storage bucket/location, existing Cloud Run and Functions regions, Auth authorized domains/providers, App Check enforcement/settings, Artifact Registry repository, Scheduler jobs, IAM principals, billing account and cost estimate. Use authenticated read-only console/CLI inspection under subsequent authorization; this document is not that evidence.

Do not create or move a database to match europe-west1. Select the reviewed compatible region explicitly in the public deployment profile. Verify the region supports Hosting's Cloud Run and gen2 Function pinning. This implementation uses the selected project's default Hosting site only. Set a budget the owner accepts and alerts for spend and usage; alerts and instance limits do not guarantee a hard monthly spending ceiling. Cloud Build/Functions deployments, Scheduler, Secret Manager, Firestore, Storage, registry and egress may incur charges.

Provisioning is a separate authorized operation: prepare the approved APIs, database/indexes, bucket, registry, secrets, workload identity and accounts before enabling deployment. The workflow does not select/create the preview project, change DNS, create private signing keys, enable analytics or grant application administrators. It will deploy services, scheduled jobs and rules in the explicitly enabled project.

## Public profile and secrets

A real reviewed profile contains mode, projectId, matching siteId, region, ssrService, testOnly:false, public App Check site key, public Firebase identifiers, imageRepository, functionServiceAccount, ssrServiceAccount, shareKeyId and sharePublicKeys. Registry syntax: REGION-docker.pkg.dev/PROJECT/REPOSITORY/IMAGE. Both runtime accounts belong to the selected project. The active Ed25519 verification key and all historical keys belong in the public registry; private material does not.

Use a separately reviewed tracked profile path for authorized CI workflow_dispatch. deployment/preview.json and deployment/production.json are intentionally ignored scratch files; the synthetic tests/fixtures/deployment.preview.json is only a local/CI fixture. Do not change its testOnly flag for a real deployment.

Create RADIO_SHARE_PRIVATE_KEY, RADIO_CURSOR_KEY and RADIO_SUBMISSION_HMAC_KEY in the selected project's Secret Manager through an approved process. Validate that the private signing key matches the active public key. Grant only the relevant Functions runtime access. Keep signing/cursor/HMAC values out of profiles, evidence, Git history, CI artifacts and logs. Analytics remains disabled in packaged frontend configuration.

## GitHub and OIDC setup

Repository variables: RADIO_DEPLOY_REPOSITORY must equal the exact owner/repository, and RADIO_RELEASE_BRANCH must name the reviewed branch. Do not assume master/main. Define environments radio-preview and radio-production with allowed deployment branches. Required reviewers are optional for this solo-owner repository; no separate reviewer is required by the pipeline. Environment protection is configured in GitHub settings, not created by this YAML.

For production, RADIO_DEPLOY_ENABLED is the remaining enablement variable; the actual Google provider/account identifiers and project are wired directly into release.yml. See google-github-connection.md. The optional separate preview workflow still takes its own RADIO_DEPLOY_PROJECT, RADIO_WIF_PROVIDER and RADIO_DEPLOY_SERVICE_ACCOUNT variables. The production workflow fixes RADIO_DEPLOY_PROJECT to radiobalu-abaa4. RADIO_PRODUCTION_TRANSITION_AUTHORIZED=true is required only when customDomainEnabled is enabled for later domain cutover. Keep these unset until ready.

Use distinct preview/production deploy accounts. Bind Workload Identity Federation to the numeric repository/owner IDs as well as exact repository, reviewed branch, protected environment subject and this workflow identity; inspect the actual token claims and provider conditions. Restrict service-account impersonation to that federated principal. Do not rely on YAML conditions or shape validation as a substitute for provider-side restrictions. No long-lived JSON key or Firebase CI token is accepted.

Review least privilege for deployment of Hosting, gen2 Functions, Scheduler, rules/indexes, Cloud Run, registry push and actAs on the selected runtime identities. Functions deployment/build service agents require their documented permissions too. Do not grant Owner/Editor by default. Renderer runtime does not need Firestore, Storage or private secrets; Functions runtime needs only its actual data/secret operations. Inspect allUsers invoker grants on the intended public SSR/API only. Client Firestore/Storage rules remain deny-all; application authorization remains server-side.

Primary references: [GitHub OIDC authentication](https://github.com/google-github-actions/auth/blob/main/README.md), [Hosting pinned Cloud Run revisions](https://firebase.google.com/docs/hosting/cloud-run), [Cloud Run deployment options](https://cloud.google.com/sdk/gcloud/reference/run/deploy).

## Dispatch

Owner update (2026-12-03): the evidence JSON input and validator have been removed from all deployment workflows. Dispatch with only ci_run_id and candidate_sha. Project access, App Check, runtime/deploy identities and secrets still need actual configuration; pipeline checks validate the tested artifact, project, branch, environment and immutable image digest before deployment. Production still requires the separate transition authorization flag.

The pipeline checks configuration before OIDC authentication, pushes the SSR container, deploys rules/indexes then Functions, deploys SSR, inspects the actual Cloud Run hostname and configures it, then publishes Hosting last. API and SSR rewrites use pinTag. A post-deploy anonymous/private-boundary smoke runs; this is not full T070 acceptance.

A failure stops the sequence; earlier rule/job/service changes may already be live. There is no automatic rollback that could conceal or reverse incompatible data/retention changes. Record the CI/artifact digest, container digest, Hosting release version, API/SSR pinned revisions, rules/index state, active/historical verification key IDs and operator result. The workflow records provenance and completed deployment metadata, including failed-attempt provenance when available.

## Rollback and incidents

Before any release, retain the previous known-good artifact and Hosting release with its API/SSR tags, rules/index version and key registry. Rehearse restoring that Hosting release in the isolated preview, using the Firebase console release history, and verify exact route statuses, published/unpublished content, denied private access, expired-link 410 after deletion, archive expiry and private retention enforcement. Record timings and actual Hosting/revision identifiers; no rehearsal has happened yet.

Hosting rollback does not revert Firestore data, rules, indexes, secrets or scheduled jobs. Never restore an old backend lacking the current expiry checks; retain current safe cleanup jobs. Review and apply compatible rules separately if needed. Do not run destructive data restores from this workflow. Historical public verification keys must remain available across all safe rollback candidates.

Immediately contain any private-data exposure, revoke the affected access path and preserve redacted incident evidence. Investigate cleanup health at 2 hours without success; page the owner at 12 hours; expired private payloads must be deleted within 24 hours. Five controlled audio failures over five minutes, or critical route failures, trigger assessment for restoring the recorded known-good release. No alert-delivery integration or budget guarantee is claimed.

## Later domain cutover

After isolated preview and exact-candidate acceptance, record current DNS/TTL and known-good Pages artifact, rollback owner and observation period. Add the custom domain through Firebase and use only its actual generated verification/A/AAAA instructions; do not copy guessed IP records. Validate DNS propagation, HTTPS certificate, redirects/canonical URLs, audio, direct SSR routes and private denial externally. Only then change the existing Pages workflow under explicit production-transition authorization. Keep the prior host/release during the agreed observation period. T071 stays open until these steps are performed and recorded.
