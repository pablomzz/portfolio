# Survival kit

A guide in Spanish for emergencies in Córdoba, Argentina. A tired person can follow it word for word, so a wrong step can hurt or kill someone.

## Must hold
- In a scene where a person can die, 107 comes before other help. Check: `the brazier: open air and 107 are the first answer of the scene`, `a baby who breathes fast: 107 comes before any other help`, `a person whose oxygen stops: 107 comes before any other solution`
- Two dangers come before the call: leave the gas first, and never touch or follow the victim. Check: `in six more emergencies the first step is the one that saves a life`
- The emergency panel starts with the four numbers, gives the steps for during the danger, and gives the page back. Check: `the emergency panel opens over any screen, starts with the four numbers, and gives the page back`
- One amount is the same in every chapter. Check: `each chapter gives the same bleach, wait and boil for safe water`
- English has each number of the Spanish text, and the same order of steps. Check: `node apps/survival-kit/check-library.js`, `the brazier, in English: open air and 107 are the first answer of the scene`, `a baby who breathes fast, in English: 107 comes before any other help`, `a person whose oxygen stops, in English: 107 comes before any other solution`
- Each amount, time, temperature, and each "never", has an official source at the end of its chapter. Check: none, a person reads the source.
- A person with medical training reads each new safety step. Check: none, nobody has done it yet, and the owner looks for that person.

## Commands
- `node tools/project.js survival-kit`: the checks of this project, in seconds.
- `node tools/cases.js apps/survival-kit "<part of a name>"`: one case.
- `node apps/survival-kit/build.js <new folder>`: the page. Then open its `index.html`.

## Before you change it
- One step is often in four places: the card, the scene, the questions and "Lo que no hay que hacer". Search all chapters and `source/app.js`.
- `source/app.js` has short safety texts of its own (first aid, water, food). They do not come from the chapters.
- English is in two places: `source/library/en/` for chapters, and `apps/languages/texts/survival-kit.en.json` for the rest.
- `check-library.js` compares numbers and tags, not words. A lost "never" passes it.
- The cases read a text without its tags, so they do not see the number behind a phone link. Read each `tel:` link by eye.
- A case that passes does not make a text safe. It only shows that a known correction is still there.
