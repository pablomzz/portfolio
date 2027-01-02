# Stage 3: Build

The article says nothing is built without an accepted plan. The knowledge the agent needs lives in files it reads: `CLAUDE.md`, skills and subagent definitions. The rules that must always hold run as hooks, not as habits. In this repo one builder steers several Claude sessions, so these files and hooks do the work a team's reviewers and wiki would do. Seven plays cover the stage, including the article's sidebar on the source of truth.

## Play: Plan mode as the default starting point

Status here: Adopted. Every change has a plan file committed before its first source edit, and `check:plan` fails when the order is wrong.
Article: "Nothing is implemented without an accepted plan." (page 15)

### What changes

Before, the builder read the request and started editing. How the change would be made lived in the session and was lost with it. Now each session starts in plan mode, reads the intent and the spec, and writes a plan. The plan names the files in order, the risk, and the test that covers it. The owner questions the plan until it could be built from the file alone. The plan is committed, and the diff is later read against it.

### Getting started

- Prerequisites, in the article: the intent or spec, if one exists, and `CLAUDE.md` helps.
- Prerequisites, here: the intent in `docs/intent/` and the spec in `docs/spec/` for a coach-facing change. A small fix needs only the plan, with `none: <reason>` under its `## Intent`. `CLAUDE.md` says "Plan before code" and names the template.
- Infrastructure, in the article: Claude Code with access to the repository.
- Infrastructure, here: a Claude Code session in a worktree of this repo, the template `docs/plan/TEMPLATE.md`, and the checks `tools/check-plan-order.js` and `tools/check-plan-diff.js`.

### How to execute it here

1. Start the session in plan mode. Claude can read the repo but cannot edit files until the plan is accepted.
2. Give Claude the intent and the spec, for example `docs/intent/261025-playbook-example.md` and `docs/spec/261025-playbook-example.md`. Ask for a plan that names the files, the order and the tests.
3. Question the plan: what could it break, which step is most at risk, and what did Claude choose not to do?
4. Iterate until a builder who never saw the conversation could carry out the plan from the file alone.
5. Write it from the template: `cp docs/plan/TEMPLATE.md docs/plan/<yymmdd>-<short-name>.md`. Fill `## Intent`, `## Spec`, `## Files to change, in order`, `## Risk and the test that covers it` and `## How we will know`.
6. Commit the plan before any other file: `git commit -m "docs(plan): <title>"`.
7. Accept the plan and let Claude build it. Run `npm run check:plan` (the plan came first) and `npm run check:plan-diff` (warns about a changed file the plan does not list).
8. When the build departs from the plan, update the plan in the same pull request. The warnings from `check:plan-diff` show where.

### What it looks like here

This round's plan is `docs/plan/261025-sdlc-round-3.md`. It links the intent and the spec, then lists eight steps, each with its files. Shortened:

```
## Files to change, in order
2. Guide, stages 1 to 3 (R1 to R3): docs/playbook/README.md, ...
3. Guide, stages 4 to 6 (R1, R2): docs/playbook/04-test.md, ...
...
## Risk and the test that covers it
- Risk: the guide names a file that does not exist, or skips a play.
  Test: check:playbook fails on a missing path, a missing play or a missing part.
```

Each step names its own files, so steps 2 to 7 can run in parallel sessions (see the last play in this stage).

### Governance

The design review happens on the plan, before any code, when a change of course is still an edit to a document. Plan mode itself stops edits until the plan is accepted. The plan file and its later commits are the record, and `check:plan` fails a branch whose source edit came before its plan.

The article has an engineer approve routine plans and a tech lead approve risky ones. Here the owner holds both gates. The plan's Status line says `Proposed` until the owner accepts it. For this round, the owner set the scope in chat and signs off at the merge. A plan Status that still says `Proposed` after its merge is a known gap in the record.

### How to measure it

- Leading: minutes from the plan commit to the first commit on a file it lists, and to its merged pull request. Source: `npm run measures` (Build section).
- Lagging: plan rework, as commits to a plan after its first commit, and the share of changes merged from the first pass. Source: `npm run measures` (Design section) for rework; the first-pass share is not measured yet: review rounds live on GitHub, not in git.

## Play: Auto mode

Status here: Partly. On a computer, auto mode is off by default and allowed only for routine work. Cloud tasks run in it, and its use is not logged.
Article: "auto-accept becomes the default for routine work: a tight spec.md, a small blast radius, and code the tests already cover." (page 18)

### What changes

Before, the builder approved each edit as it came, so the owner watched every step. With auto mode, the owner approves the plan, and Claude applies each change without a prompt for each edit. Review moves from single edits to the artifacts at the end: the diff, the check output and the pull request. The article ties this to the guardrails of the later plays, and so does this repo.

