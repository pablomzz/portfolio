# Plan: original adventures in the Roleplay Academy

## Intent
none: the owner chose this on 26 December 2026, after the findings of `docs/intent/261226-what-the-page-says.md`. It changes a list of texts in one project.

## Spec
Written here, because the change is small:
1. The 41 adventures that name Wizards of the Coast, TSR or Chaosium as their source leave the list. In the place of each one is an original adventure.
2. Original means its own title, places, people and plot. It is no published adventure under a new name.
3. Each new adventure keeps the game, the kind of story and the skill of the one before it. So each game has as many adventures as before, and each skill keeps its practice.
4. Each one is a situation with a choice and a limit, in sentences of 25 words or fewer, in English and in Spanish.
5. The games, their rules and the two notices in the footer stay.
6. A scene that a person saved holds its own copy of the adventure. It opens and goes on as before, also when the adventure is no longer in the list.

Skills: plain-english@1a7189f
Prompt: the choice of the owner, "replace them"

## Files to change, in order
1. `apps/roleplay-academy/cases.json`: the cases.
2. `apps/roleplay-academy/site/index.html`: the list.
3. `apps/languages/texts/roleplay-academy.es.json`: the Spanish texts, and the old ones leave.
4. `apps/roleplay-academy/README.md`, `apps/roleplay-academy/CLAUDE.md`, `THIRD-PARTY.md`: what the page holds, and the rule.

## Risk and the test that covers it
- Risk: a later change brings a published adventure of these publishers back. Test: a case on the source of each adventure.
- Risk: a person loses a scene that is under way. Test: a case that opens a saved scene with an adventure that left the list.
- Risk: a game loses its practice of a skill. Test: a case that counts the adventures of each game and the skills.
- Risk: an old text stays in the Spanish file. A search for the 41 old titles in both files finds nothing.
- Removed callers: none.

## Not in this change
The adventures of other publishers, and the ideas marked "seed" that were there before. The own page of the Academy on claude.ai keeps the old list until the owner approves a publish there. Version bump and visual baseline: none.

## How we will know
- Leading measure (read during the change): the case on the source is red before the change and holds after it.
- Lagging measure (read after the change lands): the live portfolio shows the new list in both languages.

## Status
Proposed
