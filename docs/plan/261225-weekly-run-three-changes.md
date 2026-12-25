# Plan: three changes to the weekly run, and what the tests taught

## Intent
none: changes to the refresh tools and their steps. No text or view of a project changes. The owner asked on 25 December 2026, after a list of three changes: "Make all three". Then: "After that, I need that you capture learnings".

## Spec
Written here, because the change is small:
1. **A fresh link check.** `node refresh/links.js --fresh <out.json>` starts the weekly link check on main, waits for that run for at most 35 minutes, and reads its result as `--latest` does. The weekly steps use it once, when `--latest` refuses. When it fails too, the run goes on without links, as before.
2. **More Library checks.** A run checks up to 30 Library items, in place of 12. All the writes of one run to the kit's page still go in one call of at most 50, so `check-batch.js` refuses a batch of more than 50, and the steps say to check fewer items then. The copy to the Live portfolio keeps its calls of at most 50.
3. **One line back.** A run with nothing new ends with one line that says so, and names the parts that ran and the ones that stopped. The report rules no longer say to end in silence.
4. **Learnings.** `docs/project/loop-learnings.md` gets an entry for 25 December. The entry of 24 December moves to the top, where new entries go, and its open line is closed.

Skills: plain-english@0a3cb8a
Prompt: "Make all three", then "After that, I need that you capture learnings"

## Files to change, in order
1. `refresh/links.js`: `--fresh`, and its case in the self-test.
2. `refresh/kit/worklist.js` and `refresh/kit/check-batch.js`: 30 checks, and at most 50 writes, with a case.
3. `refresh/kit.md`, `refresh/weekly.md` and `refresh/README.md`: the steps.
4. `docs/project/loop-learnings.md`: the learnings.

## Risk and the test that covers it
- Risk: the fresh run is mistaken for an older one, and an old result counts. Test: the self-test case that picks only a run started after the request.
- Risk: a batch of 30 checks goes past what one call can take, and half of it is written. Test: the case in `check-batch.js` for a batch of more than 50 writes.
- Risk: the run waits for ever. Test: none by a script; `--fresh` stops after 35 minutes, and the workflow itself stops after 30.
- Removed callers: none

## Not in this change
Version bump, Version history entry, artifact publish and visual baseline: none.

## How we will know
- Leading measure (read during the change): `npm run check:refresh` passes, and `node refresh/kit/worklist.js` lists 30 items.
- Lagging measure (read after the change lands): the Monday report has links when Sunday's check is too old, and a quiet Monday sends one line.

## Status
Proposed
