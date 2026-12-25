# Plan: the weekly refresh refuses an old link check

## Intent
none: a small fix to a refresh tool, and no text or view of a project changes. The owner asked on 25 December 2026, after a test of the weekly run: "Prepare both fixes".

## Spec
Written here, because the change is small:
1. `node refresh/links.js --latest` gives a result only when it is the result of this week.
2. It refuses a run that is older than eight days.
3. It refuses a run when main has a newer commit that changes what the links come from: a file in `apps/`, `refresh/links.js` or `refresh/kit/data.js`. Otherwise a repaired link comes back as gone, and a new link is not read.
4. A newer commit that changes only docs, tests or other steps keeps the result, so a small commit after the Sunday run does not cost the Monday report its links.
5. It refuses a run when main does not start from the commit of that run, and when GitHub lists too many files to tell.
6. A refused run gives no file. The weekly steps already say to go on without the links and to say so.

Skills: plain-english@1a7189f
Prompt: "Prepare both fixes"

## Files to change, in order
1. `refresh/links.js`: the check of a run against main, and its cases in the self-test.
2. `refresh/weekly.md` and `refresh/README.md`: say when a result counts.
3. `docs/project/loop-learnings.md`: what the test of the weekly run taught.

## Risk and the test that covers it
- Risk: the Monday report takes the hand run of 24 December, before the dead links were repaired, and calls 25 links gone that are fixed. Test: `node refresh/links.js --self-test`, the cases of an old run and of a run before a change to a project. By hand: `node refresh/links.js --latest` refuses that run today.
- Risk: a harmless commit makes the run lose its links. Test: the self-test case of a commit to docs only.
- Removed callers: none

## Not in this change
Version bump, Version history entry, artifact publish and visual baseline: none.

## How we will know
- Leading measure (read during the change): `node refresh/links.js --latest` refuses the run of 24 December 2026 at 21:27 UTC, and the self-test passes.
- Lagging measure (read after the change lands): the run of Monday 28 December uses the Sunday result, or says that nobody checked the links.

## Status
Proposed
