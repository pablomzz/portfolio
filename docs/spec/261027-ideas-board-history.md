# Spec: the Ideas board shows each idea's history

## Intent
`docs/intent/261027-ideas-board-history.md` (Accepted 261027 by owner). This spec names the same intent as its plan.

## Requirements
1. The board shows the four latest ideas as columns. An idea is latest when it was added recently. Parked and Dropped ideas take no column.
2. The seven stages (Idea, Plan, Design, Build, Test, Deploy, Maintain) are rows, from top to bottom. The row names stay as they are, each with its playbook link.
3. Each cell (one column and one row) shows the idea's narrative for that stage and the artifact link for that stage. A stage the idea has not reached shows "not reached" in place of a link.
4. The stage where the idea is now is marked in its column header.
5. Each column header shows the idea title, size, source, its version, and a move select with the seven stages. The move select keeps Parked and Dropped as options.
6. The Parked and Dropped lists below the board are removed. Dropping an idea still works from its column header. Nothing is deleted.
7. Each stage has a narrative field, stored as `stages` on the card (an object keyed by stage id, each value up to 300 characters). The Edit form has one textarea per stage.
8. Existing cards need no migration. A card with no `stages` shows an empty narrative in each cell.
9. Every text is escaped with `esc()` or the `html` tagged template. Every new label is plain English with no contractions.
10. On a phone width, the four columns scroll sideways as one grid. The row labels stay visible at the left.

## Design
- `src/app/20g-backlog.js`:
  - `addedAt(r)` reads the number in the id: ids are `"b"+Date.now().toString(36)`, so `parseInt(id.slice(1),36)` is the add time. Fallback: `0`.
  - `bkLatest()` returns up to four cards, from the rows whose `col` is not `parked` or `dropped`, sorted by `addedAt` descending.
  - `toIdea` reads `stages`: for each stage id in `BK_STAGES`, `str(x.stages[id], 300)`. It sets `r.stages` to an object with those keys.
  - `bkBoardHTML()` renders a grid: a row-label column, then one column per card from `bkLatest()`. Each stage row is one `div.bk-row` with a label cell and one `article.bk-cell` per card.
  - `bkCardHTML` stays for the Edit form only; the column header and cells are new functions `bkColHead(r)` and `bkCellHTML(r, stage)`.
  - `bkSaveCard` writes `stages` with the other fields, through the existing `bkWrite`.
  - Parked and Dropped lists are removed from `bkBoardHTML`. `BK_PARKED` stays for the move select.
- `src/style1.css`: the `.bk-lanes` and `.bk-lane*` rules are replaced by `.bk-grid`, `.bk-row`, `.bk-cell` and `.bk-colhead` rules. The `.src-col` rules, used by the Event sources board, are not changed.

## Policies applied
Skills: none
Prompt: none

- Brand: the `--ds-*` tokens the page already defines.
- Security: the board stays owner-only. Links keep `rel="noopener"`. Narratives are escaped text, never HTML.
- UX: touch and keyboard work through the move select and the Edit form.
- Content: plain English, no contractions, sentences of 25 words or fewer.

## Flagged concerns
- A Parked or Dropped idea is not on the board, so it cannot be restored from the board. Restoring it is a database change until the owner asks for a view of them. The owner accepted this at Q3.
- `tests/backlog-board-verify.js` checks the lanes and the Parked list. It needs an owner approval for each edit.
- `tests/drop-tag-verify.js` checks the Dropped list and the restore button. It needs an owner approval for each edit.
- The board shows four columns; a card with a very long narrative grows its row.

## Out of scope
- A separate view of Parked and Dropped ideas.
- Any change to stored `col`, `order` or `ref`.
- Any change to the Event sources board or a coach-facing view.

## Status
Accepted 261027 by owner
