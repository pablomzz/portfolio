# Intent: the Library item on transition says only what its page says

Author: Pablo Mazzeo
Date: 261225

## Problem
The Library item IDN-08, "What is transition?" by William Bridges Associates, says that the page names a low point around weeks 5 to 8. The page does not say that. It names no weeks and no low point. It describes three stages, and the first one starts with an ending. The weekly check of the kit found this on 25 December 2026. Week 5 of the `ai` card also says that weeks 5 to 8 are the neutral zone, as if Bridges said so.

## Outcome
The item, and the week 5 text of the `ai` card, say only what the page of William Bridges Associates says. Both languages change.

## Who and what it touches
- Users: people who use the Reinvention Kit, on its own page and in the Live portfolio.
- Cards and screens: the Library item IDN-08, on every card that lists it, and the week 5 field note of the `ai` card.
- Data or packs: `apps/kit/src/data/10-library.js`, `apps/kit/src/packs/ai.json` and the Spanish texts of the kit.
- Build, scripts or release steps: none.

## Constraints
- Facts from a source appear only as that source states them.
- The kit's own plan note on weeks 5 to 8 stays. It is the kit's advice, and it names no source.
- Both languages get each change.

## Open questions
- none

## Done when
- [ ] The item and the week 5 note name no weeks as Bridges' words.
- [ ] The checks in `README.md` pass.

## Status
Accepted 261225 by owner

The owner read that the item says "weeks 5 to 8" and its page does not, and asked for this in a chat on 25 December 2026: "Fix the Library item". That accepts the work on a branch. It does not accept a merge or a publish.
