# Review: the improvements of the full test

Read on 2 January 2027, at commit 9b0b5d9, against `main`. The change is critical: it touches the emergency texts of the survival guide and `ops/projects.json`.

**Who read it:** two agents of Claude with a fresh context. They did not write the change. One read the guide, the two maps, the kit and the front page. The other read the Job Funnel, AugenLoop, the Academy, Signals and Tanteo. Each one opened its own build beside `main` in a browser. No person has read it.

**What they did not read:** the fixes below, which came after this reading.

## Important findings
| Finding | What became of it |
|---|---|
| A person hurt by electricity who does not breathe: the search opened the compressions, and did not say to cut the power | Fixed in `apps/survival-kit/source/emergency.js`: the power comes first, with a case |
| A child who drowned in a pool opened the steps for choking | Fixed: water leads to the steps for a person who does not breathe |
| A house on fire opened the care of a burn on the skin, or nothing | Fixed: the phones and the fires open, with a case of 16 phrases |
| "Not feeling well" opened the card about wells | Fixed: only a well with an article counts |
| Common words of a person in danger found nothing | Fixed: about thirty phrases more, in both languages. Everyday words that look like them open nothing |
| The museum map could still write over a saved walk after a second visit | Fixed: the free name is written at the start, with a case |
| An open project did not print whole from the menu of the browser | Fixed in `apps/portfolio/page.html`. `frame-smoke.js` compares three projects with the same page alone |
| Job Funnel: years of work fell to 0 below some headings | Fixed: a job with its years ends the studies, whatever the heading says |
| Job Funnel: the last line of one job became the company of the next one | Fixed, with a case |
| Job Funnel: "Community Manager" read as a heading, and its job was lost | Fixed, with a case |
| Job Funnel: one role had two pieces of advice when many people had applied | Fixed: the recommendation uses the same order as the approach |
| Target Condition: "from 9 days to 5 days" gave a target of 9, also on a saved target | Fixed: the second number counts, and a saved number never changes at the start |
| Roleplay Academy: the table for children showed the stories of the adventures | Fixed: titles only, as before |

## Smaller findings
- Fixed: the list of saved data has the older copies of a plan, warns about other tabs, and ignores a double tap.
- Fixed: Ctrl+P after a project could not open, and the short names after `#projects--`.
- Fixed: "Company | Title", a bullet that ends in a country, and a CV with the dates first.
- Fixed: a lone quote mark kept names in the saved copy of a table.
- Fixed: odds of 100 per cent where some numbers always fail, and three Spanish texts.
- Fixed: the search of Signals knows regions, countries and kinds, and "EY" is not in "they".
- Not changed: a box for decimals reads `1.200` as 1.2. The files of these tools write 3.125 in that form, and a case says so.
- Not changed: chapter 11 says 4 °C for food and chapter 16 says 5 °C. A person who knows the subject decides.
- Not changed: a start date for Part 1 that an older page kept and ignored is still ignored.

## What was tried and held
- Plans, walks, boards and sessions that `main` saved open with no change.
- Dice of 17 games follow their rule, with 3,000 rolls for each edge.
- In 6,000 rounds of Tanteo nobody repeats before each present person picked.
- Two tabs of the Academy keep every session.

## Not read and not tried
A real phone, a printer, a screen reader, Safari, Firefox, the copy on claude.ai and the pages behind outside links.

Findings: important=13 nit=16 (nits shown: 16)
