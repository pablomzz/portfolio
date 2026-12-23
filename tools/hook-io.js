// const { readCall, block, ask, allow } = require("./hook-io");
// Input and output for the Claude Code hook scripts in tools/hook-*.js.
//   readCall()   reads the tool call as JSON on stdin and never throws. It returns
//                { ok, call, input, tool, detail }: ok is false when stdin is not a JSON object (or its
//                tool_input is not one), and then call and input are empty. Empty stdin is an empty call.
//                detail is { tool, target } for the hook log, target being the file path or the command.
//   block(hook, detail, reason, ...more)   logs "block", writes the reason (and any more lines) to
//                stderr and exits 2, which Claude Code treats as a block.
//   ask(hook, detail, reason)   logs "ask" and prints the PreToolUse permission request on stdout.
//   allow(hook, detail, reason)   logs "allow" and prints nothing.
// A hook that cannot read its input must not pass by accident: exit 1 is a non-blocking error.
// For the same reason a hook that crashes must not pass. This file must be the first helper a hook requires: it
// then catches every later error, in the hook or in a helper. hook-gate asks; the other hooks block. An error in
// the text of the hook file itself comes before this one, and npm run check:hooks finds that.
const fs = require("fs");
const path = require("path");

const script = path.basename(process.argv[1] || "", ".js");
if (script.startsWith("hook-")) {
  process.on("uncaughtException", (err) => {
    const reason = `${script} hit an error (${String(err && err.message).split("\n")[0]}), so it cannot check this call.`;
    if (script === "hook-gate") {
      fs.writeSync(1, askJson(reason + " The owner decides."));
      process.exit(0);
    }
    fs.writeSync(2, "Blocked: " + reason + "\n");
    process.exit(2);
  });
}

const { log } = require("./hook-log");

const isObject = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

function readStdin() {
  try { return fs.readFileSync(0, "utf8"); } catch { return null; }
}

function parse(text) {
  if (text === null) return undefined;
  if (!text.trim()) return {};
  try { return JSON.parse(text); } catch { return undefined; }
}

function readCall() {
  const raw = readStdin();
  const call = parse(raw);
  const ok = isObject(call) && (call.tool_input === undefined || isObject(call.tool_input));
  if (!ok) return { ok, call: {}, input: {}, tool: "", detail: { tool: "", target: String(raw || "") } };
  const input = call.tool_input || {};
  const tool = typeof call.tool_name === "string" ? call.tool_name : "";
  const target = typeof input.file_path === "string" && input.file_path ? input.file_path : typeof input.command === "string" ? input.command : "";
  return { ok, call, input, tool, detail: { tool, target } };
}

function block(hook, detail, reason, ...more) {
  log(hook, "block", { ...detail, reason });
  console.error([reason, ...more].join("\n"));
  process.exit(2);
}

// One reason or a list of them. Each reason is its own log line, and the ask is one JSON object,
// because Claude Code reads one object from a hook's output.
function ask(hook, detail, reason) {
  const reasons = [].concat(reason);
  reasons.forEach((r) => log(hook, "ask", { ...detail, reason: r }));
  process.stdout.write(askJson(reasons.join(" ")));
}

function askJson(reason) {
  return JSON.stringify({
    hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: reason },
  });
}

function allow(hook, detail, reason) {
  log(hook, "allow", reason ? { ...detail, reason } : detail);
}

// The plain reason a hook gives when it could not read its tool call.
const unreadable = "the hook could not read the tool call (stdin was not a JSON object)";

module.exports = { readCall, block, ask, allow, unreadable };
