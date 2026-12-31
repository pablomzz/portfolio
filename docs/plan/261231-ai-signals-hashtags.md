# Plan: the topics become hashtags that name jobs to be done

## Intent
none: a change of the news page that the owner asked for. No coach-facing file.

## Spec
none: the change is small, and this plan says it.

- Each story has one to three jobs of an AI champion, shown as hashtags: #SpreadUse, #WinSupport, #RedesignWork, #BuildSkills, #ProveValue, #CheckTheOutput, #SetRules, #LookAfterPeople. Each language has its own words.
- They replace the six topics. No story id changes.
- A button for each hashtag shows how many stories it holds, with the other filters as they are. On a phone the buttons stand in one row that a finger moves.
- A hashtag on a story filters the list and leads to its button.
- The post text for LinkedIn ends with the hashtags of the story.

Skills: none
Prompt: the owner said that they imagine hashtags and still love jobs to be done, saw a draft, and said to publish, on 31 December 2026.

## Files to change, in order
1. `apps/ai-signals/data.js`, `data-test.js`: `jobs` in place of `topic`.
2. `apps/ai-signals/source/news.json`: the jobs of each story.
3. `apps/ai-signals/source/index.html`, `apps/languages/texts/ai-signals.es.json`: the buttons, the hashtags and their texts.
4. `apps/ai-signals/cases.json`, `apps/quality-smoke.js`, `CLAUDE.md`, `README.md`, `refresh/ai-signals.md`: the checks and rules.

## Risk and the test that covers it
- Risk: a story has a hashtag that does not fit it. Test: a person reads the stories; no script can read this.
- Risk: a story has no hashtag or a wrong name. Test: `node apps/ai-signals/data-test.js`.
- Risk: the row of buttons breaks a small screen. Test: the small phone check of `apps/quality-smoke.js`.
- Removed callers: none.

## Not in this change
No change to the facts of a story, the other filters or the address of a story.

## How we will know
- Leading measure (read during the change): the data checks, the page cases and the small phone check pass.
- Lagging measure (read after the change lands): a tap on a hashtag of the public page shows only its stories.

## Status
Proposed
