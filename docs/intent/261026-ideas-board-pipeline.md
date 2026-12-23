# Intent: the Ideas board as the article's pipeline

Author: Pablo
Date: 261027

## Problem
The Ideas board (Settings, owner only) shows the ideas as cards in four columns: Inbox, Ready to build, Done and Parked, with Dropped under them. It looks like a generic Trello board. It does not show how an idea moves through the stages of the AI-native SDLC article. It also does not show where this repo applies each stage. The owner wants to show the project as a practical example of the article.

## Outcome
- The board uses the Atlassian design tokens the page already defines, in the Trello layout (columns and cards), in light and dark themes.
- The columns follow the article's six stages, Plan, Design, Build, Test, Deploy and Maintain, in that order, with an Idea column before Plan and Parked and Dropped at the end.
- Each card shows the artifact of each stage it has reached, as the article names it (intent.md, spec.md, plan.md, the diff and its tests, the PR, the incident record). Each artifact links to the file or PR in this repo.
- Each stage column names its stage and links to its playbook page (`docs/playbook/01-plan.md` to `06-maintain.md`).
- Moving a card to a stage records that stage. The move stays a select, so it works by touch and by keyboard.

## Who and what it touches
- Users: the owner only (the board is owner-only; no coach sees it).
- Cards and screens: Settings > Ideas board, `src/app/20g-backlog.js` and its styles in `src/style1.css` (the `.bk-*` rules).
- Data or packs: the artifact database collection `backlog`. Each document gets a stage and artifact links; the existing columns need a mapping (see Open questions).
- Build, scripts or release steps: `docs/backlog/backlog.json` (the export) follows the same fields. A release is needed before the live page shows the change.

## Constraints
- Owner only: no coach-facing change. The rule that hides the board from everyone else stays as it is.
- The page source stays compact and is not reformatted. The byte-for-byte rule applies to every change not meant to alter the page.
- Plain English in every label and note, with no contractions, as in CONTRIBUTING.md.
- No secret or database key goes into a file.
- The board keeps working by touch and by keyboard. No drag-only action.

## Decisions (owner, 261027)
- Parked and Dropped sit below the stage columns, as a collapsed submenu, as Done and Dropped do today. They are not columns in the pipeline.
- Migration of the existing cards: the owner proposed Inbox to Idea, Ready to build to Build, Done to Maintain, and Parked and Dropped unchanged. The owner may change this after seeing the board.
- Artifact links are derived from the repo, not typed. A card names its intent by its `version` or its id, and the board finds the matching files by their date and short name in `docs/intent/`, `docs/spec/`, `docs/plan/` and `docs/incidents/`. A card with no match shows the stage as not reached.

## Open questions
- The owner may change the migration mapping after seeing the board.
- How a card names its intent for derivation (a field, or the card's id) is for the spec to decide.

## Done when
- [ ] On the owner's Settings board, the cards sit in the stage columns, in light and dark themes, at desktop and phone widths.
- [ ] A card shows its artifacts and each one links to its file or PR in this repo.
- [ ] Moving a card by keyboard and by touch records its new stage in the database.
- [ ] The existing cards keep their data; the migration is recorded in the release notes.
- [ ] The checks in `README.md` pass (`npm run lint`, `npm run check`, `node build.js dummy.html` prints `(5 packs checked)`).
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261027 by owner
