# Incident: the hooks did not run in the cloud tasks

This is not a published page. Our documents said that a hook asks the owner before a risky step. In the tasks where most of our work is done, no hook ran.

## What happened
- Live tag: none
- Time: since the work moved to cloud tasks of a project. The day is not known. It was before this repository opened on 24 December 2026.
- What a coach saw, or would have seen: nothing. A secret in a push, an edit to a suite and a merge would have passed with no question from a hook. No such step is known to have happened: the secret scan of each pull request was green, and the owner said yes to the merges.

## Times
- Detected: 2027-01-02T05:36Z
- Fix live: 2027-01-02T11:04Z
- Signal went to: a chat with the owner, who had asked what an article could teach us

## Detected by
A reading of "Rethinking Claude Code best practices" (claude.dev, 16 December 2026). It says that cloud threads do not read `.claude/settings.json`. The documentation of Claude Code says the same, and the hook log of that session was empty after many calls.

## Rollback
- Tag after the rollback: none needed
- Checked by reading the url: not needed

## Cause
The hooks were tested with sample calls, and never in the kind of session that does the work. An empty hook log looked the same as a quiet day.

## Loop entry
`docs/project/loop-learnings.md`, "270102: the guardrails were off where the work is done".

## Test or eval added
`evals/cases/git-push-secret-stops.json` with its twin. They make a real push with no hook of Claude Code. `tools/check-push.js` warns while the check is off in a copy.

## Status
Closed. Git checks each push in a copy where `core.hooksPath` is set, and the first one was the copy of this task. The other gates stay a written rule in a cloud task, and `docs/building.md` says so.
