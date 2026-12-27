# Roleplay Academy
Short levels to learn 17 tabletop games, with Claude at the table. A wrong dice rule teaches a wrong game, and a mistake in the saved data loses the progress.

## Must hold
- A dice result follows the rule that the page gives, also at the edges. A natural 1 or 20 decides only the rolls that the page names. Check: `Call of Cthulhu: half is hard, a fifth is extreme, and a low skill fumbles from 96`, `Pendragon: the exact value is a critical, and a 20 is a fumble`, `Pendragon: with 20 or more a knight cannot fail, and each point over 20 makes a critical more likely`, `Call of Cthulhu: a failed attack or dodge cannot be pushed, and a failed skill can`, `Follow and the oracle: each face of the dice gives the answer that the page names`, `Fiasco: a person chooses how a scene ends, and no die decides it`, `Toon: the odds on the screen are the ones of two dice`, `Lasers and Feelings: under, over, and the exact number`, `Hitos: the middle die counts, and a milestone keeps the highest`, `d20: high rolls win in D&D, low rolls win in AD&D 2nd edition`, `D&D 5e: advantage keeps the higher die, disadvantage the lower, and a natural 1 or 20 decides only attacks`, `D&D 3.5 and Dark Sun: a natural 1 or 20 decides an attack and a saving throw, also through the screen`, `Fate: equal is a tie, and three over is style`, `Cyberpunk: a 10 rolls again, and a 1 fails with any skill`, `Far West, Stormbringer and Comandos: a critical is a tenth, and the highest numbers are a fumble or a jam`
- A table with children does not see the games with adult themes, and Claude knows that children play. Check: `a table with children does not offer the games with adult themes`, `Claude knows when children play, and assumes nothing about what a person has played`
- Each game has five levels, with three goals in English and in Spanish. Check: `each game has five levels with three goals in both languages, and ends with the person as its master`
- A progress code brings back the points, the levels and the journal. It carries no scene, and it leaves the scenes of the browser alone. A damaged one gives nothing outside the limits. Check: `a progress code leaves the scenes of this browser alone, and carries no scene`, `a progress code brings back the points, the levels and the journal, and no scene`, `a damaged progress code cannot give impossible numbers`
- A level that starts again keeps the played scene before it. Typed words come back when the table does not answer, and after undo. Check: `a level that starts again keeps the scene before it, and each scene comes back whole`, `the words that a person typed come back when the table does not answer, and after undo`
- What the X-card removed never comes back, also on another day. Check: `what the X-card removed stays out when the scene is opened again, and after it starts again`
- Words from the model in a scene, a sheet or a suggestion never become code in the page. Check: `words of the model are found inside other words, and never become code in the page`
- A level needs an exact quote for each goal. Without one, a goal gets 1 point of 4 at most, and with a suggestion that the person clicked, 2. Check: `a level is passed only when each goal has an exact quote, and the points follow`
- No adventure in the list comes from Wizards of the Coast, TSR or Chaosium. An original one has its own title, places, people and plot, and its `source` says so. Check: `no adventure comes from Wizards of the Coast, TSR or Chaosium, and each game keeps its number of adventures and its skills`, `the original adventures have short sentences, and stay away from the worlds of a publisher`, `no adventure uses a name from the worlds of Wizards of the Coast`, `an idea of the page uses no name from a game, a book or a series of others`
- An adventure of another author shows that name in the list and while it is played. Its `credit` is `by` for a published adventure, and `after` for an idea that starts from the work of someone. Its `source` is the name. A name needs a source on the web. Check: `an adventure of another author shows that name in the list and while it is played, and an idea of the page shows none`, `each adventure is an idea of the page or names its author, and a name never becomes code`
- A saved scene keeps its adventure, also when that adventure leaves the list. Check: `a saved scene keeps its adventure, also when the adventure is no longer in the list`

## Commands
- `node tools/project.js roleplay-academy`: the checks of this project, in seconds.
- `node tools/cases.js apps/roleplay-academy "<part of a name>"`: one case.
- Open `apps/roleplay-academy/site/index.html` in a browser. There is no build. A game starts only on claude.ai.

## Before you change it
- Check a rule in the free rules of the publisher, and name them in the `source` of the case. In Fiasco the die at the end of a scene is chosen, not rolled. In Follow three dice stand in for two stones.
- Each roll starts clean in `askRoll`: its button, its milestone and its advantage. A new choice for a roll is reset there too.
- `turn` and the end of a level wait for Claude. The cases run the page's own code of both with fixed answers, so no case tests what Claude answers.
- The summary of a long scene can come while a turn waits. It takes only the lines that it read out of `hist`, and moves the places in `snaps` with them.
- A real session keeps in `up` what it added to each skill, so a deleted log can take it back. A log from before 23 December 2026 has none, and then the skills stay.
- An attack or a saving throw is known by the `kind` or the name of the roll, and Claude writes both. AD&D has no roll for THAC0 in the page: each roll there asks for the value or less.
- Labels of a dice result need their Spanish word in `LV`. Without it, the page outside the portfolio shows English to a person who plays in Spanish.
- The live page is its part of the portfolio. The owner prefers to remove things rather than add them.
