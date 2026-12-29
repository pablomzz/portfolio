# Survival kit

A guide in Spanish for emergencies in Córdoba, Argentina. A tired person can follow it word for word, so a wrong step can hurt or kill someone.

## Must hold
- In a scene where a person can die, 107 comes before other help. Check: `the brazier: open air and 107 are the first answer of the scene`, `a baby who breathes fast: 107 comes before any other help`, `a person whose oxygen stops: 107 comes before any other solution`
- Two dangers come before the call: leave the gas first, and never touch or follow the victim. Check: `in six more emergencies the first step is the one that saves a life`
- The emergency panel starts with the four numbers, gives the steps for during the danger, and gives the page back. Check: `the emergency panel opens over any screen, starts with the four numbers, and gives the page back`
- The emergency panel works alone: its script comes right after it, before the drawings and the library, and uses no other file. Check: `the emergency button works alone, before the drawings and the library come`, `the emergency script comes right after its panel, and before the other scripts`, `in each emergency of the panel, the first step is the one that saves a life`
- One amount is the same in every chapter. Check: `each chapter gives the same bleach, wait and boil for safe water`
- English has each number of the Spanish text, and the same order of steps. Check: `node apps/survival-kit/check-library.js`, `the brazier, in English: open air and 107 are the first answer of the scene`, `a baby who breathes fast, in English: 107 comes before any other help`, `a person whose oxygen stops, in English: 107 comes before any other solution`
- One price and one amount of water: `PRECIOS` and `litros` in `source/app.js`. Check: `the pantry for 14 days and 4 people has one price: in the calculator, in the twelve months and in the three levels`, `the water of the list and of the months is the water of the calculator, and says what it counts`
- The controls of the English page are in English. The Spanish name of a list is also the key of what a person saved, so `LN` has the name that shows. Check: `node apps/survival-kit/check-english.js`, `a tick and a tab saved under the Spanish name of a list are still there`
- Each amount, time, temperature, and each "never", has an official source at the end of its chapter. Check: none, a person reads the source.
- A person with medical training reads each new safety step. Check: none, nobody has done it yet, and the owner looks for that person.
- On the site a browser keeps a copy for a time without a connection. The network goes first, and has four seconds to start its answer. When it does not, the copy shows, and it can be from before a correction. Then the page says that it is a copy, and from which day. Check: `node apps/site/offline-test.js`
- The page says "saved" only when the copy has the text of the screen. Check: `node apps/site/offline-test.js`
- The line of the copy covers and moves neither the emergency button nor the panel. Check: `npm run test:site`
- The panel names the defibrillator after 107 and the compressions, and has a step for a person who talks about suicide. Check: `with a defibrillator at hand, the panel and the card of chapter 15 say to turn it on, after 107 and the compressions`, `the panel says what to do for a person who talks about suicide: the danger first, then company, then the line`

## Commands
- `node tools/project.js survival-kit`: the checks of this project, in seconds.
- `node tools/cases.js apps/survival-kit "<part of a name>"`: one case.
- `node apps/survival-kit/build.js <new folder>`: the page. Then open its `index.html`.

## Before you change it
- One step is often in four places: the card, the scene, the questions and "Lo que no hay que hacer". Search all chapters and `source/app.js`.
- `source/emergency.js` has the steps of the panel and the texts of the scenarios. `source/app.js` has short safety texts of its own (water, food), and its first aid card shows the texts of the panel. They do not come from the chapters.
- What a person saves goes through `prepStore` in `emergency.js`. It checks the kind of a value, and tells when the browser does not save.
- English is in two places: `source/library/en/` for chapters, and `apps/languages/texts/survival-kit.en.json` for the rest.
- `check-library.js` compares numbers and tags, not words. A lost "never" passes it.
- The cases read a text without its tags. `check-library.js` reads what is in a tag: each `tel:` link calls the number that it shows, and no style sheet of another server holds the page.
- A case that passes does not make a text safe. It only shows that a known correction is still there.
