# Plan: four more original adventures in the Roleplay Academy

## Intent
none: the owner chose this on 26 December 2026. It follows `docs/plan/261226-academy-own-adventures.md`.

## Spec
Written here, because the change is small:
1. Four ideas of the list used names from worlds of Wizards of the Coast: Defilers' Trail, The Silt Sea Crossing, Arena of Tyr and The Kender Problem. An original adventure takes the place of each one, with the same game, kind of story and skill.
2. Water Rights keeps its text, which has no name from those worlds. Only its source changes, because it named a setting.
3. No adventure of the list uses a name from those worlds. The games and their settings stay.
4. Sentences of 25 words or fewer, in English and in Spanish.

Skills: plain-english@1a7189f
Prompt: the choice of the owner, "do all of it"

## Files to change, in order
1. `apps/roleplay-academy/cases.json`: the cases.
2. `apps/roleplay-academy/site/index.html`: the list.
3. `apps/languages/texts/roleplay-academy.es.json`: the Spanish texts, and the old ones leave.
4. `apps/roleplay-academy/README.md`, `apps/roleplay-academy/CLAUDE.md`: the number, and the rule.

## Risk and the test that covers it
- Risk: a name from those worlds comes back with a new adventure. Test: a case that reads the title, the text and the source of each adventure.
- Risk: a game loses its practice of a skill. Test: the case that counts the adventures and the skills of each game.
- Removed callers: none.

## Not in this change
The ideas with names from the worlds of Stormbringer and Pendragon: the owner decides on them. The publish of the portfolio waits for the owner. Version bump and visual baseline: none.

## How we will know
- Leading measure (read during the change): the new case is red before the change and holds after it.
- Lagging measure (read after the change lands): the live portfolio shows the four in both languages.

## Status
Proposed
