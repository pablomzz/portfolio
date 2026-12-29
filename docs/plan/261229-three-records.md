# Plan: three short records for the portfolio

## Intent
none: documents that the owner asked for on 29 December 2026.

## Spec
Three short documents in `docs/`: what is decided, what must never fail, and what to check before publishing. Each one links what the repository already says. No page changes.

Skills: none
Prompt: "Add those three"

## Files to change, in order
1. `docs/decisions.md`
2. `docs/never-fails.md`
3. `docs/before-publishing.md`
4. `README.md`: a link to each

## Risk and the test that covers it
- Risk: a record says something that the code does not do. Each line was read against the file that it names.
- Test: `npm run check` (the links and the texts of the repository).
- Removed callers: none.
