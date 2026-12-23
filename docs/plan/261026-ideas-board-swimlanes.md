# Plan: the Ideas board as swim lanes

## Intent
`docs/intent/261026-ideas-board-swimlanes.md` (Proposed; the owner accepts it before the first source edit).

## Spec
`docs/spec/261026-ideas-board-swimlanes.md`. Its `## Intent` names the same intent as this plan.

Skills: none
Prompt: none

## Files to change, in order
0. `docs/intent/261026-ideas-board-swimlanes.md` and `docs/spec/261026-ideas-board-swimlanes.md`: committed (done), then this plan.
1. Owner accepts the intent (its Status line becomes `Accepted 261026 by owner`). No source edit before that.
2. `src/app/20g-backlog.js`: `bkBoardHTML()` renders seven `section.bk-lane` blocks with a `div.bk-lane-cards` row each. Cards sort by `order` descending in a lane. `bkStageHead` keeps its heading. Run `npm run lint:src` after the edit.
3. `src/style1.css`: the `.bk-lane*` rules replace the `.bk-col*` rules. The `.src-col` rules stay as they are. Check that the Event sources rules are unchanged with `git diff`.
4. `tests/backlog-board-verify.js` and `tests/drop-tag-verify.js` (if it asserts the layout): updated to lanes. **Gated: one owner approval for each edit.**
5. Build and compare: `node build.js dummy.html` prints `(5 packs checked)`. `cmp` the new page with the page built from `origin/main` to see only the board bytes change.

## Risk and the test that covers it
- Risk 1: the newest card is not first in a lane. Test: the board suite reads the card order in a lane after a move, and expects the highest `order` first.
- Risk 2: a lane scrolls the page sideways. Test: the board suite at phone width checks that the page width does not grow past the viewport.
- Risk 3: the Event sources board changes colour or layout. Test: the Event sources suite runs; its rules are not edited.
- Risk 4: a lane breaks the keyboard move. Test: the board suite moves a card with the select by keyboard, then checks its lane.
- Removed callers: the `bk-cols` and `bk-col` markup and rules. Test: `npm run lint:src` (zero errors, zero warnings) after the removal, and a search for `bk-col` in `src/` and `tests/` that finds only the Event sources names.

## Not in this change
Version bump, Version history entry, artifact publish, guard baseline, and the `docs/backlog/backlog.json` export. A release is needed before the live page shows the lanes.

## How we will know
- Leading measure (read during the change): the board suite passes with the lanes; the build prints `(5 packs checked)`; `npm run check` and `npm run lint` pass.
- Lagging measure (read after the release): the owner's view of the board matches the intent's Done-when list.

## Status
Proposed
