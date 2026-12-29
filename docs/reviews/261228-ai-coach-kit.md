# Review: the Reinvention Kit is called AI Coach Kit

A reader with a fresh context read the whole branch on 28 December 2026, against `REVIEW.md` and the plan. It ran the checks without a browser, and it did not see what the writer thinks of the change.

| Finding | What became of it |
|---|---|
| Important: the two pages of the kit without the new `inside.js` look for the saved work in the wrong place, and the kit looks empty | Fixed in the `release` skill and in the plan: `inside.js` goes with the pages |
| Important: between the merge and the publish on claude.ai, the links of the site miss the kit | Fixed in the plan: the claude.ai page goes first, then the table of visits, then the merge |
| The old short address of the site, `reinvention-kit/`, disappears | Fixed in `apps/site/build.js`: it still leads to the kit |
| `visits.sql` leaves two kits in the live table | Fixed: the visits go to the new id, and the old row leaves |
| The page at the old address does not say the old name | Fixed in `apps/portfolio/moved/build.js` |
| Three nits in the release steps and the project docs | Fixed |

It found no reader or writer of the saved work that uses the wrong id.

Findings: important=2 nit=3
