# Spec: optional week fields sit under "See more this week"

## Intent
Link to `docs/intent/261026-optional-under-see-more.md`. Its Status is Accepted.

## Requirements
1. On the Path tab, the week view for each non-extra week shows the core target and the core read, then "See more this week" (closed by default), then the "Plan this week with the advisory board" button.
2. Under "See more this week", in this order: the existing other targets, optional extra, Build, Talk, publish, and Learn sections, then the four optional fields: "Trail this week (optional)", "Weekly walk (about 10 minutes, optional)", "What I learned this week", and the end-of-hour line.
3. The four optional fields keep their text, placeholders, labels, maxlength, and saved values.
4. The "Plan this week with the advisory board" button stays visible, outside "See more this week".
5. Extra weeks (`isExtra`), Week 0, and the closing week keep their current markup.
6. No new `$t(...)` string is added. No pack text changes.

## Design
- `src/app/06-path.js`, the `weekHTML` template: move the block that holds the Trail `<div class="wk-full">`, `walkHTML(w.n)`, the "What I learned" `<div class="wk-full">` and the end-of-hour `<label class="fld">` inside the existing `<details class="wk-more">` element, after the Learn list and before its closing `</details>`. The `wk-acts` div with the advisory board button stays where it is, after the end-of-hour line.
- The `isExtra(w.n)` branch stays in place. Its inner markup is unchanged.
- No change to `src/app/05-today.js`: the Trail and Weekly walk inputs are not on Today.
- No change to `src/app/20f-files.js`, `src/data/`, or `src/packs/`.

## Policies applied
Skills: none
Prompt: none. The change moves existing markup. No content rule (plain English, no contractions) is triggered by moving text; no secret, personal data, capability or dependency is touched.

## Flagged concerns
- **Suites fill hidden fields.** `tests/path-trail-verify.js` and `tests/weekly-walk-verify.js` fill the Trail and Weekly walk inputs without opening "See more this week". Once hidden, those fills fail. Resolution: the suites change with the code, each edit approved by the owner.
- **Two other suites read these fields.** `tests/expfix-verify.js` reads the `#note-1` label, which is still in the DOM when closed. Each other suite listed in the plan is checked after the source change. Resolution: they are run; any that fail after the change are reported before any edit.
- **Discovery.** A coach who wants to type a trail line must open "See more this week" first. The change is what the owner asked for; the open question in the intent covers the advisory board button.

## Out of scope
- Moving "Plan this week with the advisory board" (open question in the intent).
- Changing the Today tab's "See more this week" sections.
- Any version bump, Version history entry, release, or publish.

## Status
Proposed
