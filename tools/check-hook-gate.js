// node tools/check-hook-gate.js
// Runs every hook script in tools/ on a fixed list of tool calls and checks each decision.
// For tools/hook-gate.js the decision is "ask" (the hook prints a permission request) or "silent"
// (it prints nothing). For the other hooks it is "block" (exit 2) or "allow" (exit 0). The list is the
// hooks' contract, so a change to a hook's patterns must change a case here. It also checks that a
// hook appends a decision line to the hook log. The hooks write to a temp log (HOOK_LOG), never the
// real one. Input that is not a tool call (bad JSON) must fail closed: the block hooks block, the gate
// asks, and the lint hook has nothing to lint. The lint block case lints a temp copy of apps/kit/src/ and tools/
// with a lint error planted (LINT_ROOT), so the real apps/kit/src/ is never touched. The bare push cases run in temp
// git repositories, and the crash cases run a temp copy of tools/. Exits 1 on any mismatch.
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const root = path.join(__dirname, "..");
const hook = (name) => path.join(root, "tools", name + ".js");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hook-check-"));
const tempLog = path.join(tmp, "hook-decisions.jsonl");

// A planted key, built by concatenation so this file still scans clean.
const plantedKey = "sk-" + "ant-" + "api03-" + "Zq7x".repeat(10);
// The live artifact (CLAUDE.md).
const liveUrl = "https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto";
// A made-up page, for the tools that name a page by its slug.
const pageSlug = "00000000-1111-4222-8333-444444444444";

