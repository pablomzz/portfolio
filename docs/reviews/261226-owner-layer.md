# Review: the part of the job board that only its owner sees

Read on 26 December 2026, before the pull request.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It worked in a copy, ran the board with made-up lists and the script with the real job files, and broke the code on purpose to see which tests notice. No person has read it. The repairs were made and tested by the session that wrote the change.

It found no way in the code by which another person asks for the owner's part, waits for it or gets something of it on the page.

## Important findings
| Finding | What became of it |
|---|---|
| The public files still named companies and places that only a role outside them has | Fixed: the cleaning takes them out, and the owner's documents bring those companies. A test in `apps/one-page/public-data.js` |
| The check of the live rule was a read of an empty collection, which proves nothing | Fixed: the steps in `refresh/jobs.md` try the rule with a made-up document first, also with a list and a query |
| An older version of the page could go live without the rule while the documents stay | Fixed: the steps say to delete the documents first |
| After a reload, the view of a visitor showed a role that the owner had saved | Fixed: the choice is kept with the ids to hide. A test in `apps/job-funnel/owner-check.js` |
| A star could move to a public role with the same name and another accent | Fixed: both lists compare names in the same way, and such a role shows once |
| A role in both lists, with something saved on it, said that it left the list | Fixed: it stays while something is saved on it |
| "Try again" took its own line away and lost the focus | Fixed: the line says that it loads, and the button stays |
| Five mistakes made on purpose did not turn a case red | Fixed: `apps/job-funnel/owner-check.js` runs the start of the page with a made-up account |
| A text said more than it needs | Fixed: it is shorter |

## Small findings
- Fixed: the script stops when an email address, a profile or a contact may be in the documents. A line of old code is gone. The README says what the button does not change.
- Not changed: the other views show such a role without the line "Only you see this". The panel that opens from them has it.
- Not changed: the title of the button "Starred" counts a star that is not in the visitor's list.

## Not read and not tried
claude.ai itself: how the rule works for another account. The steps before the data goes in try that. A browser: the tests on GitHub do that. The linter did not start on that computer.

Findings: important=9 nit=8
