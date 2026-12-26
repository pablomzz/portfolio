# Intent: the first look at each project shows what it is, for whom, and what a person gets

Author: Pablo Mazzeo
Date: 261225

## Problem
A simulated marketing and branding studio looked at the portfolio and at the Reinvention Kit, as a person who arrives for the first time. It found two things that hide good work.

- On a phone, the picture of every project is enlarged and cut. All slides are as high as the first one, and the slide about Pablo is long now. The picture of the kit shows half of an empty menu.
- The kit never says what it is on its first screen. The title is "Overview", and the line says "Choose the step you are on". What a person has after twelve weeks is only in "How it works". The other nine projects open with a name and a promise.

## Outcome
On a phone, the picture of a project shows its title. A person who opens the kit for the first time reads who it is for, what it takes, and what each plan gives in its first twelve weeks. The first thing to do there is to choose a plan, and the slide says the same.

## Who and what it touches
- Users: visitors of the portfolio on a phone or a tablet, and coaches who open the kit with no plan chosen. A coach with a plan sees the Overview in the same order as before.
- Cards and screens: the slides of the front page, and the Overview of the kit.
- Data or packs: none. What a person saved keeps its names and its form.
- Build, scripts or release steps: `apps/portfolio/pictures.js` opens the kit as a person does.

## Constraints
- No new claim. Each promise is already in the kit, in the challenge of its Part 1 or in "How it works".
- `apps/kit/src/` stays byte for byte the same.
- The introduction of Pablo stays as the owner approved it.
- Both languages. The kit stays minimal, so each new text takes the place of an older one.

## Open questions
- The name of the kit, the title of the page of all ten, and a second way to write to Pablo: the owner decides, and none is in this change.

## Done when
- [ ] A browser test fails on the old page and holds on the new one, for the pictures and for the first visit of the kit.
- [ ] A reader with a fresh context compared each promise with its source.
- [ ] The owner has seen the page before and after.

## Status
Proposed

The owner asked in the project chat on 25 December 2026: "What would marketers and branding specialist would improve in the kit? Apply learnings". That is no acceptance of these texts, of a merge or of a publish.
