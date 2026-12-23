# Spec: the Ideas board as the article's pipeline

## Intent
`docs/intent/261026-ideas-board-pipeline.md`. Its Status is Accepted 261027 by owner.

## Requirements
1. The board's colours and surfaces come from the page's Atlassian tokens (`--ds-*`), in light and dark themes. The `--tr-*` tokens that the Ideas board used are no longer read by its rules.
2. The stage columns are Idea, Plan, Design, Build, Test, Deploy and Maintain, in that order. Parked and Dropped sit below the columns in collapsed lists.
3. Each stage column names its stage, one line of the article for it, and links to its playbook page (`docs/playbook/01-plan.md` to `06-maintain.md`) on GitHub.
4. A card has a `ref`: the short name of its intent file (for example `261026-ideas-board-pipeline`). The Edit form has a Ref field.
5. A card shows the artifacts of the stages it has reached. The four repo artifacts come from the ref: intent (`docs/intent/<ref>.md`), spec (`docs/spec/<ref>.md`), plan (`docs/plan/<ref>.md`) and incident (`docs/incidents/<ref>.md`). Each one that exists links to its file on GitHub. The stage Build also shows the PR number when the card has one (field `pr`). A missing file shows as not reached.
6. Existing cards are read as before, with no database write. A stored column maps on read: `inbox` to `idea`, `ready` to `build`, `done` to `maintain`, `parked` and `dropped` unchanged. Any other value is `idea`. A write uses the new names.
7. Moving a card is still a select, so touch and keyboard work. The select lists the seven stages, Parked and Dropped.
8. The list of repo files is built into the page at build time from `docs/intent`, `docs/spec`, `docs/plan` and `docs/incidents`. The page never reads the repo at run time.
9. Every text is escaped, as the `html` tagged template and `esc()` do now. Every new label is plain English with no contractions.

## Design
- `tools/assemble.js`: `packScripts()` also emits a generated data file `06-repo-docs.js` that defines `REPO_DOCS = {intent:[...], spec:[...], plan:[...], incident:[...]}`, the file names without `.md`. It follows the existing pattern for pack JSON. The list is sorted.
- `src/app/20g-backlog.js`:
  - `BK_STAGES`: the seven stage ids, names and playbook file names. `BK_LEGACY` maps the four old column names.
  - `toIdea` reads `col` through `BK_LEGACY` and adds `ref` (string, 40 characters) and `pr` (string, 10 characters).
  - `bkArtifacts(r)` returns the list of artifacts for a ref: for each of intent, spec, plan, incident, `{kind, label, href, reached}`. `href` is a GitHub URL on `main`. `reached` is true when the name is in `REPO_DOCS`.
  - `bkCardHTML` shows the artifacts as small chips in the card. A reached artifact is a link; an unreached one is plain text, marked "not reached".
  - `bkBoardHTML` renders the seven stage columns, then one collapsed `details` for Parked and one for Dropped. Done is no longer a list; its cards are Maintain cards.
  - `bkAddHTML` keeps the add form in the Idea column.
- `src/style1.css`: the `.bk-*` rules use the `--ds-*` tokens; the `--tr-*` tokens stay for the Event sources board, which shares `.src-col`. The `.bk-size-*` labels use the existing `--lb-*` tokens.
- The stage columns use the `.bk-col` layout that exists now: a horizontal row that scrolls.

## Policies applied
Skills: none
Prompt: none

- Brand: the Atlassian tokens the page already defines.
- Security: the board stays owner-only; the rule that hides it from others is unchanged. Links open with `rel="noopener"`.
- Content: plain English, no contractions, sentences of 25 words or fewer.
- Byte rule: this change alters the page on purpose. The generated file changes with every doc added.

## Flagged concerns
- The Event sources board shares `.src-col` and `.src-board-box` with the Ideas board. Those rules keep their `--tr-*` values, so the Event sources board does not change.
- The suite `tests/backlog-board-verify.js` checks the old columns. It has to change, and that edit is gated: one owner approval for each edit.
- `docs/backlog/backlog.json` is an export by hand. It does not gain the new fields in this change.

## Out of scope
- A migration that rewrites the stored `col` values.
- A new suite for the stage board. The existing suite is updated for it.
- Any card for the owner's own Field, Settings or other boards.

## Status
Accepted 261027 by owner
