# Spec: remove "Your files" from Settings

## Intent
Link to `docs/intent/261026-remove-your-files.md`. Its Status is Accepted.

## Requirements
1. The Settings menu (`#set-pop`) shows no "Your files" heading and none of these buttons: "Save a backup of my data", "Restore from a backup", "Put my plan in my calendar", "Save my notes as a text file".
2. The hidden file input `#restore-file` is gone from the page.
3. Clicking a `data-file` control inside Settings no longer opens a file dialog or starts a save. The `data-file` handler otherwise stays as it is, for the controls outside Settings.
4. The other Settings items (demo mode, Ideas board, event sources, tour, reset) keep their wording, order and behaviour.
5. The file actions outside Settings stay: "Save this week as a text file" on Today, and the backup button in the offline note on Today. `fileSave` stays.
6. No new text is added. The removal introduces no new `$t(...)` string.

## Design
- `src/app/20s-settings.js`: remove the `<div class="set-files">…</div>` block that follows the demo row, and the `<input type="file" id="restore-file" …>` inside it. The `FEAT.demo` row and the `set-foot` row stay in place.
- `src/app/21-events.js`: remove the `if(k==="restore")…` line in the click handler, and remove the `change` listener for `#restore-file`. The click handler still handles `no`, `go` and the file-save path. Those are for the restore confirm step, which is no longer reachable (see Flagged concerns).
- `src/style1.css`: remove the `.set-files` rule. Its only user is the block above (checked with grep: no other reference in `src/`).
- `src/app/20f-files.js`: remove `restoreRead` (its comment and function). Its only caller was the removed change listener, and `npm run lint` fails on an unused function (no-unused-vars, zero warnings allowed). `restoreApply`, `fileSave` and `fileMsg` stay.
- `tests/`: three suites click or read the removed controls and must change with the code: `comeback-and-files-verify.js`, `calendar-file-verify.js`, `long-reads-verify.js`. Each edit is gated by the owner.

## Policies applied
Skills: none
Prompt: none. The change removes text and markup; no content rule (plain English, no contractions) is triggered, and no secret, personal data, capability or dependency is touched.

## Flagged concerns
- **Restore becomes unreachable.** With the section gone, no button opens the restore file picker. Existing backup files can no longer be loaded. The owner was told this in the intent's open question. Resolution: kept, owner decides in a later change whether to delete `restoreRead`, `restoreApply` and the restore confirm step (`setStep` 3 and 4).
- **Backups still possible from Today.** The backup button in the offline note stays. This matches requirement 5. A coach can still save a backup, but not restore it from the page.
- **Visual change.** The page bytes change on purpose. The guard baseline for 232 will report differences in the Settings view; it is re-recorded only after the owner's release.

## Out of scope
- Deleting the restore code (see Flagged concerns).
- Changing the "Save this week" or offline backup actions on Today.
- Any version bump, Version history entry, release, or publish.

## Status
Proposed
