# Stage 1: Plan

The article starts every change with an intent.md: a short proto-spec in the words of the person with the idea. The next stage reads that file, so nobody retypes the idea. In this repo there is one builder, so the owner is both the originator and the product owner. The intent file is still written and committed, and the owner still accepts or rejects it.

## Play: Capture as intent.md

Status here: Adopted. Each coach-facing change starts from a committed intent file, and `check:intent` fails a change that has no accepted one.
Article: "the product owner reviews and corrects the agent-written intent.md before it is committed." (page 9)

### What changes

Before, an idea for the kit lived only in chat. The builder turned it into code, and the reason for the change was lost after the session. Now the idea becomes a file in `docs/intent/`, in the owner's words. It names the problem, the outcome, who and what it touches, the constraints and the open questions. The owner reads it, corrects it and marks it Accepted or Rejected. The plan for the change then links it, so the reason stays next to the code.

### Getting started

- Prerequisites: none, as in the article. This play can start first.
- Infrastructure, in the article: Claude access for the person with the idea, and an agreed template. Also a shared home in version control that the product owner watches.
- Infrastructure, here: the owner talks to Claude in chat or in a builder session. The template is `docs/intent/TEMPLATE.md`. The home is the `docs/intent/` folder in this repo, next to the code it leads to. The owner can also file an idea without git, with the issue form in `.github/ISSUE_TEMPLATE/intent.yml`; the builder copies it into `docs/intent/`.

### How to execute it here

1. The owner describes the problem to Claude in plain words. What is wrong for a coach, what would be better, and what is out of scope?
2. Claude copies the template: `cp docs/intent/TEMPLATE.md docs/intent/<yymmdd>-<short-name>.md`.
3. Claude fills each section in the owner's terms, with `Author:` and `Date:` lines. The Status stays `Proposed`.
4. The owner reads the file and corrects anything Claude misunderstood.
5. The owner accepts it. The first Status line becomes `Accepted <yymmdd> by owner`, or `Rejected <yymmdd> by owner: <reason>`.
6. Check the format: `node tools/check-intent.js --self-test && node tools/check-intent.js`, or `npm run check:intent`.
7. Commit the intent on its own, before any spec or plan: `git add docs/intent/<file>.md && git commit -m "docs(intent): <title>"`.

### What it looks like here

This round's own intent is `docs/intent/261025-playbook-example.md`. Its head and its Status read:

```
# Intent: the repo as a worked example of the AI-native SDLC playbook

Author: Pablo Augusto Mazzeo (owner), in chat; written down by Claude in a builder session
Date: 261025

## Status
Accepted 261025 by owner
```

The other sections follow `docs/intent/TEMPLATE.md`: Problem, Outcome, Who and what it touches, Constraints, Open questions and Done when. `tools/check-intent.js` reads the headings, the `- Users:` line and the Status line. The issue form fields must match the template headings, so the two cannot drift apart.

### Governance

The record is the committed file and its git history: who wrote it, when, and every edit since. The owner is the only one who changes the Status line. `check:intent` fails a pull request that changes a coach-facing file in `apps/kit/src/` when its plan does not link an Accepted intent. A release-only change is exempt, and so is a small fix with a `none: <reason>` plan. The gate is listed in `docs/project/README.md` ("Gates and who approves them").

The article assumes a product team that picks the idea up. Here one owner holds that gate. The acceptance is a line in the file, written by the owner, rather than a merge by a separate team.

### How to measure it

- Leading: time from the first conversation to the committed intent. The first conversation is in chat, not in git, so only the commit date and author are read. Source: `npm run measures` (Plan section); the time from the first idea is not measured yet: the idea is in chat, not in git.
- Lagging: the share of intent files the owner accepts. Also the edits to an intent after it is accepted and before the first plan that links it. Source: `npm run measures` (Plan section: accepted, rejected, and edits after acceptance).
