# Review: count the visits of the site

Read on 28 December 2026, before the pull request.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It tried the rules on a local Postgres with many callers at once, and the page in Chromium. No person has read it. The repairs were made and tested by the session that wrote the change, and nobody read those again.

## Important findings
| Finding | What became of it |
|---|---|
| One on the limits, in the new function and in two of the reviews | Fixed in `setup.sql` and `visits.sql`, with a line in each test. The owner has the details |
| The text on saved data promised more than is true: when the mark goes, who gets the call, and that nobody counts twice | Fixed in both languages |

## Small findings
- Fixed: two ways to write an address that opened a project and did not count it, the size of the number at the foot, a phone brand that the filter took for a robot, and the README on what one visit is.
- Not changed: a tab that stays open for days counts its first day only. A visit in the second when a day ends can be lost.

## Not read and not tried
Safari, Firefox and a real phone. The real database was tried after this reading, with `http-test.mjs`.

Findings: important=2 nit=6
