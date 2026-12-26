# Plan: the refresh takes files, and does not say where they come from

## Intent
none: no page changes, and a person who opens one sees the same. The owner asked on 26 December 2026 for a refactor in which this repository is the public core, and everything about one person stays outside it.

## Spec
Written here, because the change is small:
1. A step in `refresh/` asks for a file, such as "a harvest file", and never says in which other place it is kept. Any person can then run the refresh with files of their own.
2. `refresh/README.md` lists the command lines that another program may rely on. A test finds a name in the steps that is no file here.
3. `refresh/jobs/publish-set.js` makes one thing: the job files that everyone may read. It made a second set for one reader, which was a copy of its input. It has a test.
4. `set/public/` and the last line, "nothing personal in public/", stay as they are, because a run waits for them.

- Security: the same cleaning and the same stop. The new test puts a score, a contact and an address in, and looks for them in the output.
- Content: plain English.

Skills: none
Prompt: none

## Files to change, in order
1. `refresh/check-steps.js`, `refresh/jobs/publish-set.js` (its self-test), `package.json`: the tests.
2. `refresh/jobs/publish-set.js`, `refresh/README.md`, `refresh/jobs.md`, `refresh/kit.md`: the change.
3. `docs/project/loop-learnings.md`: the record.

## Risk and the test that covers it
- Risk: a Monday run waits for the second set, or for a step that moved. Test: `node refresh/check-steps.js`, and one whole run with the postings of 26 December that publishes nothing.
- Risk: a page changes. Test: the build of the portfolio and of each project before and after, file by file.
- Removed callers: none.

## Not in this change
Version bump, Version history entry, publish and visual baseline: none.

## How we will know
- Leading measure (read during the change): the two tests fail before the change and pass after it.
- Lagging measure (read after the change lands): the run of 28 December ends with a line for each part.

## Status
Proposed
