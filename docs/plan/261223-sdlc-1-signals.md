# Plan: round 1, a problem that is found reaches the owner

## Intent
`docs/intent/261222-ai-native-sdlc-example.md`

## Spec
Written here, because the change is two small tools and some records:
0. `docs/intent/261222-ai-native-sdlc-example.md`: the ask.
1. `tools/flow.js` turns the history of pull requests, releases and incidents into one table: the wait at each stage of the article. The numbers live in `docs/sdlc/flow.json`, so anyone can compute them again.
2. An incident record says when the problem was detected, when the fix was live, and where the signal went. Four past incidents get their record.
3. `tools/signals.js` lists what waits now, oldest first, with its age: open incidents, scheduled runs that fail on main, issues with the label `intent`, reviews with no answer, and pull requests that are green and wait. Fixed limits in `ops/signals.json` set the tier. No model decides what counts.
4. The list goes to a place that the owner reads. A builder session reads it first, and a Duet task can post it.

- Content: plain English, sentences of 25 words or fewer.
- Security: the tool only reads. It prints titles and dates, never the text of a log or a comment.
- UX: none.

Skills: none
Prompt: the owner's message of 22 December, quoted in the intent

## Files to change, in order
0. `docs/intent/261222-ai-native-sdlc-example.md`: the ask.
1. `tools/flow.js`, `docs/sdlc/flow.json`, `docs/sdlc/stage-map.md`: the numbers.
2. `docs/incidents/TEMPLATE.md`, `docs/incidents/*.md`, `evals/cases/*.json`: the records and their evals.
3. `ops/signals.json`, `tools/signals.js`, `tools/fixtures/signals-261222.json`, `.claude/settings.json`, `tools/check-settings.js`: what waits, with a replay of the real case.
4. `refresh/tasks/signals.md`, `refresh/README.md`: the text of the Duet task.
5. `docs/sdlc/README.md`, `docs/sdlc/scores.md`, `docs/sdlc/rounds.json`, `tools/scores.js`, `README.md`, `CLAUDE.md`, `docs/project/README.md`, `docs/project/measures.md`, `docs/project/loop-learnings.md`, `package.json`.

## Risk and the test that covers it
- Risk: a number in a document differs from its source. Test: `node tools/flow.js --check` computes the table again and compares it.
- Risk: the list stays silent when GitHub cannot be read. Test: the self-test reads a failed answer, and the tool says that it could not look.
- Risk: the list is so long that nobody reads it. Test: the self-test checks that a fixed problem leaves the list, and that a young one stays out of the alert.
- Removed callers: none.

## Not in this change
No version bump, publish or visual baseline. The Duet schedule itself waits for the owner.

## How we will know
- Leading measure (read during the change): the replay of 23 November to 21 December shows the day on which the alert would have come.
- Lagging measure (read after the change lands): the median time from a detected problem to its live fix, on 22 January 2027.

## Status
Proposed
