# Intent: the kit for coaches with one hour each weekday

Author: Pablo Augusto Mazzeo (owner), in chat; written down by Claude in a builder session
Date: 261025

## Problem
Many coaches who work alone can give the kit only one hour on each weekday. The kit plans two hours a week for each card, and the Overview says each weekday is a two-hour session. Week 0, the prep weeks, the closing week and the checkpoints each ask for about 90 minutes or more. A coach with one hour a day falls behind in the first week on all five cards (`aen`, `safety`, `atl`, `ai`, `fdpm`), and the page does not say what to drop.

## Outcome
A coach with one hour each weekday can open the page, see what today's hour holds, and finish each card's core work in that hour, every week for 40 weeks. The plan stays five cards and 40 weeks, and the weekday rotation stays.

## Who and what it touches
- Users: coaches who work alone with one hour each weekday, of many backgrounds. A panel of 31 simulated coaches stands in for them (`docs/project/coach-panel.md`).
- Cards and screens: all five cards; the Overview, Today and Path tabs.
- Data or packs: the weekly loop (`src/data/40-loop.js`) and the week texts in `src/packs/*.json` that state a time.
- Build, scripts or release steps: the suites that check the time wording in `tests/`.

## Constraints
Five cards and 40 weeks stay. The weekday rotation stays: Monday `aen`, Tuesday `safety`, Wednesday `atl`, Thursday `ai`, Friday `fdpm`. Plain English. No step may need a team. Pack text is rewritten by JSON path. The page changes on purpose, so the byte-for-byte rule does not hold for this change. No release or publish without the owner.

## Open questions
- Should the targets of each part get smaller, or should only the time and the order change? This change keeps the targets and trims the core of each week.
- The panel is simulated. When real coaches use the kit, their feedback should replace the panel's.

## Done when
- [ ] Every screen that states a weekly or daily time says one hour.
- [ ] The panel's findings are joined in `docs/project/coach-panel-261025-findings.md`, and each one is fixed, planned, or closed with a reason.
- [ ] The feedback is in a loop entry in `docs/project/loop-learnings.md`.
- [ ] The checks in `README.md` pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261025 by owner
The owner asked for this in chat on 261025: coaches who "only can commit to one hour each weekday", with "a 40 week process with 5 cards". The owner chose to keep the weekday rotation in chat. The request is the acceptance; the agent did not judge it. The owner confirms or corrects this text when merging the pull request.
