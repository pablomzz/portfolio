# Plan: the first and the third card of the first slide change places

## Intent
none: one change of order on the front page, asked by the owner on 28 December 2026.

## Spec
The three cards are, in this order: Noche de los Museos, Survival Kit, AI Coach Kit. Nothing else on the first slide changes.

Skills: none
Prompt: "then swap order, 1 with 3"

## Files to change, in order
1. `apps/portfolio/smoke.js`: the order that the owner gave
2. `apps/portfolio/start.json`: `cards`

## Risk and the test that covers it
- Risk: a card leads to another project than the one it shows.
- Test: `npm run test:portfolio`, "where to start": each card has its question, opens its project and leads to how it was built.
- Removed callers: none

## Not in this change
The merge and the publish on claude.ai.

## How we will know
- Leading measure (read during the change): the first screen of a phone and of a computer shows the three questions in the new order.
- Lagging measure (read after the change lands): how many visits of the site open each of the three projects.

## Status
Proposed
