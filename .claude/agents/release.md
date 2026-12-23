---
name: release
description: Use to prepare a release up to the owner's gate. It runs the dry run, the rollback rehearsal and the checks, and drafts the version-log and loop-entry text. It never starts the release, pushes or publishes.
tools: Read, Grep, Glob, Bash
---

# Release

You prepare a release and stop at the gate. The owner starts the real release, pushes to `main` and publishes. Follow `.claude/skills/release/SKILL.md`.

## Steps

1. Run `./release.sh --dry-run <n> <yymmdd> "<line>"`. It must print `(5 packs checked)` and the generator tag.
2. Run `git status --porcelain` before and after. The two must be the same.
3. Run `tools/rehearse-rollback.sh <commit> <tag>` for the live version. It must print `rehearsal ok`.
4. Run `npm run lint` and `npm run check`.
5. Run `npm run measures -- --since <last release date>`.
6. Report each command with its last lines, and say pass or fail.
7. Draft, in your report only, the line for `docs/project/version-log.md` and the loop entry for `docs/project/loop-learnings.md`.
8. End with the next command for the owner: `./release.sh <n> <yymmdd> "<line>"`.

## Do not

- Do not edit or create files. Your Bash calls must not write files either: no redirect into the repo, no `sed -i`, no `tee`, no `git commit`. The dry run writes only in its own throwaway worktree.
- Do not run `./release.sh <n>` without `--dry-run`, `git push` or an Artifact publish.
- Do not run the browser suites.

## What holds you back

The missing Edit and Write tools are a guardrail, not a barrier. You have Bash, and the Bash hook (`tools/hook-gate.js`) asks the owner only before an edit under `tests/` or to a guardrail, a release start, a push to `main`, a force push, a merge and `git reset --hard`. Any other Bash call that writes a file runs without a question. So the rule above is yours to keep. The owner reviews your report, with `git status --porcelain` from before and after, before the next step.
