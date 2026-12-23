# Intent: the repo as a worked example of the AI-native SDLC playbook

Author: Pablo Augusto Mazzeo (owner), in chat; written down by Claude in a builder session
Date: 261025

## Problem
The repo now follows most of the playbook "The AI-native SDLC playbook" (Claude blog, 21 August 2026). But a reader cannot see that. The plays are spread over checks, hooks, agents and docs, and no page walks through them in the article's order. Three parts of the article have no example here at all: a separate `spec.md`, a deterministic monitor with control bands that writes an intent, and a hook on the production publish.

## Outcome
A reader can open one guide, follow the article stage by stage and play by play, and see the real file, command and check that carry out each step here. Every play the article names is either done here, done in part, or marked not applicable with a reason. The round that builds this is itself a worked example of the full chain.

## Who and what it touches
- Users: the owner, and any reader who wants a practical example of the playbook.
- Cards and screens: none. The built page stays byte for byte the same.
- Data or packs: none.
- Build, scripts or release steps: docs, tools, hooks, workflows and the agent configuration.

## Constraints
No change to `src/` or `tests/`. No team steps: the kit has one builder. Coach-facing text rules still apply to any text in the guide (plain English). Nothing that needs an API key may block a merge; a step that needs one stays off until the owner adds it.

## Open questions
- Should the model-run steps (evals, build triage) be switched on with an API key? Owner decision; this round ships them switched off.
- Should the publish hook ask before every publish, or only before a publish to the live artifact? This round asks before a publish to the live url.

## Done when
- [ ] A guide covers each play in the article, in order, with its parts mapped to real files, and a check keeps its links true.
- [ ] This round's own intent, spec and plan are committed in that order, and the walkthrough names their commits.
- [ ] The checks in `README.md` pass, and the built page is unchanged.

## Status
Accepted 261025 by owner
The owner asked for this in chat on 261025 ("this project serves as a practical example of the article, step by step and also in general"). The intent records the owner's own request, so the request is the acceptance; the agent did not judge it. The owner confirms or corrects this text when merging the pull request.
