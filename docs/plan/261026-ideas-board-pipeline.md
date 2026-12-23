# Plan: the Ideas board as the article's pipeline

## Intent
`docs/intent/261026-ideas-board-pipeline.md` (Accepted 261027 by owner).

## Spec
`docs/spec/261026-ideas-board-pipeline.md`. Its `## Intent` names the same intent as this plan.

Skills: none
Prompt: none

## Files to change, in order
0. `docs/intent/261026-ideas-board-pipeline.md` and `docs/spec/261026-ideas-board-pipeline.md`: the intent (Accepted) and the spec, committed before the source.
1. `tools/assemble.js`: `packScripts()` emits the generated `06-repo-docs.js` (the file names in `docs/intent`, `docs/spec`, `docs/plan` and `docs/incidents`). Then `npm run build` shows the new page and `npm run lint:src` passes.
2. `src/app/20g-backlog.js`: stage columns, legacy mapping on read, the `ref` and `pr` fields, derived artifacts, parked and dropped submenus, the Ref field in the Edit form. The file is rewritten by function, keeping its save, move, drop, restore and add behaviour.
3. `src/style1.css`: the `.bk-*` rules move from `--tr-*` to `--ds-*`. The Event sources rules keep `--tr-*`. The `.bk-stage` rules are new.
4. `tests/backlog-board-verify.js` and `tests/drop-tag-verify.js`: the suites assert the old columns and the old count of move options. They are updated to the seven stages, the derived artifacts and the legacy mapping. **Gated: approved by the owner (261027), one approval for each edit.**
5. Release 237 files (the Version history line and bump, written by `release.sh`): `src/data/87-releases.js`, `src/data/00-meta.js`, `package.json` and `src/shell.html`. Then the records: `docs/project/version-log.md` and `docs/project/loop-learnings.md`.
6. `CLAUDE.md`: the Córdoba date rule. `tests/part-start-words-verify.js`: its Part 1 start is moved to 2099, so the date-dependent warning is always expected (owner approved, 261026).

## Risk and the test that covers it
- Risk 1: the derived list grows the page on every doc added. Test: the build prints `(5 packs checked)`; a doc with a new name appears in `REPO_DOCS` after a rebuild.
- Risk 2: an old card with `col: "done"` still shows as Done. Test: the existing suite's legacy check, now expecting `maintain`.
- Risk 3: a Ref with a slash or a script tag shows as text. Test: the existing escaping check, extended to `ref`.
- Risk 4: the Event sources board changes colour. Test: the Event sources suite runs; its pixels are not changed because its rules keep `--tr-*`.
- Risk 5: a card link opens in the same tab. Test: each artifact link has `target="_blank"` and `rel="noopener"`.
- Removed callers: the old `BK_COLS` constant and the Done column markup are removed. Test: `npm run lint:src` (zero errors, zero warnings) runs after each removal.

## Not in this change
Version bump, Version history entry, artifact publish, guard baseline, and `docs/backlog/backlog.json` export. The change needs a release before the live page shows it.

## How we will know
- Leading measure (read during the change): the board suite passes with the new columns, and the build prints `(5 packs checked)`.
- Lagging measure (read after the release): the owner's view of the board matches the intent's Done-when list.

## Status
Accepted 261027 by owner
