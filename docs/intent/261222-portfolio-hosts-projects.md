# Intent: the portfolio holds the four projects

Author: Pablo Mazzeo
Date: 261222

## Problem
The portfolio only points to the projects. Each one opens as its own page, in a new tab, and "Try it here" is hidden on phones. The owner asked for all four to be "hosted in this portfolio instead of separated artifacts that open in new pages".

## Outcome
One page, at one address, holds the Reinvention Kit, the Job Funnel, the survival kit and the Roleplay Academy. A visitor opens a project on the same page, on a phone or a computer, and goes back or to another project with one press.

## Who and what it touches
- Users: people who want to see or use the owner's projects, and the owner.
- Cards and screens: none in the kit. The portfolio in `apps/portfolio/` changes.
- Data or packs: each entry in `apps/projects.json` says where its source is and what it needs from claude.ai.
- Build, scripts or release steps: the build of the portfolio builds each project. The refreshes need a new target when the owner moves to this page.

## Constraints
- The four current pages stay as they are, so the owner can compare.
- What a person saves in one project never touches another project.
- Only the public job files go in. The scores of one person stay out.
- Nothing is copied from `cohort`, `backlog` or anyone's saved data.
- A new project is still a folder, one entry in `apps/projects.json` and a picture.

## Open questions
- When does this page replace the four current pages, and who can open it? The owner decides both. To share this page also shares the Roleplay Academy.

## Done when
- [ ] Each project opens, saves and loads again inside the portfolio, at phone and desktop sizes.
- [ ] A test fails when one project can read or change what another one saved.
- [ ] The checks in `README.md` pass.

## Status
Accepted 261222 by owner

The owner chose "2" in the project chat, for "Move them into it: everything lives at one address". That accepts the build on the private page. It does not accept a merge, a shared page or a change to the four current pages.
