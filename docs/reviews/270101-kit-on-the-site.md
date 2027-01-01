# Review: the AI Coach Kit opens on the site

Read on 1 January 2027, at commit e9fce95, against `main`. The change is critical: it touches the limits in `ops/projects.json`, and the kit keeps months of a person's progress.

**Who read it:** one agent of Claude with a fresh context, which did not write the change. It moved plans between built pages, filled the browser, stopped the made-up account half way, and changed the code to see which cases notice. No person has read it.

**What it did not read:** the fixes below, which came after this reading. No real phone and no real account has opened the kit on the site.

## Important findings
| Finding | What became of it |
|---|---|
| The saved copy missed words that were on the screen, when the browser had no room or the account had gone away | Fixed in `apps/kit/page.js` and `apps/portfolio/bring.js`: what only the screen has goes in the file. Cases in `broken-smoke.js` fill the browser and drop the account |
| Words that a person wrote while the question waited were not in the copy of before | Fixed: the page reads what is here again after the yes, with a case |
| The same file, brought twice, took the place of the copy of before | Fixed: it changes nothing. The last three copies stay, each with its day, with cases |
| `apps/kit/content.js` let in fields, dates and addresses that the page does not take | Fixed: each field has its form, and the self-test has 22 cases |
| The page cut long notes at 300 characters, in the Library and in the news | Fixed: a note shows whole up to 700 characters, and the check refuses a longer one. `kit-smoke.js` compares each note of the news |
| No case for a full browser on the way back, a silent account, older backups of other plans, "Hide this", and the commands of `refresh/kit/files.js` | Added, in `broken-smoke.js` and in the self-test of `files.js` |

## Smaller findings
- Fixed: a file with a damaged part came in. Now the page refuses it whole.
- Fixed: How it works named a button that has another name on the site.
- Fixed: events from before today, and texts that only the week of their writing made true. An event leaves the list three days after its first day.
- Fixed: two Library notes spoke of a board that this kit does not have.
- Fixed: the page said nothing while the account answered slowly.
- Fixed: a word where a date should be emptied the Reports view.
- Fixed: an older check could take the place of a newer one in `files.js --in`.
- Not changed: two open tabs of the kit that save in the same instant. The last one wins, as before this change.

## What was tried and held
- Two plans go each way in both languages, letter by letter.
- The ticks of a person keep their items after the move of the Library to files.
- Markup in each field of a file shows as text in every view.
- A file for another project, a cut file and a picture change nothing.

## Not read and not tried
A publish on GitHub and on claude.ai, a real phone, and a Monday run with real documents.

Findings: important=6 nit=8 (nits shown: 8)