### Getting started

- Prerequisites, in the article: mature guardrails. These are a tuned `CLAUDE.md`, skills that hold policy, hooks that block unsafe actions, and a test suite Claude can run.
- Prerequisites, here: all four exist. `CLAUDE.md`; the skills in `.claude/skills/*/SKILL.md`; the hooks in `tools/hook-*.js`; and `npm run check`, `npm run lint` and the browser suites in `tests/`.
- Infrastructure, in the article: Claude Code, used with worktrees for parallel work.
- Infrastructure, here: the rules in `CONTRIBUTING.md` ("Auto mode"), and `.claude/settings.json`, which never sets `bypassPermissions`.

### How to execute it here

1. Commit an approved plan for the change (the plan mode play above).
2. Confirm the work is routine: no change to `apps/kit/src/` or `tests/`, and `npm run check` passes before you start.
3. Switch the session to auto mode in Claude Code.
4. Let Claude work through the plan. On a computer the hooks still run on every call: `tools/hook-gate.js` still asks before a release start, a push to `main`, a `tests/` edit or a publish to the live artifact.
5. Run `npm run lint`, `npm run check` and `node build.js /tmp/x.html` at the end, and read the output.
6. Review the diff against the plan, not each edit.

### What it looks like here

The rules in `CONTRIBUTING.md`, section "Auto mode":

```
- On a computer, auto mode is off by default, and each edit is approved as it comes.
  A cloud task of a project runs in auto mode, with no hooks.
- On a computer it is allowed for routine work only: an approved plan, no change to
  `apps/kit/src/` or `tests/`, and `npm run check` passing before and after.
- It never covers a release, a push to `main`, a merge or a publish. Those still ask
  the owner, in every kind of session.
- `.claude/settings.json` never sets `bypassPermissions`. `check:config` fails if it does.
```

The session that wrote this stage ran in auto mode within those rules. It worked from the committed plan, changed only docs and one tool, and touched nothing in `apps/kit/src/` or `tests/`.

### Governance

Auto mode removes the prompt for each edit, not the gates. That is true where the hooks run. In a cloud task of a project they do not run, and git, GitHub and a written rule take their place (`docs/building.md`, "Where they run"). On a computer, the hooks still block a build output edit and a secret. They still ask the owner before a release, a push to `main`, a `tests/` edit or a live publish. `tools/check-config.js` fails when `.claude/settings.json` sets `bypassPermissions`, so the shared settings cannot switch the guardrails off.

The gap: nothing records which sessions ran in auto mode, so the rule is followed by the builder, not enforced by a check.

### How to measure it

- Leading: the share of routine changes built in auto mode. Source: not measured yet: the session mode is not written to git or to the hook log.
- Lagging: rework on changes built in auto mode, compared with the others. Source: not measured yet: plan rework is in `npm run measures`, but no change is tagged with the mode it was built in.

## Play: Legacy systems and the source of truth

Status here: Adopted. `docs/project/README.md` names one record for each artifact, and the git record wins over any copy.
Article: "for every artifact the process produces, name one system as the source of truth" (page 18)

### What changes

The article's sidebar is about tools that already hold the record, such as a tracker or a requirements tool. This repo has no such tracker. It has a claude.ai Project that kept the builder docs before the repo did, and that Project still holds copies. Before, a builder could not tell which copy was current. Now a table names the record for each artifact, and the git record wins.

### Getting started

- Prerequisites, in the article: none named; it applies to every artifact the process produces.
- Prerequisites, here: the list of artifacts in the chain: intent, spec, plan, loop entries, version log, review rules, live page, incidents and evals.
- Infrastructure, in the article: either the legacy tool as the record with a connector, or linkage both ways as the minimum bar.
- Infrastructure, here: the repo is the record. The claude.ai Project keeps copies only. The live page is the artifact, read by its url.

### How to execute it here

1. List each artifact the process produces.
2. For each one, name the record and any copy, in the table "Where each record lives" in `docs/project/README.md`.
3. Name the check or link that keeps it true, for example `check:loop` for the loop entries.
4. Write the rule into `CLAUDE.md`: where a copy in the claude.ai Project differs from git, the newest commit in `docs/project/` is the record.
5. Link back from git to the outside record: the version log names the live page's generator tag, and each loop entry names its pull request.

### What it looks like here

Two rows of the table in `docs/project/README.md`, shortened:

```
| Record | Git record | Copy in the claude.ai Project | Link or check |
| Loop entries | docs/project/loop-learnings.md | claude/learnings.md | npm run check (check:loop) |
| Live page | the artifact at https://claude.ai/artifact/... | none | generator tag, read by url |
```

