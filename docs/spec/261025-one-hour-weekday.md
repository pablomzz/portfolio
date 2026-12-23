# Spec: the kit for coaches with one hour each weekday

## Intent
`docs/intent/261025-one-hour-weekday.md` (Accepted 261025 by owner). The evidence is the coach panel: `docs/project/coach-panel-261025-findings.md`. The theme numbers below (T1 to T20) come from that file.

## Requirements
1. **One hour is the weekly level for each card (T1).** Every place that states a card's weekly time says one hour. The split keeps the owner's shares: practice 30, consume 18, retrieve 6, feedback 3 and publish 3 minutes. A saved level reads as the one-hour week, with no migration step.
2. **The Overview says one hour (T1).** Each weekday is one card's one-hour session, and each card's label says "1 hour".
3. **The four extra weeks take one session (T2).** Week 0, the two prep weeks and the closing week each say "one session of about one hour", on Path and in the packs. Their core target is the one to finish in that hour, and the other targets can wait.
4. **Today has one rule for a good week (T3).** The focus card never says "two things" and "three" together. The core target is the week.
5. **Today's hour comes first (T4).** The line that names today's card and its core target is the first block on Today. From the Overview, opening today's card goes to Today. Any other card still opens on Path.
6. **The cross-card views read each card's own store (T5).** The weekday strip, the Overview progress line and Reports "Each card" show the work saved in each card. The read is read-only: a card never writes another card's store.
7. **Recall and the weekly review fit the hour (T6).** The loop asks for one five-minute Recall session in each card's hour. The weekly review is the last ten minutes of each hour, on that card's own day, and not a Friday block. How it works, the Path guide, the advisory board's working-days note and the Path note line agree.
8. **Checkpoints take 40 minutes (T7).** In a checkpoint week, the checkpoint is the week's build. Today does not add 1.5 hours for it.
9. **Each card trims its own weeks (T8 to T12, T16, T19).** In each pack, by JSON path: the reading line of each part says about 15 minutes; Week 0, prep and close fit one hour; the heaviest walked weeks get a smaller core; a conversation comes every second or third week, not every week; a meeting week has a line for when no one is free; no-code, solo and private-post lines are added where the panel found none; wrong readings in walked weeks are fixed.
10. **A check keeps the hour (the loop's guardrail).** `npm run check` fails when coach-facing text promises a session longer than one hour. A self-test shows that it catches each phrase the panel found. Library items keep their own lengths, because a test or a course has a real length.
11. **Small bugs (T19).** Path puts a space between the "Unschedule" button and the date. The Overview line says "plan weeks", so 36 is not read as the whole 40.
12. **The feedback goes into the loop.** A loop entry records what the panel found, the checks it changed and what stays open. The open themes (T13 to T15, T17, T18) are listed as next intents. A second, smaller panel run reads the page after the change.

## Design
- **R1, R7, R8 (the loop):** `src/data/40-loop.js` sets `COMMIT_LEVELS` to `["light","One hour a week",1,"One hour a week"]` and `LOOP_HOURS_BY_LEVEL.light` to 0.5, 0.05, 0.3, 0.1 and 0.05 hours. The id `light` stays, so saved data needs no change. The LOOP lines say one five-minute Recall session in each hour, and a ten-minute look back at the end of the hour. `src/app/05-today.js` changes the checkpoint hours line, the focus card wording and the order of the blocks.
- **R2, R5, R11 (Overview):** `src/app/04o-overview.js` changes the two time strings and the progress wording. Open goes to `today` when the card is today's session (`OV_SESSION[ovToday()]`), and to `path` for any other card.
- **R3 (the extra weeks):** `src/app/06-path.js` changes the three Path lines. Each pack's `week0.connect`, `prep.2.connect`, `prep.3.connect` and `close.connect` starts with "Before week 1: one session of about one hour" or "Optional: one session of about one hour". The `ai` pack also changes the `.build` lines that say "Two sessions".
- **R6 (the store bug):** `src/app/02m-model.js` adds `trackOf(g)`. For the open card it returns `TRK()`. For another card it parses that card's main store from `localStorage` read-only, with a safe empty result. `coreDoneFor`, `cardWeeksFor` and `cardFlagsFor` use it. The store keys come from the same naming as `makeStore` in `src/app/01-stores.js`.
- **R7 (the weekly review):** `src/app/17-how-it-works.js`, `src/data/70-board.js` (the Path guide line), `src/app/20-advisory-board.js` (the working-days note) and the note line in `src/app/06-path.js`.
- **R8 (checkpoints):** `src/packs/ai.json` `weeks[3,7,11,15,19,23,27,31,35].checkpoint` and `.checkpointSolo` say "40 minutes", by JSON path.
- **R9 (pack content):** a new tool, `tools/pack-edit.js`, applies a list of edits by JSON path. It refuses a path that does not exist, and it writes the file in its own two-space format. Five sessions run in parallel worktrees, one per pack, since no two touch the same file. Each one uses its group's report and keeps `node build.js` at "(5 packs checked)" and `node tools/check-copy.js` with no new entry.
- **R10 (the guardrail):** a new `tools/check-hours.js` with `--self-test`, run by `npm run check` as `check:hours`. It reads every string in `src/packs/*.json` (except `library`, `demo` and the `profile` template), `src/data/40-loop.js`, `src/data/70-board.js` and the app files that hold coach-facing text. It fails on "two hours", "three hours", "two sessions", "two-hour", "90 minutes", "45 to 90 minutes" and "2 hours", unless the line is in its short allow list with a reason.
- **R12 (the loop):** `docs/project/loop-learnings.md` gets the entry. The second panel run uses the same method, one agent for each card, on the rebuilt page.
- **Tests:** these suites check the old time wording and change with it: `tests/commitverify.js`, `tests/ui-shell-verify.js`, `tests/part-start-words-verify.js`, `tests/part-transitions-verify.js` and `tests/expfix-verify.js`. `tests/weekday-strip-verify.js` gets the cross-card check. The suite edits come first and fail on the old page. The gate asks the owner before each edit in `tests/`.

## Policies applied
Skills: plain-english@6c8f8b4, security@6c8f8b4, release@6c8f8b4
Prompt: "Read the accepted intent and the coach panel's joined findings, and write a requirements and design spec. Apply the plain-english, security and release skills, and flag any concern a policy raises."

- `plain-english`: every new or changed line a coach reads has 25 words or fewer, no contractions and no idioms. `node tools/check-copy.js` must not grow its baseline. App text goes through `$t` and `$f`.
- `security`: `trackOf` only reads another card's store, and parses it inside a `try`, so a broken store cannot stop the page. No secret, no new capability and no new dependency.
- `release`: the page changes on purpose, so this change ends with a version to release. The release, the publish and the guard baseline wait for the owner.

## Flagged concerns
1. The page bytes change, so the byte-for-byte rule cannot hold (release). Resolved: the intent says the page changes on purpose. The guard will differ on the views that changed, and the owner reads that report before a release.
2. Cutting work from weeks could weaken a part's targets (content). Resolved: the part targets and the placement bars stay. Only the core of each week, and the time words, change. The intent's first open question stays open for the owner.
3. Edits in `tests/` need the owner (gate). Resolved: the builder asks before each one, and the edits only change the time wording or add a check.
4. A late or partial run of the five pack sessions could leave the cards uneven (process). Resolved: the shared wording (R3) is applied to all five packs in one commit first. The guardrail check (R10) fails on any card that still says more than one hour.

## Out of scope
- One calendar and one pause for all five cards (T13), and the missed-week and late-start messages (T14). They need a data migration and get their own intent.
- Scalable text, larger targets and keyboard order (T15): a page-wide style change, planned on its own.
- A new subject for Part 2 of `ai` (T17), and "I can already show this" weeks (T18).
- The release, the Version history line, the publish and the guard baseline.

## Status
Accepted 261025 by owner
The owner accepted this spec in chat on 261025, after reading its summary.
