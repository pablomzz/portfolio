# Plan: a project selector on both pages

## Intent
`docs/intent/261221-project-selector.md`

## Spec
Written here, because the change is small:
1. A thin row at the top of each page lists both projects, in the same order: Reinvention Kit, Job Funnel.
2. The current project is plain text with `aria-current="page"`. The other one is a link that opens in a new tab, because a claude.ai page cannot replace itself with another page.
3. The row scrolls away with the page. The kit's top bar keeps its height, and nothing else moves when a reader scrolls.
4. The row fits a phone 320 pixels wide with no sideways scroll. Each target is at least 24 pixels high, and 32 on a touch screen.
5. The row uses the colours of each page, so it follows light and dark mode.
6. `apps/projects.json` lists the projects. A check fails when a page's row does not match it.

- Content: the name "Job Funnel" is the only job-search wording in the kit.
- Security: the links are fixed https addresses with `rel="noopener noreferrer"`. No script is added.

Skills: none
Prompt: "Everyone", in answer to who should see the project selector in the kit.

## Files to change, in order
1. `apps/projects.json`, `tools/check-projects.js`, `apps/projects-smoke.js`, `package.json` and `.github/workflows/ci.yml`: the check and the browser test. The check fails first, in its own commit.
2. `src/shell.html` and `src/style1.css`: the row in the kit.
3. `apps/job-funnel/site/index.html`: the row in the Job Funnel.
4. `README.md`, `CONTRIBUTING.md` and `REVIEW.md`: the selector, and the exception for the project name.
5. `docs/project/loop-learnings.md`: a loop entry.

## Risk and the test that covers it
- Risk: the row breaks the header on a phone or moves the sticky bars. Test: `apps/projects-smoke.js` opens both pages at three widths. The full suites check the kit's header.
- Risk: the two rows drift apart, or a link is wrong. Test: `tools/check-projects.js`.
- Removed callers: none.

## Not in this change
No version bump, Version history entry, artifact publish or visual baseline. The selector goes live only when the owner approves a kit release and a Job Funnel publish. Publish the two pages on the same day.

## How we will know
- Leading measure (read during the change): the check fails before the change and passes after it, and the full suites pass.
- Lagging measure (read after the change lands): the owner reaches each project from the other in one click.

## Status
Proposed
