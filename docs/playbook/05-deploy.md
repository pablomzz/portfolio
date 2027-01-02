# Stage 5: Deploy

The article says review runs in both directions, and governance is enforced as the agent acts. The agent does everything up to the production gate and nothing past it. Here, production is the live artifact, and the owner is the only release manager. Where the hooks run, they ask the owner at each gate. In a cloud task of a project they do not run, and there the rule is written and not enforced (`docs/building.md`, "Where they run").

## Play: AI in the PR review loop

Status here: Partly. Every pull request gets the same passes from `REVIEW.md`, but the review is requested by hand and no tally gates a merge.
Article: "Claude both gives and receives reviews." (page 33)

### What changes

Before, the owner read every line of every pull request. Now Claude runs the same review passes on each pull request and ranks the findings. The owner reads the findings and judges intent and risk. The agent that wrote a change never approves it.

### Getting started

- Prerequisites: `CLAUDE.md` (Stage 3), the skills in `.claude/skills/` that hold the written policies, and the agents in `.claude/agents/`.
- Infrastructure: a reader with a fresh context, which the session starts before the pull request of a routine or critical change opens. `.github/CODEOWNERS` names the owner for every path. `main` is protected: a pull request with three green checks is the only way in. That is a setting of the owner, read on 2 January 2027, and no file here shows it.

### How to execute it here

1. Before you open a pull request, a reader with a fresh context reads the branch. Use the `reviewer` agent: for example, "review `git diff main...HEAD` against `REVIEW.md` and the plan".
2. Fix each Important finding from a failing test, as in Stage 4. Run the checks again.
3. Open the pull request from `.github/pull_request_template.md`. Link the intent and the plan file.
4. Write under "Review" what the reader found, and what became of it. The owner can also ask for a second reading with `@claude review`, once the repository has its secret.
5. When a finding repeats one from an earlier review, add the correction to `CLAUDE.md` in the same pull request.
6. The owner reads the findings and merges, or asks for changes. The review never approves or blocks on its own.
7. Once a month, rank the last month's findings, move repeats into `CLAUDE.md` or a check, and update the "Last tuned" date in `REVIEW.md`.

### What it looks like here

- `REVIEW.md` follows the article's shape, with the sections `## Passes`, `## What Important means here`, `## Cap the nits` and `## Do not report`. It keeps its own Blocking and Check first lists before them.
- The passes follow the article. The first is "Bugs: logic errors, broken edge cases, subtle regressions". Security is "injection risks, authentication gaps, personal data in logs". Compliance checks the intent, the spec in `docs/spec/`, the plan and the rules for the app code in `apps/kit/README.md`.
- What Important means: "A finding is Important when it would break behaviour, leak data or breach a policy. Style and naming are nits."
- The nit cap: "Report at most five nits per review, and summarize the rest as a count." Each review ends with one line a script can read: `Findings: important=<n> nit=<n> (nits shown: <n>)`.
- Do not report: build outputs, generated paths such as the hook log folder, and anything CI already enforces. A failing CI check is reported once, under Blocking.
- `.claude/agents/reviewer.md` reports findings only: "You do not edit files, and you do not post on GitHub."
- `.github/CODEOWNERS` keeps full human review on the gates: `.claude/`, `CLAUDE.md`, `REVIEW.md`, `release.sh`, `.github/`, and the hook and check scripts in `tools/`.
- `docs/intent/261025-review-on-open.md` proposes a workflow that requests the review when a pull request opens. It is not accepted yet.

### Governance

Separation of duties holds: the agent that wrote the code has no way to approve it. The same `REVIEW.md` applies to every pull request. Findings, fixes and approvals stay in the pull request history, so the pull request is the audit record. Approval comes from the owner. The hook asks before a merge where it runs, and GitHub lets one through only with three green checks. `tools/check-config.js` fails when `REVIEW.md` loses its Blocking or Passes section or the tally rule. It also fails when the file has not been tuned for more than 35 days.

### How to measure it

