---
name: security
description: Use when a change touches secrets, personal data, the artifact's capabilities, a GitHub workflow or a dependency. Lists the security rules of the repo and the check behind each one.
---

# Security rules

These rules come from `CLAUDE.md` (secrets, publishing and capabilities), `REVIEW.md` ("Blocking" and the Security pass), `tools/check-secrets.js`, `tools/hook-secrets.js` and `.github/workflows/scheduled-scan.yml`.

## Secrets

- A secret never goes into a file. Read it from an environment variable.
- `tools/hook-secrets.js` blocks an edit that holds a key or a token.
- A harmless sample is built by string concatenation, so the full value never appears in the file.
- A line that must hold a sample can carry the marker `secret-scan: allow`. Use it rarely, and say why in the pull request.
- Check: `npm run check:secrets` passes.

## Personal data

- No email addresses or other personal data in the diff, in logs or in issue text.
- Author names in `package.json` and in git metadata are the only exception.
- Check: read the diff for `@` signs before you commit.

## The artifact's capabilities

- Publish with `url` and `file_path` only.
- The artifact's stored capabilities are never changed, unless the full declaration is restated in the same publish.
- Check: the publish call has no `capabilities` field.

## Workflow permissions

- Each workflow sets `permissions: contents: read` at the top.
- A job that needs more gets it on that job only, and only the scope it needs. An example is `issues: write` for a job that opens an issue.
- A workflow never pastes log text into an issue or a comment. It links the run instead.
- Check: read the `permissions` blocks in `.github/workflows/*.yml`.

## Dependencies

- `scheduled-scan.yml` runs `npm audit` each week.
- Each finding becomes a small fix pull request. If the fix changes what a coach does, it becomes an intent file in `docs/intent/`.
- A finding that is dismissed is recorded in the loop entry, with the reason.
- Check: the scan's `scan-logs` download, and the loop entry for that week.
