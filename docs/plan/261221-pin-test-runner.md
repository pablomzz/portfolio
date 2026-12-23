# Plan: run the browser jobs on Ubuntu 24.04

## Intent
none: a small fix to two workflow files. It does not change what a coach does.

## Spec
none: the change only picks the runner image for two CI jobs.

Skills: none
Prompt: find why the Full tests runs keep failing on main, then open a draft pull request with the fix.

## Files to change, in order
1. `.github/workflows/full-tests.yml`: the `suites` job runs on `ubuntu-24.04` in place of `ubuntu-latest`.
2. `.github/workflows/ci.yml`: the `browser-tests` job runs on `ubuntu-24.04` in place of `ubuntu-latest`.
3. `docs/project/loop-learnings.md`: a loop entry for this process change.

## Risk and the test that covers it
- Risk: GitHub moved `ubuntu-latest` to Ubuntu 26.04. Playwright 1.56.1 cannot install Chromium there, so both browser jobs fail at `npx playwright install`.
- Test: the Full tests and CI runs on this pull request. Full tests failed on main on 261123, 261130, 261207, 261215 and 261221, each on the `ubuntu-26.04` image. They must pass on `ubuntu-24.04`.
- Removed callers: none. No code changes.

## Not in this change
No version bump, Version history entry, artifact publish or visual baseline. The built page is unchanged. A later change can move Playwright to a version that supports Ubuntu 26.04 and then remove the pin.

## How we will know
- Leading measure (read during the change): the Full tests run on this pull request passes the `npx playwright install` step on `ubuntu-24.04`.
- Lagging measure (read after the change lands): the next scheduled Full tests run on main passes.

## Status
Proposed
