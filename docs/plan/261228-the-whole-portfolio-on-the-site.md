# Plan: the whole portfolio on its own site

## Intent
docs/intent/261228-the-whole-portfolio-on-the-site.md

## Spec
none: `apps/site/README.md` has the rules, and `apps/site/smoke.js` a test for each one.

Skills: none
Prompt: "page should be for more than only vaiven, right?", and the address goes in a post on LinkedIn

## Files to change, in order
1. `apps/portfolio/`: the same page for two places. On the site, four projects lead to claude.ai
2. `apps/projects.json`: `account`, what a person cannot do without a Claude account
3. `apps/reviews/`: the box in five more projects, and their names in the three lists
4. `apps/site/`: the build with every project, the short addresses, the tags for a shared link, and the test
5. `.github/workflows/site.yml`: publish after a merge
6. `docs/intent/261228-the-whole-portfolio-on-the-site.md`, `docs/reviews/261228-the-whole-portfolio-on-the-site.md`, `docs/project/loop-learnings.md` and the READMEs

## Risk and the test that covers it
- Risk: a file of the job board, or a page that needs claude.ai, reaches the site.
- Test: `npm run test:site` reads the list of files and every text.
- Risk: the page on claude.ai changes.
- Test: `npm run test:portfolio`, and a comparison of its build before and after.
- Risk: a page still says that nothing leaves the browser, when a rating does.
- Test: the build of the site stops on those words.
- Removed callers: none

## Not in this change
The page on claude.ai, a way back from it, a bot check and a backup of the table.

## How we will know
- Leading measure (read during the change): the tests are green, and the owner tried the private version.
- Lagging measure (read after the change lands): ratings from people the owner does not know, 30 days after the post.

## Status
Proposed
