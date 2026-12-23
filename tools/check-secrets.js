// node tools/check-secrets.js [files...]
// Scans text for secrets: private keys, cloud and service tokens, and passwords written into code.
// With no files it scans every file git tracks, except package-lock.json, binary files and files over 1 MB.
// Each finding prints as SECRET <file>:<line> <pattern name>, and any finding exits 1.
// The scan is a fixed list of patterns, so the same text always gives the same result.
// A line that holds a sample on purpose can carry the marker "secret-scan: allow" to be skipped.
// tools/hook-secrets.js uses findSecrets() to block an edit that would write a secret.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const maxBytes = 1024 * 1024;
const allowMarker = "secret-scan: allow";

// Each pattern names a kind of secret. No part of a pattern may run over a whole line from each place in it: a line
// of 160 KB took 12 seconds until 261223, and the hook has 10. They match the shape of a real value, not the word alone.
const secretName = String.raw`(?<![\w-])[\w-]{0,100}?(?:password|passwd|pass(?![a-z])|secret|token|api[_-]?key)(?:[_-]?(?:access|secret|private|key|value))*`;
const patterns = [
  { name: "private key block", re: /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY(?: BLOCK)?-----/ },
  { name: "AWS access key id", re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { name: "GitHub token", re: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/ },
  { name: "GitHub fine-grained token", re: /\bgithub_pat_[A-Za-z0-9_]{40,}\b/ },
  { name: "Anthropic API key", re: /\bsk-ant-[A-Za-z0-9_-]{32,}/ },
  // An OpenAI-style key: sk- (or sk-proj-) and 40 or more key characters, with letters and digits mixed.
  { name: "OpenAI-style API key", re: /\bsk-(?!ant-)(?:proj-|svcacct-|admin-)?(?=[A-Za-z0-9_-]{0,80}\d)(?=[A-Za-z0-9_-]{0,80}[A-Za-z])[A-Za-z0-9_-]{40,}/ },
  { name: "Slack token", re: /\bxox[baprs]-[A-Za-z0-9]{8,}-[A-Za-z0-9-]{8,}/ },
  // A password, secret, token or API key assigned a quoted value of 16 or more characters with no spaces.
  // The name may go on, as in aws_secret_access_key, and may be a key in brackets, as in config["SECRET_KEY"] = "...".
  // A value that starts with $ comes from a variable, so it is not one.
  { name: "secret assignment", re: new RegExp(secretName + String.raw`["']?\]?\s*[:=]\s*["'](?!\$)[^"'\s]{16,}["']`, "i") },
  // 261223: the same with no quotes, as in an env file, YAML, a flag, or in front of a command. The value mixes
  // letters and digits, so a word, a path or a function call does not match.
  { name: "secret with no quotes", re: new RegExp(secretName + String.raw`(?:=|:\s+|\s=\s)(?=[\w+/=~!@%^&*-]{0,80}\d)(?=[\w+/=~!@%^&*-]{0,80}[a-z])[\w+/=~!@%^&*-]{16,}(?=\s|$)`, "i") },
  { name: "token in a header", re: /\bAuthorization["']?\s*:\s*["']?(?:Bearer|Basic|token)\s+(?=[\w.~+/=-]{0,80}\d)[\w.~+/=-]{24,}/i },
];

// Returns [{ name, line }] for each pattern that matches a line; line numbers start at 1.
function findSecrets(text) {
  const found = [];
  String(text || "").split("\n").forEach((line, i) => {
    if (line.includes(allowMarker)) return;
    for (const p of patterns) {
      if (p.re.test(line)) found.push({ name: p.name, line: i + 1 });
    }
  });
  return found;
}

// The files git tracks, as paths from the repo root.
function trackedFiles() {
  const out = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" });
  return out.split("\0").filter(Boolean);
}

// The text of a file to scan, or null for a missing, large, binary or skipped file.
function readText(file) {
  if (path.basename(file) === "package-lock.json") return null;
  let stat;
  try {
    stat = fs.statSync(file);
  } catch {
    return null;
  }
  if (!stat.isFile() || stat.size > maxBytes) return null;
  const buf = fs.readFileSync(file);
  if (buf.subarray(0, 8000).includes(0)) return null;
  return buf.toString("utf8");
}

function main(args) {
  const files = args.length ? args : trackedFiles().map((f) => path.join(root, f));
  let scanned = 0;
  let findings = 0;
  for (const file of files) {
    const text = readText(file);
    if (text === null) continue;
    scanned += 1;
    for (const f of findSecrets(text)) {
      findings += 1;
      console.log(`SECRET ${path.relative(root, path.resolve(file))}:${f.line} ${f.name}`);
    }
  }
  console.log(findings ? `secret scan: ${findings} finding(s)` : `secret scan: ok, ${scanned} files`);
  return findings ? 1 : 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { patterns, findSecrets };
