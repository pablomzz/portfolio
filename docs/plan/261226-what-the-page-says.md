# Plan: the portfolio says more about itself, and the job board says less about others

## Intent
`docs/intent/261226-what-the-page-says.md`

## Spec
Written here, because each part is small:
1. The public job files hold no role that was seen only on LinkedIn. A role that was also seen in another place stays.
2. The public job files hold no rating of a company from Glassdoor and no "AI maturity". The job board does not show either one, also with a file of a person's own.
3. The texts of the postings hold no link to a private person's profile or post.
4. The companies where the owner works or worked have no news and no rating in the public files.
5. `problems()` in `apps/one-page/public-data.js` names each of these, so `refresh/jobs/publish-set.js` stops a refresh that brings one back.
6. The gate asks before a publish to any page that exists, with each tool that can change one. It also asks before a delete. A new page is private, so it passes.
7. The view `#mistakes` says what the AI got wrong here, in both languages. Each fact has a link to its record. The build stops when a record is missing or a sentence has more than 25 words.
8. The view says what it leaves out.
9. A refresh does not change the day when the news of the companies was checked.
10. The view about Pablo has one paragraph on what happens with the data of a visitor. The foot of the front page links to it.
11. The foot of the front page links to `THIRD-PARTY.md`, as "Licences and credits".
12. The Reinvention Kit does not ask for the profile of a visitor, and it has no rule for the collection `cohort`.
13. The footer of the Roleplay Academy has the notices of Wizards of the Coast and of Chaosium, word for word. They stay in English in both languages, with one line in Spanish that introduces them.

- Content: plain English. Spanish has "vos" and names no gender.
- UX: WCAG 2.2, levels A and AA, and `apps/portfolio/STUDIO.md`.

Skills: none
Prompt: the choice of the owner on 26 December, named in the intent

## Files to change, in order
1. `apps/one-page/public-data.js`, `apps/job-funnel/cases.json`: the tests of the job files and of the board.
2. `apps/one-page/public-data.js`, `apps/job-funnel/site/index.html`, `apps/job-funnel/site/compass.js`, `apps/job-funnel/sample/companies.json`, `apps/languages/texts/job-funnel.es.json`, `refresh/jobs.md`, `refresh/jobs/publish-set.js`, `refresh/jobs/merge.py`, `refresh/jobs/test_refresh.py`: the job board and its refresh.
3. `tools/check-hook-gate.js`, `tools/check-settings.js`, `evals/cases/publish-other-page-asks.json`, `evals/cases/publish-new-page-silent.json`: the tests of the gate.
4. `tools/hook-gate.js`, `.claude/settings.json`, `docs/playbook/03-build.md`, `docs/playbook/05-deploy.md`, `docs/playbook/examples/managed-settings.json`: the gate.
5. `apps/portfolio/smoke.js`, `apps/roleplay-academy/cases.json`: the tests of the pages.
6. `apps/portfolio/mistakes.json`, `apps/portfolio/mistakes.js`, `apps/portfolio/about.json`, `apps/portfolio/about.js`, `apps/portfolio/build.js`, `apps/portfolio/page.html`, `apps/portfolio/README.md`: the front page.
7. `apps/projects.json`, `apps/roleplay-academy/site/index.html`, `apps/roleplay-academy/README.md`, `apps/languages/texts/roleplay-academy.es.json`, `THIRD-PARTY.md`: the permission and the notices.
8. `docs/project/loop-learnings.md`, `docs/reviews/261226-what-the-page-says.md`, `docs/intent/261226-what-the-page-says.md`: the records.

## Risk and the test that covers it
- Risk: the next refresh brings the old roles or ratings back. Test: the self-test of `apps/one-page/public-data.js`, and `refresh/jobs/publish-set.js` on the output.
- Risk: the gate stays quiet on a tool with a new name. Test: `tools/check-hook-gate.js` has a made-up name, and the gate asks.
- Risk: the board says "none found" about a company that was not looked up. Test: a case in `apps/job-funnel/cases.json`.
- Risk: a fact on the new view says more than its record. A reader with a fresh context compares each one.
- Removed callers: `cosig` and `AIL` in the job board. Test: `check:cases` and the browser tests.

## Not in this change
Version bump, Version history entry and visual baseline: none. The publish of the portfolio, of the job files and of the Job Funnel waits for the owner.

## How we will know
- Leading measure (read during the change): the new tests are red before the change and hold after it.
- Lagging measure (read after the change lands): the refresh of the next Monday publishes with no manual repair.

## Status
Proposed
