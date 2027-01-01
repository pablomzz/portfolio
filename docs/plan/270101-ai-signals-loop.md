# Plan: one opinion story for AI Adoption Signals, 1 January

## Intent
none: a new story on the news page. No coach-facing file.

## Spec
none: the change is small, and `refresh/ai-signals.md` says the rules.

- One story, an opinion article of 24 December 2026 by Yuzheng Sun. It measures nothing.
- The line on who is behind it gives the stakes that the author states.
- No region: the article is about no one place.
- No story is removed and no id changes.

Skills: none
Prompt: the owner asked to add the article to AI Signals, read the title and the short form, and said to publish, on 1 January 2027.

## Files to change, in order
1. `apps/ai-signals/source/news.json`: the story, in English and in Spanish.
2. `apps/ai-signals/cases.json`: the counts.

## Risk and the test that covers it
- Risk: a summary says more than its source. Test: a person reads the source; no script can read this.
- Risk: a story lacks a field or breaks the order. Test: `node apps/ai-signals/data-test.js` and `node tools/cases.js apps/ai-signals`.
- Removed callers: none.

## Not in this change
No change to the page, the filters or the drafting steps.

## How we will know
- Leading measure (read during the change): the data checks and the page cases pass.
- Lagging measure (read after the change lands): the public page shows 49 stories.

## Status
Proposed
