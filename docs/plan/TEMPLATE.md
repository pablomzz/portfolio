# Plan: <short title>

Copy this file to `docs/plan/<yymmdd>-<short-name>.md` before the first source edit. Link it from the pull request. A change that alters what a coach does links its intent file from `docs/intent/` as well. A small fix needs the plan only.

## Intent
Link to `docs/intent/<yymmdd>-<short-name>.md`, or `none: <reason>` for a small fix. A change to a coach-facing file in `apps/kit/src/` must link an intent whose Status is Accepted (`tools/check-intent.js`).

## Spec
For a change with an intent, link `docs/spec/<yymmdd>-<short-name>.md`. The spec's `## Intent` must name the same intent as this plan (`tools/check-spec.js`). Only for a small change, write the spec here instead: what the change must do and the policies it must meet (brand, security, UX, content rules in CONTRIBUTING.md), with any conflict and how it was resolved. Or write `none: <reason>`.

Skills: <name>@<short sha of its SKILL.md>, or none
Prompt: <one line, or a link to the prompt>, or none

List each skill the session used, separated by commas. The short sha is the last commit that changed that SKILL.md: `git log -1 --format=%h -- .claude/skills/<name>/SKILL.md`.

## Files to change, in order
1. 
2. 

## Risk and the test that covers it
- Risk: 
- Test: the suite or check that fails before the change and passes after it, or `none: <reason>`.
- Removed callers: each function the change leaves unused, and the check that shows it (lint, or `none`). Run lint after each edit that removes a caller, not only at the end.

## Not in this change
Version bump, Version history entry, artifact publish, or visual baseline. Say which, if any, the change needs later.

## How we will know
- Leading measure (read during the change): 
- Lagging measure (read after the change lands): 

## Status
Proposed

<!-- The first line under Status has one of two forms:
Proposed
Accepted <yymmdd> by owner, PR #<n>
Change it to Accepted when the owner approves the plan. A note may follow on the next lines. -->
