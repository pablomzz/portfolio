// const { log } = require("./hook-log");   log("hook-gate", "ask", { tool, reason, target })
// The hook decision log, shared by the hook scripts in tools/. Each call appends one JSON line
// {time, hook, tool, decision, reason, target} to .claude/logs/hook-decisions.jsonl (git ignores it).
// HOOK_LOG=<file> writes to that file instead, and HOOK_LOG=off writes nothing (the self-test uses both).
// A target that looks like it holds a secret (tools/check-secrets.js) is logged as "[redacted]", and a
// long target is cut to 300 characters, so a shell command with a key in it does not land in the log.
// A hook's stdout is its decision channel, so logging never prints and never throws: errors are dropped.
const fs = require("fs");
const path = require("path");
const { findSecrets } = require("./check-secrets");

const root = path.join(__dirname, "..");
const defaultFile = path.join(root, ".claude", "logs", "hook-decisions.jsonl");

function logFile() {
  const env = process.env.HOOK_LOG;
  if (env === "off") return "";
  return env || defaultFile;
}

function cleanTarget(target) {
  const text = String(target || "");
  if (findSecrets(text).length) return "[redacted]";
  return text.length > 300 ? text.slice(0, 300) + "..." : text;
}

function log(hook, decision, detail) {
  try {
    const file = logFile();
    if (!file) return;
    const d = detail || {};
    const entry = { time: new Date().toISOString(), hook, tool: d.tool || "", decision, reason: d.reason || "", target: cleanTarget(d.target) };
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, JSON.stringify(entry) + "\n");
  } catch {
    // A failed log line must not change the hook's decision.
  }
}

module.exports = { log, logFile };
