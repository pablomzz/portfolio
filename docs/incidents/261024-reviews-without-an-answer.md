# Incident: every request for a review went unanswered

This is not a published page. It is a step of the process that looked done and never ran.

## What happened
- Live tag: none; it is about the pull requests
- Time: from 24 October 2026
- What a coach saw, or would have seen: nothing. The owner believed that a second reader had looked at each change. From #11 on, a comment asked `@claude review`, and nobody answered.

## Times
- Detected: 2026-10-24T15:36Z
- Fix live: open
- Signal went to: a line in a handoff note

## Detected by
The builder session. Its handoff note of 24 October (since 261226 only in the Git history) says that the review did not reply on #11. The process then asked for a review 22 more times.

## Rollback
- Tag after the rollback: none needed
- Checked by reading the url: not needed

## Cause
Nothing in the repository listened for the comment, and the managed review was never turned on. `.github/workflows/claude-review.yml` came with #57 on 21 December. It needs the secret `CLAUDE_CODE_OAUTH_TOKEN`, which only the owner can add. Until then a request still has no answer.

## Loop entry
`docs/project/loop-learnings.md`, "261221: a workflow answers `@claude review`" and "261223: round 1, a problem that is found reaches the owner".

## Test or eval added
`tools/signals.js --self-test`: the real requests of October are on the list within two days.

## Status
Open. Change to Closed when a review answers a request on a pull request.