The live page is the one record outside git. The release steps in `apps/kit/README.md` read it by url and compare its generator tag with the build.

### Governance

One record per artifact means one place to audit. Agents in this repo do not edit the copies in the claude.ai Project. A builder reads them only for the publishing rules, and the git record wins on any difference. The article's write-back through a connector to a legacy tool is not needed here, because no legacy tool holds a record.

### How to measure it

- Leading: the share of records in the table that have a check or a link in the last column. Source: `docs/project/README.md`, read by hand.
- Lagging: the times a builder acted on a stale copy in the claude.ai Project. Source: not measured yet: such a case would be a loop entry in `docs/project/loop-learnings.md`, and none has been recorded.

## Play: The CLAUDE.md

Status here: Adopted. `CLAUDE.md` is in git at the repo root, and a mistake Claude makes twice goes into it in the same pull request.
Article: "When Claude makes a mistake twice, the correction goes into CLAUDE.md." (page 20)

### What changes

Before, what a new builder session needed to know was spread across the README, the claude.ai Project and chat. Now `CLAUDE.md` holds it, and every session reads it first. It names the commands, the conventions, where things live, how to verify work, and the mistakes Claude has made twice. It changes whenever a mistake repeats.

### Getting started

- Prerequisites: none, as in the article. This play can start first.
- Infrastructure, in the article: none beyond the repo.
- Infrastructure, here: `CLAUDE.md` at the repo root, and `tools/check-config.js`, which fails when the rules the gates depend on are dropped from it.

### How to execute it here

1. Start from what `/init` generates, then cut it to what a new session needs at its start.
2. Shape it in the article's sections: `## Commands`, `## Conventions`, `## Architecture`, `## Verifying your work` and `## Mistakes Claude made twice`.
3. Keep it short. Claude reads all of it at the start of every session, so a stale line costs context for no gain.
4. When Claude makes the same mistake twice, add the correction under `## Mistakes Claude made twice`, in the same pull request as the fix.
5. Run `npm run check:config` after each edit. It fails when "Verifying your work" loses its lint, check or build command, or when another of the article's sections is gone. It also fails when the file is longer than 60 lines.

### What it looks like here

`CLAUDE.md` is reshaped in this round into the article's sections, with two of the repo's own:

```
# AI Coach Kit: notes for Claude builder sessions
## Commands
## Conventions
## Architecture
## Workflow
## Verifying your work
## Mistakes Claude made twice
## Cloud sessions
```

Each line under `## Commands` says what success prints, for example "`node build.js dummy.html` (prints `built dummy.html <bytes> bytes (5 packs checked)`)". "Verifying your work" lists `npm run lint`, `npm run check` and `node build.js dummy.html`, which must print `(5 packs checked)`. The file is 57 lines long.

The mistakes heading holds four entries:

- the rule itself: a mistake made twice goes into this file, in the same pull request;
- shell scripts start with `set -euo pipefail`, and never call a function or a step list on the left of `&&` or `||`;
- never `git add -A` while agent worktrees exist in the repo's worktrees folder;
- a gate fails closed: a hook that cannot read its input blocks or asks.

The `set -e` entry came from round 2. A script lost `set -e` inside a `&&` list twice, as the round 2 loop entry in `docs/project/loop-learnings.md` records.

### Governance

The file is in git, so the instructions the agent follows can be read and audited, and each change has a commit. `.github/CODEOWNERS` names the owner for every path, so the owner approves each change to `CLAUDE.md` in review. `check:config` and the guardrail evals in `evals/cases/` fail when the file drops a rule a gate depends on.

### How to measure it

- Leading: how often Claude repeats a mistake that `CLAUDE.md` should have caught. It is read as the commits to the file and its "Mistakes Claude made twice" entries. Source: `npm run measures` (Build section: `CLAUDE.md` commits and line count).
- Lagging: time to a first merged pull request for a new member. Source: not measured yet: the kit has one builder, so there is no new member. A fresh session plays that role, and its start time is not in git.

## Play: Skills as institutional knowledge

Status here: Partly. Three skills hold the plain-English, security and release rules; brand and UX rules are still prose, and no test confirms a skill triggers.
Article: "write a skill for institutional knowledge that must be applied consistently" (page 21)

### What changes

Before, the rules for copy, secrets and releases were spread across `apps/kit/README.md`, `CONTRIBUTING.md` and `REVIEW.md`. A session applied them only if it read the right file. Now each rule set is a skill: a folder with a SKILL.md file whose header says when it applies. Claude loads it when the task matches, and the spec in Stage 2 names each skill with its version.

