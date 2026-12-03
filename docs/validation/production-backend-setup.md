# Production backend provisioning — 2026-12-03

The owner enabled Blaze billing and explicitly approved europe-west1. Project radiobalu-abaa4 / number565036617862 was verified.

Completed and read back:
- Registered a score-based reCAPTCHA Enterprise key for the existing Firebase web app, limited to radiobalu-abaa4.web.app and radiobalu-abaa4.firebaseapp.com. App Check registration was read back to confirm the same site key.
- Created radio-functions and radio-renderer runtime service accounts.
- Created the default Firestore Standard/native database in europe-west1.
- Created the Docker Artifact Registry repository radio in europe-west1.
- Created and Firebase-linked radiobalu-abaa4.firebasestorage.app in europe-west1; enabled uniform bucket-level access and enforced public access prevention.
- Created the three production secrets in Secret Manager, replicated in europe-west1: RADIO_SHARE_PRIVATE_KEY, RADIO_CURSOR_KEY and RADIO_SUBMISSION_HMAC_KEY. The private key and HMAC values were generated in memory, sent directly to the secret store and never written to Git, logs or local files. Secret versions were read back in memory; the Ed25519 public/private pair was verified by signing a challenge.
- Filled deployment/radiobalu.production.json using the real App Check key, runtime-account emails, repository path and derived public verification key. Retained customDomainEnabled:false and disabled analytics.

Validation: verify-environment production --remote passes; all26 deployment tests pass. A fresh production package compiled and its182-file inventory passed checksum/private-key scanning. The exact Firebase CLI dotenv parser successfully parsed the generated function environment and public key registry. The local artifact remains dirty because these changes have not been committed; use a new clean CI verification run before promotion. No app, scheduled function or custom-domain deployment was performed.

## IAM approved, applied and verified

Automatic approval review rejected the earlier combined IAM grant attempt because it included persistent project deployment privileges, service-account impersonation and runtime secret access. That operation was not executed. Subsequent read-only inspection found the deploy account already has its primary deployment roles and project-level Service Account User (configured outside this rejected operation); no extra impersonation or deployment-admin grants are proposed now.

After explicit owner approval on 2026-12-03, all10 scoped bindings below were applied and read back successfully. The renderer was separately checked and has no project data, bucket or secret bindings.

Applied grants in scripts/configure-production-runtime-iam.ps1:

- Backend runtime: roles/datastore.user and roles/firebaseauth.viewer on this project.
- Backend runtime: roles/storage.objectUser on the single application media bucket.
- Backend runtime: roles/secretmanager.secretAccessor on only the three named application secrets.
- Deploy account: roles/firebasestorage.viewer (bucket/default-bucket metadata permissions; no object permissions) on this project.
- Deploy account: roles/secretmanager.viewer on only those three secrets (metadata, not payload access).

The script previews by default; the owner explicitly approved -Apply for this exact plan. The first approved attempt stopped at project verification because of a shared CLI quota limit, before changes. Setting --billing-project=radiobalu-abaa4 resolved that quota context; the same approved10 grants were then applied. The separate verification checked each binding without reading secret payloads. These grants are persistent and let the backend access app data/media and its three signing/HMAC secrets. No Owner/Editor role was granted and no existing policy was removed.

The production profile and the scoped runtime/metadata IAM setup are complete. No application deployment was performed. Use a fresh, clean production-profile CI build before deployment; hosted acceptance checks remain. Google sign-in/provider settings, administrator membership and alert delivery were not validated by this profile/provisioning work.

## Firebase CLI Extensions prerequisite — 2026-12-03

The owner-provided deployment log confirms Storage/Firestore rules and indexes deployed successfully; Functions preparation then stopped because firebaseextensions.googleapis.com was disabled. The pinned CLI invokes dynamic-extension preparation even when no extension instances are requested, and requires firebaseextensions.instances.list before returning for an empty extension set.

Enabled and verified firebaseextensions.googleapis.com using the project-operator account. Inspected the deploy account role definitions: none included firebaseextensions.instances.list. Added and read back roles/firebaseextensions.viewer for radio-github-deploy@radiobalu-abaa4.iam.gserviceaccount.com. This is read-only extension metadata access; no service-usage admin, extension installation or Owner/Editor permission was granted. No extension was installed and no application deployment was triggered by this fix.

The existing tested artifact can be retried: no application/configuration source changed. The firebase-functions upgrade warning was separate from this failure; dependencies were not changed merely to suppress it.
