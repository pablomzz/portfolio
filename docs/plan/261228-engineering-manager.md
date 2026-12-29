# Plan: the bio says engineering manager, with no count

## Intent
none: a small change of words, asked by the owner on 28 December: "for my bio, rephrase to say Engineering manager (without a count)", then "Indeed perhaps better: tech manager", and then "Ah, ok. Go for it" to the advice that recruiters search for "Engineering manager" more often.

## Spec
The fact about Sovos on the first slide says "engineering manager", in English and in Spanish, and gives no number of people. The entry of 2019 to 2023 on the page about Pablo loses the same number. Its job title changes from "Tech manager" to "Engineering manager", so the two places agree. The owner confirms before the merge that this title is right.

Skills: none
Prompt: the messages of the owner, quoted above

## Files to change, in order
1. `apps/portfolio/about.json`

## Risk and the test that covers it
- Risk: the number stays in one of the two languages or in one of the two places. Test: none: a search for "more than 20 engineers" and "más de 20 personas" in the built page finds nothing.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The publish of the portfolio waits for the owner.

## How we will know
- Leading measure (read during the change): the built page has the new words in both languages.
- Lagging measure (read after the change lands): the owner reads the first slide and asks for no other change.

## Status
Proposed
