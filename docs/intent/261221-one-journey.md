# Intent: one journey through the kit and the Job Funnel

Author: Pablo Mazzeo
Date: 261221

## Problem
The owner asked for a review of both pages by a professional who is reinventing themself, and for improvements. A first-time reader meets these gaps:

- The two pages share only the project selector. A reader who picks a card in the kit cannot see the roles that match it. A reader who finds a gap in the Job Funnel does not learn that the kit has a plan for it.
- Each card has two names. The Overview says "Engineering Enabler", and Today, Careers, Side Quests, the Library and Reports say "AI enablement". The other four cards have the same problem.
- The Team Champion card does not say that it has 36 weeks, 3 parts and 8 skills. The other four do.
- The Job Funnel opens with a form that a new reader must fill in. The form does not say what the page is, or that its roles are checked for people who can work from Argentina.
- A new reader without a CV sees the same "Fit score 50" on every role. It looks like a result, but nothing was compared.
- The Job Funnel says in one place that data stays in this browser only, and in another that it goes to the account.

## Outcome
A reader moves from a plan to the matching roles, and from a gap to the matching plan, in one click. Each card has one name. A new reader knows what the Job Funnel is and who it is for before they fill in the form.

## Who and what it touches
- Users: every reader of both pages, and new readers most.
- Cards and screens: the kit's Overview, Today, Careers, Side Quests, Library and Reports. The Job Funnel's first form, board cards, role details and Grow.
- Data or packs: none. Saved data keeps its keys.
- Build, scripts or release steps: a later kit release and a Job Funnel publish, each approved by the owner.

## Constraints
- The two pages stay separate and keep their addresses.
- The rule on job-search wording stays for the kit. The name "Job Funnel" in the Careers link is the second and last exception.
- The owner's own board, scores and suggestions do not change.
- A link to a card changes only the open card, as the tree of reinventions does. Each card keeps its own progress.

## Open questions
- none

## Done when
- [ ] Each of the five card names opens its plan in the kit and its roles in the Job Funnel.
- [ ] `apps/journey-smoke.js` and the checks in `README.md` pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261221 by owner

The owner asked for it in the chat: "Act as a professional reinventing themself using the repo. Provide feedback and improve both pages." The merge of the pull request confirms the list above.
