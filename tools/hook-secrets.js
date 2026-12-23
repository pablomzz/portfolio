// Claude Code PreToolUse hook for Edit and Write, run by .claude/settings.json.
// Reads the tool call as JSON on stdin. It scans the text the call would write (Write content,
// Edit new_string) with the patterns in tools/check-secrets.js. A match blocks the call: exit 2,
// with the pattern, the line and what to do instead on stderr. Anything else passes silently.
// Input it cannot read (not a JSON object) is blocked too, so the hook never fails open.
// Each decision goes to the hook log (tools/hook-log.js); the log names the pattern, never the value.
const { readCall, block, allow, unreadable } = require("./hook-io");
const { findSecrets } = require("./check-secrets");

const hook = "hook-secrets";
const { ok, input, detail } = readCall();
if (!ok) block(hook, detail, "Blocked: " + unreadable + ", so it cannot scan the text for a secret.");

const file = typeof input.file_path === "string" ? input.file_path : "";
const text = [input.content, input.new_string].filter((t) => typeof t === "string").join("\n");

const found = findSecrets(text);
if (found.length) {
  const where = found.map((f) => `${f.name} at line ${f.line}`).join(", ");
  block(hook, detail, `Blocked: the text for ${file || "this file"} looks like it holds a secret (${where}).`,
    "Read the value from an environment variable, or store it in the environment's secrets settings. Never commit the value.",
    'If the line is a harmless sample, build it by string concatenation or mark the line with "secret-scan: allow".');
}
allow(hook, detail);
