# Intent: seven projects, two languages, one studio

Author: Pablo Mazzeo
Date: 261222

## Problem
The portfolio opens in Spanish for a person who reads Spanish, but five of its seven projects have one language. The projects do not look like the work of one studio. The Reinvention Kit and the Job Funnel share one page, so neither one is clear about what it does. Three more projects of the owner are not in it.

## Outcome
Each project is complete in English and in Spanish, and follows the choice that a person makes in the portfolio. The kit is about learning and planning again, and the job search is only in the Job Funnel. The portfolio has seven projects, with one small shared detail that comes from the survival kit.

## Who and what it touches
- Users: people who read English or Spanish and want to use the projects, and the owner.
- Cards and screens: every screen of each project gets a second language. In the kit, dates follow the language, two single words become short phrases, and one row of buttons keeps its size on a phone.
- Data or packs: no pack text changes. The translations are in `apps/languages/texts/`, beside the sources.
- Build, scripts or release steps: `apps/languages/build.js` makes the second page of a project. The weekly and monthly refreshes keep both languages.

## Constraints
- The current pages stay as they are until the owner decides about them. The refresh of 28 December works with them.
- A change of language loses nothing that a person saved.
- A saved board, its stars and its CV have a way from the joint page to the Job Funnel.
- Nothing about one person goes in: no scores, no job search data, no book files.
- Job postings, titles of outside pages, names of places and names of exams stay in their own language.

## Open questions
- Do the current pages change too, and who can open the portfolio? The owner decides both.

## Done when
- [ ] Each project opens in both languages, at phone and desktop sizes, in light and dark mode.
- [ ] A test changes the language and finds everything that was saved.
- [ ] A check fails when a new text has no translation.
- [ ] The checks in `README.md` pass.

## Status
Accepted 261222 by owner

The owner asked for each part in the project chat on 22 December: "Make the 4 projects be in English and Spanish", "find a detail that can be brought from the individual projects into the portfolio", "untangle the kit from the funnel", "bring two more projects into the portfolio", and "as project 7". That accepts the build on the private page. It does not accept a merge, a shared page or a change to a current page.
