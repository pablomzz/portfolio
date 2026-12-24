# Intent: repairs from a test with thirty perspectives

Author: Pablo Mazzeo
Date: 261224

## Problem
A session used the published portfolio as thirty different visitors. Two problems are serious. The parts that use Claude do not work inside any project. The first aid steps in the emergency panel of the survival guide are white on near-white in light mode. Smaller problems make the page less clear or less true, such as a front page that does not say who made it.

## Outcome
A visitor can read each emergency step, and can use Claude in each project that offers it. The front page says who Pablo is, links the code, and says which projects use Claude. No page tells a person something about them that it does not know.

## Who and what it touches
- Users: every visitor of the portfolio, and people who read the README.
- Cards and screens: the front page, the emergency panel, the Job Funnel board, the menu and settings of the kit's own page, the story of the AI-native SDLC, and the foot of Clarita la Cuenta.
- Data or packs: none. What a person saved keeps its names and its form.
- Build, scripts or release steps: none.

## Constraints
- Both languages get each change.
- A repair starts with a case that fails for the reason of the mistake.
- `apps/kit/src/` stays byte for byte the same. The kit's own page changes in `apps/kit/page.css`.

## Open questions
- none

## Done when
- [x] Each of the two serious problems has a test that was red before the repair.
- [x] The Job Funnel says that it loads, and corrects what a person sees when the details of the roles arrive late.
- [x] The published portfolio has the changes, and a session read it back.

## Status
Accepted 261224 by owner

The owner asked for it in a chat on 24 December 2026, after he read the list of problems: "Can you make the improvements from here? I need them in the repo and portfolio artifact". That accepts the work on a branch and the publish of the portfolio. It does not accept a merge.
