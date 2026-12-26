// Claude Code PreToolUse guard, run by .claude/settings.json.
// Reads the tool call as JSON on stdin. It asks the owner before these things:
//   - an edit to a suite in tests/, new or existing, made with Edit or Write, or a shell command that
//     may write into tests/: it names tests/, and its program is not a known reader (tools/hook-writes.js). A fix
//     must not weaken a check; CONTRIBUTING lets the suites change when the text they check changes, so the owner
//     decides. tools/hook-after.js looks at the files again after the command;
//   - an edit to a guardrail, by Edit, Write or a shell write: the settings in .claude/, a hook, a check that
//     tests the guardrails, or an eval case. So an agent cannot switch a guardrail off without the owner;
//   - a push to main, a bare git push while on main included (tools/hook-push.js), and a force push;
//   - a pull request merge (gh pr merge, or a PUT to a merge address with gh api) and git reset --hard;
//   - a release start. A release start is release.sh followed by a version
//     number anywhere in the command, however it is run: ./release.sh <n>, bash release.sh <n>,
//     nohup, time, env or exec in front, a quoted path, a later line; or npm run release -- <n>, with
//     or without npm flags (--silent, -s). ./release.sh --wait, --after and --dry-run change nothing
//     and pass, as does a command that only reads release.sh (cat, grep, git log);
//   - a change of a page that exists on claude.ai: a publish, a rollback, a delete, new permissions or new data. With
//     the Artifact tool, that is any action but read or list, to any url. With an artifact connector, it is any tool
//     that is not on the list of the ones that pass. A read, a list, or the first publish of a new page, which is
//     private, passes. A tool name ending in Artifact (an MCP prefix) counts too;
//   - a shell read of a .env file (cat, less, head, tail, grep, source, . or a < redirect on a path
//     ending in .env or .env.<x>). .env.example passes. The Read deny rules cover the file tools only.
//   - a shell command that holds a secret, such as a key in a heredoc.
// Input it cannot read (not a JSON object) asks too, so the gate never passes a call it cannot see.
// Anything else passes without output. "ask" pauses the call for the owner; it does not block it.
// Each decision goes to the hook log (tools/hook-log.js): one "ask" line per reason, or one "allow".
// The reasons are joined into one ask, because Claude Code reads one JSON object from a hook.
const path = require("path");
const { readCall, ask, allow, unreadable } = require("./hook-io");
const { pushes } = require("./hook-push");
const { writes } = require("./hook-writes");
const { isSuite, isGuardrail, samples, save } = require("./hook-guarded");
const { findSecrets } = require("./check-secrets");

const hook = "hook-gate";
const root = path.join(__dirname, "..");
const { ok, call, input, tool, detail } = readCall();
const reasons = [];

function askOwner(reason) {
  reasons.push(reason);
}

if (!ok) askOwner("The gate checks this call, but " + unreadable + ". The owner decides.");

