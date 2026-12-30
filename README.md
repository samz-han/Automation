# RBC Swat Donor Report Automation

Playwright-based automation for the RBC Swat portal, orchestrated through GitHub Actions and a Windows self-hosted runner.

> **Current status:** The Windows runner and Playwright setup are configured. RBC portal authentication is still under investigation. The current login-check script is diagnostic-only: it fills the login fields, inspects the Sign In control, and deliberately does **not** submit the form or access donor records.

## Intended workflow

1. Open the RBC Swat portal and authenticate using credentials stored as GitHub Actions secrets.
2. Navigate to **Donor Selection → Registration**.
3. Set **Are You Currently Attached to / In House** to **Yes**.
4. Search using the supplied mobile number.
5. Review returned records and select the latest record with a DIN. If the latest record has no DIN, use the second record only after confirming it is the intended fallback.
6. Return to the home screen and open **Print → Donor Report and Group Card**.
7. Enter the DIN in **Scan DIN**, press Enter, select **View Report**, and print or save the report.

Donor search and report-printing stages are planned and are not yet implemented or verified.

## Requirements

- Windows 10/11 x64 machine with Node.js installed.
- GitHub repository access.
- RBC portal account authorized for the required records.
- GitHub Actions self-hosted runner registered with labels `self-hosted`, `Windows`, and `X64`.

## GitHub Actions secrets

In **Settings → Secrets and variables → Actions**, configure:

| Secret | Purpose |
| --- | --- |
| `RBC_LOGIN_ID` | RBC portal login ID |
| `RBC_PASSWORD` | RBC portal password |

Never commit credentials, session cookies, access tokens, or `.env` files. If credentials were committed previously, rotate them; deleting a file does not remove it from Git history.

## Self-hosted runner setup

1. Open **Settings → Actions → Runners → New self-hosted runner** in this repository.
2. Select **Windows** and **x64**.
3. Follow GitHub's current download, checksum-verification, extraction, and configuration instructions. Registration tokens are temporary; do not share them.
4. Use labels `self-hosted`, `Windows`, and `X64`.
5. From the runner's extracted directory, start it:

   ```powershell
   .\run.cmd
   ```

6. Keep the runner process running while a workflow is executing. It should show **Idle** when available.

## Run the login diagnostic

1. Ensure the self-hosted runner is online.
2. Open the repository's **Actions** tab.
3. Select **RBC Swat login check** and choose **Run workflow**.

The manual-only workflow checks Node/npm, installs dependencies and Playwright Chromium, then runs `login-check.js`.

The current diagnostic script:
- Reads credentials from environment variables without printing them.
- Opens the portal and fills the login fields.
- Inspects the Sign In button and its `.submit-button-lock-image` child.
- Prints DOM/CSS diagnostics.
- Does **not** click Sign In, submit the form, or access donor data.

A diagnostic run may intentionally end with a non-zero exit code. That is expected until the login interaction is implemented and verified.

## PowerShell note

PowerShell may block `npm.ps1` due to execution policy. The workflow uses Windows command-shell steps and `.cmd` shims (`npm.cmd`, `npx.cmd`) rather than changing the machine's PowerShell security policy.

For manual version checks in PowerShell:

```powershell
node.exe --version
npm.cmd --version
```

## Security and responsible use

- Use only an account you are authorized to use and records you are authorized to access.
- Keep donor personal information out of workflow logs, screenshots, artifacts, and Git commits.
- Do not bypass CAPTCHA, MFA, access controls, rate limits, or portal security restrictions.
- Stop if the portal presents an unexpected verification or access-denied state.
- Treat DINs and mobile numbers as sensitive personal information.
- Do not expose the self-hosted runner to untrusted pull-request workflows. Preserve the workflow's manual-only trigger.
- Follow applicable organizational policies for handling printed or exported reports.

## Development status

- [x] Register Windows self-hosted GitHub Actions runner.
- [x] Add manual GitHub Actions workflow for Windows runner.
- [x] Install dependencies and Playwright Chromium in the workflow.
- [x] Add diagnostic inspection of the Sign In control.
- [ ] Establish and verify the portal's supported login interaction.
- [ ] Implement donor registration search.
- [ ] Implement latest-record DIN selection and confirmed fallback.
- [ ] Implement Donor Report and Group Card navigation.
- [ ] Implement report preview and authorized print/PDF output.
- [ ] Add safe validation, error handling, and tests.

## Troubleshooting

When a run fails, inspect its GitHub Actions job log. Share only the relevant error text; redact login IDs, passwords, tokens, mobile numbers, DINs, and donor details.

Do not mark a workflow stage complete until it has been tested against the portal and verified.
