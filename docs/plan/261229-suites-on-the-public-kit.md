# Plan: the long suites of the kit run on the page that visitors get

## Intent
none: the owner asked on 29 December 2026 to run the long tests on the kit that visitors actually get. No text or behaviour of the kit changes.

## Spec
- `tests/pages.js` builds two pages into `tests/`. `reinvention-kit.html` is the public page (`apps/kit/build.js`), and nearly every suite reads it. `reinvention-kit-full.html` is the page of the root `build.js`, for a check of something that the public page does not have.
- A suite chooses its page by its file name. To move one back, change that name.
- An assertion stays as strong as it was. Where the public page says or does another thing, the assertion says the public thing, with a comment.
- The visual guard, the choice of suites (`tools/impact.js`), `apps/journey-smoke.js` and `apps/projects-smoke.js` use the public page too.

Skills: none
Prompt: "do quick fixes and under the hood", item "run the long tests on the kit visitors actually get"

## Files to change, in order
1. `tests/pages.js`: new, builds both pages
2. `.github/workflows/full-tests.yml`, `.github/workflows/ci.yml`, `release.sh`, `tools/impact.js`, `tools/test-tools.js`: they use it, or know that it is no suite
3. `tests/*-verify.js`, `tests/plr-smoke.js`: the suites whose clicks or texts differ on the public page
4. `apps/journey-smoke.js`, `apps/projects-smoke.js`
5. `docs/building.md`, `apps/kit/README.md`, `apps/kit/CLAUDE.md`, `docs/project/loop-learnings.md`

## Risk and the test that covers it
- Risk: a suite passes on the public page because a guarded click finds nothing. The changed suites click what a visitor can click, or fail.
- Risk: a check of layout or colour turns red. Only the pull request runs the suites in Chromium.
- Test: `.github/workflows/full-tests.yml` on the pull request. `node tools/impact.js --self-test` has a new case for a change of the public page only.
- Removed callers: none

## Not in this change
The older joint page (`apps/one-page/`), the texts of the kit, and `.claude/rules/kit.md`, which still says to copy a rebuilt page.

## How we will know
- Leading measure (read during the change): all groups of Full tests are green on the pull request.
- Lagging measure (read after the change lands): a mistake in `apps/kit/build.js`, `texts.js` or `page.js` turns a long suite red before it reaches a visitor.

## Status
Proposed