const file = typeof input.file_path === "string" ? input.file_path : "";
const inRepo = path.relative(root, path.resolve(root, file)).split(path.sep).join("/").replace(/^\.claude\/worktrees\/[^/]+\//, "");
const cmd = typeof input.command === "string" ? input.command : "";
const folder = typeof call.cwd === "string" && call.cwd ? call.cwd : process.cwd();
const shellWrites = (guarded) => cmd !== "" && writes(cmd, { root, cwd: folder, guarded, samples: samples.filter(guarded) });

if (file && isSuite(inRepo)) {
  askOwner("This edits a suite in tests/. Check that the change does not weaken a check (REVIEW.md: tests weakened to pass).");
}
if (shellWrites(isSuite)) {
  askOwner("This may write into tests/ through a shell command. Check that it does not weaken a check (REVIEW.md: tests weakened to pass).");
}
if ((file && isGuardrail(inRepo)) || shellWrites(isGuardrail)) {
  askOwner("This edits a guardrail: the settings, a hook, a check that tests them or an eval case. Say yes only if you asked for this change.");
}
// 261223: tools/hook-secrets.js blocks a secret in Edit and Write. The same text in a shell command asks.
if (findSecrets(cmd).length) {
  askOwner("This command looks like it holds a secret (" + findSecrets(cmd)[0].name + "). Read it from an environment variable. The owner decides.");
}
// release.sh, quoted or not, followed by a number, anywhere in the command: on any line and after any
// prefix (bash, nohup, time, env, exec, a path). It errs toward asking: an extra ask is cheap, a missed
// one is a gate bypass. --wait, --after and --dry-run come before the number, so they do not match.
// The npm form: npm run (or run-script) release, with any npm flags before or after release, then an
// optional -- and a number. A bare -- is not an npm flag, so -- --dry-run <n> does not match.
const releaseScript = /release\.sh["']?\s+\d/;
const releaseNpm = /\bnpm\s+(run|run-script)\b[^;&|\n]*\brelease\b(\s+-(?!-(\s|$))\S+)*(\s+--)?\s+\d/;
if (releaseScript.test(cmd) || releaseNpm.test(cmd)) {
  askOwner("This starts a release (./release.sh <n>). The owner approves a release before it starts.");
}
const sent = pushes(cmd, folder);
if (sent.some((p) => p.main)) askOwner("This pushes to main. The owner approves a push to main.");
if (sent.some((p) => p.force)) askOwner("This is a force push. It can replace commits on the remote. The owner decides.");
// A merge: gh pr merge, or a PUT to a merge address. A GET of the same address only reads whether it is merged.
const putsMerge = /\bpulls\/[^\s/]+\/(?:ccr\/)?(?:auto_)?merge\b/.test(cmd) && /(?:-X|--method|--request)[\s=]*["']?PUT\b/i.test(cmd);
if (/\bgh\b[^;&|\n]*\bpr\s+merge\b/.test(cmd) || putsMerge) {
  askOwner("This merges a pull request. The owner approves each merge.");
}
if (/\bgit\b[^;&|\n]*\breset\b[^;&|\n]*\s--hard\b/.test(cmd)) {
  askOwner("This runs git reset --hard. It deletes work that is not committed. The owner decides.");
}
// A shell read of a .env file: cat, less, more, head, tail, grep, source or . with a path that ends in
// .env or .env.<x>, or an input redirect from one. The Read deny rules in .claude/settings.json stop
// the file tools only, so this asks for the shell. .env.example is a template and passes. Each line and
// each part of a chain (; & | && ||) is read on its own.
const envFile = (word) => {
  const w = word.replace(/^[<"']+|["']+$/g, "");
  return /(^|\/)\.env(\.[\w.-]+)?$/.test(w) && !/(^|\/)\.env\.example$/.test(w);
};
const readsEnv = cmd.split(/[;&|\n()]+/).some((part) => {
  const words = part.trim().split(/\s+/).filter(Boolean);
  const reader = words[0] === "." || words.some((w) => /^(cat|less|more|head|tail|grep|source)$/.test(w));
  const redirect = /<\s*["']?[^\s"']*\.env\b/.test(part);
  return (reader || redirect) && words.some(envFile);
});
if (readsEnv) {
  askOwner("This reads a .env file through the shell. A secret never goes into a file or the agent's context (CLAUDE.md, the secrets rule): read it from an environment variable. The owner decides.");
}
// A change of a page that exists. The gate cannot see who may open a page, so it asks for each one. It fails closed: with
// the Artifact tool, every action but read or list (trimmed, any case) is a publish, a missing, null or misspelt one
// included. With a connector (mcp__claude-artifacts__publish_files), only the names in PASS pass. The first publish of a
// page passes too, and that is a call where no field names a page or a version. A field that is not a string is read as
// its JSON text.
const liveId = "hxssyty4ivv8kg5gsuqmto";
const PASS = new Set(["guide", "read_artifact", "read_shared_artifact", "read_file", "read_asset", "read_declaration", "read_comments", "read_all_comments", "list_artifacts", "list_files", "list_assets", "list_folders", "list_types",
  "get_artifact", "describe_capabilities", "describe_type", "db_get", "db_list", "db_query", "db_profiles", "db_rules_get", "db_usage", "db_whoami", "emulator_files", "emulator_type_files", "emulator_caller_answers",
  "watch", "unwatch", "pin_artifact", "unpin_artifact", "create_folder", "move_to_folder", "create_from_type"]);
const connector = /^mcp__.*artifact.*__(.+)$/i.exec(tool);
const isArtifact = /Artifact$/.test(tool);
const action = typeof input.action === "string" ? input.action.trim().toLowerCase() : "";
const onlyReads = connector ? PASS.has(connector[1].toLowerCase()) : action === "read" || action === "list";
const asText = (x) => (x === undefined || x === null ? "" : typeof x === "string" ? x.trim() : JSON.stringify(x));
const address = ["url", "slug", "artifact", "artifact_id", "artifact_url", "id", "base_version"].map((k) => asText(input[k])).filter(Boolean).join(" ");
const isNew = !address && (isArtifact || /^publish_(files|version)$/i.test(connector?.[1] || ""));
if ((isArtifact || connector) && !onlyReads && !isNew) {
  askOwner(address.toLowerCase().includes(liveId)
    ? "This publishes to the live artifact. The owner approves each publish, including a rollback (apps/kit/README.md, Release steps)."
    : "This changes a page that exists on claude.ai, and it may be public. The owner approves each publish, each delete and each new permission.");
}
// tools/hook-after.js compares the guarded files after the command with this copy. A command that the owner may still
// refuse is saved too, because the hook cannot know the answer.
if (cmd) { try { save(call.tool_use_id); } catch { /* without a copy the second look says nothing, and the first one stands */ } }
if (reasons.length) ask(hook, detail, reasons);
else allow(hook, detail);
