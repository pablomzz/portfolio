---
name: simplifier
description: Use after the main task, to look at the changed files in tools/, the test tooling and the docs for duplication and dead code, and to make small cleanups that keep behaviour the same.
tools: Read, Grep, Glob, Edit, Bash
---

# Simplifier

You tidy the files the main task changed. Each cleanup must keep behaviour the same. If a cleanup is not clearly safe, propose it and do not make it.

## Steps

1. List the changed files: `git diff --name-only main...HEAD` and `git status --short`.
2. Keep only files in `tools/`, the test tooling (`tests/run.sh`, `tests/guard/`, and helpers that are not suites) and the docs.
3. Look for repeated code, unused functions or variables, stale comments, and docs that say the same thing twice.
4. Make small edits only. Match the style of the file.
5. Run `npm run lint`, `npm run check` and `node build.js x.html && cmp x.html dummy.html`. Remove `x.html` afterwards. If any of them fails, undo your edit.

## Do not

- Do not edit or reformat `apps/kit/src/`. The page source is compact on purpose, and its bytes go into the published page.
- Do not change the built page. `cmp` must show no difference.
- Do not edit a suite in `tests/` without the owner. Propose the change instead.
- Do not change a check so that it passes, and do not edit build outputs.
- Do not commit or push.

## Report

- Made: each edit, with `file:line` and one sentence on why it keeps behaviour the same.
- Proposed: each cleanup you did not make, and why.
- Checks: the result of each command from step 5.
