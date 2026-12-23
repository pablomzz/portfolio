# Intent: align reading-row checkboxes with the checklists

Author: Pablo
Date: 261026

## Problem
On the Today and Path tabs, the reading rows (for example the FND-03 items) show a checkbox that starts 4px left of the checkboxes in the checklists above and below them. A coach sees the two kinds of box as misaligned. This applies to every card.

## Outcome
Each reading row's checkbox starts at the same left edge as the checklist checkboxes on the same screen, at desktop and phone widths. Nothing else on the screen moves.

## Who and what it touches
- Users: coaches working alone, on any card
- Cards and screens: Today and Path, every card
- Data or packs: none
- Build, scripts or release steps: none; one CSS rule in `src/style1.css` (`.rl`)

## Constraints
- No text, copy or behaviour changes.
- The page source stays compact; only the `.rl` padding changes.
- The change ships through a release, like any other change to the page.

## Open questions
- On touch phones the reading-row checkbox is 24px and the checklist checkbox is 20px. Should they match in size? Not decided here; the change does not touch it.

## Done when
- [ ] On Today and Path, at 1280px and 390px, the reading-row checkbox left edge equals the checklist checkbox left edge.
- [ ] The checks in `README.md` pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261026 by owner, PR #40
