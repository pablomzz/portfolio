# Plan: move the source of the kit into apps/kit/src

## Intent
`docs/intent/261223-portfolio-first.md`

## Spec
none: only the place of the files changes. Each file of `src/` keeps its content, so the page stays the same.

Skills: none
Prompt: none

## Files to change, in order
1. `apps/kit/src/**`: the files of `src/**`, with no change inside.
2. `tools/*`, `bump.js`, `release.sh`, `build.js`, `eslint.config.js`, `.editorconfig`, `package.json`, `refresh/kit/data.js`: the new folder.
3. `tests/*`, `tests/unit/data-check.js`, `evals/cases/*`, `ops/risk.json`, `apps/kit/cases.json`, `apps/projects.json`: the new folder.
4. `.github/workflows/scheduled-scan.yml`, `.claude/**`: the new folder.
5. `docs/reviews/261223-kit-folder.md`: the review by a fresh reader.
6. `README.md`, `CONTRIBUTING.md`, `CLAUDE.md`, `REVIEW.md`, `THIRD-PARTY.md`, `apps/README.md`, `apps/kit/CLAUDE.md`, `docs/playbook/*`, `docs/plan/TEMPLATE.md`, `docs/intent/README.md`, `docs/project/*`: the living documents. The dated records keep the old names, because they say what was true on their day.

## Risk and the test that covers it
- Risk: a guard that looks for `src/` no longer sees a change to the kit, and lets it pass. Test: the self-tests of `check:intent`, `check:plan`, `check:fix-order`, `check:risk`, `check:impact` and `check:hooks`, each with the new path.
- Risk: `tools/impact.js` takes `apps/` as harmless, so a change to the kit would run no suite. Test: a new case in its self-test, which fails when the folder is on the harmless list.
- Risk: the page changes. Test: compare the build with the one from before.
- Removed callers: none

## Not in this change
Version bump, Version history entry, artifact publish and visual baseline: none. The front page is the next pull request.

## How we will know
- Leading measure: the page is the same but for the list of document names, and all suites pass on GitHub.
- Lagging measure: none for a move.

## Status
Proposed
