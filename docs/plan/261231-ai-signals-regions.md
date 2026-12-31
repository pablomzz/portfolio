# Plan: AI news from more regions, with a region filter

## Intent
none: the news page. No coach-facing file of the kit changes.

## Spec
The owner asked on 31 December 2026 for news from other regions than Latin America, and a filter for them: EMEA, APAC and a broader Americas, with Latin America kept. The new stories are from the same weeks as the ones on the page.

- Each story has a `region` in place of `latam`: `latam`, `us-canada`, `emea` or `apac`. A story about many countries, or one that does not say where, has none.
- The filter offers Everywhere, Americas, Latin America, EMEA and APAC. Americas is Latin America with the US and Canada.
- The steps of the refresh ask for a look at each region, so the page stays balanced.

Skills: none
Prompt: none

## Files to change, in order
1. `apps/ai-signals/data.js`, `data-test.js`: the field and its rule.
2. `apps/ai-signals/source/news.json`: seven new stories, and the region of each story that has one.
3. `apps/ai-signals/source/index.html`, `cases.json`, `apps/languages/texts/ai-signals.es.json`: the filter.
4. `apps/ai-signals/README.md`, `CLAUDE.md`, `refresh/ai-signals.md`: what a region is, and the steps.
5. The preview pictures of the project, when the first screen changes.

## Risk and the test that covers it
- Risk: a number that a source does not say. Test: each link is opened and read before the story is written.
- Risk: the filter drops or adds a story. Test: `node tools/project.js ai-signals`, with a count for each region.
- Removed callers: the `latam` field. Only the page and the data rules read it.

## Order of release
None. The database takes the id of a new story as it is.
