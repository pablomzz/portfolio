# Plan: the Library item on transition says only what its page says

## Intent
docs/intent/261225-idn-08-source.md

## Spec
Written here, because the change is small:
1. The reason for IDN-08 keeps its first two sentences, which the page supports. Its third sentence names the middle stage, the neutral zone, as the page describes it, and no weeks.
2. The week 5 field note of the `ai` card no longer says that weeks 5 to 8 are the neutral zone. It says that a harder week may be what Bridges calls the neutral zone.
3. The Spanish texts change with them, with "vos" and words for everyone.
4. The kit's own note "Weeks 5 to 8 feel slow for most people." stays. It names no source.

Skills: plain-english@0a3cb8a
Prompt: "Fix the Library item"

## Files to change, in order
1. `docs/intent/261225-idn-08-source.md`: the owner's ask.
2. `apps/kit/src/data/10-library.js`: the reason for IDN-08.
3. `apps/kit/src/packs/ai.json`: the week 5 field note.
4. `apps/languages/texts/reinvention-kit.es.json`: the two Spanish texts, through `node apps/languages/build.js --missing` and `--add`.

## Risk and the test that covers it
- Risk: the new text breaks a copy rule. Test: `node tools/check-copy.js`.
- Risk: the Spanish page keeps the old text. Test: `npm run check:languages`.
- Removed callers: none

## Not in this change
Version bump, Version history entry, artifact publish and visual baseline. The kit's own page keeps the old text until the owner chooses to publish it.

## How we will know
- Leading measure (read during the change): the built kit page has no "weeks 5 to 8" in IDN-08, in either language.
- Lagging measure (read after the change lands): the next weekly check of IDN-08 finds the reason matches its page.

## Status
Proposed
