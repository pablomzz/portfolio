# Plan: remove the dead restore code

## Intent
Link `docs/intent/261026-remove-restore-code.md`. Its Status is Accepted. The change touches Settings code, so the check needs an intent; no coach sees a change.

## Spec
none: the change deletes code that has no caller. It adds no requirement, text or design.

Skills: none
Prompt: the owner asked in chat on 261026: "Yes, Remove the dead restore code."

## Files to change, in order
1. `src/app/20s-settings.js`: remove the two branches `setStep===3` (Replace your data) and `setStep===4` (Restoring), lines 39 and 40. The chain continues at `:(setStep===1`. In `setOpen`, drop `restorePending=null` from the reset.
2. `src/app/21-events.js`: remove the `k==="no"` and `k==="go"` handlers for restore, lines 37 and 38.
3. `src/app/20f-files.js`: remove `restorePending` from the `let` line, and remove `restoreApply` (lines 55 to 58). `BACKUP_STORES` and `fileSave` stay: the backup and calendar file paths use them.
4. Run `npm run lint`, `npm run check` and `node build.js dummy.html`. Lint must show zero unused names.

## Risk and the test that covers it
- Risk: removing a line of the Settings ternary breaks the Settings render. Mitigation: the chain continues at a `:` on the next line; the browser check below opens Settings.
- Risk: a name is still used somewhere. Mitigation: lint (no-unused-vars, zero warnings) and a grep for `restore` in `src/`.
- Test: `ONLY="comeback-and-files-verify calendar-file-verify long-reads-verify demo-mode-verify sources-verify" NOGUARD=1 tests/run.sh` (the suites that open Settings), plus the lint and check above. A browser check that Settings opens and shows the rows.

## Not in this change
- Version bump, Version history entry, release, publish: none. The owner runs those.
- Visual guard baseline: no pixel change is expected. If the guard reports one, it is read before any re-record.
- Removing the advisory board button from "See more this week": the owner decided not to move it.

## How we will know
- Leading measure (read during the change): lint, check and the build pass; `grep -rn restorePending src` returns nothing.
- Lagging measure (read after the change lands): the next release's guard reports no change on the Settings view.

## Status
Proposed
