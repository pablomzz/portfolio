# Plan: a test that runs inside a git hook leaves the repository alone

## Intent
none: no page changes. A reader with a fresh context found this mistake on 26 December 2026, in a copy.

## Spec
Written here, because the change is small. Git gives a hook the variables `GIT_DIR`, `GIT_INDEX_FILE` and a few more. They win over the folder in which a command runs. So a self-test that makes a small repository of its own, started from a hook, worked on the real one: `tools/check-push.js --self-test` put made-up commits on its `main`. The tools find their repository by their own place, so they never need these variables. `tools/lib.js` takes them away once, for each tool that loads it, and `npm run check` loads it first.

- Security: `tools/check-push.js` guards what becomes public, so it must run well inside a hook.

Skills: none
Prompt: none

## Files to change, in order
1. `tools/test-tools.js`: the test.
2. `tools/lib.js`: the repair.
3. `docs/project/loop-learnings.md`: the record.

## Risk and the test that covers it
- Risk: a tool that needs one of these variables. Test: `npm run check`. No tool names one of them.
- Removed callers: none.

## Not in this change
Version bump, Version history entry, publish and visual baseline: none.

## How we will know
- Leading measure (read during the change): the new test is red before the repair and green after it.
- Lagging measure (read after the change lands): none.

## Status
Proposed
