# Spec: the repo as a worked example of the AI-native SDLC playbook

## Intent
`docs/intent/261025-playbook-example.md` (Accepted 261025 by owner).

## Requirements
1. A guide in `docs/playbook/` follows the article's six stages and covers every play it names, in its order: capture intent; requirements and design; plan mode (with auto mode); the source-of-truth sidebar; `CLAUDE.md`; skills; build hooks; parallel sessions and subagents; the feedback loop; continuous evals; the PR review loop; hooks as approval gates; CI/CD; closing the loop; recurring codebase scans; on call with Claude Tag.
2. Each play in the guide has the article's parts: what changes, getting started, how to execute it here, what it looks like here, governance, and how to measure it. Each part names real files and commands in this repo.
3. A check fails when the guide names a file that does not exist, or a play is missing or lacks a part.
4. A spec stage exists: `docs/spec/`, a template, a check of its format and its link to an accepted intent, and the two Design measures (intent to spec time; spec commits after the first plan commit).
5. `CLAUDE.md` and `REVIEW.md` follow the shapes the article shows: Commands, Conventions, Architecture, Verifying your work and known mistakes; Passes, what Important means, the nit cap and what not to report.
6. Closing the loop: a version-controlled `bands.yaml`, a deterministic detection script with a rolling baseline and rules, and response tiers (log, diagnose, propose an intent). No model in the detection path.
7. Hooks as approval gates: the publish to the live artifact asks the owner. The settings deny reads of secret files. An example of managed settings, tailored to this repo, is kept as a document.
8. CI/CD and evals: a read-only build-triage step and a model-run eval step exist, and both stay off until the owner adds an API key. The rollback rehearsal runs on a schedule.
9. A walkthrough shows this round's own chain, from intent to merge, with its commits.

## Design
- Guide: `docs/playbook/README.md` (stages, the adoption graph, a status table) and one file per stage, `docs/playbook/01-plan.md` to `06-maintain.md`. Each play is a `## Play:` section with the six parts as `###` headings. `tools/check-playbook.js` checks plays, parts and paths.
- Spec stage: `docs/spec/`, `tools/check-spec.js`, and two new rows in `tools/measures.js`.
- Agent configuration: `CLAUDE.md` and `REVIEW.md` reshaped; `tools/check-config.js` and the config evals follow the new headings.
- Closing the loop: `ops/bands.yaml`, `tools/check-bands.js` and `tools/test-bands.js`, run weekly by `.github/workflows/bands.yml`. The metric is PR cycle time read from git, which the article names as a process metric.
- Gates: `tools/hook-gate.js` asks before an `Artifact` publish to the live url; `.claude/settings.json` adds the matcher and a deny list; `tools/check-settings.js` checks both; an eval case and its twin cover the publish gate.
- CI/CD: a triage job in `ci.yml` and a model-eval step in `config-evals.yml`, each skipped when `ANTHROPIC_API_KEY` is not set; a weekly rollback rehearsal in `scheduled-scan.yml`.
- Walkthrough: `docs/playbook/walkthrough.md`, written last, with the commit of each stage.

## Policies applied
Skills: plain-english@40db084, security@40db084, release@40db084
Prompt: "Read the attached intent.md and the attached article, and produce a requirements and design spec for this repo. Apply the plain-english, security and release skills, and flag any concern a policy raises."

- `plain-english`: the guide uses sentences of 25 words or fewer, no contractions and no idioms, like the rest of the docs.
- `security`: no secret in a file; the API key is read from the repository secrets only; workflow jobs keep read-only permissions unless a job needs one more; the deny list only narrows what the agent may read.
- `release`: the publish gate asks the owner and never blocks a rollback; the rollback rehearsal changes nothing.

## Flagged concerns
1. A model-run step in CI needs an API key and a budget (security, cost). Resolved: each step is skipped when the secret is missing, and the owner decides. Nothing blocks a merge on it.
2. The publish gate asks on every live publish, which adds one approval to each release (release). Resolved: the owner already approves each release, so the gate records that approval where the tool acts.
3. The bands monitor could open issues on noise (maintain). Resolved: the 1σ tier only logs, and a proposal needs a 3σ point or a Western Electric run; the weekly run opens at most one issue per metric.
4. Reshaping `CLAUDE.md` could break the checks that read it (configuration). Resolved: `check-config.js` and the config evals change in the same workstream, and the evals must stay at 100%.

## Out of scope
- Any change to the page, `src/` or `tests/`.
- Claude Security and Claude Tag: the kit has no Enterprise plan and no incident channel. The guide says how each would map here.
- Branch protection and repository secrets: GitHub settings the owner changes.

## Status
Accepted 261025 by owner
The owner merged pull request #29 on 261025. The spec named that merge as its sign-off.
