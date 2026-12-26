# Plan: the check of the hour knows more ways to write a length

## Intent
none: a repair of a check. No page changes.

## Spec
Written here, because the change is small. `npm run check:hours` keeps the promise of one hour for each card. It looked for a list of words that the coach panel had found, so "2-hour", "75 minutes" and "seventy-five minutes" passed, and "0.5 hours" did not. It now reads the number and its unit, and compares it with one hour. Lengths that somebody saved are a result and pass. The parts that it skips stay the same.

Skills: none
Prompt: none

## Files to change, in order
1. `tools/check-hours.js`: the new samples of the self-test first, and then the rule.

## Risk and the test that covers it
- Risk: a right text of today turns red. Test: `node tools/check-hours.js` on the packs and the code of today.
- Risk: a form that was found before is lost. Test: the eight old samples stay in the self-test.
- Removed callers: the list `PATTERNS`, which nothing else reads (`npm run lint`).

## Not in this change
Version bump, Version history entry, publish and visual baseline: none. The Spanish texts: the check reads the English source only.

## How we will know
- Leading measure (read during the change): ten new samples are red with the old rule. Source: `node tools/check-hours.js --self-test`.
- Lagging measure (read after the change lands): no session above one hour in the next run of the coach panel that this check did not name. Source: `docs/project/coach-panel.md`.

## Status
Accepted 261226 by owner
The owner said yes to this repair in chat on 261226.
