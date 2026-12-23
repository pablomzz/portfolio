// Claude Code PreToolUse hook for Edit and Write, run by .claude/settings.json.
// Reads the tool call as JSON on stdin. It blocks a write to a build output: out<n>.html or
// reinvention-kit*.html. Those pages come from node build.js <file>, so a hand edit would be lost
// or published by mistake. A block exits 2 with the reason on stderr; anything else passes silently.
// Input it cannot read (not a JSON object) is blocked too, so the hook never fails open.
// Each decision goes to the hook log (tools/hook-log.js).
const path = require("path");
const { readCall, block, allow, unreadable } = require("./hook-io");

const hook = "hook-protect-outputs";
const { ok, input, detail } = readCall();
if (!ok) block(hook, detail, "Blocked: " + unreadable + ", so it cannot tell whether the file is a build output.");

const file = typeof input.file_path === "string" ? input.file_path : "";
const base = path.basename(file);

if (/^out\d*\.html$|^reinvention-kit.*\.html$/.test(base)) {
  block(hook, detail, "Blocked: " + base + " is a build output. Build it with node build.js <file> and publish from there.");
}
allow(hook, detail);
