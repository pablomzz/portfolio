# Roleplay Academy

A practice table for tabletop roleplaying games. A person chooses one of 17 games, plays short levels with Claude, and ends as its game master. It works in English and Spanish. The page is a claude.ai artifact: https://claude.ai/artifact/FzmpPVSB2DjmZcvXnE6MvD. Its owner decides who can open it, so the link may not open for you.

## What is here

| Path | What it holds |
|---|---|
| `site/index.html` | The page. `live.json` tells if the live one is older. The first screen and the names of its five parts are in both languages. The rest is in English there, and in both in the portfolio. |
| `live.json` | The version and the hash of the live page when it was last read. |

There is no saved play here. The page keeps each person's progress in their own browser. "Restart level" keeps the scene before it (`old` in the saved scene), so one press loses nothing. The player names in its examples are made up.

Playing needs Claude. A copy that runs outside claude.ai shows the page and one example scene to read, and no game. `npm run check:pages` checks the page for personal details and compares it with the live one.

## Change it and publish it

1. Compare the live page with `live.json` first, and bring in any change that was made there.
2. Change `site/index.html`. Keep it simple: the owner prefers to remove things rather than add them.
3. After the merge, the owner approves the publish. Then update `live.json`.

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js roleplay-academy` checks this project alone.

## Other people's games

This is an unofficial fan tool. The names of the games, worlds and adventures belong to their publishers, and the MIT and CC BY licences of this repository do not cover them. The page holds short summaries of rules and adventures in its own words. No adventure in its list comes from Wizards of the Coast, TSR or Chaosium, and none uses a name from the worlds of Wizards. 60 original ones were written for this page. The list and the line "Now playing" name who wrote an adventure of others. They also name the author of the game or the book that an idea of the page starts from. Its footer has the notices of [Wizards of the Coast](https://company.wizards.com/en/legal/fancontentpolicy) and [Chaosium](https://www.chaosium.com/fan-material-policy/), word for word. It has no art, logo or page from a published game. The numbers of a game's tables stay in its book.
