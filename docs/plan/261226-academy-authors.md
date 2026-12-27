# Plan: the Roleplay Academy names the authors of its adventures

## Intent
none: the owner chose this on 26 December 2026. It follows `docs/plan/261226-academy-four-more.md`.

## Spec
Written here, because the change is small:
1. The list of adventures and the line "Now playing" name who wrote an adventure of others: "by" for a published adventure, "based on the work of" for an idea of the page that starts from the game or the book of another person.
2. Each name was checked at a source on the web, and the sources are below. A name that has no source does not go on the page.
3. An entry that is no published adventure under that title does not carry the name of a publisher. Five of them become original adventures, with the same game and skill: Red Alert Single Shot Pack, Easy Mode Starter Job, A Day at the Races, Tooniversal Tour and the playset Heist.
4. A summary that says something wrong about the adventure of another person is corrected: the place in Three Kings, the cargo in Red Chrome Cargo, the ruin in the adventure of the Scarlet Minotaur, the wizard in Tower of the Stargazer, the giant in The Waking of Willowby Hall and the claim in The Girl King. Three titles are written as the author writes them.
5. An idea of the page has no name beside it. Getting Paid, the title of a published mission, gets another title. El Refugio leaves the title of one idea, because no source says whose it is.
6. Both languages.

Sources, read on 26 December 2026 in Argentina:
- adventurelookup.com: Death Frost Doom, The Wild Sheep Chase, A Most Potent Brew, Lost Citadel of the Scarlet Minotaur. nobleknight.com and adventurelookup.com: Tower of the Stargazer. questingbeast.itch.io: The Waking of Willowby Hall. cavegirlgames.blogspot.com and soulmuppetpublishing.itch.io: The Gardens of Ynn. mcdm.fandom.com: The Delian Tomb.
- fabledlands.blogspot.com: The Girl King. stargazersworld.com: Three Kings. rtalsoriangames.com and cyberpunk.fandom.com: Red Chrome Cargo, Never Fade Away, and what the Single Shot Pack holds. geeknative.com: Easy Mode.
- bullypulpitgames.com, en.wikipedia.org and clawclawpeck.wordpress.com: the playsets of Fiasco. lamemage.itch.io: Follow and its quests. sjgames.com: Tooniversal Tour Guide.
- itch.io pages of the authors: A Pound of Flesh, The Wretched, Alone Among the Stars, Four Against Darkness, Mythic Game Master Emulator, Lasers & Feelings, Nobleza Gaucha, Anacrónica.
- nosolorol.com: Fragmentos, Cultos Innombrables, Aquelarre.

Skills: plain-english@1a7189f
Prompt: the choice of the owner, "Yes to 1 and 2"

## Files to change, in order
1. `apps/roleplay-academy/cases.json`: the cases.
2. `apps/roleplay-academy/site/index.html`: the names, and the entries of point 3 to 5.
3. `apps/languages/texts/roleplay-academy.es.json`, `apps/languages/texts/roleplay-academy.en.json`: the texts.
4. `apps/languages/build.js`: `--check` fails when a text of the source's own language is no longer in the source.
5. `apps/roleplay-academy/README.md`, `apps/roleplay-academy/CLAUDE.md`, `THIRD-PARTY.md`: what the page shows.

## Risk and the test that covers it
- Risk: an adventure of another person shows no name, or an idea of the page shows one. Test: a case that reads the list of options and "Now playing".
- Risk: a name from the data becomes code in the page. Test: the options go through `esc`, and a case has a name with a tag.
- Risk: a scene saved before this change has no kind of credit. Then the line shows the title alone, as before. Test: a case.
- Risk: a text written in Spanish changes, and the English page shows Spanish. This happened in pull request 31. Test: the new part of `node apps/languages/build.js --check`.
- Removed callers: none.

## Not in this change
The publish of the portfolio waits for the owner. No page describes the plot of the playsets Dragon Slayers, Flyover and Touring Rock Band, so their summaries stay as they are. Version bump and visual baseline: none.

## How we will know
- Leading measure (read during the change): the new cases are red before the change and hold after it.
- Lagging measure (read after the change lands): the live portfolio shows the names in both languages.

## Status
Proposed
