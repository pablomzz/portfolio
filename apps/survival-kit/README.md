# Survival kit

A community guide to getting ready for emergencies in Córdoba, Argentina. Its own name is *Guía Comunitaria de Preparación*. Its source is in Spanish and uses inclusive language, as the owner asked. The portfolio also has it in English, as *Community Guide to Preparedness*. The live page is a claude.ai artifact: https://claude.ai/artifact/Wsg29ap9hUxxeZZ5XwY5fk

The live page has had the safety repairs of 23 December 2026 since that day. `cases.json` lists the repaired texts, each with its source.

## What is here

| Path | What it holds |
|---|---|
| `source/page.html` | The page: its sections and texts. `{{file}}` marks the place of each other part. |
| `source/styles.css` | The styles. |
| `source/emergency.js` | The emergency panel, the scenarios, and the one place that reads what a person saved. It comes first, so that the panel opens before the library has come. |
| `source/app.js`, `board.js`, `home.js`, `news.js` | The scripts: calendar, calculator and library; the neighbourhood board; the home view and search; the news list. |
| `source/drawings.js` | The moving drawings of the cards. |
| `source/library.json`, `source/library/` | The 29 chapters of the library, one file each, and their list. |
| `source/library/en/` | The chapters in English, one file for each, and the names of all chapters. A chapter without a file stays in Spanish on the English page, with a line above its titles that says so, and a mark in the list of chapters. |
| `source/news.json` | The good news list, one item in each line, with its source. |
| `live.json` | The version and the hash of the last page at the older address. That address leads to the portfolio. |
| `build.js` | Joins the parts into one page. |
| `check-english.js` | Runs the scripts of the English page and fails on a Spanish word in what they write: lists, meter, months, news dates and chapter names. |
| `check-library.js` | Compares the tags and the numbers of each English chapter with the Spanish one. It also reads the phone links and the style sheets. |

The chapters were first written as Markdown notes. Those notes, their older versions and the screenshots stay in the owner's private project.

## Run it, change it, publish it

```sh
node apps/survival-kit/build.js /tmp/guide   # a new folder; then open /tmp/guide/index.html
npm run check:pages                          # personal details and scripts
```

1. Change the files in `source/`, and build the page.
2. After the merge, the owner approves the publish. Build the portfolio, and publish `projects/survival-kit/index.html` and `projects/survival-kit/en/index.html` to it.

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js survival-kit` checks this project alone.

The guide's other English texts are in `apps/languages/texts/survival-kit.en.json`. A change to a Spanish text needs its English too. A chapter that changes a dose, an amount or a time needs a second reading by a person.

New items for the good news list come from `refresh/survival-kit.md`.

## Before you use a text

This is a community guide, and not medical or technical advice. Each safety text names its source, and no person with first aid training has read the guide yet. Phone numbers, laws and climate are those of Córdoba, Argentina. In an emergency there, call 107.

## Sources and licence

The code is MIT and the guide's own text is CC BY 4.0, as in the rest of this repository. These parts are different:

- **Chapter 00 uses Liberating Structures.** Those structures are CC BY-SA 4.0, so the cards that adapt them keep that licence.
- **Quotes and news.** Each quote belongs to its author. The news items are short summaries, each with a link to its source.
- **Chapters 01 to 23 follow the topics of a book:** *The Book: The Ultimate Guide to Rebuilding Civilization* (Hungry Minds, all rights reserved). The cards are written in the guide's own words and for Córdoba. The library names the book above its chapters and again in its sources, and says that the guide has no connection with it. No text, scan or picture of the book is in this repository. Chapters 01 to 23 have no English version yet. The book's own board game was taken out on 23 December 2026.

