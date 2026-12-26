# Intent: the front page says why each project is there

Author: Pablo Mazzeo
Date: 261225

## Problem
The owner asked for the view of a marketing studio on the portfolio. The first change of that work, `docs/intent/261225-marketing-view.md`, gave too much of it to one project, the Reinvention Kit. Read as a whole, the page has three gaps.

- A slide says what a project does, and not why it is in this portfolio. A person who arrives at a page that splits a bar bill, or at 36 questions for two people, has to guess. The idea behind each one is in "How it was built", one more page away.
- The first slide says who Pablo is, and never that every project can be opened, or that each one shows how it was built. Few portfolios can say that.
- A map for a night that is over stands in the middle of the everyday projects.

## Outcome
On each slide, a person reads what the project does and the idea behind it, in the words of its own story. On the first slide, a person learns what they can do here. The map of the past night comes last.

## Who and what it touches
- Users: all visitors of the front page, on a phone and on a computer.
- Cards and screens: the slides of the front page.
- Data or packs: none.
- Build, scripts or release steps: `apps/portfolio/build.js` stops when a project has no idea in the two languages.

## Constraints
- No new claim. Each idea says what its story, in `apps/portfolio/stories/`, already says.
- The introduction of Pablo stays as the owner approved it.
- Both languages, in plain words, with no name of a gender in Spanish.
- The first look stays quiet: one or two short sentences on a slide, and no new button.

## Open questions
- The title of the page, the name of each project and the main promise: the owner decides, and none is in this change.

## Done when
- [ ] A browser test fails on the old page and holds on the new one, on a phone and on a computer, in the two languages.
- [ ] A reader with a fresh context compared each idea with its story.
- [ ] The owner has seen the page before and after.

## Status
Proposed

The owner asked on 25 December 2026 for "a marketing point of view to the portfolio", and then wrote: "I don't understand why you put focus on the kit". That is no acceptance of these texts, of a merge or of a publish.
