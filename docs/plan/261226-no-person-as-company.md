# Plan: no private person's name as a company on the job board

## Intent
none: no page changes, only which roles the public files hold. The owner asked on 26 December 2026 to take the names of people who post under their own name off the public board, and to keep them off in later refreshes.

## Spec
Written here, because the change is small:
1. On some job sites a person can post with an own account, and the site then shows that person's name as the company. The public files leave out such a role, as they already leave out a post by a private person. Taking away only the name would not be enough: the link of the role often has the name in it.
2. A name counts as a person's when each site that shows the role is one where a person can post, or no site is named, and the name is a given name with one to three more words, or a surname in capitals with the given name behind it. A title before the name and a line of work after it do not change that. A word such as "Group" or "Consultora" makes it a firm.
3. A role that is also on a company's own board stays, whatever the name.
4. An account name, such as "@example", is no company name. A company entry that no role uses leaves when it looks like a person's name.
5. `publish-set.js` says how many roles it left out for this reason, and shows the names only on the screen of the one who runs it. `problems()` asks the same rule again, so the publish stops when the cleaning missed a name that the rule knows.
6. A firm with its owner's name and a word such as "Consultora" stays. A given name that is not in the list gets through: the list is a help and not a promise.

- Security: fewer names of people in public files. No real name is in the code, the tests or this plan; the list has given names only.
- Content: plain English.

Skills: none
Prompt: none

## Files to change, in order
1. `apps/one-page/person-name.js`: the rule, with its own test.
2. `apps/one-page/public-data.js`: the cleaning and the check use it, with new cases that fail first.
3. `refresh/jobs/publish-set.js`: the count.
4. `package.json`: `check:public` runs the new test.
5. `docs/reviews/261226-no-person-as-company.md`: the review.

## Risk and the test that covers it
- Risk: a real company with a person's name leaves the board. Test: made-up firms, well-known brands and a role on a company's own board stay. Before the merge, the whole public file is run through the rule and each name that it finds is read by a person or a session.
- Risk: the reader's own part changes. Test: `owner-data.js --self-test` and `fields-check.js`.
- Removed callers: none.

## Not in this change
Version bump, Version history entry and visual baseline: none. The job files are published after the merge.

## How we will know
- Leading measure (read during the change): the new cases fail before the change and pass after it.
- Lagging measure (read after the change lands): the next refresh ends with "nothing personal in public/" and says how many roles it left out.

## Status
Proposed
