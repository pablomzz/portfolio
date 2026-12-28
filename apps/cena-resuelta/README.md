# Dinner, Decided (Cena Resuelta)

One dinner for tonight, already chosen, for people who do not want to decide and who cook little. It is a prototype. It is in the portfolio, and its source is in Spanish.

## How it works

- **One dinner a night.** The day and what the browser kept choose it, so a reload shows the same one. A night ends at 4 in the morning.
- **Two changes at most.** The first gives a dinner of 15 minutes or less. The second gives one with no fire. Then the page says that ordering in is fine.
- **Three things to buy at most.** Water, salt and oil count as things of the house.
- **Steps for a person who has never cooked.** The tools come first, then the food, and only then the fire. One step shows at a time, and some have a timer.
- **What went well comes back more often.** What a person refuses does not come back, until they say so in the settings.
- **The settings are closed.** They hold the number of people and what a person does not eat. The page works without them.

## Where it comes from

The owner tried this in chats with Claude. Four things came from there:

| What happened | What the page does |
|---|---|
| A shopping list for a week was too much, and nobody used it | It speaks only about tonight |
| The first recipe named the food before the tools | The tools come first |
| Half a cup of polenta "for two" filled one bowl | One person gets 70 g, so nobody goes hungry |
| Scaled amounts became 437 ml and 0.9 g | Amounts are rounded to what a kitchen can measure |

`docs/intent/261228-cena-resuelta.md` has the products and the research that were read.

## What is in this folder

| File | What it is |
|---|---|
| `source/index.html` | The page: the foods, the dinners, the rules and the look |
| `build.js` | Copies the page to a new folder |
| `cases.json` | What must hold. `node tools/project.js cena-resuelta` runs it |

## Limits

- Only the size of the polenta comes from a real try. Nobody has cooked the other dinners from this page.
- It is not for allergies or coeliac disease. The page marks the usual foods, and a package can hold others.
- No dinner has raw meat, chicken or fish. A person who has never cooked cannot tell when those are done.
- The timer makes no sound, and a phone that sleeps does not show it.
- The advice on food that is left over follows the [FSIS of the United States](https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/steps-keep-food-safe): in the fridge within two hours. Its limit is three to four days, and the page says three.
