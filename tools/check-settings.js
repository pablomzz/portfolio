// node tools/check-settings.js [--self-test]   (SETTINGS_ROOT=<dir> checks <dir>/.claude/settings.json)
// Fails when .claude/settings.json no longer holds the gates the builder process depends on:
//   - the file parses as a JSON object;
//   - each tool runs its hooks: Edit and Write run hook-protect-outputs, hook-secrets and hook-gate
//     before the call and hook-lint-src after it; Bash runs hook-gate and hook-push-check before the call and hook-after after it;
//     Artifact runs hook-gate, and so does an MCP-prefixed Artifact tool (mcp__claude-ai__Artifact) and each tool of an
//     artifact connector (mcp__claude-artifacts__publish_files). A matcher is a regex; it is read
//     here as a pattern that must match the whole tool name, the stricter reading.
//     Each command starts from $CLAUDE_PROJECT_DIR, so it still runs after Claude changes folder;
//   - each session starts with the list of what waits (tools/signals.js), so a known problem is read first;
//   - permissions.deny keeps the rules that stop the file tools reading secret files in any folder
//     (**/.env, **/.env.*, **/*.pem, **/*.key); tools/hook-gate.js asks before a shell read of a .env file;
//   - permissions.defaultMode is not bypassPermissions.
// It prints "settings check: ok", or one "SETTINGS <problem>" line per problem and exits 1.
// --self-test runs the check on fixed settings, good and broken, and exits 1 when a case gives the
// wrong answer. tools/check-config.js checks other parts of the same file (scripts exist, hooks set).
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const settingsPath = (root) => path.join(root, ".claude", "settings.json");

// Each tool and event, with the hook scripts it must run.
const EXPECTED = [
  ["PreToolUse", "Edit", ["hook-protect-outputs", "hook-secrets", "hook-gate"]],
  ["PreToolUse", "Write", ["hook-protect-outputs", "hook-secrets", "hook-gate"]],
  ["PreToolUse", "Bash", ["hook-gate", "hook-push-check"]],
  ["PreToolUse", "Artifact", ["hook-gate"]],
  ["PreToolUse", "mcp__claude-ai__Artifact", ["hook-gate"]],
  ["PreToolUse", "mcp__claude-artifacts__publish_files", ["hook-gate"]],
  ["PreToolUse", "mcp__claude-artifacts__edit_version", ["hook-gate"]],
  ["PreToolUse", "mcp__claude-artifacts__delete_artifact", ["hook-gate"]],
  ["PreToolUse", "mcp__Claude_Artifacts__publish_version", ["hook-gate"]],
  ["PostToolUse", "Edit", ["hook-lint-src"]],
  ["PostToolUse", "Write", ["hook-lint-src"]],
  ["PostToolUse", "Bash", ["hook-after"]],
];
const DENY = ["Read(./**/.env)", "Read(./**/.env.*)", "Read(./**/*.pem)", "Read(./**/*.key)"];

const isObject = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

// True when a hook matcher covers the tool name. An empty matcher or "*" covers every tool.
function covers(matcher, tool) {
  if (matcher === undefined || matcher === "" || matcher === "*") return true;
  try {
    return new RegExp("^(?:" + matcher + ")$").test(tool);
  } catch {
    return false;
  }
}

// The hook script names (hook-x for `node "$CLAUDE_PROJECT_DIR/tools/hook-x.js"`) that run for a tool on an
// event. A relative path does not count: a hook runs in the current folder, so it fails after a cd.
function scriptsFor(settings, event, tool) {
  const entries = Array.isArray(settings.hooks?.[event]) ? settings.hooks[event] : [];
  const names = [];
  for (const entry of entries) {
    if (!isObject(entry) || !covers(entry.matcher, tool) || !Array.isArray(entry.hooks)) continue;
    for (const h of entry.hooks) {
      const m = isObject(h) && typeof h.command === "string" ? h.command.match(/^node\s+"\$CLAUDE_PROJECT_DIR\/tools\/(hook-[\w-]+)\.js"$/) : null;
      if (m) names.push(m[1]);
    }
  }
  return names;
}

