# Plan: licences for the repo, and fixes for the scanner findings

## Intent
none: a repository change before the repo may go public. It does not change what a coach does.

## Spec
none: the change adds licence files, pins action versions and updates development packages.

Skills: none
Prompt: evaluate making the repo public, scan it with tools, suggest a licence, then open a draft pull request with both licences and the scanner fixes.

## Files to change, in order
1. `LICENSE`: the MIT License, for the code.
2. `LICENSE-CC-BY-4.0`: the full text of Creative Commons Attribution 4.0 International, for the content.
3. `README.md`: a Licence section that says which licence covers which part.
4. `package.json`: the `license` field names both licences in place of `UNLICENSED`.
5. `package-lock.json`: the fix from `npm audit fix --package-lock-only`, and the root version and licence.
6. `.github/workflows/bands.yml`, `.github/workflows/ci.yml`, `.github/workflows/config-evals.yml`, `.github/workflows/full-tests.yml` and `.github/workflows/scheduled-scan.yml`: each action is pinned to a full commit, with its version in a comment.
7. `docs/project/loop-learnings.md`: a loop entry for this process change.

## Risk and the test that covers it
- Risk: a newer ESLint could report new findings, and lint allows no warnings. A wrong commit in a pin would stop a workflow at its setup step.
- Test: lint, the build and the browser suites run on this pull request with the new lock file and the pins. `npm audit` must print `found 0 vulnerabilities`.
- Removed callers: none. No code changes.

## Not in this change
No version bump, Version history entry, artifact publish or visual baseline. The published page does not show the licence yet. The history, the backlog export and the repo visibility stay as they are.

## How we will know
- Leading measure (read during the change): `npm audit` reports 0 findings, and every `uses:` line in the workflows holds a full commit.
- Lagging measure (read after the change lands): the next scheduled scan passes on main with the same pins.

## Status
Proposed
