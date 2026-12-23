# Plan: round 6, what a strict outside reader found

## Intent
`docs/intent/261222-ai-native-sdlc-example.md`

## Spec
Written here. A reader who saw none of the work read all of it as an outsider, with the article open. The verdict was: good as honest work in progress, and not ready to show to others. This round repairs what needs no time and no owner.
1. **The numbers at the entrance say what they measure.** "Writing the code took 3 minutes" was the time from the first commit to the pull request, and an agent commits after it writes. The map now also measures from the request in chat to the pull request.
2. **The score follows what the cases catch.** Ten cases that catch 2 of 60 planted mistakes are not the highest level. The highest level of Test asks for one in three.
3. **A defect that the owner decided to leave stays on the list.** `npm run signals` shows it in a line of its own, and asks for nothing.
4. **The comparison in January is fair.** It counts a pull request by the day of its merge, so the ones of this work count too. Each one gets the same seven days to show a defect, and the numbers before get the same rule. It needs ten pull requests.
5. **The Job Funnel has the highest risk and had the weakest cases.** It gets cases for each view, and the eleven defects that they found are repaired.
6. **The entrance is short.** The README starts with what this is, for whom, and the way to the tour.

- Content: plain English. The Spanish tour changes with the English one.
- Security: a PDF that a person imports in the CV view gets the same protection as on the board.
- UX: no new screen.

Skills: plain-english
Prompt: the owner's message of 22 December, quoted in the intent

## Files to change, in order
1. `apps/job-funnel/cases.json`, `apps/job-funnel/site/`: the cases, then the repairs.
2. `tools/flow.js`, `tools/signals.js`, `tools/scores.js`: the numbers, the list and the score.
3. `README.md`, `docs/playbook/README.md`, `docs/sdlc/`: the entrance.
4. `docs/reviews/`, `docs/project/loop-learnings.md`: the review, with what became of each finding.

## Risk and the test that covers it
- Risk: a repair in the Job Funnel changes saved data. Test: the cases of the backup and of the board, and the browser suites.
- Risk: the new score looks like a step back. Test: `tools/scores.js --self-test`, and the page says why it went down.
- Removed callers: none.

## Not in this change
No merge, no publish, no change of the survival guide's texts. The game with secret numbers gets its new name in another pull request.

## How we will know
- Leading measure (read during the change): the share of planted mistakes that the cases of the Job Funnel catch, with a seed that the writer did not see.
- Lagging measure (read after the change lands): the comparison of 22 January 2027.

## Status
Proposed
