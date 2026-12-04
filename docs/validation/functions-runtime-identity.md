# Functions runtime-account discovery fix

Verified 2026-12-04.

The deployment log for candidate5929ee6ce59ad2e060cc872d5f769d49a64d7113 showed Firebase trying to grant three secrets to the default Compute account, then failing secretmanager.secrets.setIamPolicy. The secrets had already been granted to the intended radio-functions runtime account.

Cause: Functions discovery imports index.ts before firebase-tools loads the user dotenv file. The previous conditional process.env.RADIO_RUNTIME_SERVICE_ACCOUNT setting therefore left serviceAccountEmail null in the discovered manifest. The CLI then selected its default Compute identity.

Fixed index.ts to declare defineString('RADIO_RUNTIME_SERVICE_ACCOUNT') and pass that parameter directly to setGlobalOptions. The CLI can discover the parameter first and resolve it from the packaged dotenv file during deployment. Its value still comes from the validated profile functionServiceAccount field.

Validation:
- Regression reproduced the old null runtime identity with dotenv absent and FUNCTIONS_CONTROL_API=true.
- All five endpoint manifests now retain the parameter expression.
- The pinned CLI parameter resolver selects the configured account for both production and an isolated preview.
- With matching secret-access bindings, the pinned CLI secret-preparation test neither chooses its default account nor calls setIamPolicy. IAM functions are mocked in this regression, so it performs no cloud writes.
- Full local suite:107 tests passed on2026-12-03, plus backend compilation and a fresh182-file production package.
- Standalone Functions package installed from its own lockfile outside the repository and passed imports, identity-expression and native image decoding checks.
- On2026-12-04, the actual SDK loader discovered the compiled package without the runtime-account environment variable. Its wire manifest included the string parameter, and the CLI resolved every endpoint to radio-functions@radiobalu-abaa4.iam.gserviceaccount.com using the packaged dotenv value.
- GitHub verification run47150938554 succeeded for commita6171f572c5fed42a39ccc01365e2fbab742227d.

No secret-policy administrator role was granted to the deploy account, and no secret-access grant was added to the Compute account by this fix. Existing runtime IAM bindings remain the intended configuration. No application deployment was triggered by this verification work.

Use the successful verification run above (or a newer verified production candidate containing this fix). Retrying the older candidate retains the old discovery behavior.

[Successful GitHub verification](https://github.com/vivianvanatu/radiobalu/actions/runs/47150938554).
