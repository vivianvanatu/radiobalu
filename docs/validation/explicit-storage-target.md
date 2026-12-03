# Explicit Storage target fix — 2026-12-03

The deployment repeatedly stopped in Firebase CLI's Storage preparation with "Firebase Storage has not been set up." Read-only probes using the project operator's credentials returned HTTP200 for both Firebase default-bucket registration and the underlying GCS bucket, confirming radiobalu-abaa4.firebasestorage.app exists in EUROPE-WEST1. Those probes do not establish the deploy service account's result for the discovery endpoint.

The generated firebase.json previously used a single storage rules object. The pinned firebase-tools implementation always calls default-bucket discovery for that object, even if a bucket property is added. Its supported array form instead prepares the exact supplied bucket.

Changed generated candidate configuration to:

```json
"storage": [
  {
    "bucket": "radiobalu-abaa4.firebasestorage.app",
    "rules": "firebase/storage.rules"
  }
]
```

The target is derived from the validated environment profile, so preview profiles use their own buckets. Production preflight rejects implicit targets, other-project buckets or unresolved target aliases before cloud mutation. The root emulator configuration remains unchanged.

Validation:
- Regression test executes the pinned Firebase CLI Storage prepare function, with only rule compilation mocked to avoid network writes. Default-bucket discovery is forced to return404. The explicit config prepares the correct bucket without calling discovery; the old config fails this test.
- Wrong-bucket/implicit-target preflight checks pass.
- All106 Vitest tests pass.
- A fresh production package builds successfully and its182-file checksum inventory passes. The packaged Storage target and deny-all direct-client rules were checked.
- No Storage access rules, IAM policies, bucket data, application deployment or DNS were changed by this fix.

Commit/push the fix, take the new successful production verification run and SHA, and start a new production deployment. Retrying an older immutable artifact keeps its old implicit-bucket configuration; current preflight will explain that a fresh candidate is required. Actual hosted deployment after the fix has not been performed.
