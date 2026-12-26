# Intent: the portfolio says more about itself, and the job board says less about others

Author: Pablo Mazzeo
Date: 261226

## Problem
The owner asked for four more points of view on the portfolio. The four readers are simulated: Claude reads as each of them. They ask for things that the portfolio has, and that are hard to find.

- The page shows what went well. The records of what went wrong are in the repository, and no page brings them together.
- What happens with a visitor's data, and whose work is in the page, is written in several places.
- The job board says more about companies than anyone keeps up to date.

## Outcome
A visitor can read what the AI got wrong here, what happens with the data they enter, and whose work is in the page. The job board keeps the facts that a refresh can keep right. The owner says yes before each publish to a page that exists.

## Who and what it touches
- Users: visitors of the portfolio, people who use the Job Funnel, and people who play in the Roleplay Academy.
- Cards and screens: the front page and one new view, the footer of the Roleplay Academy, and the company part of the Job Funnel.
- Data or packs: the three public job files, at each refresh.
- Build, scripts or release steps: `apps/one-page/public-data.js`, `tools/hook-gate.js`, `.claude/settings.json`.

## Constraints
- Each fact about a mistake comes from a record in this repository, with a link to it.
- The introduction of Pablo stays as the owner approved it.
- Both languages, in plain words, with no name of a gender in Spanish.
- A role that a person saved stays on that person's board.
- The next weekly refresh keeps the job files as they are after this change.

## Open questions
- None in this change.

## Done when
- [ ] The checks fail on the old files and hold on the new ones.
- [ ] A reader with a fresh context compared each fact on the new view with its record.
- [ ] The owner has seen the pages.

## Status
Proposed

The owner picked these changes from a list on 26 December 2026. That is no acceptance of the texts, of a merge or of a publish.
