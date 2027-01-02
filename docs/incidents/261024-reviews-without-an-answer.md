# Incident: every request for a review went unanswered

This is not a published page. It is a step of the process that looked done and never ran.

## What happened
- Live tag: none; it is about the pull requests
- Time: from 24 October 2026
- What a coach saw, or would have seen: nothing. The owner believed that a second reader had looked at each change. From #11 on, a comment asked `@claude review`, and nobody answered.

## Times
- Detected: 2026-10-24T15:36Z
- Fix live: 2027-01-02T11:17Z
- Signal went to: a line in a handoff note

## Detected by
The builder session. Its handoff note of 24 October (since 261226 only in the Git history) says that the review did not reply on #11. The process then asked for a review 22 more times.

## Rollback
- Tag after the rollback: none needed
- Checked by reading the url: not needed

## Cause
Nothing in the repository listened for the comment, and the managed review was never turned on. `.github/workflows/claude-review.yml` came with #57 on 21 December. It needs the secret `CLAUDE_CODE_OAUTH_TOKEN`, which only the owner can add. Until then a request still has no answer, so since 2 January 2027 no step waits for one: a reader with a fresh context reads each change before its pull request opens (`REVIEW.md`).

## Loop entry
`docs/project/loop-learnings.md`, "261221: a workflow answers `@claude review`" "261223: round 1, a problem that is found reaches the owner" and "270102: the guardrails were off where the work is done".

## Test or eval added
`tools/signals.js --self-test`: the real requests of October are on the list within two days.

## Status
Closed. The first change under the new rule was read before its pull request opened: `docs/reviews/270102-guardrails-in-cloud-tasks.md`. A comment with `@claude review` still needs the secret.
