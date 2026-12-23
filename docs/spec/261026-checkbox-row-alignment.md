# Spec: align reading-row checkboxes with the checklists

## Intent
`docs/intent/261026-checkbox-row-alignment.md`. Its Status must be Accepted.

## Requirements
1. A reading row's checkbox (`li.rl > input.done-box`) starts at the same left edge as a checklist checkbox (`.checks input`) on Today and Path.
2. The change touches only the reading row's padding and the touch sizes of the checklist boxes. Text moves with the boxes, and nothing else moves.
3. The same holds at 1280px and at 390px.

## Design
- `src/style1.css`, the `.rl` rule: padding changes from `var(--s-50) 0` to `var(--s-50)`. This matches `.checks label` (`padding:var(--s-50)`), so both kinds of row start their content at the same x.
- Requirement 1 is checked by a headless-browser measurement of the left edge of both kinds of checkbox, on Today and Path, at both widths. Before the change the reading-row box was 4px left of the checklist box.
- Touch sizes: `.checks input[type=checkbox]` gets 24px in the `(max-width:600px),(pointer:coarse)` block and 24px in the `(pointer:coarse)` rule that held 20px; both kinds share the `margin-top:-2px` the done boxes already use.
- Requirement 2 is checked by reading the diff, and by the measurement at 1280px and in a touch emulation at 390px.

## Policies applied
Skills: none
Prompt: none

Plain English: the change adds no copy. The page stays compact and is not reformatted.

## Flagged concerns
- Touch sizes: the owner asked for matching sizes on phones. Both kinds are now 24px at 600px and under, or on a coarse pointer (the tap-target size the file already used for done boxes). Checklist boxes grow from 20px to 24px on touch screens; desktop stays 16px.

## Out of scope
- Any other row, list or tab.
- A committed browser test. The test directory is gated by the owner.

## Status
Accepted 261026 by owner
