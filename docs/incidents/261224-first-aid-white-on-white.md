# Incident: the first aid steps were white on near-white

## What happened
- Live tag: none. The live portfolio, version of 24 December 2026.
- Time: 24 December 2026, 11:44 in Córdoba, for the version that was read. An earlier publish of that morning could have it too.
- What a person saw: in light mode, the button "I am in an emergency now" opened its first type, a person in danger or hurt. Its steps for the chest compressions and for a bleeding had a contrast of 1.08. The four phone numbers above them could be read. The own page of the guide was right, because it had the older panel.

## Times
- Detected: 2026-12-24T16:33Z
- Fix live: 2026-12-24T17:29Z
- Signal went to: the owner's chat, in a report with the repair

## Detected by
A session that used the published files as thirty visitors, and opened the panel as a neighbour in an emergency.

## Rollback
- Tag after the rollback: none. The repair goes forward, because the older panel had fewer steps.
- Checked by reading the url: the published files were read back on 24 December, and their sums are the ones of the tested build. Nobody has pressed the button on the live page yet.

## Cause
The commit `d8ca831` gave the list the class `alt`, to take its numbers away. The same style sheet gives `alt` a light ground, for a band of the page. The words of the panel are white. The accessibility check reads each page as it opens, and the case for the panel read its text and not its colours.

The same report found that Claude was off inside each project. That has the same root: a test that is kinder than the real page. It is in the loop entry.

## Loop entry
"261224: thirty visitors, and what a page at rest does not show"

## Test or eval added
`apps/quality-smoke.js`: "the steps of each type of emergency can be read, in light and in dark". It opens the seven types in both languages, and was red before the repair. `evals/cases/survival-panel-colours-found.json` asks the same of the style sheet with no browser.

## Status
Closed. The portfolio was published from the branch `claude/thirty-perspectives` after the owner asked for it.
