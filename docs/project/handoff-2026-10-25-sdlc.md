# Handoff: builder session, 25 October 2026, process refactor

Read this first. It follows `handoff-2026-10-25-handover.md`. Read `CLAUDE.md`, `README.md` and `CONTRIBUTING.md` before any work.

## Where the build stands
- **Live:** version 231 (261025.231) at https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto. No release in this session. The page source did not change.
- **Branch:** claude/clever-brown-wh8lbq, from `main` at 2fe59cf. Not merged. No pull request opened yet.
- **Plan:** `docs/plan/261025-sdlc-refactor.md`.

## What changed
- **Hooks:** the two inline `node -e` hooks are now `tools/hook-protect-outputs.js` and `tools/hook-lint-src.js`. `tools/hook-secrets.js` blocks a key or token in an edit. Every hook logs its decision to `.claude/logs/hook-decisions.jsonl` (`tools/hook-log.js`; `HOOK_LOG=off` turns it off). `npm run check:hooks` runs 23 sample calls.
- **Secret scan:** `npm run check:secrets` scans the tracked files. It is part of `npm run check` and of CI.
- **Subagents:** `.claude/agents/` has `verifier`, `reviewer`, `researcher` and `simplifier`. `check:config` checks each one.
- **CI:** `scheduled-scan.yml` runs every Wednesday and by hand. `ci.yml` and `full-tests.yml` have time limits and cancel older runs on a pull request. `.github/CODEOWNERS` names the owner and the critical paths.
- **Measures:** `npm run measures` reads the stage measures from git. `docs/project/measures.md` names each one and its source.
- **Docs:** the gates table in `docs/project/README.md`, the parallel-session and failing-test-first sections in `CONTRIBUTING.md`, and the status update in `docs/specs/ai-native-sdlc.md`.

## Open items
1. **Owner:** turn on branch protection for `main` with "Require review from Code Owners".
2. **Owner:** open the pull request and comment `@claude review` on it.
3. Read the first `scheduled-scan.yml` run after the merge.
4. Builder line for the claude.ai Project (practice 24) is still not written from this session.
