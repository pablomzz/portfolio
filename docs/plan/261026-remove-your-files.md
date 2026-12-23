# Plan: remove "Your files" from Settings

## Intent
Link to `docs/intent/261026-remove-your-files.md`. Its Status is Accepted.

## Spec
Link `docs/spec/261026-remove-your-files.md`. Its `## Intent` names the same intent as this plan.

Skills: none
Prompt: none

## Files to change, in order
1. `src/app/20s-settings.js`: remove the `<div class="set-files">…</div>` block after the demo row, with its four `data-file` buttons and the hidden `#restore-file` input.
2. `src/app/21-events.js`: remove the `if(k==="restore")` line from the click handler, and remove the `change` listener for `#restore-file` (two lines).
3. `src/style1.css`: remove the `.set-files` rule and its comment (two lines).
4. `src/app/20f-files.js`: remove `restoreRead` (its comment and function, seven lines). Lint fails on it once its caller is gone; `restoreApply` still has a caller and stays.
5. `tests/comeback-and-files-verify.js`, `tests/calendar-file-verify.js`, `tests/long-reads-verify.js`: update the steps that click or read the removed controls. Each file is gated: the owner approves the edit first.
6. Then run the checks and the suites listed under Risk.

## Risk and the test that covers it
- Risk: a removed line takes a neighbour with it in the minified page source (the settings render string is one long line). Mitigation: edit by exact text, then compare the built page with the dummy build and read the diff.
- Risk: the Today file actions break because `fileSave` or the `data-file` handler changed. Mitigation: the handler's other branches are not edited; `tests/part-transitions-verify.js` clicks the Today backup button.
- Test: `ONLY="comeback-and-files-verify calendar-file-verify long-reads-verify part-transitions-verify" NOGUARD=1 npm test`, after the test edits. Before those edits, the first three are expected to fail on the removed controls; that is the change showing. `npm run lint`, `npm run check` and `node build.js dummy.html` must pass.

## Not in this change
- Version bump, Version history entry, release, publish: none. The owner runs those.
- Visual guard baseline: the Settings view changes, so the guard for 232 reports it. Re-record only after the owner's release.
- Deleting the restore code (`restoreRead`, `restoreApply`, setStep 3 and 4): not in this change; see the spec's flagged concerns.

## How we will know
- Leading measure (read during the change): `npm run check` and `npm run lint` pass; the built page no longer contains "Your files" in `src/`.
- Lagging measure (read after the change lands): no coach asks for the removed buttons in the feedback notes; owner confirms the Settings menu.

## Status
Proposed
