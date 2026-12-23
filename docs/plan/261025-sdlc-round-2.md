# Plan: AI-native SDLC, round 2: close the gate defects and the intent chain

## Intent
none: builder process only. No coach-facing change. The gaps come from a second read of the spec set by four research agents, after PR #27.

## Spec
Fix what the research found, defects first:
- Defects (S-05.4, S-03.5): `tools/hook-secrets.js` and `tools/hook-protect-outputs.js` fail open on input that is not JSON (exit 1 is a non-blocking error). The release gate in `tools/hook-gate.js` misses `npm run release -- <n>` and `bash release.sh <n>`. `release.sh` has no `pipefail`, so a failed data check piped to `tail` does not stop a release. Each fix starts from a failing case (CONTRIBUTING, "Bug fixes start from a failing test").
- Plan and Design (S-00.1, S-01.1, S-01.3, S-02.1, S-01.2): the intent template gets author, date, constraints and a one-line Status; a check fails a coach-facing change whose plan does not link an accepted intent; the plan template records the skills used; an issue form lets the owner file an intent without git.
- Build and Test (S-04.5, S-04.3, S-04.2, S-03.2): a deterministic guardrail eval suite in `evals/`, run in CI on any change to the configuration; a warning when a fix commit to `src/` has no earlier test commit; tests for the tools that had none; shared helpers in `tools/lib.js`.
- Deploy and Maintain (S-05.6, S-05.2, S-06.1, S-06.5, S-03.4, S-03.8): a release dry run; release and security skills; a release agent that reaches the gate but cannot pass it; an incident template; a dated REVIEW.md tuning rule; a scheduled failure opens an intent issue; an auto-mode rule.
Policies: CONTRIBUTING content rules and REVIEW.md. No team steps. The built page must stay byte for byte the same. `tests/` suites are not edited (owner gate); `tests/run.sh` exit code and `tests/unit/data-check.js` duplication are proposed to the owner instead.

## Files to change, in order
1. `docs/plan/261025-sdlc-round-2.md` (this file) and `tools/lib.js` (new, shared helpers), committed first.
2. Gates: `tools/check-hook-gate.js` (failing cases first; then one case for a call with two reasons), `tools/hook-io.js` (new), `tools/hook-gate.js`, `tools/hook-secrets.js`, `tools/hook-protect-outputs.js`, `tools/hook-lint-src.js`.
3. Intent chain: `docs/intent/TEMPLATE.md`, `docs/intent/README.md`, `docs/intent/261024-card-jobs.md`, `docs/intent/261025-review-on-open.md`, `docs/plan/TEMPLATE.md`, `tools/check-intent.js` (new), `tools/measures.js`, `.github/ISSUE_TEMPLATE/intent.yml` (new), `.github/ISSUE_TEMPLATE/config.yml` (new).
4. Evals and tool tests: `evals/README.md` (new), `evals/cases/*.json` (new), `tools/check-evals.js` (new), `tools/check-fix-order.js` (new), `tools/test-tools.js` (new), `tools/check-plan-order.js`, `tools/check-plan-diff.js`, `tools/check-loop.js` (root override), `.github/workflows/ci.yml`, `.github/workflows/config-evals.yml` (new).
5. Deploy and maintain: `release.sh`, `tools/test-release.js` (new, after review), `.claude/skills/release/SKILL.md` (new), `.claude/skills/security/SKILL.md` (new), `.claude/agents/release.md` (new), `docs/incidents/TEMPLATE.md` (new), `docs/incidents/README.md` (new), `tools/check-config.js`, `.github/workflows/scheduled-scan.yml`, `.github/workflows/full-tests.yml`.
6. Integration: `package.json`, `README.md`, `CONTRIBUTING.md`, `CLAUDE.md`, `REVIEW.md`, `docs/specs/ai-native-sdlc.md`, `docs/project/README.md`, `docs/project/measures.md`, `docs/project/loop-learnings.md`, `docs/project/handoff-2026-10-25-round-2.md` (new).

Steps 2 to 5 touch separate files, so each runs in its own worktree session and is merged in order.

## Risk and the test that covers it
- Risk: a hook still fails open, or the release gate still misses a form. Test: new `check:hooks` cases (bad JSON blocks; three release forms ask; `--wait` and `--dry-run` stay silent) fail on the base commit and pass after the fix.
- Risk: the intent check blocks a process-only change. Test: in-script cases in `tools/check-intent.js` (no `src/` change passes; a pack change with a `none:` plan fails; a link to a Proposed intent fails; an Accepted one passes).
- Risk: an eval passes for the wrong reason. Test: each eval case has a negative twin that must fail.
- Risk: `release.sh --dry-run` changes the tree. Test: `git status --porcelain` is empty after it.
- Risk: the page drifts. Test: `node build.js x.html && cmp x.html dummy.html`.
- Final checks: `npm run lint`, `npm run check`, `node build.js dummy.html` prints `(5 packs checked)`.

## Review fixes
The `reviewer` agent found three Important defects in this branch: the dry run lost `set -e` inside a `&&` list, the release gate missed prefixed and quoted forms, and `check-intent` exempted all of `src/data/00-meta.js`. It also found merge-blind branch checks, a clock-bound tuning rule, and an old plan satisfying the intent link. Each is fixed from a failing test, in its own worktree.

## Not in this change
Version bump, Version history entry, artifact publish, visual baseline: none. Owner decisions, not files: branch protection, the API key for model-run evals, the setting that lets Actions open pull requests, approval of `tests/run.sh` and `tests/unit/data-check.js` edits.

## How we will know
- Leading measure (read during the change): every new failing case fails on the base commit and passes on the branch; `npm run check` passes; `cmp` shows no page change.
- Lagging measure (read after the change lands): over the next five pull requests, `npm run measures` shows a non-zero "plans that link an intent" for any coach-facing change, and `check:evals` stays at 100%.

## Status
Accepted 261025 by owner, PR #28
