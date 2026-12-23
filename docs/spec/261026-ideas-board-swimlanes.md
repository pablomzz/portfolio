# Spec: the Ideas board as swim lanes

## Intent
`docs/intent/261026-ideas-board-swimlanes.md`. Its Status is Proposed until the owner accepts it.

## Requirements
1. The seven stages (Idea, Plan, Design, Build, Test, Deploy, Maintain) are lanes, one under another, in that order. Each lane spans the full width of the board.
2. Each lane heading shows the stage name, its count, its one-line description and its playbook link, as the column heading does now.
3. Inside a lane, cards run left to right and do not wrap. The card with the highest `order` is first. A lane scrolls sideways when its cards do not fit.
4. The Add form stays at the start of the Idea lane.
5. Parked and Dropped stay below the lanes, as collapsed `details` lists, sorted as now.
6. Card content, the move select, edit, drop and restore behave as they do now. Stored `col` and `order` values are not changed.
7. On a phone width, each lane keeps its heading above its cards, and the cards scroll sideways inside the lane.
8. Colours come from the `--ds-*` tokens, as in the accepted pipeline spec. Light and dark themes both work.
9. Every text is escaped with `esc()` or the `html` tagged template. Every new label is plain English with no contractions.

## Design
- `src/app/20g-backlog.js`:
  - `bkBoardHTML()` renders the lanes in one stack. It keeps the stage order from `BK_STAGES` and then the Parked and Dropped lists.
  - Each lane is a `section.bk-lane` with `data-bk-stage`. It holds the heading from `bkStageHead(c)` and a `div.bk-lane-cards` row.
  - Cards in a lane are sorted by `order` descending. Parked and Dropped keep the ascending sort they have now.
  - `bkAddHTML()` stays in the Idea lane.
  - No function is removed. `bkBoardHTML()` is the only caller of the column markup, so the old `bk-cols` and `bk-col` names are removed from it.
- `src/style1.css`:
  - `.bk-lane` is a block with a sunken background, a border and a gap. `.bk-lane-cards` is a row with `display:flex`, `gap`, `overflow-x:auto` and `flex-wrap:nowrap`. Each card keeps a fixed width (about 272px) with `flex:0 0 272px`.
  - The `.bk-col*` rules are replaced by the `.bk-lane*` rules. The `.src-col` rules used by the Event sources board are not changed.

## Policies applied
Skills: none
Prompt: none

- Brand: the `--ds-*` tokens the page already defines.
- Security: the board stays owner-only. Links keep `rel="noopener"`.
- UX: touch and keyboard work through the existing select. Horizontal scrolling works by touch on each lane.
- Content: plain English, no contractions, sentences of 25 words or fewer.

## Flagged concerns
- The Event sources board shares `.src-col` and `.src-board-box`. The lane rules must not touch those names.
- `tests/backlog-board-verify.js` asserts the column layout and the `bk-col` selector. It has to change. That edit is gated: one owner approval for each edit to a suite in `tests/`.
- `tests/drop-tag-verify.js` may assert the column count. Check it before the edit.
- The change alters the owner board's pixels, so the guard report for the board views will show it. That is expected.

## Out of scope
- Any change to the stored `col` values, the migration or the database rules.
- A drag-and-drop move. The select stays.
- Any change to the Event sources board or to any coach-facing view.

## Status
Proposed
