# Review: quick fixes from the portfolio review

Read on 29 December 2026, at commit 69348a7, against 17a3fe0. The change is critical: it touches the texts of the survival kit and `ops/projects.json`.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It read the diff, built the pages in both languages, and ran their scripts in a stand-in for the browser, with its own inputs. No person has read it, and nobody has looked at a screen.

## Important findings
| Finding | What became of it |
|---|---|
| Vaivén: "Listo" on the last step of a tool stops the clock of another tool, so its bell never rings. Start Ocho minutos, open Repreguntar where it was left on its last step, and press "Listo". Before this change the bell rang there. It breaks the rule "The bell of the eight minutes rings on every screen of the kit" (`apps/mas-cerca/site/index.html:422`) | Repaired after this record, with a case that failed first: a tool stops only its own clock |
| Clarita: after a debt that turned round is paid, the message says "Nadie le debe nada a nadie", and that is false. Beto sends Ana $ 5.000. A later expense makes Ana owe Beto $ 3.000, and she sends it. The true rest is $ 5.000, from Ana to Beto. The message starts with nobody owes, both cards say "Está al día", and the line below says that $ 5.000 is not taken off. Before this change the message still listed the $ 3.000. The case `a payment that fits no debt keeps its own list and its warning, and changes no card` expects these two cards (`apps/lo-justo/source/index.html:421` and `:479`) | Repaired after this record: while a payment fits no debt, the message, the bar and the cards say to check it. The case now expects that |

## Smaller findings
- Open: the card of the Survival Kit does not open the family plan when the guide is already open in the other language. `turn` in `apps/portfolio/page.html:476` keeps the old place and drops the new one. Found by reading, not in a browser. `turn` is older than this change, and the card now depends on it.
- Open: with transfers rounded to $ 100, the message and the cards of Clarita can disagree. A paid debt of $ 5.049,50 that grows to $ 5.050 gives "Está al día" on the card and "Falta transferir $ 100" in the message. A debt of $ 25 that the rounding leaves out gives "Debe $ 25" on the card and "Nadie le debe nada a nadie" in the message, once the other sums are marked (`apps/lo-justo/source/index.html:421`).
- Open: when a person sent too much, the message asks for the rest back, and no tick says "it came back". The person has to mark the first transfer again, and the page does not say so.
- Open: no check compares the numbers of the texts outside the chapters. With "5 days" in place of "3 days" in the English line on water, or another price for the generator, every check stayed green (`apps/languages/texts/survival-kit.en.json`). This reader compared the changed ones, and they agree.
- Open: the question on the card of Noche de los Museos says "for any day", and the `need` in its story still says "one night". `apps/portfolio/README.md` says that one is a short form of the other.
- Two more, in one line: the new check of small words does not see one that goes through a variable or a function, and a wrong `data-ars` in the three levels turns nothing red.

## What was tried and held
- **Water and prices of the survival kit.** 1,760 homes in each language: 1 to 20 people, 0 to 10 pets, with and without hygiene, for 3, 7, 14 and 30 days. The litres and the total agree with arithmetic done apart, in the list and in the calculator. The months add up to $ 745.000: two halves of the pantry of $ 225.000, and 15, 90, 40, 60 and 90 thousand for the rest. The levels say $ 450.000 and $ 37.500. An empty, zero, broken or too large number of people gives a sum for a home that exists.
- **Safety texts.** The built pages of before and after were compared line by line, in both languages. No amount, dose, time, temperature or "never" changed. The six chapters in English changed only from $ to ARS. The panel and its script did not change. The words "to drink and cook" on the 3 litres are the ones that the note of the calculator already had.
- **Clarita.** Too much sent, a debt that turned round, a deletion and its undo, and three people in a chain. In 4,000 random bills (9,395 transfers) what was sent and what is left always make the transfer, and the cards add up to zero. A payment that fits no debt keeps its line, with the fault above.
- **Dinner, Decided.** The timer goes on across steps and in a saved night, also one with no step or a damaged one. It goes away with a change of dinner, a food to avoid, an order and the end of the dinner. A night at 3:50 keeps it.
- **Vaivén.** A reload on another step, an old save, an end while the page was away, a stop and a new start.
- **Tanteo.** 0, -3, 7,5 and a very long number keep the game at the box. 10, 1, 7.0, spaces and an empty box go on. Two wrong boxes are asked for one after the other.
- **The tests.** On the source of before, the new cases of the six projects fail, for the fault that they name or for a function that did not exist. No case was removed. In Tanteo, 11 went from one case to a stricter one. In Clarita, the expected message changed with the rule.

## The five questions
1. *What else does the same thing?* The bell above, and the small words above.
2. *What happens when it breaks?* Damaged saves, broken numbers and an empty part were tried. The English check fails when a script does not run.
3. *Who does the next step?* Nobody new waits. The two plans say "Proposed", and the owner reads the diff.
4. *Who could this text hurt?* No safety step changed. The months now ask for $ 450.000 for the pantry and not $ 230.000, which is what the calculator always said.
5. *Is the known limit still a hole?* Dinner, Decided still makes no sound, and the page says so beside the timer. The line on another step does not repeat it.

## Checks
- `node tools/project.js` passes for the eight projects of the change.
- `npm run check`: 40 of 41 pass. `check:hooks` has two cases that need the lint, and this machine lacks the package `@eslint/js`. With a clock 400 days ahead the result is the same.
- `node build.js` prints `(5 packs checked)`.

## Not read and not tried
- `npm run lint`: it did not start, for the same package.
- Any browser: `npm run test:quality`, `npm run test:portfolio`, and with them each change of layout on a phone (the names of the stages, the tables, the words under the drawings, the count of the slides), the pictures, focus and a real reload.
- A screen reader, a real phone, the live pages and the sources of the prices, which did not change.
- The repairs that come after this record.

Findings: important=2 nit=7 (nits shown: 5)