// The problems in a settings file's text, as a list of strings (empty when it is sound).
function check(text) {
  let settings;
  try {
    settings = JSON.parse(text);
  } catch (err) {
    return [`.claude/settings.json does not parse: ${err.message}`];
  }
  if (!isObject(settings)) return [".claude/settings.json is not a JSON object"];
  const problems = [];
  for (const [event, tool, scripts] of EXPECTED) {
    const runs = scriptsFor(settings, event, tool);
    for (const s of scripts) {
      if (!runs.includes(s)) problems.push(`${event} ${tool} does not run tools/${s}.js from $CLAUDE_PROJECT_DIR`);
    }
  }
  const starts = JSON.stringify(settings.hooks?.SessionStart || "");
  if (!starts.includes("$CLAUDE_PROJECT_DIR/tools/signals.js")) problems.push("SessionStart does not run tools/signals.js from $CLAUDE_PROJECT_DIR");
  const deny = Array.isArray(settings.permissions?.deny) ? settings.permissions.deny : [];
  for (const rule of DENY) {
    if (!deny.includes(rule)) problems.push(`permissions.deny has no ${rule}`);
  }
  if (settings.permissions?.defaultMode === "bypassPermissions") problems.push("permissions.defaultMode is bypassPermissions");
  return problems;
}

function checkRoot(root) {
  let text;
  try {
    text = fs.readFileSync(settingsPath(root), "utf8");
  } catch {
    return [".claude/settings.json does not exist"];
  }
  return check(text);
}

// A sound settings object, in the shape of the committed file, for the self-test.
function goodSettings() {
  const cmd = (name) => ({ type: "command", command: `node "$CLAUDE_PROJECT_DIR/tools/${name}.js"`, timeout: 10 });
  return {
    permissions: { deny: DENY.slice() },
    hooks: {
      SessionStart: [{ hooks: [cmd("signals")] }],
      PreToolUse: [
        { matcher: "Edit|Write", hooks: [cmd("hook-protect-outputs"), cmd("hook-secrets"), cmd("hook-gate")] },
        { matcher: "Bash", hooks: [cmd("hook-gate"), cmd("hook-push-check")] },
        { matcher: ".*Artifact|mcp__.*[Aa]rtifact.*__.*", hooks: [cmd("hook-gate")] },
      ],
      PostToolUse: [{ matcher: "Edit|Write", hooks: [cmd("hook-lint-src")] }, { matcher: "Bash", hooks: [cmd("hook-after")] }],
    },
  };
}

