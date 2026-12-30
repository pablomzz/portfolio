# Review: AI Adoption Signals, a page of AI news

Read on 30 December 2026, at commit f1ecb9e, against `main`. The change is critical: it touches `ops/projects.json` and the rules of the ratings database.

**Who read it:** one agent of Claude with a fresh context, which did not write the change. It read the diff, ran the checks and both builds, asked its own questions to a real Postgres, ran the page in a stand-in for the browser, and opened 6 of the 26 sources. No person has read it, and nobody has looked at a phone.

**What it did not read:** the fixes below, the fourth card of the first slide and its "New" stamp. They came after this reading.

## Important findings
| Finding | What became of it |
|---|---|
| Three consulting firms and one more were marked as surveys, against the page's own rule on sellers | Fixed in `source/news.json`, with the count in `cases.json` |
| The like and the comment did not say what is saved | Fixed: the page says it once, above the stories (`apps/reviews/reviews.js`) |
| No test pressed the like or sent a comment | Added to `apps/site/smoke.js`. It needs a browser, so CI runs it first |
| The job that counts the comments that wait asked one project only. This gap is older than the change | Fixed in `.github/workflows/reviews-awake.yml`: it asks every project with ratings |
| One on the daily limits of the database | Not changed. The owner decides the number, and has the details |

## Smaller findings
- Fixed: a field that the page does not know now stops the build, with a case in `data-test.js`.
- Fixed in part: one on the limits of the database, with questions in `apps/reviews/test.js`. The owner has the details.
- Fixed: an emptied comment box no longer gets the old words back, and a deleted comment no longer says "review".
- Fixed: the second group says "Earlier, in the last 30 days", and one summary now says what its headline says.
- Fixed: the plan lists the files that it did not name.

## What was tried and held
- The shape of the ids, the rights of a visitor in the database, escaping of titles and comments, and the content policy of the site.
- A double tap on the like, taking it back, a refused link and a lost connection.
- A shared link to the oldest story, and damaged addresses.
- No private data of the owner in the diff.

## Not read and not tried
A real browser, a real phone, a screen reader, the real database, and 20 of the sources.

Findings: important=5 nit=8 (nits shown: 5)
