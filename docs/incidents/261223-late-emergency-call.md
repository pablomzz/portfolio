# Incident: the survival guide named the emergency number too late

## What happened
- Live tag: none. The public page of the survival guide, version of 22 December 2026.
- Time: 22 December 2026, 23:51 in Córdoba.
- What a person saw: in two scenes the guide gave other advice before the call to 107. One is a baby who breathes fast, and one is a person whose oxygen stops with the power. Eight more safety steps had a wrong limit or no warning. The scene with the baby also had a lit brazier in the room, and did not say to go outside.

## Times
- Detected: 2026-12-23T02:51Z
- Fix live: 2026-12-23T08:25Z
- Signal went to: the owner's chat, with the fix as one of three choices

## Detected by
Agents that translated the library into English, and read each step again for it.

## Rollback
- Tag after the rollback: none. The first corrected page went live at 02:59Z, 8 minutes after the detection. The brazier followed at 08:25Z, and that time counts.
- Checked by reading the url: yes, on 23 December.

## Cause
A person and a model wrote the guide in Spanish, and no check read its steps. `check-library.js` compares the numbers of the two languages, so an error that both have passes. The first repair also missed the danger of a brazier in the same scene. A second reader of the same scene found that gap within the hour.

## Loop entry
"261223: round 4, each project says what must always hold"

## Test or eval added
`apps/survival-kit/cases.json`: twelve cases for the ten corrections, because two of them are also in the English text, and two for the brazier. The twelve were red on the text before the repair. The same file listed the steps that were still wrong, as known defects. They were repaired later on 23 December 2026, and each has its own case now.

## Status
Closed. Nobody with first aid training has read the guide yet, and that stays open in `apps/survival-kit/CLAUDE.md`.
