# Intent: one page for the whole reinvention

Author: Pablo Mazzeo
Date: 261221

## Problem
The kit and the Job Funnel are two pages with two looks. A person who changes profession needs both: the preparation and the new job. The owner asked for "a single cohesive experience", and prefers the kit's look.

## Outcome
One page with one menu that follows eight steps, from choosing a direction to the first 90 days in the new role. Every position from the Job Funnel is in it.

## Who and what it touches
- Users: every reader of both pages.
- Cards and screens: the kit's menu, Overview and Careers. The five views of the Job Funnel. A new view, First 90 days.
- Data or packs: the job files move to the new page. Saved boards, stars, notes and CVs need a one-time move.
- Build, scripts or release steps: the page becomes a page with several files. The weekly job refresh publishes to the new page.

## Constraints
- All harvested positions stay available, with their ids, so saved stars and stages still match them.
- Nobody loses saved data. The old Job Funnel page stays until the owner has checked the new one.
- Saved boards, stars, notes and CVs stay private to each account.

## Open questions
None. The two questions of the first draft have an answer:
- The kit's own copy keeps its rule on job-search wording. The rule does not apply to the job views and to the menu and texts in `apps/one-page/`, because this page is also for the new job.
- The one page goes to the kit's address, so the kit's saved progress stays where it is. The owner approves that publish as a separate step.

## Done when
- [x] The owner has seen the private preview and accepted it.
- [ ] A board, its stars, notes and CV move from the old page to the new page with one file, and nothing of the kit's own saved data changes.
- [ ] `apps/one-page/smoke.js` and the checks in `README.md` pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261221 by owner

The owner saw the private preview and wrote "Yes, build it". That accepts the build. It does not accept a merge, a publish or a change to saved data.
