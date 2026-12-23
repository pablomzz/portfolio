# Plan: the Ideas board shows each idea's history

## Intent
`docs/intent/261027-ideas-board-history.md` (Accepted 261027 by owner).

## Spec
`docs/spec/261027-ideas-board-history.md`. Its `## Intent` names the same intent as this plan.

Skills: none
Prompt: none

## Files to change, in order
0. The intent (accepted) and this spec and plan, each committed before the source (done for the intent; spec and plan are committed now).
1. `src/app/20g-backlog.js`: `addedAt`, `bkLatest`, the `stages` field in `toIdea` and `bkSaveCard`, `bkColHead` and `bkCellHTML`, the grid in `bkBoardHTML`. Remove the Parked and Dropped lists from the board. Run `npm run lint:src` after each removal.
2. `src/style1.css`: `.bk-grid`, `.bk-row`, `.bk-cell`, `.bk-colhead`. Remove the `.bk-lane*` and `.bk-lanes` rules. Check with `git diff` that `.src-col` is unchanged.
3. `tests/backlog-board-verify.js`: lanes become the grid; the Parked list check becomes a check that it is absent. **Gated: owner approval for each edit.**
4. `tests/drop-tag-verify.js`: the Dropped list and restore assertions become the column header's drop control. **Gated: owner approval for each edit.**
5. Build: `node build.js dummy.html` prints `(5 packs checked)`.

## Risk and the test that covers it
- Risk 1: a Parked or Dropped idea takes a column. Test: the board suite with five ideas, one dropped, shows four columns and no dropped one.
- Risk 2: the latest four are wrong. Test: the board suite with five ideas of known ids shows the newest four in order.
- Risk 3: a narrative shows HTML. Test: the board suite with `<img>` in a narrative shows it as text.
- Risk 4: an old card with no `stages` breaks the board. Test: the board suite with a card that has no `stages` renders empty cells.
- Risk 5: the Event sources board changes. Test: `solo-ideas-verify` and the Event sources suite still pass, since the `.src-col` rules are not edited.
- Removed callers: `bkLaneHTML`, the `.bk-lane*` markup and its rules, and the Parked/Dropped list code. Test: `npm run lint:src` (zero errors, zero warnings) after each removal, and a search for `bk-lane` in `src/` that finds nothing.

## Not in this change
Version bump, Version history entry, artifact publish, guard baseline, and the `docs/backlog/backlog.json` export. A release is needed before the live page shows the change.

## How we will know
- Leading measure (read during the change): the board suites pass with the grid, and the build prints `(5 packs checked)`.
- Lagging measure (read after the release): the owner's view of the board shows four idea columns, and each column reads down from origin to completion.

## Status
Accepted 261027 by owner
