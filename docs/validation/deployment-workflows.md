# Deployment workflow preparation evidence

2026-12-02, local Node22.22.3 on Windows. No GitHub workflow was dispatched, cloud token obtained, project inspected or service deployed. The existing Pages workflow is unchanged.

T067/T068 implementation is prepared: manual preview/production workflows, explicit same-repository/branch/environment enablement, short-lived OIDC configuration, trusted CI run selection, GitHub ZIP digest verification, bounded regular-file extraction, immutable image digest deployment plan and Hosting-last promotion. Prerequisite evidence is a tracked reviewer-owned record naming the exact application candidate. Production also requires recorded T070/T087–T091 acceptance and a separate transition authorization flag. Environment reviewer protections and provider-side repository/branch/environment claim restrictions must still be configured and inspected externally.

Tests performed:
- Full Vitest suite: 84 tests across 25 files passed before the final added identity test. The complete deployment subset subsequently passed all 19 tests, including the added identity case.
- Python archive-extraction suite: four tests passed on local Python, including traversal/absolute path rejection, symlink rejection, duplicate normalized destinations and regular nested files. Windows zipfile normalizes backslashes; the platform-specific assertion verifies the resulting file stays inside output. Linux CI tests the literal backslash rejection.
- JavaScript syntax checks passed for the release executor, trusted downloader and hosted smoke.
- YAML regression checks confirm manual-only triggers, environment separation, pinned actions, context/provenance checks before OIDC and unchanged legacy Pages hash.
- git diff --check passed (local CRLF conversion notices are not whitespace failures).

Remote assertions have not been exercised. The ZIP downloader was tested through its validation functions; no GitHub API/artifact download was performed. No Docker build, registry push, IAM impersonation, Functions/SSR deployment or rollback was run. Prior browser/build/emulator evidence is in release-packaging.md; application UI/runtime source did not change in this increment, so those checks were not repeated.

T069 remains open because its actual project inspection has not occurred, although the runbook and retention/restore procedure are now documented. T070/T071, manual accessibility/usability, security review and final release acceptance remain open. No mock evidence record has been filled in as if the owner approved the prerequisites.
