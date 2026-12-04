# Functions artifact cleanup prerequisite

Configured and verified 2026-12-04.

The deployment log showed all five Functions unchanged/deployed successfully, followed by a noninteractive cleanup-policy setup failure. Read-only inspection confirmed all five Functions are ACTIVE in europe-west1 and use radio-functions@radiobalu-abaa4.iam.gserviceaccount.com.

The region's Functions build-image repository gcf-artifacts had no cleanup policy. Firebase CLI requires a recognized cleanup policy, opt-out or other repository policy before completing its post-deployment check. The deploy account was not given repository-admin or automatic policy-management permissions.

Applied deployment/functions-artifact-cleanup.json to **gcf-artifacts only**, with --dry-run:
- firebase-functions-cleanup: proposes deletion after30 days.
- keep-recent-function-versions: retains the latest20 versions per package.
- cleanupPolicyDryRun:true: no images are deleted. This is a preview policy, not active cost-reduction enforcement.

The repository policy was read back and checked with the pinned Firebase CLI. Its cleanup check returns no locations needing setup and no errors. The separate radio SSR-image repository was inspected before/after and remains without a cleanup policy; it was not modified. No running service, image, app data, IAM binding or domain was changed by this operation.

The live API health endpoint was read once and returned HTTP200 with status ok and environment production. This verifies basic API startup, not the full hosted web acceptance or scheduled-job/retention exercises.

Re-run the failed deployment with the same tested candidate/run ID/SHA. No rebuild or --force is needed for this cloud-only prerequisite fix. SSR and Hosting deployment remain subsequent pipeline steps; this verification did not trigger a workflow rerun.

The policy remains in dry-run mode until its proposed deletions and rollback retention have been reviewed. Do not apply a blanket cleanup policy to the radio repository or enable automatic deletion merely to suppress a CLI message.

Repeatable preview configuration:

```powershell
gcloud.cmd artifacts repositories set-cleanup-policies gcf-artifacts --location=europe-west1 --project=radiobalu-abaa4 --billing-project=radiobalu-abaa4 --policy=deployment/functions-artifact-cleanup.json --dry-run
```

[Google cleanup-policy documentation](https://cloud.google.com/artifact-registry/docs/repositories/cleanup-policy) explains dry runs and keep-policy precedence. The installed firebase-tools functions/artifacts.js implementation was used to verify CLI recognition of the actual read-back policy.
