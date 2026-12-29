# Intent: the Overview of the AI Coach Kit opens on one next thing

Author: Pablo Mazzeo
Date: 261228

## Problem
The Overview asks a person to choose before it helps: one of eight steps, and then one of two plans. The owner does not like it, "in particular the choose aspect".

## Outcome
The Overview shows the one task of this week, with one button that opens it. Nothing has to be chosen first.

## Who and what it touches
- Users: the owner, who has saved progress, and people who read the portfolio and open the kit for the first time.
- Cards and screens: the Overview of the kit's own page, for all five plans, and the two links in other views that lead to its plans.
- Data or packs: none. No tick, plan or date changes.
- Build, scripts or release steps: `apps/kit/`, its Spanish texts and its look in the portfolio.

## Constraints
- Saved progress stays. The step that a person picked before (`rs2.step`) stays in the browser, and nothing reads it.
- Each view that only the steps opened keeps a door: Example roles, Change and the Job Funnel.
- A first visit chooses no plan for the person.
- The older page `apps/one-page/` does not change.

## Open questions
- none

## Done when
- [ ] The Overview shows the week of the plan, its core target and one button.
- [ ] The eight steps are gone, and the other plans are one click away.
- [ ] A first visit, a pause, the time before week 1 and the end of a part each have a sentence that is true.

## Status
Accepted 261228 by owner

The owner saw three mock-ups on 28 December 2026 and chose "A. One next thing": "The overview opens on this week's one task, with one button. The eight steps go, and the other plans fold away." That accepts the work on a branch. It does not accept a merge or a publish.
