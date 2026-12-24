# Stage 6: Maintain

The article says the loop closes. A trigger starts the work with no person in the path, and what it finds re-enters the pipeline as an intent. Here, the triggers are scheduled workflows: a failed run, a breached control band or a scan finding opens one `intent` issue. The owner triages that issue, and the builder copies it into `docs/intent/`, where Stage 1 starts again.

## Play: Closing the loop

Status here: Partly. A deterministic monitor watches PR cycle time and writes an intent draft, but no model diagnoses the breach yet.
Article: "A deterministic script watches production and invokes Claude when a control band is breached." (page 44)

### What changes

Before, a slow drift in the process went unseen until someone noticed it. Now a weekly script compares a metric with its own rolling baseline. The size of the breach sets the response: log it, gather evidence, or propose an intent. Detection has no model in it, so the same data always gives the same answer.

### Getting started

- Prerequisites: the intent format from Stage 1 (`docs/intent/TEMPLATE.md`), the review loop and the hook gates from Stage 5, and a rehearsed rollback (`tools/rehearse-rollback.sh`).
- Infrastructure: git history as the metric store, read access to the repository, and a scheduled GitHub workflow. Only its `propose` job has `issues: write`, to open the `intent` issue. No API key is needed, because no model runs.

### How to execute it here

1. Pick one metric with a stable baseline. Here it is `pr_cycle_hours`: for each merge commit "Merge pull request #N", the hours from the oldest commit it brought in to the merge. The article names PR cycle time as a process metric.
2. Write the band in `ops/bands.yaml`: the metric, the source, the rolling window, the minimum points, the rules, the side and the three tiers. The side says where a breach counts. For PR cycle time, lower is better, so it is `high`.
3. Run the detection script: `npm run check:bands`. Each point is set against the mean and sample standard deviation of the 20 points before it. With fewer than 8 points before the latest one, the run is skipped.
4. Run its unit tests: `npm run test:bands`. Its 41 cases cover the parser, each tier, the side and the series read from merges. A stable series stays at tier 0, and one point beyond 3σ proposes. Two of three beyond 2σ diagnose, and a short series is skipped. A very fast outlier is an improvement, and a shallow clone is skipped.
5. Let `.github/workflows/bands.yml` run it every Monday. Each run appends one JSON line to the bands log. At tier 1 it also prints a log line. A point beyond the band on the other side prints an improvement line, and stays at tier 0. At tier 2 it writes a diagnosis file with the evidence. At tier 3 it also drafts an intent file in the Stage 1 format, and the `propose` job opens one `intent` issue.
6. Triage the issue: fix now, schedule, or dismiss with a reason. A real finding becomes a file in `docs/intent/` and goes through the stages like any other change.
7. Write the result in the loop entry in `docs/project/loop-learnings.md`. A dismissal that shows noise tunes the bands in `ops/bands.yaml`.
8. When a fix lands, add an eval for the failure and its twin in `evals/cases/`, as in Stage 4.

### What it looks like here

- `ops/bands.yaml` has the shape of the article's example, for this repo's metric. Its lines, without the comments:

  ```yaml
  metric: pr_cycle_hours
  source: git
  baseline: rolling_20
  min_points: 8
  rules: western_electric
  side: high
  tiers:
    1sigma: { action: log }
    2sigma: { action: diagnose }
    3sigma: { action: propose, routes: [intent] }
  ```

