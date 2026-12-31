# Plan: each story shows its sample and who paid, and more stories are studies

## Intent
none: a change of the news page that the owner asked for. No coach-facing file.

## Spec
none: the change is small, and this plan says it.

- Each story shows two facts under its title: the sample, and who paid. Both come from the source, which was opened again. When the source does not say, the story says "Not said".
- There is no strength score and no strength label. A rule that fits a few words would call a weak sample strong.
- `source/news.json` gets `sample` for every story and `paid` for every study, survey and usage figure, in both languages.
- More studies from authors who sell no tool that they measure, from 7 to 31 December 2026, over the same regions. No story is removed, and no id changes.
- The steps of the refresh and of the weekly routine ask for both.

Skills: none
Prompt: the owner picked evidence at a glance and a better source mix, on 31 December 2026.

## Files to change, in order
1. `apps/ai-signals/data.js`, `data-test.js`: the two fields and their rules, tests first.
2. `apps/ai-signals/source/news.json`: the two facts for each story, and the new studies.
3. `apps/ai-signals/source/index.html`, `apps/languages/texts/ai-signals.es.json`: the facts on each card, and one line that explains them.
4. `apps/ai-signals/cases.json`: the counts, and a case for the facts.
5. `refresh/ai-signals.md`, `apps/ai-signals/CLAUDE.md`, `README.md`: the rules.

## Risk and the test that covers it
- Risk: a story states a sample or a payer that its source does not have. Test: a person opens each source; no script can read this.
- Risk: a new story goes in with no sample. Test: `node apps/ai-signals/data-test.js`.
- Risk: the card hides the facts. Test: `node tools/project.js ai-signals`.
- Removed callers: none.

## Not in this change
No publish on claude.ai until the owner says so.

## How we will know
- Leading measure (read during the change): the data checks fail before the fields exist and pass after.
- Lagging measure (read after the change lands): each story on the public page shows both facts.

## Status
Proposed
