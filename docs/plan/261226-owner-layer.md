# Plan: the owner's part of the job board

## Intent
`docs/intent/261226-owner-layer.md`

## Spec
Written here, because each part is small:
1. The Job Funnel asks for one collection in the database, `owner`, with the rule read "owner" and write "owner". In the portfolio its name is `job-funnel-owner`.
2. The collection has one document `head`, with the ratings and the name of the newest set. The roles are in a few more documents, each far below the limit of 256 KiB.
3. The board asks for them only after claude.ai says that the person owns the page. For everyone else it asks nothing, waits for nothing and adds nothing to the page.
4. A role of the owner's part has the line "Only you see this" on its card and in its panel. So has a rating.
5. A line above the lists says how much only the owner sees. Its button changes to the board of a visitor, and back. The choice lasts until the tab closes. When the part does not load, the line says so and its button tries again.
6. In the board of a visitor there is no such role, no rating, and no saved role that says it left the list because of this choice.
7. A role that the public list also has shows once, as the public one. While the owner has a stage, a note or a date on the other one, that one stays too.
8. A role older than 120 days does not show.
9. `apps/one-page/owner-data.js` makes the documents from job files. It uses the same cleaning as the public files, so no private person is in them. It writes only outside this repository, and prints counts only.
10. The self-test fails when the rule is not in `apps/projects.json`. The script stops when a private person may be in the documents.
11. A refresh does not read, write or delete the collection.
12. The public files name no company, no place and no limit that only a role outside them has. The owner's documents bring those companies.

- Security: the rule of the database decides who reads. The question "is this the owner" on the page only saves a request.
- Content: plain English. Spanish has "vos" and names no gender.
- UX: the button is 24 pixels high or more, and the change of the list is said to a screen reader.

Skills: none
Prompt: the words of the owner on 26 December, named in the intent

## Files to change, in order
1. `apps/job-funnel/cases.json`, `apps/job-funnel/owner-check.js`, `apps/portfolio/smoke.js`, `package.json`: the tests.
2. `apps/projects.json`, `apps/one-page/public-data.js`, `apps/one-page/owner-data.js`, `apps/job-funnel/site/index.html`, `apps/languages/texts/job-funnel.es.json`: the rule, the script and the board.
3. `apps/job-funnel/CLAUDE.md`, `apps/job-funnel/README.md`, `ops/projects.json`, `refresh/jobs.md`: how it works, and how the data gets in.
4. `docs/project/loop-learnings.md`, `docs/reviews/261226-owner-layer.md`, `docs/intent/261226-owner-layer.md`: the records.

## Risk and the test that covers it
- Risk: another person reads the owner's part. Test: the self-test of `owner-data.js` looks for the rule. `apps/job-funnel/owner-check.js` and `apps/portfolio/smoke.js` open the board as a visitor and as a person with no account, and count the requests. After the publish, reads and lists as each lower role.
- Risk: the data goes in before the rule is live. Test: none in code. The steps in `refresh/jobs.md` start with a read of the live rule and a made-up document.
- Risk: a saved stage or a note goes away when the list changes. Test: a case in `apps/job-funnel/cases.json`.
- Removed callers: none.

## Not in this change
Version bump, Version history entry and visual baseline: none. The declaration, the publish and the load of the data each wait for the owner. The Job Funnel's own page does not get this change.

## How we will know
- Leading measure (read during the change): the new cases are red before the change and hold after it.
- Lagging measure (read after the change lands): the next weekly refresh leaves the collection as it was.

## Status
Proposed