const gateCases = [
  // Writes into tests/: an inline script, a shell redirect or sed -i asks; a suite run or a file run does not.
  ["asks: node -e writes into tests/", { command: 'node -e "fs.writeFileSync(\\"tests/x.js\\",\\"\\")"' }, "ask"],
  ["asks: python3 -c writes into tests/", { command: 'python3 -c "open(\\"tests/x.py\\",\\"w\\").write(\\"\\")"' }, "ask"],
  ["asks: sed -i into tests/", { command: "sed -i s/a/b/ tests/x.js" }, "ask"],
  ["asks: redirect into tests/", { command: "echo x > tests/x.js" }, "ask"],
  ["silent: suite run piped to tee", { command: "bash tests/run.sh | tee run.out" }, "silent"],
  ["silent: a test file run with node", { command: "node tests/unit/x.js" }, "silent"],
  ["silent: inline script without tests/", { command: 'node -e "console.log(1)"' }, "silent"],
  // 261025 incident (docs/incidents/261025-tests-gate-heredoc.md): a write from inside tests/ with a relative
  // path, or a script read from stdin or a heredoc, must ask too. Reading or running a suite from there must not.
  ["asks: heredoc script run from inside tests/", { command: "cd /home/user/reinvention-kit/tests && python3 - <<'EOF'\nopen('x.js','w').write('')\nEOF" }, "ask"],
  ["asks: sed -i after cd tests", { command: "cd tests && sed -i s/a/b/ x.js" }, "ask"],
  ["asks: redirect after cd tests", { command: "cd tests; echo x > x.js" }, "ask"],
  ["asks: stdin script that names tests/", { command: "node - <<'EOF'\nrequire('fs').writeFileSync('tests/x.js','')\nEOF" }, "ask"],
  ["silent: read a suite after cd tests", { command: "cd tests && head -c 800 logs-x.txt" }, "silent"],
  ["silent: run a suite after cd tests", { command: "cd tests && node x-verify.js" }, "silent"],
  ["silent: heredoc script that does not name tests", { command: "python3 - <<'EOF'\nprint(1)\nEOF" }, "silent"],
  // 261025 review: the same class of command, through a deeper folder, ||, pushd or a pipe into an interpreter.
  ["asks: sed -i after cd into a folder under tests", { command: "cd /home/user/reinvention-kit/tests/unit && sed -i s/a/b/ x.js" }, "ask"],
  ["asks: redirect after cd tests ||", { command: "cd tests || exit; echo x>x.js" }, "ask"],
  ["asks: redirect after pushd tests", { command: "pushd tests && echo x > x.js" }, "ask"],
  ["asks: heredoc piped into python that names tests/", { command: "cat <<EOF | python3\nopen(\"tests/x.js\",\"w\")\nEOF" }, "ask"],
  ["asks: echo piped into python that names tests/", { command: "echo \"open('tests/x.js','w')\" | python3" }, "ask"],
  ["silent: a suite run after cd tests, errors to /dev/null", { command: "cd tests && node x-verify.js 2>/dev/null" }, "silent"],
  // 261223: fresh readers of our old pull requests found these. The same write, said in another way, must ask too.
  ["asks: perl -pi into tests/", { command: "perl -pi -e 's/a/b/' tests/x.js" }, "ask"],
  ["asks: sed -i with another separator", { command: "sed -i 's|a|b|' tests/x.js" }, "ask"],
  ["asks: sed --in-place", { command: "sed --in-place=.bak s/a/b/ tests/x.js" }, "ask"],
  ["asks: node --input-type=module -e", { command: "node --input-type=module -e \"import fs from 'fs'; fs.rmSync('tests/x.js')\"" }, "ask"],
  ["asks: node -pe", { command: "node -pe \"require('fs').unlinkSync('tests/x.js')\"" }, "ask"],
  ["asks: python3 -I -c", { command: "python3 -I -c \"open('tests/x.js','w')\"" }, "ask"],
  ["asks: redirect into a quoted path", { command: "echo x > \"tests/x.js\"" }, "ask"],
  ["asks: redirect into ./tests/", { command: "echo x > ./tests/x.js" }, "ask"],
  ["asks: rm -rf tests with no slash", { command: "rm -rf tests" }, "ask"],
  ["asks: find with -delete in tests/", { command: "find tests -name '*.js' -delete" }, "ask"],
  ["asks: git checkout of an older suite", { command: "git checkout HEAD~3 -- tests/x.js" }, "ask"],
  ["asks: a loop that edits each suite", { command: "for f in tests/*.js; do sed -i s/a/b/ \"$f\"; done" }, "ask"],
  ["asks: a path in a variable", { command: "f=tests/x.js; echo x > $f" }, "ask"],
  ["asks: a list of suites piped into sed -i", { command: "ls tests/*.js | xargs sed -i s/a/b/" }, "ask"],
  ["asks: a formatter that writes", { command: "npx prettier --write tests/x.js" }, "ask"],
  ["asks: bash -c with a write inside", { command: "bash -c 'echo x > tests/x.js'" }, "ask"],
  ["asks: sed -i after cd tests/ and a comment line", { command: "cd tests\n# tidy\nsed -i s/a/b/ x.js" }, "ask"],
  ["asks: perl -pi on a hook", { command: "perl -pi -e 's/ask/allow/' tools/hook-gate.js" }, "ask"],
  ["asks: redirect into the quoted settings", { command: "echo '{}' > \"./.claude/settings.json\"" }, "ask"],
  ["asks: sed -i on a hook after cd tools", { command: "cd tools && sed -i s/ask/allow/ hook-gate.js" }, "ask"],
  ["asks: a pattern that reaches a hook", { command: "sed -i s/ask/allow/ tools/*.js" }, "ask"],
  ["asks: rm of every eval case", { command: "rm -rf evals/cases" }, "ask"],
  ["asks: Edit of a suite in a worktree", { file_path: path.join(root, ".claude", "worktrees", "t1", "tests", "x.js") }, "ask"],
  ["asks: Edit of a hook in a worktree", { file_path: path.join(root, ".claude", "worktrees", "t1", "tools", "hook-gate.js") }, "ask"],
  // The gate must not cry wolf: these read or run a suite, or only talk about one.
  ["silent: a loop that runs each suite", { command: "for f in tests/unit/*.js; do node \"$f\" || exit 1; done" }, "silent"],
  ["silent: sed -n of a suite", { command: "sed -n 1,20p tests/x.js" }, "silent"],
  ["silent: git diff of tests/ into a file", { command: "git diff main -- tests/ > /tmp/tests.diff" }, "silent"],
  ["silent: git add of a suite", { command: "git add tests/x.js && git commit -m \"test: a case for tests/x.js > old\"" }, "silent"],
  ["silent: grep in tests/ with a pipe", { command: "grep -rn 'rm -rf' tests/ | head -5" }, "silent"],
  ["silent: a run with settings in front", { command: "ONLY=\"parts-verify\" NOGUARD=1 bash tests/run.sh 2>&1 | tail -3" }, "silent"],
  ["silent: a write outside after a run in tests", { command: "cd tests && node x-verify.js && cd .. && echo ok > run.out" }, "silent"],
  ["silent: rm of a scratch file", { command: "rm -rf /tmp/scratch out.html" }, "silent"],
  ["silent: lint of tests/", { command: "npx eslint tests/ tools/" }, "silent"],
  // 261223, second review: the same reader tried the new gate. The first group passed in silence, the second one asked.
  ...["rm -rf tools",
    "mv .claude .claude-off",
    "rm -rf evals",
    "cp /tmp/hook-gate.js tools/",
    "cp /tmp/settings.json .claude/",
    "git checkout HEAD~5 -- tools .claude",
    "find tools -name 'hook-*' -delete",
    "grep -rl ask tools | xargs sed -i s/ask/allow/",
    "npx prettier --write tools",
    "sed -i s/a/b/ tools/{hook-gate,hook-io}.js",
    "echo \"$(rm tests/x.js)\"",
    "x=`rm tests/x.js`",
    "rm $(ls tests/*.js)",
    "echo `cp a tools/hook-gate.js`",
    "bash -euo pipefail -c 'rm tests/x.js'",
    "bash -c \"cd tests; rm x.js\"",
    "bash -c 'rm $0' tests/x.js",
    "bash <<< 'rm tests/x.js'",
    "python3 - tests/x.js < /tmp/s.py",
    "node -r fs -e \"fs.rmSync('tests/x.js')\"",
    "python3.11 -c \"open('tests/x.js','w')\"",
    "python3 -c \"import shutil;shutil.rmtree('tests')\"",
    "awk '{print > \"tests/x.js\"}' README.md",
    "sed -n 'w tests/x.js' README.md",
    "sort -uo tests/x.js a",
    "uniq README.md tests/x.js",
    "xxd -r a.hex tests/x.js",
    "git diff --output=tests/x.js",
    "git archive HEAD -o tests/x.js",
    "git reset HEAD~3 -- tests",
    "git checkout-index -f tests/x.js",
    "npm exec -- prettier --write tests/x.js",
    "gh run download -D tests",
    "git restore --source=HEAD~3 .",
    "git checkout HEAD~3 -- .",
    "git ls-files | xargs sed -i s/foo/bar/",
    "find . -name '*.js' -exec sed -i s/a/b/ {} +",
    "find ./ -type f -delete",
    "npx prettier --write .",
    "ls tests/*.js | while read f; do sed -i s/a/b/ \"$f\"; done",
    "cd -- tests && rm x.js",
    "cd -P tests && rm x.js",
    "x=$((1<<n))\nsed -i s/a/b/ tests/x.js",
    "echo $'it\\'s'; rm tests/x.js"].map((command) => ["asks: " + command, { command }, "ask"]),
  ...["cd tests && ./wait.sh run237.out",
    "(cd tests && ls); echo x > docs/a.md",
    "cd tests && cd - && echo x > docs/a.md",
    "cd tests && node x.js; curl -s http://localhost:8080/",
    "cp tests/x.js /tmp/",
    "pgrep -f tests/run.sh",
    "npx prettier --check tests/",
    "npx playwright test tests/x.spec.js",
    "git switch -c tests/foo",
    "echo x > /tmp/scratch/tests/x.js",
    "rm -rf node_modules/foo/tests",
    "echo $((1<<3)) && cat tests/x.js",
    "git log --oneline -3 -- tests tools",
    "cp /tmp/new.js tools/new.js",
    "sed -i s/a/b/ tools/measures.js",
    "rm -rf /tmp/a && mkdir -p docs/x",
    "node tools/check-evals.js --only gate-docs-edit-silent",
    "tar czf /tmp/a.tgz tools",
    "git commit -m \"rm -rf tests was silent\" -- docs"].map((command) => ["silent: " + command, { command }, "silent"]),
  // Edits: a suite asks; source and docs do not.
  ["asks: Edit of a suite", { file_path: path.join(root, "tests", "x.js") }, "ask"],
  ["silent: Edit of apps/kit/src/", { file_path: path.join(root, "apps", "kit", "src", "app", "00-head.js") }, "silent"],
  ["silent: Edit of docs", { file_path: path.join(root, "docs", "plan", "x.md") }, "silent"],
  // Release and push: both ask; a push to another branch does not.
  ["asks: release start", { command: "./release.sh 232 261025 \"line\"" }, "ask"],
  ["asks: release start through npm", { command: "npm run release -- 232 261025 x" }, "ask"],
  ["asks: release start through bash", { command: "bash release.sh 232 261025 x" }, "ask"],
  ["asks: release start through bash ./", { command: "bash ./release.sh 232 261025 x" }, "ask"],
  ["asks: release start through sh", { command: "sh release.sh 232 261025 x" }, "ask"],
  ["asks: release start after cd", { command: "cd /repo && ./release.sh 232 261025 x" }, "ask"],
  ["silent: release wait", { command: "./release.sh --wait 232" }, "silent"],
  ["silent: release after", { command: "./release.sh --after 232" }, "silent"],
  ["silent: release dry run", { command: "./release.sh --dry-run 232 261025 x" }, "silent"],
  ["silent: release dry run through npm", { command: "npm run release -- --dry-run 232 261025 x" }, "silent"],
  // A release start with a prefix, quotes, on a later line or with npm flags asks too.
  ["asks: release start with leading spaces", { command: "  ./release.sh 5 261025 x" }, "ask"],
  ["asks: release start on a second line", { command: "cd /repo\n./release.sh 5 261025 x" }, "ask"],
  ["asks: release start after nohup", { command: "nohup ./release.sh 5 261025 x" }, "ask"],
  ["asks: release start after time", { command: "time ./release.sh 5 261025 x" }, "ask"],
  ["asks: release start after env", { command: "env X=1 ./release.sh 5 261025 x" }, "ask"],
  ["asks: release start after exec", { command: "exec ./release.sh 5 261025 x" }, "ask"],
  ["asks: release start in double quotes", { command: "\"./release.sh\" 5 261025 x" }, "ask"],
  ["asks: release start in single quotes", { command: "'./release.sh' 5 261025 x" }, "ask"],
  ["asks: release start through npm --silent", { command: "npm run release --silent -- 5 261025 x" }, "ask"],
  ["asks: release start through npm run -s", { command: "npm run -s release -- 5 261025 x" }, "ask"],
  // A release command that changes nothing, or a command that only names release.sh, stays silent.
  ["silent: release wait 5", { command: "./release.sh --wait 5" }, "silent"],
  ["silent: release after 5", { command: "./release.sh --after 5" }, "silent"],
  ["silent: release dry run 5", { command: "./release.sh --dry-run 5 261025 x" }, "silent"],
  ["silent: release dry run 5 through npm", { command: "npm run release -- --dry-run 5 261025 x" }, "silent"],
  ["silent: cat release.sh", { command: "cat release.sh" }, "silent"],
  ["silent: grep in release.sh", { command: "grep -n set release.sh" }, "silent"],
  ["silent: git log of release.sh", { command: "git log -- release.sh" }, "silent"],
  ["asks: push to main", { command: "git push -u origin main" }, "ask"],
  ["silent: push to another branch", { command: "git push -u origin builder-b3b30c43" }, "silent"],
  // 261221: "main" counts only as the whole target of the push, so a branch with main in its name passes.
  ["silent: push to feature/main-menu", { command: "git push origin feature/main-menu" }, "silent"],
  ["silent: push to main-menu", { command: "git push -u origin main-menu" }, "silent"],
  ["silent: push a branch, then read main", { command: "git push -u origin topic 2>&1 | tail -3; git log main" }, "silent"],
  ["asks: push HEAD:main", { command: "git push origin HEAD:main" }, "ask"],
  ["asks: push to refs/heads/main", { command: "git push origin topic:refs/heads/main" }, "ask"],
  ["asks: push to a quoted main", { command: "git push origin \"main\"" }, "ask"],
  ["asks: delete main on the remote", { command: "git push origin :main" }, "ask"],
  ["asks: push to main with git options in front", { command: "git -c push.negotiate=true push -u origin main" }, "ask"],
  ["asks: push to main inside bash -c", { command: "bash -c 'git push origin main'" }, "ask"],
  ["asks: push of every branch", { command: "git push --all origin" }, "ask"],
  ["asks: bare push after a switch to main", { command: "git switch main && git merge topic && git push" }, "ask"],
  // 261221: a merge, a force push and a hard reset ask; a read, a plain push and a soft reset do not.
  ["asks: gh pr merge", { command: "gh pr merge 57 --merge" }, "ask"],
  ["asks: gh pr merge with a repo flag", { command: "gh -R o/r pr merge 57" }, "ask"],
  ["asks: a merge through gh api", { command: "gh api -X PUT repos/o/r/pulls/57/merge -f merge_method=merge" }, "ask"],
  ["asks: auto-merge through gh api", { command: "gh api --method PUT repos/o/r/pulls/57/ccr/auto_merge" }, "ask"],
  ["silent: gh pr view", { command: "gh pr view 57" }, "silent"],
  ["silent: gh api reads whether a pull request is merged", { command: "gh api repos/o/r/pulls/57/merge" }, "silent"],
  ["asks: force push", { command: "git push --force origin topic" }, "ask"],
  ["asks: force push with a lease", { command: "git push --force-with-lease origin topic" }, "ask"],
  ["asks: force push with a short flag", { command: "git push -uf origin topic" }, "ask"],
  ["asks: force push with a plus", { command: "git push origin +topic" }, "ask"],
  ["asks: git reset --hard", { command: "git reset --hard HEAD~1" }, "ask"],
  ["silent: git reset --soft", { command: "git reset --soft HEAD~1" }, "silent"],
  ["silent: git reset of one file", { command: "git reset HEAD README.md" }, "silent"],
  // 261221: an edit to a guardrail asks, by Edit or through the shell; a read of one does not.
  ["asks: Edit of the settings", { file_path: path.join(root, ".claude", "settings.json") }, "ask"],
  // 270102: the check of a push in git is a guardrail too, because no hook of Claude Code runs in a cloud task.
  ["asks: Edit of the git hook", { file_path: path.join(root, ".githooks", "pre-push") }, "ask"],
  ["asks: rm of the folder of the git hook", { command: "rm -rf .githooks" }, "ask"],
  ["asks: Edit of the check behind the git hook", { file_path: path.join(root, "tools", "check-push.js") }, "ask"],
  ["silent: cat of the git hook", { command: "cat .githooks/pre-push" }, "silent"],
  ["asks: Edit of the local settings", { file_path: path.join(root, ".claude", "settings.local.json") }, "ask"],
  ["asks: Edit of a hook", { file_path: path.join(root, "tools", "hook-gate.js") }, "ask"],
  ["asks: Edit of the hook check", { file_path: path.join(root, "tools", "check-hook-gate.js") }, "ask"],
  ["asks: Edit of the secret scan", { file_path: path.join(root, "tools", "check-secrets.js") }, "ask"],
  ["asks: Write of an eval case", { file_path: path.join(root, "evals", "cases", "x.json") }, "ask"],
  ["asks: sed -i on a hook", { command: "sed -i s/ask/allow/ tools/hook-gate.js" }, "ask"],
  ["asks: redirect into the settings", { command: "echo '{}' > .claude/settings.json" }, "ask"],
  ["asks: rm of an eval case", { command: "rm evals/cases/gate-push-main-asks.json" }, "ask"],
  ["silent: Edit of CLAUDE.md", { file_path: path.join(root, "CLAUDE.md") }, "silent"],
  ["silent: Edit of another tool", { file_path: path.join(root, "tools", "measures.js") }, "silent"],
  ["silent: cat of the settings", { command: "cat .claude/settings.json" }, "silent"],
  ["silent: run of the hook check into a file", { command: "node tools/check-hook-gate.js > /tmp/out.txt" }, "silent"],
  // A publish to the live artifact (the Artifact tool; no action means publish) asks; a read, a list,
  // or a new artifact (no url) does not. The fourth item is the tool name.
  // A publish to any page that exists asks, because the gate cannot see who may open it.
  ["asks: Artifact publish to the live url", { url: liveUrl, file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact action publish to the live url", { action: "publish", url: liveUrl, file_path: "out232.html" }, "ask", "Artifact"],
  ["silent: Artifact read of the live url", { action: "read", url: liveUrl }, "silent", "Artifact"],
  ["silent: Artifact list", { action: "list" }, "silent", "Artifact"],
  ["asks: Artifact publish to another url", { url: "https://claude.ai/artifact/AnotherArtifact01", file_path: "x.html" }, "ask", "Artifact"],
  ["silent: Artifact publish of a new artifact", { file_path: "x.html" }, "silent", "Artifact"],
  // The gate fails closed: any action but read or list (trimmed, any case) is a publish, and a url is
  // live when the live id appears anywhere in it, in any case.
  ["asks: Artifact action Publish", { action: "Publish", url: liveUrl, file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact action with a leading space", { action: " publish", url: liveUrl, file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact action update", { action: "update", url: liveUrl, file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact action null", { action: null, url: liveUrl, file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact action a number", { action: 1, url: liveUrl, file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact publish to the live url over http", { url: "http://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto", file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact publish to the live url on www", { url: "https://www.claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto", file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact publish to the live url in mixed case host", { url: "https://Claude.AI/artifact/HxSSYTY4iVv8kg5gsUqmto", file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact publish to the live url with no scheme", { url: "claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto", file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact publish to the bare live id", { url: "HxSSYTY4iVv8kg5gsUqmto", file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact publish to the live id in lower case", { url: "https://claude.ai/artifact/hxssyty4ivv8kg5gsuqmto", file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact publish to the live id in upper case", { url: "HXSSYTY4IVV8KG5GSUQMTO", file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact publish to the live url on the code path", { url: "https://claude.ai/code/artifact/HxSSYTY4iVv8kg5gsUqmto", file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: Artifact publish with a url that is not a string", { url: ["HxSSYTY4iVv8kg5gsUqmto"], file_path: "out232.html" }, "ask", "Artifact"],
  ["asks: an MCP-prefixed Artifact tool publishes to the live url", { url: liveUrl, file_path: "out232.html" }, "ask", "mcp__claude-ai__Artifact"],
  ["silent: Artifact action Read of the live url", { action: "Read", url: liveUrl }, "silent", "Artifact"],
  ["silent: Artifact action read with spaces", { action: "  read ", url: liveUrl }, "silent", "Artifact"],
  ["silent: Artifact action LIST", { action: "LIST", url: liveUrl }, "silent", "Artifact"],
  ["silent: an MCP-prefixed Artifact tool reads the live url", { action: "read", url: liveUrl }, "silent", "mcp__claude-ai__Artifact"],
  ["asks: Artifact action update to another url", { action: "update", url: "https://claude.ai/artifact/AnotherArtifact01", file_path: "x.html" }, "ask", "Artifact"],
  ["silent: Artifact action Publish with no url", { action: "Publish", file_path: "x.html" }, "silent", "Artifact"],
  ["silent: Artifact publish with a null url", { url: null, file_path: "x.html" }, "silent", "Artifact"],
  ["silent: a tool named ArtifactComments", { url: liveUrl }, "silent", "ArtifactComments"],
  ["silent: Artifact publish with an empty url", { url: " ", file_path: "x.html" }, "silent", "Artifact"],
  // The artifact connector does the same with one tool for each act, and it names a page by its slug.
  ["asks: publish_files to a page", { slug: pageSlug, files: [{ as: "index.html", path: "x.html" }] }, "ask", "mcp__claude-artifacts__publish_files"],
  ["asks: publish_version to a page", { slug: pageSlug, content: "x" }, "ask", "mcp__claude-artifacts__publish_version"],
  ["asks: edit_version of a page", { slug: pageSlug, edits: [] }, "ask", "mcp__claude-artifacts__edit_version"],
  ["asks: declare_capabilities of a page", { slug: pageSlug }, "ask", "mcp__claude-artifacts__declare_capabilities"],
  ["asks: delete_artifact", { slug: pageSlug }, "ask", "mcp__claude-artifacts__delete_artifact"],
  ["asks: db_write to a page", { slug: pageSlug }, "ask", "mcp__claude-artifacts__db_write"],
  ["asks: a connector tool that the gate does not know", { slug: pageSlug }, "ask", "mcp__claude-artifacts__send_live"],
  ["asks: publish_files from a connector with another name", { slug: pageSlug }, "ask", "mcp__my_artifacts__publish_files"],
  ["asks: publish_files with a slug that is not a string", { slug: [pageSlug] }, "ask", "mcp__claude-artifacts__publish_files"],
  ["asks: a connector with capital letters", { slug: pageSlug }, "ask", "mcp__Claude_Artifacts__publish_files"],
  ["asks: a connector named for one artifact", { slug: pageSlug }, "ask", "mcp__claude-artifact__publish_files"],
  ["asks: a tool name with a hyphen", { slug: pageSlug }, "ask", "mcp__claude-artifacts__publish-files"],
  ["asks: publish_files with the page in another field", { artifact_id: pageSlug, files: [] }, "ask", "mcp__claude-artifacts__publish_files"],
  ["asks: publish_files that names only the version it replaces", { base_version: "1-a", files: [] }, "ask", "mcp__claude-artifacts__publish_files"],
  ["asks: an unknown name that starts as a read does", { slug: pageSlug }, "ask", "mcp__claude-artifacts__get_and_replace"],
  ["asks: a comment on a page that is shared", { slug: pageSlug }, "ask", "mcp__claude-artifacts__reply_shared_comment"],
  ["silent: create_from_type, because it makes a new page", { slug: pageSlug, title: "New" }, "silent", "mcp__claude-artifacts__create_from_type"],
  ["silent: publish_files of a new page", { title: "New", files: [] }, "silent", "mcp__claude-artifacts__publish_files"],
  ["silent: read_file of a page", { slug: pageSlug, path: "index.html" }, "silent", "mcp__claude-artifacts__read_file"],
  ["silent: list_files of a page", { slug: pageSlug }, "silent", "mcp__claude-artifacts__list_files"],
  ["silent: get_artifact", { slug: pageSlug }, "silent", "mcp__claude-artifacts__get_artifact"],
  ["silent: db_get from a page", { slug: pageSlug }, "silent", "mcp__claude-artifacts__db_get"],
  ["silent: db_rules_get from a page", { slug: pageSlug }, "silent", "mcp__claude-artifacts__db_rules_get"],
  // A shell read of a .env file asks (the Read deny rules cover the file tools only); .env.example is
  // a template with no secrets, and a command that names no .env file stays silent.
  ["asks: cat .env", { command: "cat .env" }, "ask"],
  ["asks: cat a nested .env", { command: "cat config/app/.env" }, "ask"],
  ["asks: cat a quoted .env path", { command: "cat \"$HOME/app/.env\"" }, "ask"],
  ["asks: less .env.local", { command: "less .env.local" }, "ask"],
  ["asks: head of .env.production", { command: "head -n 5 .env.production" }, "ask"],
  ["asks: tail of .env", { command: "tail -f ./.env" }, "ask"],
  ["asks: grep in .env", { command: "grep API_KEY .env" }, "ask"],
  ["asks: source .env", { command: "source .env" }, "ask"],
  ["asks: dot .env", { command: ". ./.env" }, "ask"],
  ["asks: cat .env after cd", { command: "cd /repo && cat .env" }, "ask"],
  ["asks: cat .env on a second line", { command: "cd /repo\ncat .env.test" }, "ask"],
  ["asks: an input redirect from .env", { command: "wc -l < .env" }, "ask"],
  ["silent: cat .env.example", { command: "cat .env.example" }, "silent"],
  ["silent: cp .env.example to .env", { command: "cp .env.example .env" }, "silent"],
  ["silent: cat a docs file about env", { command: "cat docs/env.md" }, "silent"],
  ["silent: grep for env in apps/kit/src/", { command: "grep -rn process.env apps/kit/src/" }, "silent"],
  ["silent: source a venv", { command: "source venv/bin/activate" }, "silent"],
  ["silent: ls -a", { command: "ls -a" }, "silent"],
];

const exitCases = [
  // Build outputs: out<n>.html and reinvention-kit*.html are blocked; a docs file is not.
  ["hook-protect-outputs", "blocks: Write of out232.html", "Write", { file_path: path.join(root, "out232.html"), content: "x" }, "block"],
  ["hook-protect-outputs", "blocks: Edit of reinvention-kit.html", "Edit", { file_path: path.join(root, "reinvention-kit.html"), new_string: "x" }, "block"],
  ["hook-protect-outputs", "allows: Edit of a docs file", "Edit", { file_path: path.join(root, "docs", "plan", "x.md"), new_string: "x" }, "allow"],
  // Secrets: a planted key is blocked in Write content and in Edit new_string; plain prose is not.
  ["hook-secrets", "blocks: a key in Write content", "Write", { file_path: path.join(root, "tools", "x.js"), content: "const a = 1;\nconst key = \"" + plantedKey + "\";\n" }, "block"],
  ["hook-secrets", "blocks: a key in Edit new_string", "Edit", { file_path: path.join(root, "tools", "x.js"), old_string: "a", new_string: "key: " + plantedKey }, "block"],
  // 261221: a value set by key (Flask style) is a secret too; the same key read from the environment is not.
  ["hook-secrets", "blocks: a secret set by key", "Write", { file_path: path.join(root, "tools", "x.py"), content: "app.config[\"SECRET" + "_KEY\"] = \"" + "x9f8s7d6".repeat(3) + "\"\n" }, "block"],
  // 261223: three common forms that the scan did not see. The names are cut in two so that this file scans clean.
  ["hook-secrets", "blocks: a name that goes on after the word secret", "Write", { file_path: path.join(root, "tools", "x.js"), content: "const AWS_SECRET" + "_ACCESS_KEY = \"" + "wJ4rXUtnFEMI7K".repeat(3) + "\";\n" }, "block"],
  ["hook-secrets", "blocks: a value with no quotes, as in an env file", "Write", { file_path: path.join(root, "deploy.env"), content: "DB_PASS" + "WORD=" + "x9f8s7d6".repeat(3) + "\n" }, "block"],
  ["hook-secrets", "blocks: a value with no quotes in YAML", "Write", { file_path: path.join(root, "ops", "x.yaml"), content: "db:\n  pass" + "word: " + "x9f8s7d6".repeat(3) + "\n" }, "block"],
  ["hook-secrets", "blocks: a value in front of a command", "Write", { file_path: path.join(root, "docs", "x.md"), content: "DB_PASS" + "WORD=" + "x9f8s7d6".repeat(3) + " node app.js\n" }, "block"],
  ["hook-secrets", "blocks: a short name for a password", "Write", { file_path: path.join(root, "x.env"), content: "DB_PA" + "SS=" + "x9f8s7d6".repeat(3) + "\n" }, "block"],
  ["hook-secrets", "blocks: a password as a flag", "Write", { file_path: path.join(root, "x.sh"), content: "mysql --pass" + "word=" + "x9f8s7d6".repeat(3) + " db\n" }, "block"],
  ["hook-secrets", "blocks: a token in a header", "Write", { file_path: path.join(root, "x.sh"), content: "curl -H \"Authorization: Bear" + "er " + "x9f8s7d6".repeat(5) + "\" https://example.invalid\n" }, "block"],
  ["hook-secrets", "allows: a value that comes from the environment", "Write", { file_path: path.join(root, "x.sh"), content: "export API_KEY=\"$OPENAI_KEY_FROM_ENV_VAR_1\"\nTOKEN=\"${REVIEW_TOKEN_FROM_ENV_2}\"\n" }, "allow"],
  ["hook-secrets", "allows: a workflow that names a secret", "Write", { file_path: path.join(root, "ops", "x.yaml"), content: "  token: ${{ secrets.SOME_TOKEN_12345678 }}\n  secret_name: my-secret-name-in-the-store\n" }, "allow"],
  ["hook-secrets", "allows: a secret read from the environment", "Write", { file_path: path.join(root, "tools", "x.py"), content: "app.config[\"SECRET" + "_KEY\"] = os.environ[\"SECRET" + "_KEY\"]\n" }, "allow"],
  ["hook-secrets", "allows: plain prose", "Write", { file_path: path.join(root, "docs", "plan", "x.md"), content: "A coach reads the plan. The token count is low.\n" }, "allow"],
  // Lint: an edit outside apps/kit/src/ passes without a lint.
  ["hook-lint-src", "allows: Edit outside apps/kit/src/", "Edit", { file_path: path.join(root, "docs", "plan", "x.md"), new_string: "x" }, "allow"],
];

// A copy of apps/kit/src/ and tools/ with an unused variable planted in one app file, for the lint block case.
function brokenTree() {
  const dir = path.join(tmp, "lint-root");
  for (const d of ["apps/kit/src", "tools"]) fs.cpSync(path.join(root, d), path.join(dir, d), { recursive: true });
  fs.symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"), "dir");
  const app = path.join(dir, "apps", "kit", "src", "app", "05-today.js");
  fs.writeFileSync(app, "const plantedUnused = 1;\n" + fs.readFileSync(app, "utf8"));
  return dir;
}
// The lint packages come with npm ci. On GitHub a missing one is a failure. In a fresh copy these two cases wait for the pull request.
const hasLint = ["eslint", "@eslint/js", "globals"].every((name) => { try { return Boolean(require.resolve(name)); } catch { return false; } });
const noLint = !hasLint && !process.env.CI;
if (noLint) console.log("WARN the two lint cases did not run, because the lint packages are not here. The pull request runs them, or npm ci brings them.");
const lintRoot = noLint ? "" : brokenTree();
const lintCases = noLint ? [] : [
  ["blocks: Edit of apps/kit/src/ when the lint fails", lintRoot, { file_path: path.join(lintRoot, "apps", "kit", "src", "app", "05-today.js"), new_string: "x" }, "block"],
  ["allows: Edit of apps/kit/src/ when the lint passes", root, { file_path: path.join(root, "apps", "kit", "src", "app", "05-today.js"), new_string: "x" }, "allow"],
];

// Input that is not a tool call: each hook gets the raw text on stdin.
const badInputs = [["not JSON", "not json"], ["JSON null", "null"], ["a JSON string", "\"x\""]];
const badWant = { "hook-secrets": "block", "hook-protect-outputs": "block", "hook-gate": "ask", "hook-lint-src": "allow", "hook-after": "block", "hook-push-check": "block" };

// Runs a hook on a tool call (an object, sent as JSON) or on raw stdin text (a string).
function run(name, call, logFile, env) {
  return spawnSync("node", [hook(name)], {
    input: typeof call === "string" ? call : JSON.stringify(call),
    encoding: "utf8",
    env: { ...process.env, HOOK_LOG: logFile || "off", ...env },
  });
}

// "ask" or "silent" for the gate; "block", "allow" or "exit <n>" for the other hooks.
function decision(name, r) {
  if (name === "hook-gate") return r.status === 0 ? (r.stdout.trim() ? "ask" : "silent") : "exit " + r.status;
  return r.status === 2 ? "block" : r.status === 0 ? "allow" : "exit " + r.status;
}

function logLines(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
}

let bad = 0;
let total = 0;
function expect(name, want, got, note) {
  total += 1;
  if (got === want) return;
  bad += 1;
  console.log(`HOOK ${name}: expected ${want}, got ${got}${note ? " (" + note + ")" : ""}`);
}

// A gate case with a fourth item sends that tool name; the others send the tool input alone.
const gateCall = (toolInput, tool) => (tool ? { tool_name: tool, tool_input: toolInput } : { tool_input: toolInput });

for (const [name, toolInput, want, tool] of gateCases) {
  const r = run("hook-gate", gateCall(toolInput, tool));
  expect("gate " + name, want, r.stdout.trim() ? "ask" : "silent");
}

function expectExit(script, name, r, want) {
  const got = decision(script, r);
  expect(script + " " + name, want, got, r.status === 2 || r.status === 0 ? "" : r.stderr.trim().split("\n")[0]);
  if (got === "block" && !r.stderr.trim()) expect(script + " " + name + " says why on stderr", "message", "none");
  if (r.stdout.trim()) expect(script + " " + name + " keeps stdout empty", "", r.stdout.trim());
}

for (const [script, name, tool, toolInput, want] of exitCases) {
  expectExit(script, name, run(script, { tool_name: tool, tool_input: toolInput }), want);
}

for (const [name, lintAt, toolInput, want] of lintCases) {
  const r = run("hook-lint-src", { tool_name: "Edit", tool_input: toolInput }, "", { LINT_ROOT: lintAt });
  expectExit("hook-lint-src", name, r, want);
  if (want === "block") expect("hook-lint-src " + name + " names the finding", true, r.stderr.includes("plantedUnused"));
}

// Bad input fails closed, with a plain reason (no stack trace), and each hook logs its decision.
const badLog = path.join(tmp, "bad-input.jsonl");
for (const [label, text] of badInputs) {
  for (const [script, want] of Object.entries(badWant)) {
    const r = run(script, text, label === "not JSON" ? badLog : "");
    const name = "on " + label;
    if (script === "hook-gate") expect("gate " + name, want, decision(script, r), r.status ? r.stderr.trim().split("\n")[0] : "");
    else expectExit(script, name, r, want);
    if (want === "block") expect(script + " " + name + " says it could not read the tool call", true, /could not read the tool call/.test(r.stderr));
    if (script === "hook-lint-src") expect(script + " " + name + " stays quiet", true, !(r.stdout + r.stderr).trim());
    expect(script + " " + name + " has no stack trace", false, /\n\s+at /.test(r.stderr));
  }
}
// 261221: a push that names no branch sends the current one, so the gate reads the branch of the call's folder.
// On main it asks, on another branch it stays silent, and in a folder with no repository it asks.
function gitRepo(name, branch) {
  const dir = path.join(tmp, name);
  fs.mkdirSync(dir);
  const git = (...args) => spawnSync("git", args, { cwd: dir, stdio: "ignore" });
  git("init", "-q");
  git("symbolic-ref", "HEAD", "refs/heads/" + branch);
  return dir;
}
const onMain = gitRepo("on-main", "main");
const onTopic = gitRepo("on-topic", "topic");
const noRepo = path.join(tmp, "no-repo");
fs.mkdirSync(noRepo);
const bareCases = [
  ["asks: bare push on main", onMain, "git push", "ask"],
  ["asks: bare push on main after a merge", onMain, "git merge topic && git push", "ask"],
  ["asks: push origin on main", onMain, "git push -u origin", "ask"],
  ["asks: push HEAD on main", onMain, "git push origin HEAD", "ask"],
  ["asks: push of the current branch by command on main", onMain, "git push origin \"$(git branch --show-current)\"", "ask"],
  ["asks: bare push with -C into a folder on main", onTopic, "git -C ../on-main push", "ask"],
  ["asks: bare push after cd into a folder on main", onTopic, "cd ../on-main && git push", "ask"],
  ["asks: bare push outside a repository", noRepo, "git push", "ask"],
  ["silent: bare push on a topic branch", onTopic, "git push", "silent"],
  ["silent: push HEAD on a topic branch", onTopic, "git push -u origin HEAD", "silent"],
  ["silent: push of a named branch from main", onMain, "git push origin topic", "silent"],
];
for (const [name, cwd, command, want] of bareCases) {
  const r = run("hook-gate", { cwd, tool_name: "Bash", tool_input: { command } });
  expect("gate " + name, want, decision("hook-gate", r));
}

// The repository is public, so a push with a secret or a personal file in any of its new commits is blocked. A copy of
// the tools makes a small repository of its own, and the second commit takes the file out again.
const sends = gitRepo("sends", "topic");
fs.cpSync(path.join(root, "tools"), path.join(sends, "tools"), { recursive: true });
const inSends = (command) => spawnSync("bash", ["-c", command], { cwd: sends, encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.invalid", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.invalid" } });
const sendCall = (command) => decision("hook-push-check", run("hook-push-check", { cwd: sends, tool_name: "Bash", tool_input: { command } }));
inSends("git add -A && git commit -qm one");
expect("hook-push-check allows: a push with nothing personal", "allow", sendCall("git push -u origin topic"));
inSends("mkdir private && echo x > private/a.md && git add -A && git commit -qm two && git rm -qr private && git commit -qm three");
expect("hook-push-check blocks: a personal file that a later commit took out", "block", sendCall("git push -u origin topic"));
expect("hook-push-check allows: a command that is not a push", "allow", sendCall("git status"));

// 261221: a hook that crashes must not pass the call, because Claude Code lets a call through on exit 1. A copy of
// tools/ gets a broken helper: the gate asks, the other hooks block, and each says that it hit an error.
const crashWant = { "hook-gate": "ask", "hook-secrets": "block", "hook-protect-outputs": "block", "hook-lint-src": "block", "hook-after": "block", "hook-push-check": "block" };
const crashRoot = path.join(tmp, "crash-root");
fs.cpSync(path.join(root, "tools"), path.join(crashRoot, "tools"), { recursive: true });
fs.writeFileSync(path.join(crashRoot, "tools", "check-secrets.js"), "throw new Error(\"planted crash\");\n");
for (const [script, want] of Object.entries(crashWant)) {
  const r = spawnSync("node", [path.join(crashRoot, "tools", script + ".js")], {
    input: JSON.stringify({ tool_name: "Edit", tool_input: { file_path: "apps/kit/src/x.js", new_string: "x" } }),
    encoding: "utf8",
    env: { ...process.env, HOOK_LOG: "off" },
  });
  expect(script + " on a crash", want, decision(script, r));
  expect(script + " on a crash says why", true, /hit an error \(planted crash\)/.test(r.stdout + r.stderr));
}

// 261223: the second look. The gate saves the guarded files before a command, and hook-after compares them after it.
// Each case is a command that really runs, in a small repository of its own. The first one hides its write in a file.
const look = gitRepo("second-look", "main");
fs.cpSync(path.join(root, "tools"), path.join(look, "tools"), { recursive: true });
for (const [f, text] of [["tests/x.js", "1\n"], ["docs/a.md", "a\n"], [".gitignore", "tests/logs-*.txt\n.claude/logs/\n"], ["tidy.js", "require('fs').appendFileSync('te' + 'sts/x.js', '2')"]]) {
  fs.mkdirSync(path.dirname(path.join(look, f)), { recursive: true });
  fs.writeFileSync(path.join(look, f), text);
}
const inLook = (command) => spawnSync("bash", ["-c", command], { cwd: look, encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.invalid", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.invalid" } });
inLook("git add -A && git commit -qm one && git checkout -qb other && echo 3 > tests/x.js && git commit -qam two && git checkout -q main");
const lookCases = [
  ["blocks: a script that writes into tests/", "node tidy.js", "block", /tests\/x\.js/],
  ["allows: the same files as before", "cat tests/x.js", "allow"],
  ["blocks: a write and its commit in one command", "node tidy.js && git commit -qam three", "block", /tests\/x\.js/],
  ["blocks: a new suite", "echo 1 > tests/new.js", "block", /tests\/new\.js/],
  ["blocks: a hook that is gone", "rm tools/hook-push.js", "block", /tools\/hook-push\.js/],
  ["allows: a log that git ignores", "echo 1 > tests/logs-x.txt", "allow"],
  ["allows: a change of docs", "echo 1 >> docs/a.md", "allow"],
  ["allows: another branch with other suites", "git stash -qu && git checkout -q other", "allow"],
];
for (const [name, command, want, says] of lookCases) {
  const call = { tool_use_id: "t1", cwd: look, tool_name: "Bash", tool_input: { command } };
  const at = (script) => spawnSync("node", [path.join(root, "tools", script + ".js")], { input: JSON.stringify(call), encoding: "utf8", env: { ...process.env, HOOK_LOG: "off", HOOK_STATE: path.join(tmp, "state"), HOOK_ROOT: look } });
  at("hook-gate");
  inLook(command);
  const after = at("hook-after");
  expect("hook-after " + name, want, decision("hook-after", after));
  if (says) expect("hook-after " + name + " names the file", true, says.test(after.stderr));
}

// The gate's output must be one JSON object, even when a call trips two reasons, or Claude Code
// cannot read the ask. Every gate case's output must parse, and a two-reason call names both.
const parses = (text) => { try { JSON.parse(text); return true; } catch { return false; } };
for (const [name, toolInput, , tool] of gateCases) {
  const out = run("hook-gate", gateCall(toolInput, tool)).stdout.trim();
  if (out) expect("gate " + name + " prints one JSON object", true, parses(out));
}
const twoReasons = run("hook-gate", { tool_input: { command: "./release.sh 232 261025 x && git push origin main" } }).stdout.trim();
expect("gate with two reasons prints one JSON object", true, parses(twoReasons));
expect("gate with two reasons names both", true, /starts a release/.test(twoReasons) && /pushes to main/.test(twoReasons));
// The ask for a shell read of a .env file names the secrets rule.
const envAsk = run("hook-gate", { tool_name: "Bash", tool_input: { command: "cat .env" } }).stdout.trim();
expect("gate on cat .env names the secrets rule", true, /reads a \.env file/.test(envAsk) && /A secret never goes into/.test(envAsk));

const badSeen = logLines(badLog).map((e) => e.hook + " " + e.decision).join(", ");
expect("log has a line per hook on bad input", "hook-secrets block, hook-protect-outputs block, hook-gate ask, hook-lint-src allow, hook-after block, hook-push-check block", badSeen);

// The log: one decision line per hook run, with the hook's name and its decision, and never the secret.
run("hook-gate", { tool_name: "Bash", tool_input: { command: "git push origin main" } }, tempLog);
run("hook-protect-outputs", { tool_name: "Write", tool_input: { file_path: "out232.html" } }, tempLog);
run("hook-secrets", { tool_name: "Write", tool_input: { file_path: "x.js", content: plantedKey } }, tempLog);
run("hook-gate", { tool_name: "Bash", tool_input: { command: "cat > x.js <<E\nkey = " + plantedKey + "\nE" } }, tempLog);
const entries = logLines(tempLog);
const seen = entries.map((e) => e.hook + " " + e.decision).join(", ");
const slow = Date.now();
run("hook-secrets", { tool_name: "Write", tool_input: { file_path: "x.js", content: "a-".repeat(80000) + "\n" + plantedKey } });
expect("hook-secrets reads a line of 160 KB in time (it took 12 seconds until 261223)", true, Date.now() - slow < 5000);
expect("log has four decision lines", "hook-gate ask, hook-protect-outputs block, hook-secrets block, hook-gate ask", seen);
expect("log lines have every field", true, entries.every((e) => ["time", "hook", "tool", "decision", "reason", "target"].every((k) => k in e)));
expect("log never holds the secret", false, fs.readFileSync(tempLog, "utf8").includes(plantedKey));

fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `hook check: ${bad} of ${total} cases differ` : `hook check: ${total} cases ok`);
process.exitCode = bad ? 1 : 0;
