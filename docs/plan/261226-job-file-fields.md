# Plan: one test for the fields of the job files

## Intent
none: no page and no script changes. This adds a test.

## Spec
Written here, because the change is small. A role in `jobs-core.json` is a list of 17 values with no names. Five files know which place means what: `refresh/jobs/merge.py`, `apps/job-funnel/build.js`, `apps/one-page/public-data.js`, `apps/one-page/owner-data.js`, and `decodeCore()` in `apps/job-funnel/site/index.html`. Nothing compares them. When two places change in one file only, the cleaning empties the wrong one, and a score of one reader goes into the public file. A reader of this plan tried that: all tests stayed green.

The test sends one made-up role, with another value in each field, from each writer through the cleaning to the board. Then it compares the fields by their names.

One list of fields that all five read was the other way. The board is a page with no build step, so it needs its own copy in any case, and a test finds the difference without a change to a page.

- Security: this is the test of a privacy rule.

Skills: none
Prompt: none

## Files to change, in order
1. `refresh/jobs/fields-check.js`, `package.json`, `tools/check-all.js`, `docs/building.md`: the test, and its place in `npm run check`.

## Risk and the test that covers it
- Risk: the test passes when a place is wrong. Test: change two places in each of the five files, one file after the other. The test must be red each time.
- Removed callers: none.

## Not in this change
Version bump, Version history entry, publish and visual baseline: none.

## How we will know
- Leading measure (read during the change): each of the five changes made on purpose turns it red.
- Lagging measure (read after the change lands): the next change of a field cannot be merged in one file only.

## Status
Proposed
