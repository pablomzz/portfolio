# Plan: refactor the builder process to close the AI-native SDLC gaps

## Intent
none: builder process only. No coach-facing change. The gaps come from `docs/specs/ai-native-sdlc.md` (section 6) and the owner-supplied spec set.

## Spec
Close the open gaps that one builder can hold, without adding team steps:
- S-00.4 and S-03.5: every hook decision is logged; the inline hook scripts move into `tools/` so they can be read, linted and tested; a hook keeps secrets out of edits.
- S-03.6 and S-03.7: repeated jobs become subagent definitions in `.claude/agents/`, checked like skills; parallel sessions use one worktree per task.
- S-05.3 and S-06.4: a code owner is named; a scheduled scan (dependency audit and secret scan) runs as a report.
- S-00.2, S-00.3 and S-00.5: the gates, their approvers and their records are one table; the stage measures are read from git by one command.
Policies: CONTRIBUTING content rules, REVIEW.md blocking list. The built page must stay byte for byte the same.

## Files to change, in order
1. `docs/plan/261025-sdlc-refactor.md`: this file, committed before the first change.
2. Hooks: `tools/hook-log.js` (new), `tools/hook-protect-outputs.js` (new), `tools/hook-lint-src.js` (new), `tools/hook-secrets.js` (new), `tools/check-secrets.js` (new), `tools/hook-gate.js`, `tools/check-hook-gate.js`, `.claude/settings.json`, `.gitignore`.
3. Subagents: `.claude/agents/verifier.md`, `.claude/agents/reviewer.md`, `.claude/agents/researcher.md`, `.claude/agents/simplifier.md` (all new), `tools/check-config.js`.
4. CI: `.github/workflows/scheduled-scan.yml` (new), `.github/workflows/ci.yml`, `.github/workflows/full-tests.yml` (concurrency only), `.github/CODEOWNERS` (new).
5. Measures: `tools/measures.js` (new), `docs/project/measures.md` (new).
6. Integration: `package.json`, `README.md`, `CONTRIBUTING.md`, `CLAUDE.md`, `REVIEW.md`, `docs/project/README.md`, `docs/specs/ai-native-sdlc.md`, `docs/project/loop-learnings.md`, `docs/project/handoff-2026-10-25-sdlc.md` (new).

Steps 2 to 5 touch separate files, so each runs in its own worktree session (S-03.6) and is merged in order.

## Risk and the test that covers it
- Risk: a moved hook changes its decision. Test: `npm run check:hooks` runs fixed sample calls through every hook script, including the build-output block and the secret block, and fails on any change of decision.
- Risk: the secret scan blocks a harmless edit. Test: sample calls with plain text pass; the repo itself scans clean with `npm run check:secrets`.
- Risk: a broken agent definition goes unnoticed. Test: `npm run check:config` fails on a scratch copy with a bad agent name or no description.
- Risk: the built page drifts. Test: `node build.js x.html && cmp x.html dummy.html`.
- Final checks: `npm run lint`, `npm run check`, `node build.js dummy.html` prints `(5 packs checked)`.

## Not in this change
Version bump, Version history entry, artifact publish, visual baseline: none. The page does not change. Branch protection on GitHub is a setting the owner changes, not a file.

## How we will know
- Leading measure (read during the change): `npm run check` passes with the new checks, and `cmp` shows no page change.
- Lagging measure (read after the change lands): over the next five pull requests, the hook decision log has an entry for every gate decision, and `npm run measures` reports each stage's numbers without a hand count.

## Status
Accepted 261025 by owner, PR #27
