# Coreuta

**Status: decommissioned.** The portfolio still opens it, last in its list, and it gets no new work.

It helps a person who sings in a choir or at home. They add a recording, and the page draws how close each note is. It also has warm-ups to sing with, an ear game, nine classic songs and a coach. The name is the Greek word for a member of the chorus. The page is a claude.ai artifact: https://claude.ai/artifact/1FRBNF2AbozogyzLV6xq8F. Its owner decides who can open it, so the link may not open for you.

## What is here

| Path | What it holds |
|---|---|
| `site/index.html` | The page, in Spanish of Argentina. It is not the live page: see the next part. |
| `live.json` | The version and the hash of the live page when it was last read. |

The portfolio has it in English too, from `apps/languages/texts/coreuta.en.json`.

## What differs from the live page

On 23 December 2026 the live page got the repairs of rounds 5 and 6, and nothing else. The look and the other changes of this source are only in the portfolio.

The live page was made for one person. Never copy it here again as it is: take one change at a time.

- The card, the song list and the coach's notes about one person's taste in music are out. A card asks the visitor what they like, and it starts empty.
- The nine songs are classics of choir and opera singing, and the page has no lyrics.
- An exercise that needs more notes than the range of the person has does not play. The page says why.
- Before a range test, the exercises use the notes from G3 to C5. A low voice sings them one octave lower.
- The Spanish has "vos" and names no gender.
- The page saves in the account at `data/users/<id>/state`. The live page uses a path with one part more, which is not a document on claude.ai.
- The newer one of the browser and the account counts, so a quick change of language loses nothing.
- After an analysis, the chosen note or exercise stays chosen, and the first text leaves the drawing.
- Today has the whole stage. The other views have a low one, so the work starts higher on a phone. A change of view starts at its title.
- Without a Claude account the questions and the buttons of the coach are not there, and one sentence says why. On the public site, a link beside it opens the coach on claude.ai.
- What the page hears and plays is also said to a screen reader. A warm-up stops when the portfolio shows another project.
- While a warm-up plays, the page asks the phone to keep its screen on. A browser can refuse that.

## What it saves

The range, the results, the days of practice, the taste in music and the chat stay in the person's browser, and in their own part of the account. A recording is read in the browser. The page does not save it or send it. The coach gets only the numbers.

## Limits

- The page cannot use the microphone, so a person records with another app.
- The coach needs a Claude account.
- A range test needs notes over a fifth or more. With less, the page asks for another recording.
- The page reads one voice at a time. A recording with music or more voices gives wrong notes.

## Publish it

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js coreuta` checks this project alone. The owner approves each publish.