### Getting started

- Prerequisites, in the article: the dependency graph puts `CLAUDE.md` first. Knowledge about the repo then has a home before skills take the rules that hold everywhere.
- Prerequisites, here: `CLAUDE.md`, and a policy that is applied unevenly today.
- Infrastructure, in the article: a skill folder in the repo, or a plugin for the whole organization.
- Infrastructure, here: `.claude/skills/*/SKILL.md` in the repo, so the skills ship with the code. `tools/check-config.js` checks that each skill's name matches its folder and that it has a description.

### How to execute it here

1. Pick one rule that is applied unevenly. The first one here was plain English in pack text.
2. Write it as `.claude/skills/<name>/SKILL.md`, with `name:` and `description:` in the frontmatter. The description says when the skill applies.
3. Name the check behind the rule in the skill body, for example `node tools/check-copy.js` in `plain-english`.
4. Run `npm run check:config`.
5. Test that the skill triggers: ask Claude for the task in a few different ways, and confirm the skill loads each time.
6. When the policy changes, change the skill in a pull request. The owner signs it off as the policy owner.
7. Record the short sha on the spec's `Skills:` line: `git log -1 --format=%h -- .claude/skills/<name>/SKILL.md`.

### What it looks like here

The head of `.claude/skills/plain-english/SKILL.md`:

```
---
name: plain-english
description: Use when writing or editing any text a coach reads in the kit:
  pack text in apps/kit/src/packs, interface text, or copy in apps/kit/src/data. Covers the
  plain-English rules and how to check them.
---
```

The other two are `.claude/skills/security/SKILL.md` and `.claude/skills/release/SKILL.md`. Each names the deterministic check that backs it.

### Governance

A skill is an advisory control: it makes Claude likely to apply the rule, and nothing forces it. Here each skill names a check or a hook that does force it. Plain English has `tools/check-copy.js`. Security has `tools/hook-secrets.js` and `tools/check-secrets.js`. Releases have `tools/hook-gate.js`. Skill changes are reviewed like code, and the owner signs them off.

There are two gaps. Brand and UX rules are still prose in `apps/kit/README.md`, and the trigger test in step 5 is done by hand.

### How to measure it

- Leading: time from the owner approving a policy change to the updated skill merging. Source: PR metadata on GitHub, for pull requests that change `.claude/skills/`, read by hand.
- Lagging: review findings that cite a policy a skill holds, which should fall towards zero. Source: not measured yet: review findings are on GitHub pull requests, and no tool counts them.

## Play: Hooks as build guardrails

Status here: Partly. Four hook scripts run on every matching tool call of a session on a computer. Each logs its decision and fails closed. None runs in a cloud task of a project (`docs/building.md`, "Where they run").
Article: "build-phase hooks should be fast and scoped to the file that changed." (page 24)

### What changes

Before, the rules that must always hold were written down and followed by habit. Now they run as code on each tool call. A hook blocks an edit to a build output, blocks a key or token in new text, and lints `apps/kit/src/` after each edit. The skill makes a breach rare, and the hook makes it close to impossible.

### Getting started

- Prerequisites: none. The article's dependency graph lists hooks among the plays to start anywhere.
- Infrastructure, in the article: Claude Code hooks in the project settings.
- Infrastructure, here: `.claude/settings.json` names each hook; each is a Node script in `tools/hook-*.js` that reads its input through `tools/hook-io.js` and logs through `tools/hook-log.js`.

### How to execute it here

1. Pick a rule that must hold without exception, for example "no secret in a file".
2. Write the hook as `tools/hook-<name>.js`. Read the input with `tools/hook-io.js`, so input it cannot read blocks or asks. Require that file first, so a crash blocks or asks too.
3. Keep it fast and scoped to the file that changed. Heavier checks, such as the browser suites, belong at the pull request.
4. Add the hook to `.claude/settings.json` under the matching tool, for example `Edit|Write`. Start its path from `$CLAUDE_PROJECT_DIR`, because a hook runs in the current folder.
5. Add its cases to `tools/check-hook-gate.js`, and run `npm run check:hooks`.
6. Add a guardrail eval and its twin in `evals/cases/`, and run `npm run check:evals`.

### What it looks like here

Part of `.claude/settings.json`:

```
"PreToolUse": [
  { "matcher": "Edit|Write",
    "hooks": [
      { "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/tools/hook-protect-outputs.js\"", "timeout": 10 },
      { "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/tools/hook-secrets.js\"", "timeout": 10 },
      { "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/tools/hook-gate.js\"", "timeout": 10 } ] } ],
"PostToolUse": [
  { "matcher": "Edit|Write",
    "hooks": [ { "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/tools/hook-lint-src.js\"", "timeout": 120 } ] } ]
```

