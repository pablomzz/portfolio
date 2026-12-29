# Plan: a way back from claude.ai to the site

## Intent
none: a small change to how the two pages of the portfolio lead to each other. The owner asked for it on 2026-12-28: "I would like that the claude pages have a way to go back to the portfolio page. Also, if there is navigation between the projects, that when selecting a non-claude based page, it opens the corresponding portfolio page."

## Spec
Four projects need claude.ai, so the site (`apps/site/`) opens them there. The bar there led to the copy of the portfolio on claude.ai, and never back to the site.

- A link of the site to claude.ai carries a mark: `#site--coreuta`. claude.ai passes on only letters, digits and hyphens.
- With the mark, the bar of an open project has "Portfolio", which goes to the slide of that project on the site.
- With the mark, the list of projects opens a project that works on the site there, in a new tab. A project that needs claude.ai opens in place, and keeps the mark.
- A link inside a project to another project follows the same rule.
- The list is made of plain links then, not a `<select>`: claude.ai blocks `window.open` for most people, and a list cannot follow a link by itself.
- Without the mark nothing changes. A person who starts on claude.ai has their saved work in that copy, and the site cannot read it.

Skills: none
Prompt: the words of the owner above

## Files to change, in order
1. `apps/portfolio/smoke.js`, `apps/site/smoke.js`: the cases
2. `apps/portfolio/build.js`: the mark in the links of the site, and the address of the site in the page
3. `apps/portfolio/page.html`, `apps/portfolio/inside.js`: the bar, the list and the links
4. `apps/site/visits.js`: a marked link still counts for its project
5. `apps/portfolio/README.md`, `apps/site/README.md`

## Risk and the test that covers it
- Risk: a marked link counts as a visit to a project called "site"; a visitor who starts on claude.ai is sent away from their saved work; an old claude.ai page does not know the mark and shows its first slide.
- Test: `npm run test:portfolio` (with and without the mark) and `npm run test:site` (the link, the visit). The last risk has no test: publish the claude.ai page before the merge, because the merge publishes the site.
- Removed callers: none

## Not in this change
The publish of the claude.ai page. It waits for the owner, and comes before the merge.

## How we will know
- Leading measure (read during the change): the new cases fail before the change and pass after it.
- Lagging measure (read after the change lands): the owner goes from the site to a claude.ai project and back.

## Status
Proposed
