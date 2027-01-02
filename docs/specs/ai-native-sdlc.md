# Project specs: alignment with the AI-native SDLC playbook

Status: draft for owner review. Docs only. No source, build or coach-facing change.

## Sources

- Blog: "The AI-native SDLC playbook" (Claude blog, 21 August 2026). Read in full in the browser on this session.
- Course: "The AI-native SDLC playbook" (Claude Academy). Not read by this session: the host is blocked from the sandbox. The course outline and its dependency and first-play notes come from owner-supplied files (`d6ef29ca-ai-native-sdlc-project-specs.md`, then `4d016121-ai-native-sdlc-project-specs.md`). They are not re-verified here.

## How to use this file

Each spec is something the project must accomplish. A spec is met when its evidence exists. Specs marked **Core** are prerequisites for most others. The "Repo now" line states what this repo has after round 3 (`docs/plan/261025-sdlc-round-3.md`). Round 3 made the repo a worked example of the article: `docs/playbook/README.md` maps each play to its files.

Status key: **Met**, **Partly**, **Not yet**, **Not applicable** (the kit has one builder and no team, so the playbook's team step does not apply).

---

## 0. Foundations

**S-00.1 Artifact chain (Core).** Each stage commits an artifact the next stage reads: intent -> spec -> plan -> change + tests -> PR with review findings -> incident record. Git history is the audit trail.
- Evidence: each change links to its intent, spec and plan.
- Repo now: **Partly**. Intent, plan and PR exist, and `check:intent` now fails a coach-facing change whose plan does not link an Accepted intent. No change has gone through the full chain yet: every plan so far says `Intent: none`. The spec sits in the plan file (S-02.1).

**S-00.2 Human judgment at the gates.** Humans own each decision that needs personal judgment. Attention moves to reviewing artifacts at gates.
- Evidence: each gate names a human approver and the approval is recorded.
- Repo now: **Met**. The owner approves intents, plans and every release. `docs/project/README.md` ("Gates and who approves them") names each gate, its approver and its record.

**S-00.3 Source of truth per artifact (Core).** One system is named as the source of truth for each artifact (repo, or a legacy tool with a link to the commit).
- Evidence: a written mapping of artifact to source of truth.
- Repo now: **Met**. `docs/project/README.md` ("Where each record lives") names the record for each artifact. The repo is the source of truth.

**S-00.4 Governance as enforced behavior.** Controls are enforced by configuration and hooks where they must always hold. Allow and block decisions are logged.
- Evidence: hook and permission config in version control; decision logs.
- Repo now: **Partly**. The hooks do not run in a cloud task of a project (`docs/building.md`, "Where they run"). Every hook is a script in `tools/` named in `.claude/settings.json`. Each one logs its allow, ask or block decision to `.claude/logs/hook-decisions.jsonl`. The log is local to the session, so a decision that matters goes into the loop entry.

**S-00.5 Measure each stage.** One leading and one lagging indicator per stage, read from existing data (git, PR metadata, CI, telemetry, incident tracker).
- Evidence: indicators defined; data source named.
- Repo now: **Met**. `docs/project/measures.md` names a leading and a lagging indicator per stage and its data source. `npm run measures` reads the git-based ones.

---

## Stage 1: Plan (intent)

**S-01.1 Intent captured once (Core).** An idea becomes an intent file in the originator's words: problem, outcome, affected users and systems, constraints, open questions, status, author.
- Prerequisite: intent template; a version-controlled home for intent.
- Evidence: intent files in git with author and date.
- Repo now: **Met**. `docs/intent/TEMPLATE.md` has Author, Date, Users, Constraints and a one-line Status. `check:intent` checks each intent file's format.

**S-01.2 Non-engineers can commit intent.** Originators without git skills commit through a connector from their AI client.
- Repo now: **Partly**. `.github/ISSUE_TEMPLATE/intent.yml` lets the owner file an intent from GitHub without git. The builder copies it into `docs/intent/`, and the repo file is the record.

**S-01.3 Owner accepts or rejects.** The owner reviews and corrects every intent, including ones raised by an event. Acceptance starts design; rejection closes the review.
- Evidence: accept or reject recorded as a merge or closed review.
- Repo now: **Met**. The Status line is `Proposed`, `Accepted <yymmdd> by owner` or `Rejected <yymmdd> by owner: <reason>`, and `check:intent` checks it.

**S-01.4 Intent measured.** Time from first idea to committed intent; accept rate; edits to intent after acceptance and before the first spec.
- Repo now: **Partly**. `npm run measures` lists each intent with its date, author, status and its edits after acceptance. The time from first idea is not in git.

---

## Stage 2: Design (spec)

**S-02.1 Requirements and design in one session (Core).** An accepted intent becomes a spec in one prompted session, constrained by policies held as skills. Concerns are flagged.
- Prerequisites: intent template (S-01.1); policies as skills (S-03.4).
- Evidence: spec committed next to intent, with the prompt and skill versions.
- Repo now: **Met**. A spec is its own file in `docs/spec/`, committed after its intent and before its plan, with `Skills: <name>@<sha>`, the prompt and the flagged concerns. `check:spec` checks that it links an accepted intent and that each skill version is a real commit of that skill. Round 3's own spec is the first: `docs/spec/261025-playbook-example.md`.

**S-02.2 Owner reviews, does not write.** The owner checks the spec against the intent, resolves flagged concerns, and signs off. A technical reviewer decides higher-risk items.
- Repo now: **Partly**. The owner's sign-off is the merge and the intent's Accepted line. Plans have a one-line Status, but older plans still say Proposed after their merge. **Not applicable** for a technical reviewer.

**S-02.3 Design simulation for front end.** Prototype from intent in a design tool, then export to code.
- Repo now: **Not applicable** unless a new card needs a prototype first.

**S-02.4 Spec triggered on acceptance.** A non-interactive job on intent merge creates the spec as a pull request.
- Repo now: **Not yet**. The spec is written by hand in the session. A model-written spec PR needs an API key and the setting that lets Actions open pull requests (owner decisions).

**S-02.5 Design measured.** Time from intent commit to spec commit; spec commits after the first plan commit for the same change.
- Repo now: **Met**. `npm run measures` gives the hours from intent to spec, spec commits after the first plan commit, and plan rework.

---

## Stage 3: Build

**S-03.1 Plan before code (Core).** No implementation starts without an accepted plan. The plan names the files, the order, the risks and the proof.
- Evidence: plan file committed before the first source edit.
- Repo now: **Met**. CLAUDE.md requires it; `docs/plan/` holds the plan files; the Spec section is now in the template.

**S-03.2 Plan kept in sync.** When the build departs from the plan, the plan changes in the same commit. A hook may enforce it.
- Repo now: **Partly**. `check:plan-diff` (PR #25) warns when a changed file is not in the plan; a listed glob such as `evals/cases/*.json` covers its files. It does not block, by decision, until its five-PR measure is read.

**S-03.3 Repository knowledge in CLAUDE.md (Core).** A version-controlled file under one page, with commands, conventions, architecture pointers and the known agent mistakes. A mistake made twice goes into it.
- Evidence: CLAUDE.md in git with history of additions.
- Repo now: **Met**. `CLAUDE.md` exists and is updated in the loop.

**S-03.4 Institutional knowledge as skills.** Rules that must be applied consistently are skills (a folder with `SKILL.md`, trigger in the header, instructions in the body). Repo-specific content stays in CLAUDE.md.
- Repo now: **Partly**. `.claude/skills/` has `plain-english`, `release` and `security`. Brand and UX rules are still prose in README.md.

**S-03.5 Hooks back non-negotiable rules.** Rules that must always hold have a hook: protected paths, lint after edits, no secrets in diffs. Build hooks are fast and file-scoped.
- Repo now: **Partly**. The hooks do not run in a cloud task of a project; there `.githooks/pre-push` stops a secret. On a computer, build outputs are blocked, `src/` is linted after each edit, and `tools/hook-secrets.js` blocks a key or token. Hooks read input through `tools/hook-io.js` and fail closed. `npm run check:hooks` runs 110 cases, including a lint block on a planted tree.

**S-03.6 Parallel sessions with isolation.** Several agent sessions, each in its own git worktree. Tasks that touch the same files run one after another.
- Repo now: **Met** as a written rule. CONTRIBUTING.md ("Parallel sessions") gives one worktree per task. This refactor ran four sessions this way.

**S-03.7 Repeated work as subagents.** Repeated jobs are subagent definitions in `.claude/agents/` (name, when to use, tool limits), reviewed in git.
- Repo now: **Met**. `.claude/agents/` has `verifier`, `reviewer`, `researcher` and `simplifier`. `check:config` fails on an agent with a wrong name, no description or no tools line.

**S-03.8 Auto mode only with guardrails.** Auto-accept after plan approval is allowed for routine, well-tested work once the guardrails are mature.
- Repo now: **Partly**, by choice. CONTRIBUTING.md ("Auto mode") allows it only for routine work with an approved plan, no `src/` or `tests/` change, and `npm run check` passing. `check:config` fails if settings set `bypassPermissions`.

**S-03.9 Source-of-truth configuration applied.** The pattern from S-00.3 is wired up, including any legacy write-back.
- Repo now: **Not applicable** (no legacy tracker in use).

**S-03.10 Build measured.** Share of changes merged from the first pass; time from plan approval to merged PR; rework cycles; plan-to-diff match.
- Repo now: **Partly**. `npm run measures` gives the plan-to-merge time and plan rework. The share merged from the first pass is not in git.

---

## Stage 4: Test

**S-04.1 Agent verifies its own work (Core).** Each session checks its work before the owner sees it. Each check is one command that exits non-zero on failure, listed in CLAUDE.md. Completion means showing the output.
- Repo now: **Met**. CLAUDE.md lists `npm run lint`, `npm run check` and `node build.js dummy.html`; the `verifier` agent runs them; the browser suites run with `tests/run.sh`.

**S-04.2 Quantified goals.** Each task has a measurable done condition.
- Repo now: **Partly**. The plan template has a `Risk and the test` section, and `check:plan-diff` warns when a new plan has none. Four older plans have no "How we will know" section.

**S-04.3 Bug fixes start from a failing test.** Reproduce the bug as a test, commit it, then fix the code. A hook blocks test edits during a fix.
- Repo now: **Partly**. CONTRIBUTING.md writes down the order, and `check:fix-order` warns when a `fix:` commit to `src/` has no earlier test commit. The gate in `tools/hook-gate.js` asks before any `tests/` edit, not only during a fix. Neither blocks.

**S-04.4 Visual loop for UI work.** The agent screenshots and compares against the mock over two or three rounds.
- Repo now: **Met**. The visual guard (`tests/guard/`) checks 5 cards at 2 widths.

**S-04.5 Continuous evals in CI (Core).** 20 to 50 real tasks with checks; run in CI on schedule and on changes to CLAUDE.md, skills or hooks; a pass-rate threshold gates those changes.
- Repo now: **Partly**. `evals/` holds 19 deterministic guardrail evals, each with a twin, run by `check:evals` at a 100% threshold and by `config-evals.yml` when the configuration changes. They check the guardrails, not the agent's behaviour. Model-run evals need an API key (owner decision).

**S-04.6 Incidents become evals.** Each production incident adds an eval.
- Repo now: **Partly**. `docs/incidents/TEMPLATE.md` asks for the eval each incident adds, and `check:config` fails an incident file without one. No incident has been recorded yet.

**S-04.7 Test measured.** Pass rate over time; time from incident to eval; first-pass CI success.
- Repo now: **Partly**. `check:evals` gives the pass rate on each run, and `npm run measures` counts fix commits with an earlier test. CI pass rates live on GitHub.

---

## Stage 5: Deploy

**S-05.1 Layered agent review on every PR (Core).** Every PR gets the same review passes, with findings ranked. `REVIEW.md` defines the passes, what counts as Important, and a cap on nits.
- Repo now: **Partly**. `REVIEW.md`, the PR template and the `reviewer` agent define the passes. Since 2 January 2027 a fresh reader reads each change before its pull request opens, and the pull request has the result. That is a rule and not a check.

**S-05.2 Review findings feed back.** The agent answers review comments on its own PRs. A repeated error goes into CLAUDE.md. REVIEW.md is tuned monthly.
- Repo now: **Partly**. The loop writes repeats into CLAUDE.md. REVIEW.md has a dated "Tuning" section, and `check:config` fails when it is more than 35 days old.

**S-05.3 Human review reserved for intent and risk.** The owner approves each PR; branch protection requires approval; critical code keeps full review.
- Repo now: **Partly**. `.github/CODEOWNERS` names the owner for every path and lists the critical paths. `main` is protected since 24 December 2026: a pull request with three green checks, and no approval, because the only owner is also the author. `ops/risk.json` says which paths are critical.

**S-05.4 Hooks as approval gates (Core for release).** Sign-offs that must survive automation are hooks. A blocked action explains how to get approval.
- Repo now: **Partly**. In a cloud task of a project the sign-off is a written rule, because no hook runs. On a computer, `tools/hook-gate.js` asks before a release start in any form (`./release.sh`, `bash release.sh`, `npm run release`) and a push to `main`; round 1 matched only `./release.sh`. Since round 3 a publish to the live artifact asks the owner too, and the settings deny reads of secret files (`tools/check-settings.js`).

**S-05.5 Managed settings for regulated work.** A locked-down environment set by an admin.
- Repo now: **Not applicable** (no admin layer, no regulated data). `docs/playbook/examples/managed-settings.json` is a tailored example an admin could apply; it is not applied.

**S-05.6 CI/CD with scoped autonomy.** The agent does judgment steps in CI with scoped credentials; its changes arrive as PRs; the production gate is human. Rollback is rehearsed.
- Repo now: **Partly**. Changes arrive as PRs. `./release.sh --dry-run` builds HEAD in a throwaway worktree. The `release` agent reaches the gate and cannot pass it. `tools/rehearse-rollback.sh` checks the previous tag only, not the page body, and runs every week in `scheduled-scan.yml`. A read-only triage step in `ci.yml` and the model evals in `config-evals.yml` stay off until the owner adds `ANTHROPIC_API_KEY`.

**S-05.7 Deploy measured.** Wait time at each gate; violations after hooks; share of pipeline failures triaged without paging; DORA metrics.
- Repo now: **Partly**. `npm run measures` gives merged PRs per week and the days between releases. Gate wait time is not measured.

---

## Stage 6: Maintain

**S-06.1 Triggers start the loop (Core).** A metric breach, ticket, chat message or schedule starts the agent headlessly, which writes findings as intent.
- Repo now: **Partly**. A failed scheduled or hand-started run of `scheduled-scan.yml` or `full-tests.yml` opens one `intent` issue, which the builder copies into `docs/intent/`. The weekly bands run (`.github/workflows/bands.yml`) writes an intent draft on a 3σ breach of PR cycle time and opens one `intent` issue. No agent runs headlessly yet.

**S-06.2 Severity-scaled response.** A deterministic monitor compares a metric to a baseline; the response scales with the breach size; the agent has no production access.
- Repo now: **Partly**. `ops/bands.yaml` and `tools/check-bands.js` compare PR cycle time from git with a rolling baseline and Western Electric rules: 1σ logs, 2σ writes the evidence for a diagnosis, 3σ proposes an intent. Detection has no model in it (`test:bands`). The diagnosis step itself needs an API key.

**S-06.3 Confidence gates between stages.** A deterministic check or a reviewing agent decides whether a stage's output continues or escalates.
- Repo now: **Partly**. Deterministic gates: plan before source, plan links an accepted intent, lint and check on the PR, the smoke and full suites, the guardrail evals, the scan's red run. Warnings only: plan diff, fix order, the visual guard. Owner gates: merge, release start, publish. No gate yet: review findings to merge, and the post-publish tag check.

**S-06.4 Scheduled security scans.** Scheduled scans of connected repos; findings validated and rated; small fixes via review; larger issues as intent; dismissals recorded with reasons.
- Repo now: **Partly**. `scheduled-scan.yml` runs a dependency audit, the secret scan and `npm run check` every week, and a failure opens an intent issue. A dismissal is recorded in the loop entry by rule, not by a check. It has not run on GitHub yet.

**S-06.5 Incident response in the open.** The agent joins incident channels; diagnosis and fix stay in the channel; post-mortems go to a versioned lessons file.
- Repo now: **Partly**. No incident channel. `docs/incidents/TEMPLATE.md` is the record, and each one names its loop entry and its eval.

**S-06.6 Maintain measured.** Breach-to-intent time; share of findings that become fixes; repeat incidents; finding-to-patch time; scan versus production findings.
- Repo now: **Partly**. `npm run measures` counts loop entries and how their open items end.

---

## Dependency order (from the owner-supplied notes)

1. S-00.1 artifact chain, S-01.1 intent, S-03.3 CLAUDE.md, S-04.1 self-check: no prerequisites.
2. S-02.1 needs S-01.1 and policies as skills (S-03.4).
3. S-03.1 plan before code needs an intent or spec and CLAUDE.md.
4. S-04.5 evals need S-03.3 and S-04.1.
5. S-05.1 review needs S-03.3 and optionally skills and subagents.
6. S-05.4 hooks and S-05.5 managed settings need the governance decisions in S-00.4.
7. S-06.1 triggers need S-01.1 and S-05.6.

**First plays for this project:** S-03.3 (CLAUDE.md, met), S-04.1 (self-check, met), S-01.1 (intent, met). All three are already in place. S-00.3 is now met too. The next play by dependency is S-04.5 (evals, deferred by owner decision).

---

## 4. Cross-cutting requirements for this project

- **Source of truth (S-00.3):** the repo for all artifacts: intent, plan, CLAUDE.md, REVIEW.md, the loop-learnings file. No legacy tracker.
- **Separation of duties (S-00.2, S-05.3):** the agent that writes a change cannot approve or release it.
- **Logging (S-00.4):** gate decisions and releases are in git or PR history.
- **Permissions:** the agent's commands and file reach stay within `.claude/settings.json`. No secrets in the repo.
- **Size (S-03.3):** CLAUDE.md stays short enough to read in one pass.
- **Start small (course notes):** adopt the plays with no prerequisites first, then add gates and evals as the process matures.

## 5. Adaptation for this kit

- The playbook assumes teams, change boards and regulators. This kit has one builder and a live page. Keep the gates one builder can hold: intent, plan, review, owner release. Add no team steps (CONTRIBUTING.md, "Content rules").
- The live artifact is the production system. The owner's approval is its release gate (S-05.4). Rollback is a publish of the saved previous page (README, "Rollback").
- Coach-facing text is out of scope for this spec. A change to what a coach sees needs its own intent file.

## 6. Gaps and decisions

| # | Gap | Spec | Decision | Next step |
|---|---|---|---|---|
| G1 | No spec step between intent and plan | S-02.1 | Done in round 3: `docs/spec/` | `check:spec` |
| G2 | No eval suite | S-04.5, S-04.6 | Partly | Guardrail evals in `evals/`; model-run evals need an API key |
| G3 | No subagent definitions or parallel-session note | S-03.6, S-03.7 | Done | `.claude/agents/`, CONTRIBUTING.md |
| G4 | No scheduled security scan or thresholds | S-06.2, S-06.4 | Done for the scan | `scheduled-scan.yml`; thresholds wait for a metric |
| G5 | Course not read by this session | All | Open | Use the owner-supplied notes; re-check the course from an allowed host |
| G6 | Review-on-open is still a proposal | S-05.1 | Open (owner) | Owner decision in `docs/intent/261025-review-on-open.md` |
| G7 | No source-of-truth mapping written | S-00.3 | Done | `docs/project/README.md` |
| G8 | No measure tally | S-00.5, S-01.4, S-02.5, S-03.10, S-04.7, S-05.7, S-06.6 | Partly | `npm run measures`; CI and gate-wait numbers stay manual |
| G9 | Hook decisions not logged; inline hooks untested | S-00.4, S-03.5 | Done | `tools/hook-*.js`, `check:hooks` |
| G10 | No secret scan | S-03.5, S-06.4 | Done | `tools/hook-secrets.js`, `check:secrets` |
| G11 | Branch protection not confirmed | S-05.3 | Done | `main` is protected since 24 December 2026 (read again on 2 January 2027): a pull request with green checks. No code owner review, because the only owner is also the author |
| G12 | Hooks failed open on bad input; release gate missed `npm run release` and `bash release.sh`; two reasons gave invalid output | S-03.5, S-05.4 | Done | `tools/hook-io.js`, `check:hooks` (110 cases) |
| G13 | `release.sh` went on after a failed fast check | S-05.6 | Done | `set -euo pipefail`, `--dry-run` |
| G14 | No plan links an intent; intent format not checked | S-00.1, S-01.1, S-01.3 | Done as a check | `check:intent` |
| G15 | Publish has no hook | S-05.4 | Done | `tools/hook-gate.js` asks before an `Artifact` publish to the live url |
| G17 | The repo did not show the article play by play | All | Done | `docs/playbook/`, `check:playbook` |
| G18 | Model-run steps (evals, build triage, band diagnosis) | S-04.5, S-05.6, S-06.2 | Open (owner) | Built and switched off; add `ANTHROPIC_API_KEY` to turn them on. They never run on a pull request, and model evals are smoke tests until a case declares a model expectation |
| G16 | `tests/run.sh` exits 0 on failure; `tests/unit/data-check.js` re-joins packs its own way | S-04.1 | Open (owner) | Both are under `tests/`, so the owner approves the edit |

## 7. Measures to start recording

From git history and PR metadata; no new tool needed: time from intent to plan commit; rework commits per change; first-pass CI success; review findings per PR; repeat findings (same rule cited twice); release and rollback counts.
