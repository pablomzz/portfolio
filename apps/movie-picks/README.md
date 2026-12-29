# Movie picks

**Status: decommissioned.** The portfolio still opens it, in its last group, and it gets no new work.

A board where a small group of friends recommends films. Each card has a title, a year, a genre, some stars and a short note. A person marks what they want to watch and what they have seen, and sorts or searches the rest.

## What is here

| Path | What it holds |
|---|---|
| `source/index.html` | The page, in English, with its example |
| `build.js` | Copies the page to a new folder |
| `cases.json` | The facts that must hold |

The portfolio has it in Spanish too, from `apps/languages/texts/movie-picks.es.json`.

## What differs from the first page

The first page is private, on claude.ai, and holds the picks of real people. Nothing of theirs is here. This list comes from reading the code of that page on 28 December 2026, and not its picks.

- The friends, their notes and their marks are made up. The films are real.
- The first page shares its picks through a database. This copy has none: what a person adds stays in their browser.
- The dates of the picks are out.
- The windows open and close with the keyboard. On a small phone each film has a card of its own width.
- An "Undo" with nothing to undo does not show any more.

## What it saves

The person's own picks, their marks, the open view and the order, in the browser only.

## Limits

- Only the last deletion can be undone, and only while its message shows.
- Other people do not see what a person adds here. The shared list was the point of the first page, and this copy only shows how it worked.
- A film has no poster. Its card is a colour and a letter.
- A pick that a person writes stays in the language in which they wrote it.

## Publish it

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. The owner approves each publish. This project has no older address in the portfolio, so it has no `live.json`.
