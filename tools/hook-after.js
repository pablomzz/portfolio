// Claude Code hook, run by .claude/settings.json after each Bash call. It says when a command changed a guarded file:
// a suite in tests/, or a guardrail (tools/hook-guarded.js has the list).
// tools/hook-gate.js reads a command before it runs, and no reading of a command is complete. This one reads the
// files. The gate saves a hash of each guarded file before the call, and this script compares them after it.
// A change prints what changed and exits 2, which sends the text to Claude. The command has run by then, so this
// does not stop it: it makes the change visible, also when a script or a new kind of command made it.
// A checkout, a merge or a pull changes files on purpose, so a move of HEAD by one of them passes.
const { readCall, block, allow, unreadable } = require("./hook-io");
const { load, snapshot, differences } = require("./hook-guarded");

const hook = "hook-after";
const { ok, call, detail } = readCall();
if (!ok) block(hook, detail, "Guard: " + unreadable + ", so it cannot say if a guarded file changed. Run git status before you go on.");

const before = load(call.tool_use_id);
const found = before ? differences(before, snapshot()) : [];
if (found.length) {
  const shown = found.slice(0, 8).join(", ") + (found.length > 8 ? ` and ${found.length - 8} more` : "");
  block(hook, detail, `This command changed guarded files: ${shown}.`,
    "If the owner said yes to this change, go on, and name it in your report. If not, stop, show the owner git diff of these files, and ask before you keep or undo it.");
}
allow(hook, detail, before ? "" : "no snapshot from before the call");
