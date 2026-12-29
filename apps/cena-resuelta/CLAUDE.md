# Dinner, Decided
It chooses one dinner for tonight and explains it to a person who has never cooked. The risk is a step that burns or a food that somebody avoids. The README says what is in this folder.

## Must hold
- The first screen shows a dinner and asks nothing. Check: `a first visit shows one dinner, and no question`
- One dinner for a night, also after a reload and until 4 in the morning. One on the fire stays longer. Check: `a reload shows the same dinner`, `the night ends at 4 in the morning`, `a dinner on the fire at 4 in the morning stays on the screen`, `a word about a dinner after 4 in the morning is about that dinner`
- A night has two changes, each one easier, and then an end. Check: `the first change takes less time, the last needs no fire, and there is no third`
- What a person does not eat never shows, in any of the three. Check: `no set of foods to avoid lets one of them through`, `every set of foods to avoid still leaves a dinner for each night`, `a food that a person marks takes the dinner of tonight away`
- What a person refused does not come back. What went well comes more often. Check: `a dinner that a person refused does not come back`, `a dinner that went well comes more often`
- A dinner rests after its night. Check: `a dinner does not come back within a week`
- Three things to buy at most. Check: `no dinner has more than three things to buy`
- No raw meat, chicken or fish. Check: `the only meat and fish is already cooked`
- Each ingredient is in a step, and each step names only what the dinner has. Check: `each ingredient is used, and each step finds its amounts`
- Every dinner that lights a fire says when to put it out. Check: `a dinner with a fire says when to put it out`
- Boiling water, a gas oven and a timer with no sound each have their warning in the step. Check: `a pot of boiling water needs a dry cloth, and the colander in the sink first`, `the gas oven has its own step, with what to do when it does not light`, `the timer says that it makes no sound, and does not speak each second`
- Another step never stops the timer, and says how much is left. One timer runs at a time. Check: `the next step and the way back keep the timer that runs, also after a reload`, `another step says how much is left, and one timer runs at a time`
- Amounts can be measured in a kitchen. Check: `amounts are rounded to what a kitchen can measure`, `a tin is bought whole`
- Each step has its drawing, and its flames say the heat of the step. A drawing has no words. Check: `each step has a drawing, and no drawing waits without a step`, `the flames of a drawing say the heat of its step`, `the drawing of a heat has its number of flames`, `a drawing is hidden from a screen reader and has no words`
- Saved data that is damaged never stops the page. Check: `damaged data gives a page that works`
- The page says that it is not for allergies, and gives no advice on health. Check: `the page says that it is not enough for an allergy`, `no calories, no diet and no guilt`

## Commands
- `node tools/project.js cena-resuelta`: the checks of this project, in seconds.
- `node tools/cases.js apps/cena-resuelta "avoid"`: the cases with "avoid" in their name.
- `node apps/cena-resuelta/build.js <new folder>`: makes the page.

## Before you change it
- More choice is a defect here. A list of dinners to choose from, a search or a plan for the week goes against the intent.
- A new food needs `has`, with what a person may avoid. When a product varies between brands, mark it, or let its name say what it leaves out. The case for it is `a food that varies between brands is marked, or its name says what it leaves out`.
- A new step names its drawing in `source/drawings.js`, after its timer or a 0. Look at the drawing beside the words: the cases read the flames and nothing else of it.
- A new dinner needs its English texts in `apps/languages/`. Keep `{rice}` and the like as they are.
- The keys of the foods are not words of either language as the page shows them. A key that is also a word on the page stops its translation.
- Set `window.__ts` to a time to see another night.
