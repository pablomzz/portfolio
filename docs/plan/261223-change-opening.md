# Plan: keep the opening of Change that its test reads

## Intent
none: a repair of the first version, found by the full tests in this repository

## Spec
The first line of Change says again "You have led change programs for other people", as `tests/expfix-verify.js` expects. The number of years stays out, because the kit speaks to every reader. The Spanish follows.

Skills: none
Prompt: none

## Files to change, in order
1. `src/app/12-change.js`
2. `apps/languages/texts/reinvention-kit.es.json`

## Risk and the test that covers it
- Risk: the Spanish keeps the old key, and the page shows English there.
- Test: `expfix-verify` fails before the change and passes after it. `npm run check:languages` reads the key.
- Removed callers: none

## Not in this change
A release of the kit. The live page keeps v243.

## How we will know
- Leading measure: the full tests are green on `main`.
- Lagging measure: none for one line of text.

## Status
Proposed
