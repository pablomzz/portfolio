# Review: ratings for Vaivén, on a site of its own

Read on 28 December 2026, before the pull request and before anything was public.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It ran both tests, tried the rules on a local Postgres and the page in Chromium. No person has read it. The repairs were made and tested by the session that wrote the change, and nobody read those again.

## Important findings
| Finding | What became of it |
|---|---|
| Four on the limits and on the approval of a comment | Fixed in `setup.sql`, each with a line in `test.sql`. The owner has the details |
| A second tab wrote over the key of a visitor, who then could not delete their review | Fixed: each change starts from what is saved at that moment. The site test has two tabs |
| "Until the next day" was not true when nobody wrote | Fixed: a read deletes the old marks too, and a scheduled job reads three times a day |
| The author of a hidden review heard that the comment shows | Fixed: the answer names four states. The author can still delete a hidden review and start again, and the README says so |
| The test on the real database would fail for a reason of its own | Fixed: it sends made-up addresses in the headers that a visitor can write, and finds the limit by itself |
| No workflow ran the test of the site | Fixed: `ci.yml` and `site.yml` run it |

## Small findings
- Fixed: the focus after a comment, a line that says "sending", the last of two taps, damaged storage, a very long text, and the month in the test.
- Not changed: a run of the live test leaves one rating for some seconds. A visitor who rates the same tool in those seconds makes the test fail, and a second run is enough.

## Not read and not tried
The real database, GitHub Pages and a real phone.

Findings: important=9 nit=6
