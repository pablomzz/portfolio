# Plan: optional week fields under "See more this week"

## Intent
Link to `docs/intent/261026-optional-under-see-more.md`. Its Status is Accepted.

## Spec
Link `docs/spec/261026-optional-under-see-more.md`. Its `## Intent` names the same intent as this plan.

Skills: none
Prompt: none

## Files to change, in order
1. `src/app/06-path.js`: in `weekHTML`, move the optional fields (Trail, `walkHTML(w.n)`, What I learned, the end-of-hour label) inside the existing `<details class="wk-more">`, after the Learn list. The advisory board `wk-acts` div stays after them, outside the details.
2. `tests/path-trail-verify.js` and `tests/weekly-walk-verify.js`: open "See more this week" on the week before the fill, then fill. Each file is gated: the owner approves the edit first.
3. Any other suite that fails after step 1 is reported before any edit. Owner approves each suite edit.
4. Then run lint, check, the build, and the affected suites.

## Risk and the test that covers it
- Risk: the move drops a line in the page template, which is one long string. Mitigation: edit by exact text, then compare the built page's text with the dummy build and read the diff.
- Risk: a field becomes unreachable. Mitigation: each moved field stays inside `wk-more`, and the suites open it before a fill.
- Test: `ONLY="path-trail-verify weekly-walk-verify expfix-verify one-hour-verify weekday-strip-verify library-card-filter-verify solo-ideas-verify" NOGUARD=1 tests/run.sh`, after the suite edits, plus `npm run lint`, `npm run check`, and `node build.js dummy.html`.

## Not in this change
- Version bump, Version history entry, release, publish: none. The owner runs those.
- Visual guard baseline: the Path week view changes, so the guard reports it. Re-record only after the owner's release.
- Moving "Plan this week with the advisory board": an open question in the intent; not in this plan.

## How we will know
- Leading measure (read during the change): the build, lint and check pass; the four optional fields are inside `wk-more` in the built page.
- Lagging measure (read after the change lands): the owner confirms the Path week view; no coach asks why the fields are hidden.

## Status
Proposed
