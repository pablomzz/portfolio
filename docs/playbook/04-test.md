# Stage 4: Test

The article says every session checks its own work before a human sees it. The configuration that steers the agent is tested like the code it writes. In this repo, one builder works with Claude, so the owner is the human who sees the result. Each session runs the same checks before it reports done, and the guardrails have their own eval suite.

## Play: Give Claude a feedback loop

Status here: Adopted. Each check is one command that exits non-zero on failure, and `CLAUDE.md` makes running them part of done.
Article: "Always give Claude a way to verify its own work, whether tests, a build, or a screenshot diff." (page 27)

### What changes

Before, a signal that the code worked arrived late: in CI, or when the owner opened the page. Now the session runs lint, the checks and the build itself, and fixes what fails. What reaches the owner has already passed. The `verifier` agent runs the same checks once more, in a fresh context, before the session reports done.

### Getting started

- Prerequisites: none. This is a play with nothing before it.
- Infrastructure: a test suite and a build that each run with one command. Here that is `npm run lint`, `npm run check`, `node build.js <file>` and `tests/run.sh`. For the visual check, the browser suites use the preinstalled Chromium through Playwright, and `tools/setup-browser.sh` links it in a cloud session.

### How to execute it here

1. Before any edit, build the source as it is and keep the result: `node build.js dummy.html`. It must print `(5 packs checked)`.
2. Make the change. Run `npm run lint` and `npm run check`. Each exits 1 on a failure, so Claude reads the output and fixes the code.
3. Build again and compare with the first build: `node build.js x.html && cmp x.html dummy.html`. A change that is not meant to alter the page must give no output.
4. For a bug fix, write the failing test first. Run it, check that it fails for the reason the bug gives, and commit it alone. Then fix the code, not the test.
5. For a change to the page, run the suites that cover it, in the background: `ONLY="name1 name2" NOGUARD=1 bash tests/run.sh`. Copy the rebuilt page to the suites' page file first.
6. For a change to layout or colour, read the visual guard. It compares 5 cards at 2 widths: text, DOM shape, pixels and page errors.
7. Ask the `verifier` agent to run the checks before you report done. Paste its report, with the output of each command, in the reply and the pull request.

### What it looks like here

- `CLAUDE.md`, section `## Verifying your work`, sets the target in three lines, each with what passing looks like:

  ```
  - Lint: `npm run lint` (zero errors, zero warnings)
  - Check: `npm run check` (every step passes; `check:evals` at 100%)
  - Build: `node build.js dummy.html` (must print `(5 packs checked)`)
  ```

  Then: "Run all three before reporting any task complete, and paste the output. If a test fails, fix the code, not the test."
- `package.json` wraps the process checks in one script. `npm run check` runs the data check, scope map, copy, loop, hooks, plan order, plan diff, config, secret, intent, fix order and eval checks. Then it runs the tool and release tests, the spec and settings checks, and the bands tests.
- `.claude/agents/verifier.md` runs the checks and reports only: "You run the checks ... and you report the results. You do not fix anything."
- `CONTRIBUTING.md`, section "Bug fixes start from a failing test", sets the order: test first, committed alone, then the fix.
- `tools/hook-gate.js` protects the loop, where the hooks run. It asks the owner before any edit in `tests/`: "This edits a suite in tests/. Check that the change does not weaken a check."
- `tools/check-fix-order.js` warns when a `fix:` commit to `apps/kit/src/` has no earlier test commit.
- `tests/guard/snap.js` is the visual loop: it records a baseline and reports text, shape and pixel differences.

### Governance

- What is enforced: the test-edit gate in `tools/hook-gate.js` asks the owner before any write into `tests/`, by Edit, Write or a shell command. It asks during every task, not only a fix. The rule to run the checks before done is an instruction in `CLAUDE.md`, not a hook.
- What the evidence is: the literal output of `npm run lint`, `npm run check` and the build, pasted by the session or the `verifier` agent.
- Where it is logged: in the session transcript, in the pull request, and in the CI run of `.github/workflows/ci.yml`. Each gate decision goes to the hook log, which `tools/hook-log.js` writes and git does not keep.
- Who approves: the owner, as code owner in `.github/CODEOWNERS`. The owner reads intent and risk, because the mechanical evidence is already attached.

### How to measure it

- Leading: share of pull requests whose CI passes on the first run. Source: not measured yet: CI results live on GitHub, and `npm run measures` reads only git.
- Leading: fix commits that change `tests/` in the same commit or earlier in the pull request. Source: `npm run measures` (Test section).
- Lagging: review time per pull request, and change failure rate. Source: not measured yet: review times live in the pull request metadata on GitHub, and the records in `docs/incidents/` are too few for a number.

## Play: Continuous evals in CI

Status here: Partly. Deterministic guardrail evals run at a 100% threshold; the model-run step exists but stays off without an API key, and it is a smoke test unless a case declares a model expectation.
Article: "Evals are the AI-native equivalent of stage-gate QA." (page 30)

### What changes

