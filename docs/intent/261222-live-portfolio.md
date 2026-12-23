# Intent: a live portfolio of the projects in this repository

Author: Pablo Mazzeo
Date: 261222

## Problem
The repository holds more than one project, but no page shows them together. The selector on the kit and the Job Funnel links only those two. The owner asked for "a page that allows to select projects like funnel or kit", as "a live portfolio living in the repo+page".

## Outcome
One page lists the projects. A visitor chooses one, sees what it does and who it is for, and opens it. A new project appears after one entry in `apps/projects.json`.

## Who and what it touches
- Users: people who want to see the owner's projects, and the owner.
- Cards and screens: none in the kit. The portfolio is a new page in `apps/portfolio/`.
- Data or packs: `apps/projects.json` gets a text for each project.
- Build, scripts or release steps: two more projects enter the repository, the survival kit and the Roleplay Academy. The owner asked for both.

## Constraints
- No live page changes. The selector on the kit and the Job Funnel keeps its two projects.
- No job data, scores, CV details, private contacts, employer or client information, and no saved play data.
- A project that is not shared yet has no link on the page, because a visitor could not open it.
- The words and the look of the survival kit and the Roleplay Academy stay as they are.

## Open questions
- Who can open the portfolio? It starts private. The owner decides when to share it.

## Done when
- [ ] The page shows the four projects, and each shared one opens from it.
- [ ] A check fails when the list and the page do not match.
- [ ] The checks in `README.md` pass.

## Status
Accepted 261222 by owner

The owner asked for the page and named each project in the project chat. That accepts the build. It does not accept a merge, a public page or a change to a live page.
