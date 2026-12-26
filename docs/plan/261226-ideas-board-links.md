# Plan: the ideas board links only to pages that open

## Intent
docs/intent/261226-ideas-board-links.md

## Spec
Written here, because the change is small:
1. A card with a pull request number shows "PR #" and the number as plain text, in the Deploy row, with the look of an artifact that is there.
2. It does not say "not reached", because the number means that the pull request exists.
3. The other artifacts keep their links to this repository.
4. The page has no new text, so the Spanish texts stay the same.
5. `refresh/README.md` says how the job postings are collected since 26 December 2026.

Skills: plain-english@1a7189f
Prompt: "Yes, do all three"

## Files to change, in order
1. `apps/kit/cases.json`: two cases that fail before the change.
2. `apps/kit/src/app/20g-backlog.js`: the number has no address, and an artifact without an address is text.
3. `refresh/README.md`: one sentence about the collection.

## Risk and the test that covers it
- Risk: the board loses the number, or says that it was not reached. Test: the case `a pull request number on the ideas board is text, and it counts as reached`.
- Risk: another link to a closed place stays in the source. Test: the case `each link from the kit to a repository of its owner goes to this one`.
- Risk: the links to the plan files change. Test: `tests/backlog-board-verify.js`, on the pull request.
- Removed callers: none

## Not in this change
Version bump, Version history entry, artifact publish and visual baseline. The live pages get it with the next publish.

## How we will know
- Leading measure (read during the change): both cases fail before the edit and pass after it.
- Lagging measure (read after the change lands): a search of the repository finds no link to another repository of the owner.

## Status
Proposed