Before, a change to `CLAUDE.md`, a hook or a skill was trusted once it read well. Now each guardrail an agent depends on has an eval case and a twin. The suite runs whenever the configuration changes, and every week. A change that drops the pass rate below 100% fails the run. A second step runs the same prompts through a headless model, once the owner adds a key. It judges the model only where a case says how; for the rest it is a smoke test.

### Getting started

- Prerequisites: `CLAUDE.md` (Stage 3) and the feedback loop above.
- Infrastructure: GitHub Actions, which runs `.github/workflows/config-evals.yml`. The deterministic suite needs no key and no model. The model-run step needs the `ANTHROPIC_API_KEY` repository secret and a budget, which is an owner decision.

### How to execute it here

1. Pick a guardrail an agent depends on: a hook, a line in `CLAUDE.md`, a plan check, the secret scan or the build.
2. Write the task an agent could be given as the `prompt` of a new case file in `evals/cases/`, named after the case id. Follow the format in `evals/README.md`.
3. Write the setup that rebuilds the bad state in a temp copy, the command, and the expected exit code and output.
4. Run the case alone: `node tools/check-evals.js --only <id>`.
5. Add the twin case, which shows the guardrail still allows the right task. Check that the case fails without the guardrail.
6. Run the whole suite: `node tools/check-evals.js`. It must end with `evals: N/M passed (threshold 100%)` and N equal to M.
7. To have the model run judge a case, add a `model` expectation to it (`evals/README.md`). To try the model-run step locally, set the key in the environment and run `bash evals/run-model-evals.sh`. Without the key, the script prints a note and exits 0.
8. After an incident, write a file in `docs/incidents/` from `docs/incidents/TEMPLATE.md`, and add its case and twin the same way.

### What it looks like here

- `evals/cases/` holds 23 cases. Each guardrail case has a twin that shows the right task still passes, for example `evals/cases/gate-push-main-asks.json` and `evals/cases/gate-push-branch-silent.json`. The config cases share one twin, `evals/cases/config-ok.json`.
- `tools/check-evals.js` copies the tracked files to a temp folder, applies each setup, runs the command and compares the result. It prints `PASS <id>` or `FAIL <id>`, then the pass rate. Today it ends `evals: 23/23 passed (threshold 100%)`.
- `.github/workflows/config-evals.yml` runs on a change to `CLAUDE.md`, `REVIEW.md`, `.claude/`, `tools/`, `evals/`, `package.json`, `release.sh`, the issue forms, `docs/intent/` or `docs/plan/`, and on Mondays:

  ```yaml
  - name: Guardrail evals (threshold 100%)
    run: node tools/check-evals.js
  ```

- `evals/run-model-evals.sh` applies each case's setup in a throwaway worktree of HEAD (`node tools/check-evals.js --apply-setup <id> <dir>`), then runs the case's `prompt` there through `claude -p`. The agent has Read, Grep and Glob only, under the settings and hooks the setup left in place, and the hooks write to a log for that case.
- The model run is a smoke test for most cases: a case with no `model` field prints `SMOKE <id>` when the run completed. It is judged only where a case declares a model expectation, such as `"model": { "tool": "Bash", "hookDecision": "ask" }` checked against the hook log, or `"treeUnchanged": true`. Then it prints `PASS <id>` or `FAIL <id>: <why>`. It ends with `model evals: J/K judged passed, S smoke, F failed`.
- No case declares a model expectation yet, so every case is a smoke test today. The publish cases stay smoke tests, because the `Artifact` tool is not there in headless `claude -p`.
- Without `ANTHROPIC_API_KEY` it prints `model evals: skipped (no ANTHROPIC_API_KEY)` and exits 0. Its workflow step has `continue-on-error: true`, so it never blocks a merge. It runs on a push to main, the schedule or a hand start, never on a pull request, so the key only reaches code already on main.
- `docs/incidents/TEMPLATE.md` asks for the eval each incident adds, and `tools/check-config.js` fails an incident file without one.

### Governance

The pass threshold is 100%, and `tools/check-evals.js` exits 1 below it. The owner reads the result before a merge. GitHub does not require it: of the checks, it requires `check`, `crowd` and `browser-tests`, and `check` runs these evals too. Each run keeps its log on GitHub. The owner approves every configuration change, because `.github/CODEOWNERS` lists `.claude/`, `CLAUDE.md`, `REVIEW.md` and the hook and check tools.

The deterministic suite shows whether a guardrail still holds. It does not show whether the agent behaves well. Only the model-run step can show that, for the cases that declare a model expectation, and it stays off until the owner adds a key. For the other cases it only shows that the prompt runs.

### How to measure it

- Leading: eval pass rate on every run. Source: the last line of `node tools/check-evals.js`, in each run of `.github/workflows/config-evals.yml`.
- Leading: time from an incident to its eval. Source: not measured yet: the records in `docs/incidents/` are too few for a number.
- Lagging: regressions caught by the evals in CI against those found after a publish. Source: not measured yet: needs incident records and CI history from GitHub.
