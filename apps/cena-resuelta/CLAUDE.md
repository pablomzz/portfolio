# Dinner, Decided
It chooses one dinner for tonight and explains it to a person who has never cooked. The risk is a step that burns or a food that somebody avoids. The README says what is in this folder.

## Must hold
- The first screen shows a dinner and asks nothing. Check: `a first visit shows one dinner, and no question`
- One dinner for a night, also after a reload and until 4 in the morning. Check: `a reload shows the same dinner`, `the night ends at 4 in the morning`
- A night has two changes, each one easier, and then an end. Check: `the first change is short, the second needs no fire, and there is no third`
- What a person does not eat never shows, in any of the three. Check: `no set of foods to avoid lets one of them through`, `every set of foods to avoid still leaves a dinner for each night`, `a food that a person marks takes the dinner of tonight away`
- What a person refused does not come back. What went well comes more often. Check: `a dinner that a person refused does not come back`, `a dinner that went well comes more often`
- A dinner rests after its night. Check: `a dinner does not come back within a week`
- Three things to buy at most. Check: `no dinner has more than three things to buy`
- No raw meat, chicken or fish. Check: `the only meat and fish is already cooked`
- Each ingredient is in a step, and each step names only what the dinner has. Check: `each ingredient is used, and each step finds its amounts`
- Every dinner that lights a fire says when to put it out. Check: `a dinner with a fire says when to put it out`
- Amounts can be measured in a kitchen. Check: `amounts are rounded to what a kitchen can measure`, `a tin is bought whole`
- Saved data that is damaged never stops the page. Check: `damaged data gives a page that works`
- The page says that it is not for allergies, and gives no advice on health. Check: `the page says that it is not enough for an allergy`, `no calories, no diet and no guilt`

## Commands
- `node tools/project.js cena-resuelta`: the checks of this project, in seconds.
- `node tools/cases.js apps/cena-resuelta "avoid"`: the cases with "avoid" in their name.
- `node apps/cena-resuelta/build.js <new folder>`: makes the page.

## Before you change it
- More choice is a defect here. A list of dinners to choose from, a search or a plan for the week goes against the intent.
- A new food needs `has`, with what a person may avoid. When a product varies between brands, mark it.
- A new dinner needs its English texts in `apps/languages/`. Keep `{rice}` and the like as they are.
- The keys of the foods are not words of either language as the page shows them. A key that is also a word on the page stops its translation.
- Set `window.__ts` to a time to see another night.
