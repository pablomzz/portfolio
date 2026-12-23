# Plan: hooks that hold from any folder, and a gate that sees merges

## Intent
none: builder process only. It does not change what a coach does.

## Spec
none for a coach. The change must meet these rules:
- Each hook still runs after Claude changes folder. A session that works in `src/` keeps its guardrails.
- A hook that crashes asks or blocks. It never lets the call pass by accident.
- The gate asks the owner before every push that reaches `main`, a bare `git push` included.
- The gate asks before a pull request merge, a force push and `git reset --hard`.
- The gate asks before an edit to a guardrail: the settings, the hooks, the checks that test them and the evals.
- A push to a branch such as `feature/main-menu` passes without a question.
- The secret scan finds a value set by key, such as `config["SECRET_KEY"] = "..."`.

The first version of these fixes is in the owner's `ai-native-starter` repository. This plan brings them here.

Skills: none
Prompt: open a pull request with the safety fixes from the starter.

## Files to change, in order
1. `tools/check-hook-gate.js`, `tools/check-settings.js` and `evals/cases/*.json`: the new cases. They fail first, in their own commit.
2. `.claude/settings.json`: each hook command starts from `$CLAUDE_PROJECT_DIR`.
3. `tools/hook-io.js`, `tools/hook-secrets.js` and `tools/hook-lint-src.js`: a crash asks or blocks.
4. `tools/hook-push.js` (new) and `tools/hook-gate.js`: the push, merge, reset and guardrail rules.
5. `tools/check-secrets.js`: the wider pattern.
6. `tools/check-config.js` and `tools/check-settings.js`: read the new form of the command.
7. `README.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `docs/playbook/03-build.md`, `docs/playbook/05-deploy.md`, `docs/playbook/examples/managed-settings.json`, `docs/project/README.md` and `.claude/agents/release.md`: the new gates.
8. `docs/project/loop-learnings.md`: a loop entry for this process change.

## Risk and the test that covers it
- Risk: the gate asks too often and the owner stops reading. Test: `tools/check-hook-gate.js` holds a silent case next to each new ask.
- Risk: the new command path is wrong and no hook runs. Test: an eval takes the command from the settings and runs it from `src/`.
- Risk: the wider pattern finds a secret in clean files. Test: `npm run check:secrets` scans the whole repository.
- Removed callers: none.

## Not in this change
No version bump, Version history entry, artifact publish or visual baseline. The gate reads shell commands and edits. It does not see a merge made through a GitHub connector.

## How we will know
- Leading measure (read during the change): the new cases fail before the fix and pass after it.
- Lagging measure (read after the change lands): no push or merge to `main` appears without an ask in the hook log.

## Status
Proposed
