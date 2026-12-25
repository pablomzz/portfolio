# Intent: a first visitor learns who made this, and finds the work that matters to them

Author: Pablo Mazzeo
Date: 261225

## Problem
The front page opens with "Choose a project" and ten names of equal weight. A person who arrives for the first time cannot tell who Pablo is, what Pablo does or where. The three projects about AI at work are the first, the seventh and the eighth in the list, between a singing coach and a bar bill. Most names say nothing about their project. The only way to write to Pablo is at the end, under a question about things that do not work.

## Outcome
In the first screen, on a phone and on a computer, a visitor reads who Pablo is, what Pablo does, and four places to start. One press leads to a page about Pablo that a person can read in two minutes, print or send. The projects about AI at work come first, and each project says in a few words what it is an example of.

## Who and what it touches
- Users: every first visitor of the portfolio.
- Cards and screens: the front page, the view "How it was built", and one new view, `#about`. The ten projects do not change.
- Data or packs: `apps/projects.json` gets a group and a few words for each project. A new file, `apps/portfolio/about.json`, has the texts about Pablo.
- Build, scripts or release steps: `apps/portfolio/build.js` stops when a text or a group is missing.

## Constraints
- A fact about Pablo comes from the owner's own CV, offered for this on 25 December 2026. No client and no internal tool of a company is named, and the owner approved the one number and the three lines about work there.
- Both languages. English is plain, and Spanish has "vos" and names no gender.
- The old addresses stay as they are.
- The look follows `apps/portfolio/STUDIO.md`.

## Open questions
- The owner reads each text about Pablo before a merge and before a publish.
- Measured results at work, and a second way to write: the owner decides, and none is in this change.

## Done when
- [ ] The first screen says who, what and where, at 390 by 760 and at 1366 by 768, in both languages.
- [ ] The build stops when a text about Pablo or the group of a project is missing.
- [ ] A browser test opens the page about Pablo in both languages, and axe finds nothing.

## Status
Proposed

The owner asked in the project chat on 25 December 2026 for at least ten improvements of the portfolio, from the feedback of its readers. That is no acceptance of these texts, of a merge or of a publish.
