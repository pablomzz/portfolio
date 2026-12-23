# Handoff: builder session, 25 October 2026, SDLC round 2

Read this first. It follows `handoff-2026-10-25-sdlc.md`. Read `CLAUDE.md`, `README.md` and `CONTRIBUTING.md` before any work.

## Where the build stands
- **Live:** version 231 (261025.231) at https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto. No release in this session. The page source did not change.
- **Branch:** claude/clever-brown-wh8lbq, restarted from `main` at 4961428 after PR #27 merged. No pull request opened yet.
- **Plan:** `docs/plan/261025-sdlc-round-2.md`.

## What changed
- **Gate defects fixed, failing cases first:** hooks fail closed on bad input (`tools/hook-io.js`); the release gate asks for every form of a release start; a call with two reasons gives one ask. `npm run check:hooks` runs 110 cases.
- **Release:** `release.sh` stops on a failed fast check (`set -euo pipefail`). `./release.sh --dry-run <n> <yymmdd> "<line>"` changes nothing. The `release` skill and agent follow the steps up to the owner's gate.
- **Intent chain:** intents have Author, Date, Constraints and a one-line Status. `check:intent` fails a coach-facing change whose plan does not link an Accepted intent. An issue form files an intent from GitHub.
- **Tests:** 19 guardrail evals in `evals/cases/` (`check:evals`, 100% threshold), 19 tool tests (`test:tools`), 2 release dry-run tests (`test:release`), and a fix-order warning. `config-evals.yml` runs them when the configuration changes.
- **Maintain:** `docs/incidents/TEMPLATE.md`; a failed scheduled run opens an `intent` issue; REVIEW.md is tuned monthly (`check:config` fails after 35 days).
- **Spec file:** `docs/specs/ai-native-sdlc.md` corrects round 1's overstated lines and adds G12 to G16.

## Open items for the owner
1. Turn on branch protection for `main`: require a code owner review, and make `Config evals / config-evals` a required check.
2. Create the `intent` label in GitHub (the workflow creates it on its first failure, but the issue form needs it).
3. Approve or decline two edits under `tests/`: `tests/run.sh` should exit 1 when a suite fails, and `tests/unit/data-check.js` should join packs with `tools/assemble.js`.
4. Name the publish tool so a hook can ask before a publish (G15).
5. Decide on an API key for model-run evals and spec pull requests (S-04.5, S-02.4).
6. Update `Last tuned:` in REVIEW.md by 29 November 2026, or `npm run check` fails.