The build guardrails are `tools/hook-protect-outputs.js`, `tools/hook-secrets.js` and `tools/hook-lint-src.js`. The fourth script, `tools/hook-gate.js`, asks the owner for approval, so it belongs with the approval gates in Stage 5.

### Governance

Each hook logs its allow, ask or block decision to the hook decision log, through `tools/hook-log.js`. That log stays in the session and is not kept in git. A decision that matters goes into the loop entry. `CLAUDE.md` requires that a change to a hook's decision changes its case in `tools/check-hook-gate.js` in the same pull request. `tools/check-config.js` fails when `.claude/settings.json` names a hook script that does not exist.

`tools/check-settings.js`, run by `npm run check:settings`, fails when a tool loses a hook it must run. Edit and Write must run the output guard, the secret scan and the gate before the call, and the lint after it. Bash, `Artifact` and the tools of an artifact connector must run the gate. The check also fails when a deny rule for secret files is gone.

### How to measure it

- Leading: hook decisions per session, by hook and by result. Source: the hook decision log, read by hand; `npm run check:hooks` shows the hooks still decide as their 118 cases expect ("hook check: 118 cases ok").
- Lagging: breaches that reach a pull request anyway, such as a secret or a lint failure found in CI. Source: CI runs on GitHub (`check:secrets` and lint in `.github/workflows/ci.yml`), read by hand.

## Play: Parallel sessions and subagents

Status here: Adopted. Each task in a round runs in its own worktree session, and five repeated jobs are subagent definitions in git.
Article: "The practical ceiling is how many streams one person can review properly" (page 26)

### What changes

Before, the builder ran one task at a time and waited on each build and suite. Now the owner steers several Claude sessions, each in its own git worktree on its own branch. Each repeated job is a subagent with its own context and tool limits. The jobs are to run the checks, review a diff, research, tidy the tools and prepare a release. The owner's job moves to steering and reviewing.

### Getting started

- Prerequisites, in the article: `CLAUDE.md`, since every session reads it. The feedback loop from Stage 4 helps too, so a session can check its own work.
- Prerequisites, here: `CLAUDE.md`, and the one-command checks it lists (`npm run lint`, `npm run check`, the dummy build).
- Infrastructure, in the article: a git repository, and permission settings tuned so sessions are not waiting on prompts for safe commands.
- Infrastructure, here: git worktrees, the rules in `CONTRIBUTING.md` ("Parallel sessions"), and the definitions in `.claude/agents/*.md`. The hooks in `.claude/settings.json` still ask before a release, a push to `main`, a `tests/` edit or a live publish.

### How to execute it here

1. Split the plan into steps that touch different files. The plan's file list shows where they overlap.
2. Give each step its own worktree and branch: `git worktree add ../rk-<topic> -b <topic> main`.
3. Start with two or three sessions. Add more only while the owner can still review each one.
4. Run steps that touch the same files one after another, not side by side.
5. Hand each repeated job to its subagent: `verifier` before reporting done, `reviewer` before a pull request, `researcher` for questions that need many files.
6. Merge the branches in the plan's order, and run the checks after each merge.

### What it looks like here

The head of `.claude/agents/verifier.md`:

```
---
name: verifier
description: Use after a change and before reporting it done, to run the
  project's self-checks and report pass or fail for each one. It never edits files.
tools: Bash, Read, Grep, Glob
---
```

The others are `.claude/agents/reviewer.md`, `.claude/agents/researcher.md`, `.claude/agents/simplifier.md` and `.claude/agents/release.md`. This round runs steps 2 to 7 of `docs/plan/261025-sdlc-round-3.md` in parallel worktree sessions. This file is step 2, and Stages 4 to 6 are step 3.

### Governance

On a computer, each session runs under the same `.claude/settings.json` and the same hooks, so a session cannot do what the shared settings forbid. A cloud task of a project does not read that file (`docs/building.md`, "Where they run"). Each subagent's tools are listed in its file, and `tools/check-config.js` fails an agent with no name, no description or no tools line. The `release` agent has no Edit or Write tool, so it prepares a release and stops at the gate. The definitions are in git and the owner approves changes to them.

### How to measure it

- Leading: concurrent sessions while review quality holds. Source: not measured yet: there is no telemetry export. The merge commits of a round, such as "round 2, step 4", show its sessions in git log.
- Lagging: changes merged per week, read with plan rework. Source: `npm run measures` (Deploy section: merged pull requests per week; Design section: plan rework commits).
