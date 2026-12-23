# Intent: optional week fields sit under "See more this week"

Author: Pablo Augusto Mazzeo (owner), in chat; written down by Claude in a builder session
Date: 261026

## Problem
On the Path tab, every week of every card shows four optional fields by default: "Trail this week (optional)", "Weekly walk (about 10 minutes, optional)", "What I learned this week", and the end-of-hour line for next week. They sit under the core target and core read, so a coach working alone sees four optional fields in each of the 40 weeks before the week's own targets are done. The owner asks for them to be hidden.

## Outcome
In every week of every card, the four optional fields sit under "See more this week". That control is closed by default. The core target, the core read and the "Plan this week with the advisory board" button stay visible. The text of each field does not change, and what a coach types is still saved.

## Who and what it touches
- Users: coaches who work alone, on each week of the Path tab.
- Cards and screens: Path, the week view, in all five cards (`aen`, `safety`, `atl`, `ai`, `fdpm`). The optional extra weeks (Week 0, the closing week, and the other weeks marked optional) do not show these fields today and do not change.
- Data or packs: none. No pack text changes.
- Build, scripts or release steps: the suites that fill these fields by default must change with the code. Those suites are gated; the owner approves each edit.

## Constraints
No new text. The fields keep their wording and their saved values. Plain English. The byte-for-byte rule does not hold for this change; the page changes on purpose. No release or publish without the owner.

## Open questions
- Should "Plan this week with the advisory board" also move under "See more this week"? This change keeps it visible, because it is not marked for moving.

## Done when
- [ ] On Path, each week's Trail, Weekly walk, What I learned and end-of-hour fields are under "See more this week", closed by default.
- [ ] The core target, core read and advisory board button are still visible by default.
- [ ] The suites that fill these fields pass after they are updated for the change.
- [ ] The checks in `README.md` pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261026 by owner
The owner asked for this in chat on 261026: remove the optional fields from every week in every card, and put them under "See more this week", hidden by default. The request is the acceptance; the agent did not judge it. The owner confirms or corrects this text when merging the pull request.
