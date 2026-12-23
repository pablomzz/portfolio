# Plan: one journey through the kit and the Job Funnel

## Intent
`docs/intent/261221-one-journey.md`

## Spec
Written here, because each part is small:
1. Each card has a short address: `#engineering-enabler`, `#atlassian-specialist`, `#field-consultant`, `#safety-assessor` and `#team-champion`. In the kit it opens the card's Path. In the Job Funnel it filters the board to the matching role families.
2. Careers in the kit links to the Job Funnel. With one card picked in the filter, the link goes to that card's roles.
3. Grow in the Job Funnel has one row with a link to each of the five plans.
4. `SIDE_CARDS` holds the code name of each card, and the Overview reads its names from there. This finishes the decision in `docs/intent/261024-card-jobs.md`.
5. The Team Champion card shows 36 weeks, 3 parts and 8 skills.
6. The Job Funnel's first form says what the page is, that roles are checked for people who can work from Argentina, and where data is saved.
7. A reader with their own profile and no CV sees "–" in place of the score, with "Not ranked yet: add your CV" as its label.
8. Both pages get a search description for claude.ai.

- Content: plain English. The name "Job Funnel" in the Careers link is an exception in `CONTRIBUTING.md` and `REVIEW.md`.
- Security: the links are fixed https addresses with `rel="noopener noreferrer"`. The page compares the address with a fixed list and never prints it.

Skills: none
Prompt: "Act as a professional reinventing themself using the repo. Provide feedback and improve both pages."

## Files to change, in order
1. `apps/journey-smoke.js`, `tools/check-projects.js`, `package.json`, `.github/workflows/ci.yml`, `tests/careers-verify.js` and `tests/side-filter-verify.js`: the tests. They fail first, in their own commit.
2. `src/data/89-side-quests.js`, `src/app/04o-overview.js`, `src/app/17b-careers.js`, `src/app/22-boot.js`, `src/shell.html` and `src/style1.css`: the kit.
3. `apps/job-funnel/site/index.html` and `apps/job-funnel/site/grow.html`: the Job Funnel.
4. `CONTRIBUTING.md`, `REVIEW.md`, `README.md` and `docs/project/loop-learnings.md`.

## Risk and the test that covers it
- Risk: a card address in one page has no match in the other. Test: `tools/check-projects.js` compares the three lists.
- Risk: the owner's board changes. Test: `apps/journey-smoke.js` opens the board with the owner's profile and reads the scores.
- Risk: a link changes the card of a reader and their progress looks lost. Test: `apps/journey-smoke.js` checks that the first card's data is still stored.
- Removed callers: none.

## Not in this change
No version bump, Version history entry, artifact publish or visual baseline. The release and the Job Funnel publish follow after the owner approves them. The daily kit refresh and the weekly job refresh are both switched off, and this change does not switch them on.

## How we will know
- Leading measure (read during the change): the new tests fail before the change and pass after it, and the full suites pass.
- Lagging measure (read after the change lands): the owner reaches the matching roles from a card, and the matching plan from Grow, in one click.

## Status
Proposed
