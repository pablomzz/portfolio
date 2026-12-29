# Plan: a drawing for each step of Dinner, Decided

## Intent
none: the owner asked for it on 28 December 2026. "I liked the images that were added to the library of the survival kit, wondering if images like that could be added to other projects". After 12 samples, the owner chose "All three": Dinner, Decided, then Vaivén, then AI-Native SDLC, each with its own pull request.

## Spec
- Each cooking step has one drawing above its words. The first screen and the list of tools stay as they are.
- A drawing shows what the step says and nothing else. The number of flames says the heat: three for the highest, two for medium, one for the lowest, none when the fire is off.
- A drawing holds no words, so it is the same in both languages. A screen reader passes over it, because the step says it all.
- The motion ends by itself in five seconds, and there is none for a person who asks for less motion.
- It takes the colours of the page, in light and in dark.

Skills: plain-english@d4ed663
Prompt: "All three", on the card that asked which full sets to draw first

## Files to change, in order
1. `apps/cena-resuelta/cases.json`: the cases that fail first
2. `apps/cena-resuelta/source/drawings.js`, `source/index.html`, `build.js`
3. `apps/cena-resuelta/CLAUDE.md`, `README.md`

## Risk and the test that covers it
- Risk: a drawing shows a fire when the step says to turn it off, or the wrong heat. A new step gets no drawing.
- Test: `each step has a drawing, and no drawing waits without a step`, `the flames of a drawing say the heat of its step`, `a drawing is hidden from a screen reader and has no words`. None of them passes before this change.
- Removed callers: none

## Not in this change
Merge and publish: the owner says when. The drawings of the other two projects.

## How we will know
- Leading measure (read during the change): each check of the pull request is green.
- Lagging measure (read after the change lands): the owner cooks from the page and says which step was not clear.

## Status
Proposed
