# Plan: the job board shows the day on which its roles were collected

## Intent
none: a small fix. No page changes. The board already says "The day this list of roles was collected", and the refresh gave it another day.

## Spec
Written here, because the change is small:
1. `refresh/jobs/merge.py` counts every age from the `day` of the harvest, and the board shows that day. Until now it took the day of the computer, so a harvest of Saturday that was merged on Monday became a list of Monday.
2. `--today` stays, for a test or an old harvest file without a `day`.
3. `refresh/jobs/collect.py` writes the day in Argentina, where the board is for. Until now it took the day of the computer, so on GitHub every run after nine in the evening there got the day after.
4. `refresh/kit.md` says to look at a page in a browser before a run writes that it changed. A fetch said that a page had lost a question, and the question was in its second tab.

- Security: nothing new is read or kept.
- Content: plain English.

Skills: none
Prompt: none

## Files to change, in order
1. `refresh/jobs/test_refresh.py`: two cases that fail first.
2. `refresh/jobs/merge.py`, `refresh/jobs/collect.py`: the change.
3. `refresh/kit.md`: one sentence.

## Risk and the test that covers it
- Risk: roles leave earlier or later than before. Test: the harvest of 26 December merged with the live files, once with the option and once without it, gives the same three files.
- Risk: a harvest file without a day stops the merge. Test: the old cases of `test_refresh.py`, which have none.
- Removed callers: none.

## Not in this change
An entry in `docs/project/loop-learnings.md`: another open change writes at the same place, and this plan holds the whole story.
Version bump, Version history entry, publish and visual baseline: none.

## How we will know
- Leading measure (read during the change): the two new cases fail before the change and pass after it.
- Lagging measure (read after the change lands): the next late refresh shows the day of its harvest.

## Status
Proposed
