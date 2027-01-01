# Plan: two new research stories for AI Adoption Signals, 31 December

## Intent
none: new stories on the news page. No coach-facing file.

## Spec
none: the change is small, and `refresh/ai-signals.md` says the rules.

- Two stories, both preprints of 30 December 2026. No seller.
- One source page and one full paper were read on 31 December 2026.
- No region has a new story: neither paper is about one place.
- No story is removed and no id changes.

Skills: none
Prompt: the owner asked for the daily news task to update this page, read the two titles and said to publish, on 31 December 2026 (Córdoba).

## Files to change, in order
1. `apps/ai-signals/source/news.json`: the two stories, in English and in Spanish.
2. `apps/ai-signals/cases.json`: the counts.

## Risk and the test that covers it
- Risk: a summary says more than its source. Test: a person reads the source; no script can read this.
- Risk: a story lacks a field or breaks the order. Test: `node apps/ai-signals/data-test.js` and `node tools/cases.js apps/ai-signals`.
- Removed callers: none.

## Not in this change
No change to the page, the filters or the drafting steps.

## How we will know
- Leading measure (read during the change): the data checks and the page cases pass.
- Lagging measure (read after the change lands): the public page shows 48 stories.

## Status
Proposed