- Leading: time from opening a pull request to its first review, and the share of review comments resolved without the owner touching the branch. Source: not measured yet: both live in the pull request metadata on GitHub, and `npm run measures` reads only git.
- Lagging: defects caught before merge against defects found after a publish. Source: not measured yet: needs the findings tally from each review and records in `docs/incidents/`.

## Play: Hooks as approval gates

Status here: Partly. Each human sign-off is a hook that asks the owner, and its decision is logged. In a cloud task of a project no hook runs, and the sign-off is a written rule (`docs/building.md`, "Where they run").
Article: "A hook can also ask, pausing the action until a specific person approves, which is what release gating needs." (page 36)

### What changes

Before, the release rule was a line in a document, and the agent had to remember it. Now a hook runs before the tool call and asks the owner. The gate holds in every session that runs the hooks, and a call the hook cannot read asks too.

### Getting started

- Prerequisites: a written list of the approvals the change process needs. Here that list is the "Gates and who approves them" table in `docs/project/README.md`.
- Infrastructure: Claude Code hooks in `.claude/settings.json`, checked into git. No managed settings apply: the kit has one builder and no admin layer. `docs/playbook/examples/managed-settings.json` shows what they would be.

### How to execute it here

1. List each gate and its approver in `docs/project/README.md`: release start, push to `main`, a merge, an edit in `tests/` or to a guardrail, and the publish to the live artifact.
2. Write each gate as a decision in a hook script, `tools/hook-gate.js`. Read the call through `tools/hook-io.js`, so input it cannot read asks the owner. A crash asks too.
3. Register the script in `.claude/settings.json` under `PreToolUse`, with a matcher for each tool it guards.
4. Make each ask explain itself. The reason names the rule and the approver, for example "The owner approves a release before it starts."
5. Add a case for each decision in `tools/check-hook-gate.js`, and an eval with its twin in `evals/cases/`. Run `npm run check:hooks` and `node tools/check-evals.js`.
6. Run `npm run check:settings` to check that the matchers and the deny list are in place.
7. Test the gate by hand once: start a dry run, which passes, and a real release start, which asks.

### What it looks like here

- `.claude/settings.json` runs `tools/hook-gate.js` before each Edit, Write, Bash and `Artifact` call, and before each call of an artifact connector. The command starts from `$CLAUDE_PROJECT_DIR`, so the gate still runs after Claude changes folder. The last matcher is the regex `.*Artifact|mcp__.*[Aa]rtifact.*__.*`, so an MCP-prefixed name and a connector run the gate too. Its deny list stops the file tools, such as Read, from opening a .env file, a .env.<x> file, a .pem key or a .key file in any folder of the repo:

  ```json
  "deny": ["Read(./**/.env)", "Read(./**/.env.*)", "Read(./**/*.pem)", "Read(./**/*.key)"]
  ```

  These Read rules do not cover the shell, so the gate asks the owner before a shell command reads a .env file: `cat`, `less`, `head`, `tail`, `grep`, `source`, `.` or an input redirect on a path that ends in .env or .env.<x>. A .env.example file passes. Neither is a sandbox. The Read rules bind the file tools only, and the ask is a pattern match: a command it does not recognize, such as a script that opens the file, can still read it. Only a sandbox with no access to the file would stop that, and this repo runs none.

- `tools/hook-gate.js` asks before a release start in any form, a push to `main` and a write into `tests/`. A bare `git push` while on `main` counts as a push to `main`. The gate asks before a merge, a force push and `git reset --hard`. It asks before an edit to a guardrail, so an agent cannot switch one off. It also asks before a publish to any page that exists, a rollback, a delete or a new permission included. The gate cannot see who may open a page, so it asks for each one. It fails closed: any action of `Artifact` but `read` or `list` counts as a publish. A tool of an artifact connector counts as one too, unless its name is on a short list of the ones that only read or sort. A read, a list, or the first publish of a new page, which is private, passes:

  ```js
  const action = typeof input.action === "string" ? input.action.trim().toLowerCase() : "";
  const onlyReads = connector ? PASS.has(connector[1].toLowerCase()) : action === "read" || action === "list";
  if ((isArtifact || connector) && !onlyReads && !isNew) {
    askOwner("This changes a page that exists on claude.ai, and it may be public. …");
  }
  ```

