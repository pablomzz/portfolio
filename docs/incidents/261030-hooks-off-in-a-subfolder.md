# Incident: the guardrails were off in every subfolder

This is not a published page. The hooks that stop a wrong step did not run after a change of folder.

## What happened
- Live tag: none
- Time: from 25 October (#27) to 21 December 2026
- What a coach saw, or would have seen: nothing. After `cd src`, a push to main, a secret in a file or an edit of a build output passed with no question. No such step is known to have happened.

## Times
- Detected: 2026-10-30T12:00Z
- Fix live: 2026-12-22T00:53Z
- Signal went to: a report in another repository of the owner

## Detected by
A simulation in the owner's repository `ai-native-starter`, on 30 October. The hour is not known, so the record says noon. That repository got its fix, and this one was not on anyone's list.

## Rollback
- Tag after the rollback: none needed
- Checked by reading the url: not needed

## Cause
The hook commands had a relative path. In another folder `node tools/hook-gate.js` ends with exit 1, and Claude Code lets a call through on exit 1. The checks ran the hooks only from the root of the repository.

## Loop entry
`docs/project/loop-learnings.md`, "261221: the hooks hold after a change of folder, and the gate sees merges".

## Test or eval added
`evals/cases/hooks-from-src-push-asks.json` with its twin, and `tools/check-settings.js`, which fails on a relative path.

## Status
Closed. Fixed in #58.
