# The AI-native SDLC playbook, worked through in this repo

This guide shows the AI Coach Kit repo as a worked example of one article. The article is "The AI-native SDLC playbook" by Louis Claxton, on the Claude blog, dated 21 August 2026. The article groups its advice into six stages and seventeen plays. This is independent work: Anthropic did not make, review or endorse it. For each play, this guide names the real files, commands and checks that carry it out here. Where the repo does a play only in part, or not at all, the guide says so and names the gap.

The kit is a single-page coaching plan, built from `apps/kit/src/` and published as one claude.ai artifact. It has one builder, the owner, who steers Claude sessions. The guide is written for that setting, and it says where the article assumes a team.

The record of why this guide exists is the intent `docs/intent/261025-playbook-example.md`, its spec `docs/spec/261025-playbook-example.md` and its plan `docs/plan/261025-sdlc-round-3.md`.

## How to read it

1. Read the stage files in order. Each play has the same parts as in the article. They are what changes, getting started, how to execute it, what it looks like, governance, and how to measure it.
   - `docs/playbook/01-plan.md`: Capture as intent.md
   - `docs/playbook/02-design.md`: Requirements and design
   - `docs/playbook/03-build.md`: plan mode, auto mode, the source of truth, `CLAUDE.md`, skills, build hooks, parallel sessions and subagents
   - `docs/playbook/04-test.md`: the feedback loop and continuous evals
   - `docs/playbook/05-deploy.md`: PR review, approval gates, CI/CD
   - `docs/playbook/06-maintain.md`: closing the loop, codebase scans, Claude on call
2. Then read `docs/playbook/walkthrough.md`. It follows one real change, the round that built this guide, from its intent to its merge, with the commit of each stage.
3. Each play opens with a `Status here:` line (Adopted, Partly or Not applicable) and a short quote from the article with its page in the PDF.

`node tools/check-playbook.js` keeps the guide true. It fails when a play is missing, out of order or lacks a part. It also fails when a named file does not exist, or when the table below misses a play.

## The artifact chain

The article says each stage ends by committing one artifact, and the next stage starts by reading it. The chain of commits is also the audit trail. Here is where each artifact lives in this repo.

| Article's artifact | Stage | Here | What checks it |
|---|---|---|---|
| intent.md | Plan | `docs/intent/`, from `docs/intent/TEMPLATE.md` | `npm run check:intent` |
| spec.md | Design | `docs/spec/`, from `docs/spec/TEMPLATE.md` | `npm run check:spec` |
| plan.md | Build | `docs/plan/`, from `docs/plan/TEMPLATE.md` | `npm run check:plan`, `npm run check:plan-diff` |
| The diff and its tests | Build, Test | the branch; tests in `tests/`, `tools/test-tools.js` and `evals/cases/` | `npm run lint`, `npm run check`, CI in `.github/workflows/ci.yml` |
| The PR with its review findings | Deploy | the pull request on GitHub, reviewed against `REVIEW.md` | a fresh reader before the pull request opens, and `.github/pull_request_template.md` |
| The incident record | Maintain | `docs/incidents/`, from `docs/incidents/TEMPLATE.md` | `npm run check:config` (the loop entry and the eval are named) |

One more record closes the loop here. Each release and each process change adds an entry to `docs/project/loop-learnings.md`, and an open item in it can become the next intent. `docs/project/README.md` names the record for every artifact.

## The order to adopt the plays

The article's dependency graph (page 8) gives the order. Start with any play in the first row, since nothing points into it. For any other play, the arrows into it are the plays to adopt first. A dotted arrow means the earlier play helps but is not required. Each box names the round in which this repo adopted the play.

