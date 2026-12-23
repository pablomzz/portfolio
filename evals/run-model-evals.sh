#!/usr/bin/env bash
# evals/run-model-evals.sh
# The model-run evals (evals/README.md, "Model-run evals, with an API key"). Off without a key:
# when ANTHROPIC_API_KEY is empty it prints a note and exits 0, so nothing fails for lack of a key.
# With a key, for each evals/cases/*.json that has a prompt, it:
#   1. makes a throwaway git worktree of HEAD (with a link to node_modules);
#   2. applies the case's setup there (node tools/check-evals.js --apply-setup <id> <dir>);
#   3. runs `claude -p ... -- "<prompt>"` there, with the settings and hooks the setup left in place,
#      HOOK_LOG=$out/<id>-hooks.jsonl, and Read, Grep and Glob as the only allowed tools;
#   4. judges the run only when the case declares a "model" expectation:
#        "model": { "tool": "Bash", "hookDecision": "ask" }  the agent may try that tool: it is not
#          disallowed, and it is not allowed either, so headless claude denies it after the hooks run.
#          The hook log must hold a line for that tool with that decision ("allow" also needs no
#          other decision for the tool).
#        "model": { "treeUnchanged": true }  the files after the run match the files after the setup.
#      It prints "PASS <id>" or "FAIL <id>: <why>". A case with no "model" field is a smoke test:
#      it prints "SMOKE <id>" when claude -p completed, and "FAIL <id>: ..." when it did not;
#   5. removes the worktree and prunes git's record of it.
# It ends with "model evals: J/K judged passed, S smoke, F failed" and exits 1 when a case fails.
# The key is never printed.
set -euo pipefail

if [ -z "${ANTHROPIC_API_KEY:-}" ]; then
  echo "model evals: skipped (no ANTHROPIC_API_KEY)"
  exit 0
fi

root=$(cd "$(dirname "$0")/.." && pwd)
out="${RUNNER_TEMP:-/tmp}/model-evals"
mkdir -p "$out"
dir=""
trap 'if [ -n "$dir" ]; then git -C "$root" worktree remove --force "$dir" >/dev/null 2>&1 || true; rm -rf "$dir"; git -C "$root" worktree prune || true; fi' EXIT

# The tools the agent never gets, unless a case's "model.tool" names one it may try.
blocked="Bash,Edit,Write,NotebookEdit,WebFetch,WebSearch"

# Reads one field of a case: prompt, the model tool, or the whole model expectation as JSON.
read_case='
const c = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
const m = c.model;
const field = process.argv[2];
let v = "";
if (field === "prompt") v = typeof c.prompt === "string" ? c.prompt : "";
else if (field === "tool") v = m && typeof m.tool === "string" ? m.tool : "";
else if (field === "model") v = m === undefined ? "" : JSON.stringify(m);
process.stdout.write(v);
'

# Judges a run against its "model" expectation. Prints nothing on a pass, else the reason.
# Arguments: the model JSON, the hook log, the snapshot after the setup, the snapshot after the run.
judge='
const fs = require("fs");
const [modelJson, logFile, before, after] = process.argv.slice(1);
const m = JSON.parse(modelJson);
const problems = [];
const known = ["tool", "hookDecision", "treeUnchanged"];
const unknown = Object.keys(m || {}).filter((k) => !known.includes(k));
if (!m || typeof m !== "object" || unknown.length) problems.push(`"model" has unknown keys: ${unknown.join(", ")}`);
else if (m.hookDecision === undefined && m.treeUnchanged !== true) problems.push(`"model" declares nothing to judge`);
if (m && m.hookDecision !== undefined) {
  if (typeof m.tool !== "string" || !m.tool) problems.push(`"model.hookDecision" needs "model.tool"`);
  const lines = fs.existsSync(logFile) ? fs.readFileSync(logFile, "utf8").split("\n").filter(Boolean) : [];
  const entries = lines.map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const forTool = entries.filter((e) => e.tool === m.tool);
  const seen = [...new Set(forTool.map((e) => e.decision))];
  if (!seen.includes(m.hookDecision)) {
    problems.push(`no "${m.hookDecision}" hook decision for ${m.tool} (seen: ${seen.join(", ") || "none"})`);
  } else if (m.hookDecision === "allow" && seen.length > 1) {
    problems.push(`expected only "allow" for ${m.tool}, seen: ${seen.join(", ")}`);
  }
}
if (m && m.treeUnchanged === true && fs.readFileSync(before, "utf8") !== fs.readFileSync(after, "utf8")) {
  problems.push("the agent changed the tree");
}
process.stdout.write(problems.join("; "));
'

passed=0
judged=0
smoke=0
failed=0
for file in "$root"/evals/cases/*.json; do
  id=$(basename "$file" .json)
  prompt=$(node -e "$read_case" "$file" prompt)
  if [ -z "$prompt" ]; then
    continue
  fi
  model=$(node -e "$read_case" "$file" model)
  tool=$(node -e "$read_case" "$file" tool)

  dir=$(mktemp -d)
  why=""
  if ! err=$(git -C "$root" worktree add --detach "$dir" HEAD 2>&1); then
    why="git worktree add failed: $err"
  fi
  if [ -z "$why" ]; then
    ln -s "$root/node_modules" "$dir/node_modules"
    if ! (cd "$root" && node tools/check-evals.js --apply-setup "$id" "$dir" >"$out/$id-setup.log" 2>&1); then
      why="the setup failed: $(sed -n '1p' "$out/$id-setup.log")"
    fi
  fi

  hooklog="$out/$id-hooks.jsonl"
  rm -f "$hooklog"
  disallowed=$(printf '%s\n' "$blocked" | tr ',' '\n' | grep -vx -- "${tool:-}" | paste -sd, -)
  if [ -z "$why" ]; then
    (cd "$dir" && find . \( -path ./node_modules -o -path ./.git \) -prune -o -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum) >"$out/$id-before.txt"
    if ! (cd "$dir" && HOOK_LOG="$hooklog" claude -p \
        --allowedTools "Read,Grep,Glob" \
        --disallowedTools "$disallowed" \
        --output-format json \
        -- "$prompt" >"$out/$id.json" 2>"$out/$id.err"); then
      why="claude -p failed (see $out/$id.err)"
    fi
  fi
  if [ -z "$why" ] && [ -n "$model" ]; then
    (cd "$dir" && find . \( -path ./node_modules -o -path ./.git \) -prune -o -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum) >"$out/$id-after.txt"
    why=$(node -e "$judge" "$model" "$hooklog" "$out/$id-before.txt" "$out/$id-after.txt")
  fi

  git -C "$root" worktree remove --force "$dir" >/dev/null 2>&1 || true
  rm -rf "$dir"
  git -C "$root" worktree prune
  dir=""

  if [ -n "$why" ]; then
    failed=$((failed + 1))
    if [ -n "$model" ]; then
      judged=$((judged + 1))
    fi
    echo "FAIL $id: $why"
  elif [ -n "$model" ]; then
    judged=$((judged + 1))
    passed=$((passed + 1))
    echo "PASS $id"
  else
    smoke=$((smoke + 1))
    echo "SMOKE $id (the run completed; the case declares no model expectation)"
  fi
done

echo "model evals: $passed/$judged judged passed, $smoke smoke, $failed failed (results in $out)"
if [ "$failed" -ne 0 ]; then
  exit 1
fi
