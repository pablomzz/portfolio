# Plan: close the day's three SDLC rounds and hand off to a new session

## Intent
none: records and handoff only. No coach-facing change.

## Spec
none: a small change to records. The merges of pull requests #27, #28 and #29 are the owner's sign-off, so the records now say so.

Skills: plain-english@5001395
Prompt: none

## Files to change, in order
1. `docs/plan/261025-handoff-close.md`: this file, committed first.
2. `docs/plan/261025-sdlc-refactor.md`, `docs/plan/261025-sdlc-round-2.md`, `docs/plan/261025-sdlc-round-3.md`: Status becomes Accepted, with the pull request that merged it.
3. `docs/spec/261025-playbook-example.md`: Status becomes Accepted; the merge of #29 was the sign-off the spec named.
4. `docs/project/handoff-2026-10-25-round-3.md`: the state after the merge, and the open items in order.
5. A prompt for the next session, which stays out of this repository.
6. `docs/project/loop-learnings.md`: one entry that names the pull requests the three round entries left as "none yet".

## Risk and the test that covers it
- Risk: a Status line breaks a format check. Test: `npm run check` (`check:spec`, `check:intent`, `check:loop`) passes.
- Risk: the page changes. Test: `node build.js x.html && cmp x.html dummy.html`.

## Not in this change
Version bump, Version history entry, artifact publish, visual baseline: none.

## How we will know
- Leading measure (read during the change): `npm run check` passes, and the handoff names the open items in priority order.
- Lagging measure (read after the change lands): the next session starts from the prompt without asking where things stand.

## Status
Proposed
