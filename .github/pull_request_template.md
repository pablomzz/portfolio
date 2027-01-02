## Intent
Link to the intent file, for example `docs/intent/<yymmdd>-<short-name>.md`. If this change is a small fix that needs no intent file, say why in one line.

## Plan
Link the plan file, for example `docs/plan/<yymmdd>-<short-name>.md`, copied from `docs/plan/TEMPLATE.md` and committed before the first source edit. A small fix may write its plan here instead: the files, the order of work, and the risk with its test.

- Plan file:
- How we will know (leading and lagging measure):
- Files (in order):
- Risk and the test that covers it:

## Risk
The line that `npm run risk` prints: exploration, routine or critical, and why. A critical change also links its review in `docs/reviews/`.

## What changed
One short paragraph, in plain English.

## Checks
- [ ] `npm run lint` and `npm run check` pass
- [ ] `node build.js` prints `(5 packs checked)`
- [ ] Changed suites run, or none needed: 
- [ ] A bug fix has a test that failed before the fix
- [ ] The built page is unchanged, or the change is meant to alter it

## Review
Who read the change before this opened, each Important finding and what became of it, and the tally line of `REVIEW.md`. A change of the level exploration may say "none".

## Not in this PR
Version bump, Version history entry, artifact publish, or visual baseline. Say which, if any, the change needs later.
