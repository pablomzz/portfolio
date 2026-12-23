# Plan: check that the configuration files keep the rules the gates depend on

## Intent
none: builder process only. No coach-facing change.

## Files to change, in order
1. `docs/plan/261025-config-check.md`: this file, committed before the first source edit.
2. `tools/check-config.js` (new): fails when a configuration file breaks a rule the gates depend on. Four checks: `.claude/settings.json` parses, and every `node tools/<name>.js` command in it names a file that exists; `CLAUDE.md` keeps its "Verifying your work" rule with `npm run lint`, `npm run check` and `(5 packs checked)`; `REVIEW.md` keeps its "## Blocking" section; each skill under `.claude/skills/` has a `name` that matches its folder and a `description`. The check reads a root from `CONFIG_ROOT` when it is set, so a test can point it at a broken copy.
3. `package.json`: `check:config` joins the `check` chain. It fails the build, unlike the plan warnings, because each rule is a hard break.
4. `docs/project/loop-learnings.md`: one loop entry for this change.

## Risk and the test that covers it
- Risk: the check is too strict and fails on a harmless edit to CLAUDE.md or REVIEW.md. Covered: it checks only the phrases the gates depend on, not the wording around them.
- Risk: a broken copy passes because the check reads the wrong root. Covered by testing against a scratch copy with each rule broken in turn, and the check must fail on each.
- Test: `npm run check:config` on this branch passes. Then, against scratch copies of the repo: remove `tools/hook-gate.js`, delete the `npm run check` line from CLAUDE.md, delete `## Blocking` from REVIEW.md, rename a skill folder, and write invalid JSON into settings. Each must fail with a message naming the file. `npm run lint`, `npm run check` and `node build.js dummy.html` (5 packs checked) must pass.

## Not in this change
Version bump, Version history entry, artifact publish, or visual baseline: none needed. The built page does not change.

## How we will know
- Leading measure (read during the change): each of the five deliberate breaks fails the check, and the unbroken repo passes.
- Lagging measure (read after the change lands): over the next five pull requests, the number of `check:config` failures that were a real break in a configuration file, which should be zero.

## Status
Proposed. Change to Accepted when the change is merged.
