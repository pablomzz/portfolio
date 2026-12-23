# Plan: align reading-row checkboxes with the checklist boxes

## Intent
`docs/intent/261026-checkbox-row-alignment.md`. The change is in `src/style1.css`, which `tools/check-intent.js` treats as coach-facing, so the intent must be Accepted before merge.

## Spec
`docs/spec/261026-checkbox-row-alignment.md`. Its `## Intent` names the same intent as this plan.

Skills: none
Prompt: none

## Files to change, in order
1. `docs/intent/261026-checkbox-row-alignment.md` and `docs/spec/261026-checkbox-row-alignment.md`: added with this plan, Accepted by the owner before the CSS change.
2. `src/style1.css`, the `.rl` rule (line 317): its padding becomes `var(--s-50)` on all sides, the same padding as `.checks label` (line 236), so a reading row's checkbox starts at the same x as a checklist checkbox.
3. `src/style1.css`, the phone and coarse-pointer rules: checklist checkboxes go from 20px to 24px, to match the reading-row boxes.

## Risk and the test that covers it
- Risk: the reading rows' text moves 4px to the right, on the Today and Path tabs and wherever `.rl` appears. The rows' links and text still wrap at the same width minus 4px on each side. On phones (`pointer:coarse` or 600px and under) checklist boxes grow from 20px to 24px to match the 24px reading-row boxes. Desktop stays at 16px.
- Test: `none: no suite covers this`. The check is a measurement, run before and after the change in a headless browser: the left edge of each `li.rl > input.done-box` must equal the left edge of each `.checks` checkbox on the Today and Path tabs, at 1280px and 390px. Before the change: 268px against 272px on Path and 272px against 276px on Today at 1280px (4px off). After the change: equal. The measuring script is not committed, because a new file in `tests/` is gated.
- Removed callers: none. No function, class or name is removed.

## Not in this change
Version bump, Version history entry, artifact publish, and guard baseline. The change needs a release (and a publish) before the live artifact shows it. The loop entry follows at release time.

## How we will know
- Leading measure (read during the change): the left-edge measurement above, equal on every tab at both widths.
- Lagging measure (read after the change lands): the owner's screenshots of Today and Path match the checklist alignment.

## Status
Accepted 261026 by owner, PR #40
