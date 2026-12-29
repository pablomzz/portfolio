# Plan: new words for the Noche de los Museos headline

## Intent
none: a change of words that the owner asked for on 29 December 2026.

## Spec
The question that opens Noche de los Museos on the front page reads "So many museums. Where do I go?" in English and "Tantos museos. ¿A cuáles voy?" in Spanish. "Any day" leaves the headline. No other text changes. The claude.ai pages do not change.

Skills: none
Prompt: "remove "any day", change to "So many museums. Where do I go?""

## Files to change, in order
1. `apps/portfolio/start.json`: the headline, in both languages

## Risk and the test that covers it
- Risk: the longer line no longer fits its card on a phone. Test: `npm run test:portfolio` in both languages and on a phone.
- Removed callers: none.
