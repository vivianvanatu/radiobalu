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

## Pending IAM approval

Automatic approval review rejected the earlier combined IAM grant attempt because it included persistent project deployment privileges, service-account impersonation and runtime secret access. That operation was not executed. Subsequent read-only inspection found the deploy account already has its primary deployment roles and project-level Service Account User (configured outside this rejected operation); no extra impersonation or deployment-admin grants are proposed now.

The runtime account currently has no project data roles, no bindings on the three secrets and no object-user binding on the bucket. The renderer remains without project data/secret roles.

Review the missing grants in scripts/configure-production-runtime-iam.ps1:
- Backend runtime: roles/datastore.user and roles/firebaseauth.viewer on this project.
- Backend runtime: roles/storage.objectUser on the single application media bucket.
- Backend runtime: roles/secretmanager.secretAccessor on only the three named application secrets.
- Deploy account: roles/firebasestorage.viewer (bucket/default-bucket metadata permissions; no object permissions) on this project.
- Deploy account: roles/secretmanager.viewer on only those three secrets (metadata, not payload access).

The script previews by default; -Apply requires the owner's approval of this exact plan. These grants are persistent and let the backend access app data/media and its signing/HMAC secrets. None has been applied by the rejected operation. No Owner/Editor grant or existing-policy removal is proposed.

The profile is now complete, but live deployment still needs these runtime/metadata grants and the remaining hosted acceptance checks. Google sign-in/provider settings, administrator membership and alert delivery were not validated by this profile/provisioning work.
