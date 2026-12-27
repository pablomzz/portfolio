---
paths:
  - "apps/kit/**"
  - "apps/one-page/**"
  - "tests/**"
  - "build.js"
  - "bump.js"
  - "release.sh"
---

# Rules for the Reinvention Kit

These load only when a session works on the kit. `apps/kit/README.md` has the release steps, and `apps/kit/CLAUDE.md` what must hold.

## Before an edit
- Take the baseline first: `node build.js dummy.html` prints `built dummy.html <bytes> bytes (5 packs checked)`. The built page stays byte for byte the same, unless the change is meant to alter it: `node build.js x.html && cmp x.html dummy.html`.
- A change that alters what a coach does needs an intent from `docs/intent/TEMPLATE.md` with the status Accepted, then a spec, then a plan whose `## Intent` names it. `check:intent` fails without it. A small fix needs only the plan.
- The open items of the kit are the later decisions in `docs/project/coach-panel-261025-findings.md`, and the end of `docs/project/coach-panel-261025-rerun.md`.

## The source
- `apps/kit/src/` is compact on purpose. Never reformat it: its bytes go into the published page.
- The files in `app/` share one scope in name order. A file uses only names from files before it (`check:scope`).
- Pack text repeats, so rewrite it by its JSON path and not by a string match.
- Build new views with the `html` tagged template, which escapes every value.

## Suites
- `ONLY="name1 name2" tests/run.sh`, as a background task and in chunks. Each suite prints `<name> fail=0`, and the run ends `DONE bad=0`.
- Copy a rebuilt page to `tests/reinvention-kit.html` before a rerun, and never during one.
- An edit to an existing suite asks the owner first. Fix the code, not the test.
- Read every failure before you record the guard's baseline again. A fresh checkout has no baseline until `./release.sh --after <n>` has run.
- A cloud container has its own Chromium. Do not run `playwright install` there. Where `PLAYWRIGHT_BROWSERS_PATH` is preset, first run `export PLAYWRIGHT_BROWSERS_PATH="$(bash tools/setup-browser.sh)"`. Without a Chromium, the suites run on the pull request.

## Release and publish
- `./release.sh --dry-run <n> <yymmdd> "<line>"` changes nothing and ends `dry run ok`. A real start asks the owner first.
- The kit is live inside the Live portfolio, `https://claude.ai/artifact/4sqpUW1q4ae99u3Fv3ytgz#reinvention-kit`. Publish its two pages from `node apps/portfolio/build.js <new folder>`, as the `release` skill says. Never pass `capabilities` without the full declaration.
- The older address, `https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto`, leads there. Never publish the kit to it.
