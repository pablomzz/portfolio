# Plan: the ideas of the Roleplay Academy use no name from another world

## Intent
none: the owner chose this on 26 December 2026. It follows `docs/plan/261226-academy-own-adventures.md`.

## Spec
Written here, because the change is small:
1. Four ideas of the list used names from worlds of Wizards of the Coast: Defilers' Trail, The Silt Sea Crossing, Arena of Tyr and The Kender Problem. An original adventure takes the place of each one, with the same game, kind of story and skill.
2. Water Rights keeps its text, which has no name from those worlds. Only its source changes, because it named a setting.
3. No adventure of the list uses a name from those worlds. The games and their settings stay.
4. Four ideas with names from the worlds of Stormbringer and Pendragon get the same: The Tower of Dreams, Melniboné's Last Gift, Lost Ship and A Feast at Sarum.
5. One look through the whole list found eight more ideas of the page that lean on a name from a game, a book or a series. They get the same, or lose the name: The Chaos Bargain, Extraction at Arasaka Tower, The Toon Ace Catalog Heist, Haunted Mansion Hijinks, Goblin Quest Party, Los Hombres de Negro, Vampiro: Madrid by Night and Dungeon World: El Templo Hundido.
6. An adventure that names its author or its publisher in `source` stays.
7. Sentences of 25 words or fewer, in English and in Spanish.

Skills: plain-english@1a7189f
Prompt: the choices of the owner, "do all of it" and "all eight"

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
The adventures of other authors and publishers. The page does not show their names, and the owner decides on that. Version bump and visual baseline: none.

## How we will know
- Leading measure (read during the change): the new case is red before the change and holds after it.
- Lagging measure (read after the change lands): the live portfolio shows the new ones in both languages.

## Status
Proposed
