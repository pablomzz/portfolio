# Plan: the nine checkpoints of the AI enablement card fit their 40 minutes

## Intent
`docs/intent/261025-one-hour-weekday.md`

## Spec
`docs/spec/261226-checkpoints-that-fit.md`

Skills: plain-english@1a7189f
Prompt: "Make the nine checkpoints of the AI enablement card fit the 40 minutes that they promise. Estimate in a way that another person can repeat."

## Files to change, in order
0. `docs/spec/261226-checkpoints-that-fit.md`: the spec.
1. `apps/kit/cases.json`: two cases that fail first, one for the sum of the minutes and one for the two languages.
2. `apps/kit/src/packs/ai.json`: nine checkpoints, eight Build lines and one core target, by JSON path (`tools/pack-edit.js`).
3. `apps/kit/src/data/20-parts.js`, `apps/kit/src/app/17-how-it-works.js`, `apps/kit/src/app/05-today.js`, `apps/kit/src/data/10-library.js`: the line of the demo, and three texts that asked for the same work again.
4. `apps/languages/texts/reinvention-kit.es.json`: the same texts in Spanish.
5. `docs/project/checkpoint-minutes.md`: the rates, and each checkpoint before and after.
6. `docs/project/coach-panel-261025-rerun.md`, `docs/project/loop-learnings.md`: what is closed and what stays open.

## Risk and the test that covers it
- Risk: a saved tick points at another task. Test: `node tests/unit/data-check.js`. No target, step or week changes its place, and the tick of the demo stays.
- Risk: a suite reads the old words. Test: `expfix-verify` (the first sentence, the skill levels), `parts-verify` (the 20-minute session, the demo), `reports-verify` (the trend in Reports) and `part-transitions-verify`, on the pull request.
- Risk: the minutes drift from the label again. Test: the new cases.
- Removed callers: none.

## Not in this change
Version bump, Version history entry, publish and visual baseline: none. The new texts reach a coach with the next publish of the portfolio, and with a publish of the kit's own page.

## How we will know
- Leading measure (read during the change): the two cases are red on the old texts and green on the new ones. Source: `node tools/cases.js apps/kit checkpoint`.
- Lagging measure (read after the change lands): the minutes of the first real coach who does a checkpoint. Source: not measured yet: no real coach has timed one.

## Status
Accepted 261226 by owner
The owner said yes to the start in chat, and confirms the texts with the merge.
