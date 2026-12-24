# Vaivén: 36 preguntas

One question fills the screen at a time, for two people who want to know each other. It ends with four minutes of looking into each other's eyes. The page is a claude.ai artifact: https://claude.ai/artifact/PQwCrtzJ5JDzMan9ad3jnB. Its owner decides who can open it, so the link may not open for you.

## What is here

| Path | What it holds |
|---|---|
| `site/index.html` | The page, in Spanish with "lenguaje inclusivo indirecto": no word says if a person is a woman or a man. |
| `live.json` | The version and the hash of the live page when it was last read. |

The portfolio has it in English too, from `apps/languages/texts/mas-cerca.en.json`. The names and the place in the questions stay in the person's own browser. A visit to the start keeps the place too (`r` in what it saves), and a reload keeps the time that is left of the four minutes (`t`).

In the four minutes the page asks the browser to keep the screen on, and a soft bell says the end. A browser or an app can refuse the first one. Then the screen can go dark, and the bell may wait until somebody turns it on. Nobody has tried it on a real phone yet.

## The name

It was called Más cerca until 23 December 2026, when the owner chose Vaivén, a back and forth. The live page of its own has the old name until the owner approves a new publish of it. The folder and the key of what it saves, `mas-cerca-36`, keep the old name, so nobody loses their place.

## Whose questions

They come from the study of Aron, Melinat, Aron, Vallone and Bator (1997), and the page names it. The page asks for the same things in the same order, and both texts are written for this project, in other words than the study or a newspaper. The Spanish was written again for this on 23 December 2026. A person has not read it yet beside the study. The licences of this repository do not cover the study.

## Publish it

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js mas-cerca` checks this project alone. The owner approves each publish.
