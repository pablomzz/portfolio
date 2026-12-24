# Vaivén
It shows 36 questions to two people, one at a time, and then a timer of four minutes. A mistake breaks a private moment, or calls a person by the wrong gender.

## Must hold
- The 36 questions come in the order of the study, 12 in each part, and none comes twice. The index opens the question that it shows. Check: `the 36 questions come in the order of the study, in three parts`, `no question comes twice`, `the index opens the question that it shows`
- The person who answers first changes with each question. Check: `the person who answers first changes each time`
- No Spanish word says if a person is a woman or a man. Check: `no word says if a person is a woman or a man`
- The timer lasts four minutes, and a pause loses no time. No key or swipe ends it, and a reload keeps its time. Check: `the look into the eyes lasts four minutes`, `a pause keeps the time that is left`, `no key or swipe ends the four minutes`, `a reload in the four minutes keeps the time that is left, and one after them stays at the close`
- The pair does not look at the phone in those minutes: the screen stays on, a bell says the end, and the clock waits when they leave the page. Check: `the screen stays on in the four minutes, and the clock waits when the pair leaves the page`, `the end of the four minutes has a sound and a vibration, and a pause has none`
- The place and the names are saved in the browser of the pair, and a visit to the start keeps the place. Check: `the page saves the place and the names`, `a visit to the start keeps the place in the questions`
- The page names the study and its authors. Check: `the page names the study and its authors`
- The page has no code that sends the names. The case knows the usual ways, so a person also looks at a new address. Check: `nothing on the page sends the names away`

## Commands
- `node tools/project.js mas-cerca`: the checks of this project, in seconds.
- `node tools/cases.js apps/mas-cerca "timer"`: the cases with "timer" in their name.
- There is no build. Open `apps/mas-cerca/site/index.html` in a browser.

## Before you change it
- `before` in `cases.json` is a stand-in for the screen and the clock, with a visit saved at screen 39, question 36. The cases press the buttons there.
- The check on gender also stops at a new word that ends like "cansado". Read it, and add it to the list if it names a thing. It cannot find each mistake, so a person also reads a new text.
- The clock keeps its time when the pair leaves the last screen. Its end sets four minutes again, and so does each screen before question 36, so a case must end what it starts, and close the index that it opens. The seconds that are left are saved as `t`, and 0 is the close.
- The index is a modal dialog. The browser closes it with Escape, and the page has no code for that.
- The page still opens what an older version saved, with the number of the question under `i`. No check covers that.
- The questions come from a study. Read "Whose questions" in the README before you change one or share the page.
- A new Spanish text needs its English in `apps/languages/texts/mas-cerca.en.json`. Run `node apps/languages/build.js --check mas-cerca`.
