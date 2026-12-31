# Plan: each story says who is behind it, in place of who paid

## Intent
none: a change of the news page that the owner asked for. No coach-facing file.

## Spec
none: the change is small, and this plan says it.

- "Who paid" read as a gap, since most sources do not say. Each story now says who is behind it: who published it and, for a seller, what it sells.
- Funding is in that line only when the source names it. The sample stays.
- `source/news.json`: `behind` for every story in both languages. `paid` goes away.
- The line "This comes from a company that sells what it reports on" goes away, since the new line says it.

Skills: none
Prompt: the owner asked for a broader frame than "who paid", saw a draft, and said to publish, on 31 December 2026.

## Files to change, in order
1. `apps/ai-signals/data.js`, `data-test.js`: the field and its rules.
2. `apps/ai-signals/source/news.json`: the line for each story.
3. `apps/ai-signals/source/index.html`, `apps/languages/texts/ai-signals.es.json`: the card and its texts.
4. `apps/ai-signals/cases.json`, `CLAUDE.md`, `README.md`, `refresh/ai-signals.md`: the checks and rules.

## Risk and the test that covers it
- Risk: a line states a stake that the source does not support. Test: a person reads the source; no script can read this.
- Risk: a story of a seller does not say that it sells. Test: `node apps/ai-signals/data-test.js`.
- Risk: the card hides the line. Test: `node tools/project.js ai-signals`.
- Removed callers: none.

## Not in this change
No change to the sample, the limits, the filters or the share text.

## How we will know
- Leading measure (read during the change): the data checks and page cases pass.
- Lagging measure (read after the change lands): each story on the public page says who is behind it.

## Status
Proposed