- `tools/check-bands.js` is the detection script: fixed arithmetic, with no model in it. Its rules are Western Electric rules 1 to 3, and a latest point beyond 2σ or 1σ. Rule 1 is one point beyond 3σ, which sets tier 3. Rule 2 is two of three points beyond 2σ on one side, tier 2. Rule 3 is four of five beyond 1σ on one side, tier 1.
- Each rule counts only points beyond the band on its `side`. A point beyond it on the other side is logged as `improvement` in the log line. It never diagnoses or proposes.
- It writes only under the folder ops/out/, which git ignores. Its log there is bands-log.jsonl. Tier 2 writes `diagnosis-<metric>.md`, and tier 3 adds `intent-<yymmdd>-band-<metric>.md`, with the headings of `docs/intent/TEMPLATE.md`.
- It is a report, so it exits 0. With `--fail-on <n>` it exits 1 when the tier is n or higher. A broken `ops/bands.yaml` stops it with exit 2. That covers an unknown key, a wrong action or a tier written twice. It also covers a `3sigma` tier without `routes: [intent]`.
- `tools/test-bands.js` holds its 41 unit cases, run on fixed series. It also builds a small repo with fixed dates, to check the series read from merges.
- `.github/workflows/bands.yml` runs on Mondays. The `monitor` job reads the repo, runs the script and keeps the report. The `propose` job runs only at tier 3. It is the only job with `issues: write`, and it opens one issue or comments on the one that is still open.
- The `intent-on-failure` jobs in `.github/workflows/scheduled-scan.yml` and `.github/workflows/full-tests.yml` already close the loop for a failed scheduled run. Each opens one issue labelled `intent`, with the headings of the intent template. It writes the run link and the failed step names, "never log text".

### Governance

The tiers are set in a version-controlled file, so a change to them goes through the review gate. Detection is deterministic and unit tested. No step in the monitor has write access to the repository or the live page. It writes files in the run, and the `propose` job writes one issue. The owner triages each issue. A resulting change goes through the normal pull request review, and a rollback stays a step the owner approves. The issue and the workflow run log keep the breach, its tier and its time.

The article lets the 2σ tier invoke Claude read-only, and the 3σ tier open a pull request. Here no model step runs: tier 2 stops at a diagnosis file, and tier 3 at an issue. Adding a model step is an owner decision, and it needs an API key.

### How to measure it

- Leading: time from a band breach to an intent in the triage queue. Source: the run log of `.github/workflows/bands.yml` and the time the issue opens; not measured yet: the monitor has not run on GitHub.
- Leading: where the metric sits in its band now. Source: `npm run check:bands`. Run at 00d250d on 261025, it printed "bands: 28 points from git" and "bands: pr_cycle_hours tier 0 (inside the band)".
- Lagging: share of `intent` issues that become merged fixes, and repeat breaches of the same rule. Source: not measured yet: needs issue and pull request history from GitHub. `npm run measures` counts loop entries and how their open items end.

## Play: Recurring codebase scans

Status here: Partly. A weekly deterministic scan runs with no person in the path, but Claude Security needs an Enterprise plan, which the kit does not have.
Article: "The AI-native answer is to run the scan on a schedule, without a human in the invocation path" (page 47)

### What changes

Before, a scan happened when someone remembered it. Now `.github/workflows/scheduled-scan.yml` runs every Wednesday with no one starting it. A finding goes through the same gates as any other change: a small fix becomes a pull request, and a larger one becomes an intent.

### Getting started

- Prerequisites: the review loop and the hook gates from Stage 5. The intent format from Stage 1, for findings too large for one pull request.
- Infrastructure: GitHub Actions and `npm audit`. Claude Security is not applicable: it needs a Claude Enterprise plan, premium seats and an admin switch. The kit has one builder on a personal plan.

### How to execute it here

1. Let `.github/workflows/scheduled-scan.yml` run on its schedule, or start it by hand from the Actions tab.
2. Read the run summary. It lists each step's outcome: the dependency audits, the secret scan, `npm run check` and the rollback rehearsal.
3. Download the `scan-logs` from the run, and read each log that failed.
4. For a bounded finding, open a fix pull request through the review gate, with a plan file.
5. For anything wider, write an intent in `docs/intent/` from `docs/intent/TEMPLATE.md`, and start it at Plan.
6. Dismiss a finding only with a reason, written in that week's loop entry in `docs/project/loop-learnings.md`.
7. When a fix lands, add an eval for the class of finding in `evals/cases/`, so the guardrail is tested from then on.
8. Run the secret scan locally at any time: `npm run check:secrets`.

