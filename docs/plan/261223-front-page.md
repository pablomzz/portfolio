# Plan: a front page with all ten projects

## Intent
`docs/intent/261223-portfolio-first.md`

## Spec
none: a change of documents. The front page has one line about the owner, the ten projects with a picture, one line and a link, and then how it is built. Its links open without an account, or lead to the code. The long manual keeps its words and moves to two files: the kit's part to the kit's folder, and the part for the whole repository to `docs/building.md`.

Skills: none
Prompt: none

## Files to change, in order
1. `apps/kit/README.md`, `docs/building.md`: the manual, in two parts.
2. `README.md`: the front page.
3. `CLAUDE.md`, `CONTRIBUTING.md`, `REVIEW.md`, `apps/README.md`, `.claude/**`, `docs/playbook/*`, `docs/project/README.md`, `ops/risk.json`, `tools/hook-gate.js` (the words of its question): where the manual is now.
4. `tools/scores.js`, `tools/pack-source.sh`: the kit has its own README, and the bundle keeps the manual.
5. `apps/survival-kit/README.md`, `apps/survival-kit/live.json`, `docs/project/version-log.md`: the public pages have had the corrected texts since 23 December.

## Risk and the test that covers it
- Risk: a file or a session looks for a step in the old place. Test: a script reads each relative link in every Markdown file, and `npm run check:playbook` and `npm run check:config` read the names of files.
- Risk: a link on the front page opens for nobody but the owner. Test: only the four pages that are public have the word "Open".
- Removed callers: none

## Not in this change
Version bump, Version history entry, artifact publish and visual baseline: none.

## How we will know
- Leading measure: every link on the front page opens without an account.
- Lagging measure: none.

## Status
Proposed