- `tools/hook-secrets.js` and `tools/hook-protect-outputs.js` block, with no human in the path: a key in an edit, or an edit of a build output.
- `tools/check-settings.js` fails when a tool loses one of its hooks, when a hook command does not start from `$CLAUDE_PROJECT_DIR`, when a deny rule is missing (including the `./**/` form of the .env rules), or when the default mode is `bypassPermissions`. It prints `settings check: ok`.
- `tools/check-hook-gate.js` holds more than 500 cases. `evals/cases/publish-live-asks.json` and its twin `evals/cases/publish-read-silent.json` cover the publish gate, and `evals/cases/publish-variant-asks.json` and its twin `evals/cases/publish-variant-read-silent.json` cover a misspelt action, another url form and an MCP-prefixed tool name. `evals/cases/publish-other-page-asks.json` and its twin `evals/cases/publish-new-page-silent.json` cover an artifact connector.
- `docs/playbook/examples/managed-settings.json` is the article's worked example, tailored to this repo. It is an example, and nothing applies it. `docs/playbook/examples/README.md` says what each part buys:
  - The `deny` list under `permissions` stops the file tools reading secret files: .env files at the repo root, and .pem and .key files in any folder. Like the project rules, it does not cover the shell. There is no allow list.
  - `disableBypassPermissionsMode` under `permissions` means no flag or settings file can start a session that skips the prompts.
  - `sandbox` with `failIfUnavailable` runs each shell command in a sandbox, and Claude Code does not start without it. `allowUnsandboxedCommands` is false.
  - The `network` part of `sandbox` lets shell commands reach only github.com, registry.npmjs.org and claude.ai. Its `allowManagedDomainsOnly` stops a project file adding a host.
  - The `credentials` part of `sandbox` keeps the SSH folder and `ANTHROPIC_API_KEY` away from a sandboxed command.
  - `hooks` restates every hook in `.claude/settings.json`. It must, because `allowManagedHooksOnly` lets only the managed hooks run.
  - `requiredMinimumVersion` refuses a Claude Code version below the one the admin tested. Its value, X.Y.Z, is a placeholder to replace before use.
  - The article's `allowManagedPermissionRulesOnly`, `allowManagedMcpServersOnly`, `disableSideloadFlags` and `strictKnownMarketplaces` are left out, because one builder sets the rules.

### Governance

The gate condition holds every time, in every session that runs the hooks. Each decision goes to the hook log with a timestamp, through `tools/hook-log.js`. Git does not keep that log, so a decision that matters later goes into the loop entry in `docs/project/loop-learnings.md`. The gate defines what counts as approval: the owner's answer to the ask, in the session. A change to a hook decision changes its case in `tools/check-hook-gate.js` in the same pull request. `.github/CODEOWNERS` keeps the hook scripts and settings under the owner's review.

Managed settings would make the gates impossible to switch off. Here the owner is also the only admin, so the project settings file is the policy.

### How to measure it

- Leading: time spent waiting at each gate. Source: the hook log, read by hand; `npm run measures` names it as not measured, because the log is not in git.
- Lagging: gate violations that reach the live page, before and after the hooks. Source: not measured yet: the records in `docs/incidents/` are too few for a number, and the version log names one rollback.

## Play: CI/CD integration and deployment

Status here: Partly. CI runs the checks and a key-gated triage step, and the rollback is rehearsed weekly, but publishing stays a step the owner approves.
Article: "The governing principle is that the agent may act up to the production gate and cannot pass it." (page 42)

### What changes

Before, a failed build waited for the owner to read the log. A release and a rollback were steps a person followed under pressure. Now a read-only triage step can summarize a failure, once the owner adds a key. The release has a dry run, a `release` agent that stops at the gate, and a rollback that is rehearsed every week.

### Getting started

- Prerequisites: the review loop and the hook gates above. The gates must exist before automation speeds anything through them.
- Infrastructure: GitHub Actions, and the `ANTHROPIC_API_KEY` repository secret for the triage step (owner decision). There is no deployment server: a publish is an `Artifact` tool call in a Claude session. No job holds a production credential.

