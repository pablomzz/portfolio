# AI-Native SDLC, with the Tanteo game

A game that warms up a meeting, and the short story of how it was built with AI in six stages. The game is a claude.ai artifact: https://claude.ai/artifact/EYxPwbwgfZeRwkrkYdpmKi. Its owner decides who can open it, so the link may not open for you. The story is only here and in the portfolio.

## What is here

| Path | What it holds |
|---|---|
| `source/game.html` | The live page of the game, without the lines that claude.ai puts around a page. |
| `source/story.html` | How it was built, in six stages. The game puts them on its first screen, between the title and the names. The facts come from the project's own plan, design, review and version files. Each stage has a drawing of what its words say. |
| `build.js` | `node apps/ai-native-sdlc/build.js <new folder>` joins both, and keeps the round of a game when the page starts again. |
| `live.json` | The version and the hash of the live page when it was last read. |

The game keeps nothing after it closes. The names in its checks are made up.

## Before anyone else sees it

- **The name.** The game was called Masomenos until 23 December 2026. That is also the name of a published party game, by Aurélien Picolet, the author of Top Ten, and Maldón in Argentina, and both use numbers from 1 to 10. So the owner chose Tanteo, from "al tanteo", by guess. The live page of the game has the old name until the owner approves a new publish of it.
- **The rules and the text.** The rules are not the same: here one person picks a number and the others guess it. The 40 situations and the look are written for this project.
- The six stages are Anthropic's, from its public article on the AI-native SDLC. The page links to it.

## Publish it

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js ai-native-sdlc` checks this project alone. The owner approves each publish.