function selfTest() {
  const variant = (change) => {
    const s = goodSettings();
    change(s);
    return JSON.stringify(s);
  };
  const cases = [
    ["a sound file passes", JSON.stringify(goodSettings()), null],
    ["a file that does not parse", "{ \"hooks\": {}, }", /does not parse/],
    ["a JSON array", "[]", /is not a JSON object/],
    ["no Artifact matcher", variant((s) => s.hooks.PreToolUse.pop()), /^PreToolUse Artifact does not run tools\/hook-gate\.js from \$CLAUDE_PROJECT_DIR$/],
    ["Bash without the gate", variant((s) => { s.hooks.PreToolUse[1].hooks = []; }), /^PreToolUse Bash does not run tools\/hook-gate\.js from \$CLAUDE_PROJECT_DIR$/],
    ["Edit|Write without the secret hook", variant((s) => s.hooks.PreToolUse[0].hooks.splice(1, 1)), /^PreToolUse Edit does not run tools\/hook-secrets\.js from \$CLAUDE_PROJECT_DIR$/],
    ["a matcher for Edit only leaves Write open", variant((s) => { s.hooks.PreToolUse[0].matcher = "Edit"; }), /^PreToolUse Write does not run tools\/hook-protect-outputs\.js from \$CLAUDE_PROJECT_DIR$/],
    ["a partial name does not match", variant((s) => { s.hooks.PreToolUse[2].matcher = "Artifacts"; }), /^PreToolUse Artifact does not run/],
    ["a plain Artifact matcher leaves an MCP-prefixed name open", variant((s) => { s.hooks.PreToolUse[2].matcher = "Artifact"; }), /^PreToolUse mcp__claude-ai__Artifact does not run tools\/hook-gate\.js from \$CLAUDE_PROJECT_DIR$/],
    ["a matcher for Artifact names only leaves the connector open", variant((s) => { s.hooks.PreToolUse[2].matcher = ".*Artifact"; }), /^PreToolUse mcp__claude-artifacts__publish_files does not run tools\/hook-gate\.js from \$CLAUDE_PROJECT_DIR$/],
    ["no second look after a command", variant((s) => { s.hooks.PostToolUse.pop(); }), /^PostToolUse Bash does not run tools\/hook-after\.js from \$CLAUDE_PROJECT_DIR$/],
    ["no lint after an edit", variant((s) => { delete s.hooks.PostToolUse; }), /^PostToolUse Edit does not run tools\/hook-lint-src\.js from \$CLAUDE_PROJECT_DIR$/],
    ["no list at the start of a session", variant((s) => { delete s.hooks.SessionStart; }), /^SessionStart does not run tools\/signals\.js/],
    ["no deny list", variant((s) => { delete s.permissions; }), /^permissions\.deny has no Read\(\.\/\*\*\/\.env\)$/],
    ["the .env.* rule removed", variant((s) => { s.permissions.deny = s.permissions.deny.filter((r) => r !== "Read(./**/.env.*)"); }), /^permissions\.deny has no Read\(\.\/\*\*\/\.env\.\*\)$/],
    ["root-only .env rules leave nested files open", variant((s) => { s.permissions.deny = ["Read(./.env)", "Read(./.env.*)", "Read(./**/*.pem)", "Read(./**/*.key)"]; }), /^permissions\.deny has no Read\(\.\/\*\*\/\.env\)$/],
    ["a relative command path fails", variant((s) => { s.hooks.PreToolUse[1].hooks[0].command = "node tools/hook-gate.js"; }), /^PreToolUse Bash does not run tools\/hook-gate\.js from \$CLAUDE_PROJECT_DIR$/],
    ["bypassPermissions", variant((s) => { s.permissions.defaultMode = "bypassPermissions"; }), /^permissions\.defaultMode is bypassPermissions$/],
    ["a catch-all matcher covers every tool", variant((s) => { s.hooks.PreToolUse = [{ matcher: "*", hooks: [...s.hooks.PreToolUse[0].hooks, ...s.hooks.PreToolUse[1].hooks] }]; }), null],
  ];
  let bad = 0;
  for (const [name, text, want] of cases) {
    const problems = check(text);
    const ok = want === null ? problems.length === 0 : problems.some((p) => want.test(p));
    if (!ok) {
      bad += 1;
      console.log(`SELF-TEST ${name}: got ${JSON.stringify(problems)}`);
    }
  }
  // The command line, on a temp copy through SETTINGS_ROOT: a sound file passes, a broken one exits 1.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "settings-check-"));
  fs.mkdirSync(path.join(tmp, ".claude"));
  const runOn = (text) => {
    fs.writeFileSync(settingsPath(tmp), text);
    return spawnSync("node", [__filename], { encoding: "utf8", env: { ...process.env, SETTINGS_ROOT: tmp } });
  };
  const good = runOn(JSON.stringify(goodSettings()));
  if (good.status !== 0 || good.stdout.trim() !== "settings check: ok") {
    bad += 1;
    console.log(`SELF-TEST the command passes a sound file: exit ${good.status}, ${JSON.stringify(good.stdout)}`);
  }
  const broken = runOn(variant((s) => s.hooks.PreToolUse.pop()));
  if (broken.status !== 1 || !/^SETTINGS PreToolUse Artifact does not run/m.test(broken.stdout)) {
    bad += 1;
    console.log(`SELF-TEST the command fails a broken file: exit ${broken.status}, ${JSON.stringify(broken.stdout)}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  const total = cases.length + 2;
  console.log(bad ? `settings self-test: ${bad} of ${total} cases differ` : `settings self-test: ${total} cases ok`);
  return bad ? 1 : 0;
}

function main(argv) {
  if (argv.includes("--self-test")) return selfTest();
  const problems = checkRoot(process.env.SETTINGS_ROOT || path.join(__dirname, ".."));
  for (const p of problems) console.log(`SETTINGS ${p}`);
  if (!problems.length) console.log("settings check: ok");
  return problems.length ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