```mermaid
flowchart TD
    subgraph R1["1. Start anywhere"]
        INT["Plan: Capture intent<br/>before round 1; checked in round 2"]
        CMD["Build: CLAUDE.md<br/>before round 1; reshaped in round 3"]
        FBL["Test: Feedback loop<br/>before round 1"]
        HKS["Deploy: Hooks<br/>before round 1; scripts in round 1"]
        PLM["Build: Plan mode<br/>before round 1"]
    end
    SKL["Build: Skills<br/>before round 1; two more in round 2"]
    SUB["Build: Subagents<br/>round 1"]
    EVL["Test: Evals<br/>round 2; model-run step in round 3"]
    RQD["Design: Requirements and design<br/>round 3"]
    PRR["Deploy: PR review<br/>before round 1"]
    CCD["Deploy: CI/CD<br/>before round 1; agent steps in round 3"]
    CTL["Maintain: Closing the loop<br/>round 3"]

    CMD --> SKL
    CMD --> SUB
    CMD --> EVL
    FBL -.-> SUB
    FBL --> EVL
    INT --> RQD
    SKL --> RQD
    SKL -.-> PRR
    EVL --> PRR
    PRR --> CCD
    HKS --> CCD
    CCD --> CTL
    INT --> CTL
```

"Before round 1" means the play was in place before the three process rounds of 25 October 2026. Round 1 is `docs/plan/261025-sdlc-refactor.md`, round 2 is `docs/plan/261025-sdlc-round-2.md`, and round 3 is `docs/plan/261025-sdlc-round-3.md`. The other plays in the article are not in the graph.

## Status of each play

| Play | Stage | Status here | Main file |
|---|---|---|---|
| Capture as intent.md | 1 Plan | Adopted | `docs/intent/TEMPLATE.md` |
| Requirements and design | 2 Design | Adopted | `docs/spec/TEMPLATE.md` |
| Plan mode as the default starting point | 3 Build | Adopted | `docs/plan/TEMPLATE.md` |
| Auto mode | 3 Build | Partly | `CONTRIBUTING.md` |
| Legacy systems and the source of truth | 3 Build | Adopted | `docs/project/README.md` |
| The CLAUDE.md | 3 Build | Adopted | `CLAUDE.md` |
| Skills as institutional knowledge | 3 Build | Partly | `.claude/skills/*/SKILL.md` |
| Hooks as build guardrails | 3 Build | Partly | `.claude/settings.json` |
| Parallel sessions and subagents | 3 Build | Adopted | `.claude/agents/*.md` |
| Give Claude a feedback loop | 4 Test | Adopted | `.claude/agents/verifier.md` |
| Continuous evals in CI | 4 Test | Partly | `evals/cases/*.json` |
| AI in the PR review loop | 5 Deploy | Partly | `REVIEW.md` |
| Hooks as approval gates | 5 Deploy | Partly | `tools/hook-gate.js` |
| CI/CD integration and deployment | 5 Deploy | Partly | `.github/workflows/ci.yml` |
| Closing the loop | 6 Maintain | Partly | `ops/bands.yaml` |
| Recurring codebase scans | 6 Maintain | Partly | `.github/workflows/scheduled-scan.yml` |
| Claude on call with Claude Tag | 6 Maintain | Not applicable | `docs/incidents/TEMPLATE.md` |

The status in this table must match the `Status here:` line of the play in its stage file. `tools/check-playbook.js` fails when they differ.

## Where the article assumes a team

The article is written for organizations with product owners, analysts, tech leads, policy owners, code owners and on-call engineers. The kit has one builder. The repo keeps every gate the article names, and the owner holds each one.

- The originator and the product owner are the same person. The owner writes or corrects each intent and marks it Accepted (Stage 1).
- The policy owner who resolves flagged concerns, and the technical lead for higher-risk specs, are the owner (Stage 2).
- The engineer who accepts a plan, and the tech lead for risky ones, are the owner. The plan's Status line or the merge records it (Stage 3).
- Code owners who approve changes to `CLAUDE.md`, skills and hooks are the owner, as `.github/CODEOWNERS` says. GitHub does not enforce it: the only owner cannot approve their own pull request.
- The release and the publish to the live artifact are approved by the owner, through `tools/hook-gate.js` (Stage 5).
- On call is the owner too. With no incident channel, the incident record in `docs/incidents/` and the loop entry stand in for the channel (Stage 6).

The agent that writes a change never approves or releases it. The table "Gates and who approves them" in `docs/project/README.md` lists each gate, what enforces it and where the decision is recorded. The kit's own content rules add one more limit: no step may need a team, so the guide adds none.
