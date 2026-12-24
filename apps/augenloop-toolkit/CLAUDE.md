# AugenLoop Toolkit
A menu of 20 small tools for a team that wants to know if AI helps it. A wrong number can go from here into a budget, or into a claim of success.

## Must hold
- The budget case adds up cost, value and payback as its page says. Check: `budget: cost, value and net of a small programme`, `budget: payback is the first month that covers all costs`
- A result says improvement or regression only when both tests agree, and never the wrong one of the two. Check: `before and after: a verdict needs both tests`, `before and after: the page says improvement for shorter times, and regression for longer ones`
- In the three tools that read a CSV file, what cannot count is left out and counted. A date with the day or the month first, and a number that can be read in two ways, are not guessed. Check: `before and after: the page says how many dates it did not read, and why`, `before and after: rows that cannot count stay out, and a comma or a line inside quotes splits nothing`, `friction: a doubtful row or number is not guessed`, `devex radar: the whole file says if a mark is for decimals or for thousands, and what stays unclear is left out and named`
- The lost time of an interrupt is its minutes plus the time to recover. Check: `interrupts: the lost time and the longest free block`
- A made-up number keeps its mark until a person types that box, on the page, in the files and in the codes. Check: `budget: a number of the sample keeps its mark until a person types it, in the slide and in both files`, `return: a number of the sample keeps its mark until a person types it`, `devex radar: the update to copy says how many metrics still have made-up numbers`, `adoption index: it stays a sample until a person has answered each question`
- A code brings a measured value as measured, and says when it comes from a sample. Check: `kata board: a target brings the value that was measured, and a baseline that nobody measured is not today`, `current condition: the code of a sample walk says that it is a sample, until the sample is gone`
- No target is worse than today, and no summary promises a payback in a year with a loss. Check: `friction: no target asks for less than what the team has today`, `adoption index: the summary for finance names no payback in a year that ends with a loss`
- The return counts at most 60% of a time that people report. Worse quality lowers its cautious and its likely value. Check: `return: the readout shows value, cost, net and return at the three discounts`, `return: no faster delivery means no cautious value, and worse quality takes a quarter away`
- Nothing measured is not zero, and a value with another unit or of another metric does not start a target. Check: `target condition: a measured value never becomes the start of another metric`, `current condition: no data is not zero, and a measured zero is`, `target condition: the measured value is the start of its own metric, and is not used for another unit or with no number`

## Commands
- `node tools/project.js augenloop-toolkit`: the checks of this project, in seconds.
- `node tools/cases.js apps/augenloop-toolkit "budget"`: the cases with "budget" in their name.
- `node apps/augenloop-toolkit/build.js <new folder>`: copies the pages. Open `index.html` in that folder.

## Before you change it
- The cases cover the menu and 18 of the 20 tools. A new case names its tool in `page`. The jargon decoder and the first 90 days have none.
- Old saved data stays readable. `ex` (budget, return, radar) and `augen_aai_left` hold the boxes that are still from the sample.
- An error while a tool opens shows `#al-damaged` in `shared.js`: a file of what was saved, and a clean start.
- The target condition compares the names of two metrics by their words (`ccFor`). `COMMON` holds the words that say nothing, in both languages.
- `1.200` is 1200 in the budget and in the friction hunter. The hunter counts whole things, so 1,200 is 1200 there too. The radar has decimals, so the whole file decides (`fileMark`). With commas between the cells a point is for decimals, because its own export writes 3.125.
- Write light colours only. `dark.js` gives each one a dark partner in the build.
- A text such as `" Input".trim()` has its space for a reason: it gets its own Spanish text. Do not remove it.
- `source/shared.js` replaces `confirm()` and downloads, because claude.ai refuses them. The first `confirm()` stops the code, and the button runs again after the answer.
- A new English text needs its Spanish in `apps/languages/texts/augenloop-toolkit.es.json`. Run `node apps/languages/build.js --check augenloop-toolkit`.
