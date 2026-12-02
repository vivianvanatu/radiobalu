# Administration validation

Recorded 2026-12-02. Local/demo data and synthetic images only; nothing deployed.

## Verified

- 66 unit/contract tests pass overall, including strict editorial input and full image decoding, MIME deception/corruption rejection and embedded-metadata removal.
- 13 emulator checks pass overall. Administration coverage uses real Auth emulator tokens, live administrator memberships, actual Firestore transactions and the Storage emulator.
- Verified anonymous/forged/non-admin/inactive denial and required write App Check; owner and trusted administrator both have full editing/publishing/media access.
- Verified concurrent slug creation, retained old slug reservations, optimistic revision conflicts, publication reference checks and immediate denial after unpublishing, including old addresses.
- Schedule creation writes UTC occurrences with source zones. Repeated background refresh keeps editor revisions unchanged; editing exceptions replaces future occurrences and preserves past records.
- Verified owner-bound short-lived uploads, private preview authorization, checksum/version checks, unapproved-image denial, approved GET/HEAD no-store, stale-revision rejection and immediate public denial after revocation.
- 20 Chrome browser checks pass overall. Admin cases cover route/access guards, structured draft creation, unsaved-publish prevention, revision conflict/reload, publish/unpublish, image upload/approval/revocation, schedule validation feedback and private request moderation/expiry clearing.
- Browser admin Auth/API responses are isolated synthetic fixtures. Separate emulator tests verify real server token verification and data mutations; fixture browser passes do not prove a configured production Google provider.
- Seven retained Angular player/provider regressions pass.
- Production browser/SSR and backend builds pass. Initial browser bundle 964.53 kB, below the unchanged 1 MB error budget; the existing 500 kB warning remains.
- Production-server smoke checks confirm /admin and /admin/requests return no-store/noindex and contain no private request payload in initial HTML.
- Auth uses in-memory persistence; private requests are not transferred through SSR or stored in browser persistence. Queue details clear at expiry and on sign-out/access loss.
- Reference selectors and administrator lists expose bounded pagination. Revoked editorial images are removed when a public fetch fails.

## Still pending

Production Google provider/domain/App Check setup and trusted role provisioning must be verified in the authorized isolated preview/release workflow. No real accounts were provisioned or production content published.

Remote image-storage IAM, scheduling, monitoring and index readiness require deployment evidence. Full manual accessibility, usability, live-listening/ingestion trials and final security/release checks remain open tasks.

## Standalone seed command follow-up

The seed command now derives demo-only loopback endpoints from firebase.json, rejects conflicting project/nonlocal targets, and checks emulator readiness. Five Node regression checks pass. A fresh Auth/Firestore emulator run successfully seeded fixtures with GCLOUD_PROJECT, GOOGLE_CLOUD_PROJECT, FIRESTORE_EMULATOR_HOST and FIREBASE_AUTH_EMULATOR_HOST unset in the child terminal. The temporary verification emulators shut down successfully.
