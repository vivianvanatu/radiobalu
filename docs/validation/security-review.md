# Release security review — partial

2026-12-02 local dependency review: Zod updated to 4.6.7; grpc-js and websocket-driver overrides pin 1.14.7 and 0.8.1. Backend dependencies have an independent locked production install. Schema types were migrated to Zod 4 and backend compilation and unit checks passed.

Production-only npm audit for both root and standalone backend reports 0 high, 0 critical and 9 moderate findings. These reports overlap and are not 18 distinct issues. Moderate dependency findings remain unresolved. The complete development toolchain audit still includes high/critical findings; this is not a clean dependency audit or final security acceptance. Do not apply a forced Firebase downgrade to silence it.

Existing coverage includes private API authorization, denied direct Firebase access, expiry-before-cleanup, strict submission fields, bounded archive queries, signed references and immutable private-image approval. Artifact checks additionally reject private key text, symlinks, extra files and changed bytes. Remote checks reject synthetic or dirty candidates and require retention/routing contract versions.

Outstanding: document per-advisory exposure/remediation, complete the source/log/offline/analytics review, verify deployed IAM and source attribution, and rehearse compatible retention/key-registry rollback against an authorized isolated preview. T090 remains open. Artifact manifests alone do not prove trusted CI origin; promotion workflows must independently verify repository, workflow, event, source commit, run result and artifact integrity before authentication.

No production credentials were created and no remote project configuration was changed.
