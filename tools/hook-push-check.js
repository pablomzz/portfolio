// Claude Code PreToolUse hook for Bash, run by .claude/settings.json.
// Before a git push it runs tools/check-push.js on the repository of that push, and blocks the push when a commit
// holds a secret, a personal file or a personal email address. This repository is public: a later commit does not take
// back what a push has sent. It looks only at a repository that has these tools. It is a pattern match on the command
// (tools/hook-push.js), so a push hidden in a script file is not seen. The same checks run in CI, but only after a push.
// Input it cannot read is blocked too. Each decision goes to the hook log, with the file and never the value.
const { readCall, block, allow, unreadable } = require("./hook-io");
const fs = require("fs");
const path = require("path");
const { tryGit } = require("./lib");
const { pushes } = require("./hook-push");
const { outgoing } = require("./check-push");

const hook = "hook-push-check";
const { ok, call, input, detail } = readCall();
if (!ok) block(hook, detail, "Blocked: " + unreadable + ", so it cannot check a push.");

const cmd = typeof input.command === "string" ? input.command : "";
const start = typeof call.cwd === "string" && call.cwd ? call.cwd : process.cwd();
for (const folder of new Set(pushes(cmd, start).map((p) => p.folder))) {
  const top = fs.existsSync(folder) ? tryGit(["rev-parse", "--show-toplevel"], folder) : "";
  if (!top || !fs.existsSync(path.join(top, "tools", "check-push.js"))) continue;
  const { found } = outgoing(top);
  if (found.length) {
    block(hook, detail, `Blocked: this push would make ${found.length} thing(s) public that must stay out.`, ...found.slice(0, 20),
      "Take each one out of the commit that added it, not in a new commit. Then run: node tools/check-push.js");
  }
}
allow(hook, detail);