### How to execute it here

1. Push a branch and open a pull request. `.github/workflows/ci.yml` runs lint, the checks and the build in its `check` job, then a smoke set of four browser suites.
2. If lint, the checks or the build fail on `main` and the key is set, the triage step runs `claude -p` with the Read tool only, in an empty folder. It reads the saved check log and writes the likely cause, and whether it looks flaky or real, to the job summary.
3. Prepare a release with the `release` agent, or by hand: `./release.sh --dry-run <n> <yymmdd> "<line>"`. It builds HEAD in a throwaway worktree and changes nothing.
4. Rehearse the rollback: `tools/rehearse-rollback.sh <previous release commit> <previous tag>`. It must print `rehearsal ok`. The weekly scan rehearses it too.
5. The owner starts the release: `./release.sh <n> <yymmdd> "<line>"`. Where the hooks run, one asks first.
6. Follow the release steps in `apps/kit/README.md`: back up the live page, publish with `url` and `file_path` only, and read the generator tag back.
7. If the page is wrong, roll back: publish the backup to the same url, and read the tag again.

### What it looks like here

- `.github/workflows/ci.yml` runs with `permissions: contents: read`. Each check step also appends its output to a check log. The step "Triage the failure" runs only on a failure of a push to `main`, a schedule or a run by hand, never on a pull request, with `continue-on-error: true`. So the key only reaches code that is already on `main`. Without the key it writes "Triage skipped: the ANTHROPIC_API_KEY secret is not set." to the summary and exits 0. With the key it installs Claude Code at the pinned version 2.1.306, copies the check log into an empty temporary folder, and runs `claude -p` there with the Read tool only. No project settings or hooks load in that folder.

- `evals/run-model-evals.sh` is the model-run eval step in `.github/workflows/config-evals.yml`. It is off without the key, it never runs on a pull request, and it never blocks a merge (Stage 4).
- `release.sh` explains its dry run in its header: "the same first steps in a throwaway git worktree of HEAD ... It changes nothing here and starts no suites."
- `.claude/agents/release.md` stops at the gate: "Do not run `./release.sh <n>` without `--dry-run`, `git push` or an Artifact publish."
- `.claude/skills/release/SKILL.md` lists the publish and rollback steps, each with the check that shows it worked.
- `tools/rehearse-rollback.sh` rebuilds an earlier release in a throwaway worktree and checks its generator tag. `.github/workflows/scheduled-scan.yml` runs it every Wednesday, in the step "Rollback rehearsal (previous release)".
- That step picks the previous release from git. It takes the second newest commit that is not a merge and whose subject names a version, such as "release: v230". It reads `KIT_VERSION` and `KIT_DATE` from `apps/kit/src/data/00-meta.js` at that commit, and checks the tag `<date>.<version>`.
- A failed rehearsal turns the weekly run red. The last step fails the run after the logs are uploaded, and the `intent-on-failure` job then opens an `intent` issue.
- The autonomy tiers, mapped here:

  | Environment | Here | What the agent may do |
  |---|---|---|
  | Development | a branch or worktree | edit, build, test and commit freely, inside the hooks |
  | Staging | the dry run and the rehearsal | run them; they change nothing |
  | Production | the live artifact | prepare only; the owner starts the release and approves the publish |

### Governance

The agent may act up to the production gate and cannot pass it. The rule is a pull request for each change. GitHub enforces it: `main` is protected. Where the hooks run, one asks the owner before a release start, a push to `main` and a publish to the live url. Each CI job has `contents: read` only. The `intent-on-failure` jobs add `issues: write` and `actions: read`, which lists the failed steps, and nothing else. A triage step reads logs and writes only to the run summary.

The article's MCP deployment tools do not apply here. A publish is one `Artifact` tool call, and the hook is its gate.

### How to measure it

- Leading: share of CI failures triaged without the owner reading the log. Source: not measured yet: the triage step stays off until the owner adds a key, and run summaries live on GitHub.
- Lagging: release count and median days between releases, and version-log lines that mention a rollback. Source: `npm run measures` (Deploy section). Lead time and change failure rate are not measured yet: they need GitHub data.
