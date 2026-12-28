# Review: a map of what is on in Córdoba

Read on 28 December 2026, before the first push.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It ran the fast checks, moved the clock of the page, and gave the build wrong data on purpose. No person has read it. The repairs were made and tested by the session that wrote the change, and nobody read those again.

## Important findings
| Finding | What became of it |
|---|---|
| A note about how the project was prepared did not belong in a public repository | Fixed: it is out |
| Public holidays were ignored: on 1 January the agenda showed museums as open | Fixed: the agenda warns on each holiday, and no route goes out |
| The first weekly refresh would have broken the cases, because they used the activities of the week | Fixed: the rules have data of their own, and the browser test takes the first route that goes out |
| A route with no last day never ended | Fixed: it ends 35 days after the oldest reading of its stops |
| A route could get to its activity after the start | Fixed: such a route does not go out, and a case asks each route for a day |

## Smaller findings
- Fixed: the build let through an address that is a script, a colour that closes its attribute, a stop with no minutes, and hours that end before they start. The refresh turns pages of others into this data, so the build is strict about it.
- Fixed: the step for Instagram says what the run may not do there. Two accounts that looked like the ones of private people are out.
- Fixed: a museum stayed in the list of today after it closed. At midnight an open page lost the day that the person had chosen.
- Not changed: an activity that ends stays on an open page until the next touch.
- For the release: `apps/reviews/visits.sql` has one new name. Until the owner runs it on the live database, visits to this project are not counted.

## Not read and not tried
The real database, GitHub Pages, the live claude.ai page, Safari, a screen reader and a real phone.

Findings: important=5 nit=3
