# Plan: a private preview of the one page

This preview is what the owner decides on. The intent waits for that decision in `docs/intent/261221-one-page.md`.

## Intent
none: a private preview that changes no coach-facing file in `src/`

## Spec
none: this is a preview. The spec follows after the owner accepts the intent.

Skills: none
Prompt: "wondering if both aspects could be merged into a single cohesive experience. (the reinvention kit ui is nicer)"

## Files to change, in order
1. `apps/one-page/build.js`, `page.js`, `page.css`, `jobs-look.css` and `jobs-look.js`: the build. It reads both sources and changes neither.
2. `apps/one-page/smoke.js`, `package.json` and `.github/workflows/ci.yml`: the browser test.
3. `eslint.config.js`: `page.js` runs in the kit's scope, so the lint of single files skips it.

## Risk and the test that covers it
- Risk: a later change to either source breaks the build. Test: the build stops when a text that it needs is not there exactly once.
- Risk: the new look has text that is hard to read, or a view that does not fit a phone. Test: `apps/one-page/smoke.js` measures both.
- Risk: the kit and the Job Funnel both save a document named `coach`. The job pages save with the prefix `jf-`.
- Removed callers: none.

## Not in this change
No live page changes. No version bump, Version history entry, artifact publish to a live page or visual baseline. No move of saved data.

## How we will know
- Leading measure (read during the change): the browser test passes.
- Lagging measure (read after the change lands): the owner accepts or rejects the intent after the preview.

## Status
Proposed
