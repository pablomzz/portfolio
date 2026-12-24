# Stage 2: Design

The article folds requirements and design into one working session. Claude reads the accepted intent and writes a spec, with the organization's policies loaded as skills, and flags each concern a policy raises. Here the owner is the product owner and the policy owner, and the policies are the skills in `.claude/skills/`. The spec sits in `docs/spec/`, between the intent and the plan.

## Play: Requirements and design

Status here: Adopted. This round added the spec stage and used it first, for its own change; a spec written by a CI job is not set up.
Article: "Policy is applied while the spec is written, not discovered in a review weeks later." (page 12)

### What changes

Before round 3, the spec was folded into the plan file, in its `## Spec` section. What was asked for and how it would be built sat in one file, and the policies were named but not applied as a step. Now an accepted intent becomes its own spec file, written in one session. The session loads the `plain-english`, `security` and `release` skills as constraints and lists the concerns they raise. The owner resolves each concern before the plan is written.

### Getting started

- Prerequisites, in the article: an intent.md, and brand, security, compliance and UX policies written as skills.
- Prerequisites, here: an Accepted intent in `docs/intent/` (Stage 1), and the skills in `.claude/skills/*/SKILL.md` (Stage 3, "Skills as institutional knowledge"). The kit has no separate brand or UX skill yet; those rules are prose in `apps/kit/README.md` and `CONTRIBUTING.md`.
- Infrastructure, in the article: a product owner with Claude access, and no engineering skill.
- Infrastructure, here: a builder session with the repo checked out, so the skills load. The template is `docs/spec/TEMPLATE.md`, and `docs/spec/README.md` says where the spec sits in the chain.

### How to execute it here

1. Open a session in the repo and attach the accepted intent, for example `docs/intent/261025-playbook-example.md`.
2. Copy the template: `cp docs/spec/TEMPLATE.md docs/spec/<yymmdd>-<short-name>.md`.
3. Prompt Claude to write the spec, naming the intent, the skills to apply and the demand for flagged concerns (the prompt is shown below).
4. Record the policy versions on the `Skills:` line. The short sha of each skill is `git log -1 --format=%h -- .claude/skills/<name>/SKILL.md`.
5. The owner reads the spec against the intent. Does it solve the stated problem? Are the open questions answered or carried forward?
6. The owner works through `## Flagged concerns` first. Each one is resolved, or it goes back to the owner before any plan is written.
7. Check the format, the skill versions and the link to an Accepted intent: `npm run check:spec`. It runs `node tools/check-spec.js --self-test`, then the check itself.
8. Commit the spec next to the intent, in its own commit, before the plan: `git commit -m "docs(spec): <title>"`.
9. The owner accepts the spec by setting its Status to `Accepted <yymmdd> by owner`, or by merging the pull request that carries it. Acceptance starts the plan (Stage 3).

### What it looks like here

This round's own spec is `docs/spec/261025-playbook-example.md`. It links its intent, lists nine numbered requirements, and gives the design for each. Its policy lines read:

```
## Policies applied
Skills: plain-english@5001395, security@2e182ef, release@2e182ef
Prompt: "Read the attached intent.md and the attached article, and produce a
requirements and design spec for this repo. Apply the plain-english, security
and release skills, and flag any concern a policy raises."
```

The article's own prompt begins the same way: "Read the attached intent.md and produce a requirements and design spec". This repo adds the article as a second attachment, because the change is about the article.

The spec flags four concerns, each with its resolution. One example: a model-run step in CI needs an API key and a budget, so each step is skipped when the secret is missing. The commits show the order: the intent `dfb086a`, then the spec `b69a43d`, then the plan `172c468`.

### Governance

The skills are applied while the spec is written, not found in a review later. The spec, the prompt and the skill versions are committed together, so a reader can see which policy version shaped each decision. `tools/check-spec.js` checks four things, and any problem fails it:

- Format: each spec has the headings of `docs/spec/TEMPLATE.md`, a `Skills:` and a `Prompt:` line under `## Policies applied`, and a Status line in a fixed form.
- Intent: the `## Intent` section names a file in `docs/intent/` that exists and is Accepted.
- Skills: each `name@sha` on the `Skills:` line names a folder in `.claude/skills/`, and a commit that changed its SKILL.md.
- Plan link: a plan on the branch whose `## Spec` names a spec must name the same intent as that spec.

Today it prints "spec check: ok, 1 spec file(s); 1 added plan(s) link a spec", and its self-test runs 26 cases.

The article has a product owner decide, and a technical lead for higher-risk items. Here the owner holds both roles. The agent that writes the spec never marks it Accepted; this round's spec stays `Proposed` until the owner merges it. The article's front-end path through Claude Design is not used: the kit has no new screen to mock up. A spec written by a non-interactive job on intent merge is the CI/CD play in Stage 5, and it is not set up here.

### How to measure it

- Leading: hours from the intent commit to the spec commit for the same change, from two git timestamps. Source: `npm run measures` (Design section: "spec files" and "median hours, intent to spec"). At 00d250d it reads 1 spec file and a median of 0 hours.
- Lagging: requirements rework, as the count of spec commits dated after the first plan commit for the same change. Source: `npm run measures` (Design section, the column "spec commits after the first plan commit"). At 00d250d it reads 0.
