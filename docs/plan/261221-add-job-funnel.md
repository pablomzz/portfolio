# Plan: bring the Job Funnel into this repository

## Intent
none: this step adds a second app next to the kit and does not change the kit's page. The selector that follows has its own intent, `docs/intent/261221-project-selector.md`.

## Spec
Written here, because the step is small for the kit:
- `apps/job-funnel/site/` holds the code of the live Job Funnel page, byte for byte.
- No job data, company data, CV or application note enters the repository. A check fails if one does.
- The app runs from the repository on a short list of made-up jobs.
- The kit keeps its place at the root, so its build, tests and release do not change.
- `apps/job-funnel/live.json` holds the file hashes of the live page. They show when the page and the repository differ.

Skills: none
Prompt: turn the kit into a bigger project with the Reinvention Kit and the job funnel, with a project selector.

## Files to change, in order
1. `docs/intent/261221-project-selector.md`: the intent for the selector, for the owner to accept or reject.
2. `apps/job-funnel/site/*`, `apps/job-funnel/site/lib/*` and `apps/job-funnel/site/fonts/*`: the code from the live page.
3. `apps/job-funnel/sample/*`: made-up jobs and companies.
4. `apps/job-funnel/build.js`, `apps/job-funnel/check.js`, `apps/job-funnel/smoke.js`, `apps/job-funnel/live.json` and `apps/job-funnel/README.md`.
5. `package.json`, `.github/workflows/ci.yml` and `eslint.config.js`: run the check and the smoke test, and leave the published code out of the lint.
6. `README.md`, `CONTRIBUTING.md` and `REVIEW.md`: the second app, and where the kit's content rules apply.
7. `docs/project/loop-learnings.md`: a loop entry for this process change.

## Risk and the test that covers it
- Risk: personal data enters the repository. Test: `apps/job-funnel/check.js` fails on a data file in `site/`, and on an email address or phone number.
- Risk: a part of the page is missing. Test: `apps/job-funnel/smoke.js` opens the built app in Chromium and visits each of its five views.
- Risk: the kit's page changes. Test: compare the build before and after. Only the list of plan and intent names may differ.
- Removed callers: none.

## Not in this change
No selector yet, and no publish of either page. The job collection scripts stay outside the repository for now.

## How we will know
- Leading measure (read during the change): the check and the smoke test pass, and each file matches the live page.
- Lagging measure (read after the change lands): the next code change to the Job Funnel starts in this repository.

## Status
Proposed