### What it looks like here

- `.github/workflows/scheduled-scan.yml` runs these report steps, each with `continue-on-error: true`, so every log is written:

  ```yaml
  - name: Audit shipped dependencies (high and above)
    run: npm audit --omit=dev --audit-level=high 2>&1 | tee audit-prod.log
  ```

- The last step turns the run red on a secret, a high-severity shipped dependency or a failed rollback rehearsal. Then the `intent-on-failure` job opens one `intent` issue.
- `tools/check-secrets.js` scans the tracked files for keys and tokens, and `tools/hook-secrets.js` blocks a key in an edit.
- The same workflow rehearses the rollback each week with `tools/rehearse-rollback.sh`, on the previous release it finds in git (Stage 5).

### Governance

The workflow runs with `contents: read`. Only the `intent-on-failure` job may write, and only to issues. A fix reaches the live page through the review gate and the owner's release, never from the scan. Each dismissal has a reason in the loop entry, so the loop file records what was found, fixed and accepted. The deterministic scans stay in CI. A model-driven scan, such as Claude Security, would cover context-dependent flaws that these checks are not built to find.

### How to measure it

- Leading: time from a scan finding to its fix pull request. Source: not measured yet: the scan history and pull request times live on GitHub, and the scan has not run there yet.
- Lagging: findings per scan over several runs, and findings from the scan against those found after a publish. Source: not measured yet: needs scan history from GitHub and records in `docs/incidents/`.

## Play: Claude on call with Claude Tag

Status here: Not applicable. The kit has one builder and no incident channel, so there is no channel for Claude to join.
Article: "Claude Tag (public beta currently available in Slack) makes Claude a member of those channels under its own identity" (page 50)

### What changes

In the article, an incident message in a team channel gets Claude as a first responder. The diagnosis, the human approval and the fix stay in the channel. Here, an incident starts when the owner or a check finds a wrong page. The owner and Claude handle it in a builder session, and the record goes into git.

### Getting started

- Prerequisites: the rollback from Stage 5, rehearsed with `tools/rehearse-rollback.sh`, and the incident template `docs/incidents/TEMPLATE.md`.
- Infrastructure: none here. Claude Tag needs a Slack workspace with an incident channel. The kit has neither, so nothing is set up.

### How to execute it here

1. When the live page is wrong, roll it back first: publish the backup to the same url, as in the release skill `.claude/skills/release/SKILL.md`.
2. Read the url back and check the generator tag of the previous version.
3. Write the incident on the same day, in a file in `docs/incidents/` copied from `docs/incidents/TEMPLATE.md`.
4. Write the lessons in a loop entry in `docs/project/loop-learnings.md`. That file is the lessons file a later session reads.
5. Add an eval and its twin in `evals/cases/`, and name them in the incident file. `tools/check-config.js` fails an incident file without them.

### What it looks like here

How the article's parts would map here, if the kit gains a channel:

| Article | Here |
|---|---|
| Incident channel | a builder session; no channel |
| Claude as first responder | Claude in the session, under the owner's account |
| Human authorization in the thread | the owner's answer to the hook's ask before a publish |
| Version-controlled lessons file | `docs/project/loop-learnings.md` |
| Post-mortem | a file in `docs/incidents/` |
| Larger work written as an intent | a file in `docs/intent/` |

### Governance

The session transcript and git are the audit trail: the rollback publish, the incident file and the loop entry. The owner authorizes each publish, including a rollback, through the hook. If the kit gains a channel, the same rules hold. A small fix arrives as a pull request through the review gate. Larger work starts as an intent.

### How to measure it

- Leading: time from finding a wrong page to the rollback. Source: not measured yet: the records in `docs/incidents/` are too few for a number.
- Lagging: repeat incidents of the same class, which should fall as evals are added. Source: not measured yet: the records in `docs/incidents/` are too few for a number.
