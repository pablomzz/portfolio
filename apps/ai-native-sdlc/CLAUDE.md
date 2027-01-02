# AI-Native SDLC, with the Tanteo game
A game for the start of a meeting, and the story of how it was built. A mistake shows the secret number, or takes a point from a player, in front of the room.

## Must hold
- The number that a person presses is the number at the reveal, and the guesses are still there. Check: `the reveal shows the number that the person pressed, and each guess`, `a new round starts with no number marked and no guess`
- The screen that everyone sees shows nothing about the secret number before the reveal. Also when the game opens again. Check: `the screens show no trace of the secret number`, `a game that opens again does not show the secret number that was already pressed`
- Only a whole number from 1 to 10 counts. Another value is never cut to fit, and the game asks for it again before it goes on. Check: `only whole numbers from 1 to 10 count`, `a guess of 7.5 is not kept as 7, and the box says so`, `a number that is not on the scale is asked for again, and loses nobody`
- Each person who ties gets the mark, and a tie for the best reader names everyone. Check: `each person who ties for the closest guess gets the mark`, `the best reader has the smallest mean distance, and a tie names everyone`
- A new game brings new scenes. Each person picks a number before anyone repeats, over all games, also when somebody leaves or comes in. Check: `play again brings new scenes, and first the people who did not pick a number`, `over several games each person picks a number before anyone repeats`, `a person who comes in late picks a number, and nobody picks two in one game`, `a person who goes home and comes back keeps their place in the turns`, `a new game after Leave the game goes on with the turns`
- Two players with the same name stay two players, and a name never becomes code in the page. Check: `two players with one name stay two players`, `a name cannot put code in the page`
- A person can leave the game and come back to it, also to correct a name. Check: `a game that waits goes on, and a corrected name keeps its guesses`
- A number and a guess stay with their person when somebody leaves and somebody comes in. Check: `a player who comes in for another one does not move the guesses of the rest`, `when the person with the number goes home, another one picks a number`, `a person who goes home keeps their rounds, and gives them to nobody`
- The story names Anthropic only as the source of the six stages, and the game does not name it. Check: `the story names Anthropic only as the source of the six stages`, `the game does not name Anthropic`
- Each stage has its own drawing, and a drawing adds no fact to the words. Check: `each stage opens with its own drawing, hidden from a screen reader`, and a person looks at the drawing beside the words
- Each stage ends with one step for Monday, taken from what the stage says, and a link to a record of this repository. Check: `each stage ends with one step for Monday and a record to look at`, and the build stops when a linked file is not there
- A number of the story says how many cases it has. Check: `the numbers of December say that they are medians of few cases`
- The dates and facts of the story are true. Check: none, no record of that work is in this repository, so the owner reads them

## Commands
- `node tools/project.js ai-native-sdlc`: the checks of this project, in seconds.
- `node tools/cases.js apps/ai-native-sdlc "guess"`: the cases with "guess" in their name.
- `node apps/ai-native-sdlc/build.js <new folder>`: joins the game and the story. Open `index.html` in that folder.

## Before you change it
- Never write a closing script tag inside the script, also not in a text or a comment. The browser ends the script there.
- `build.js` looks for `</main>` and for the last lines of the script. It stops when one is not there exactly once.
- The build saves `state` for a reload and a change of language. It finds the situation again by its `id`, so an `id` never changes.
- "Leave the game" keeps the game in `state.back`. `state.back.rows` says which person each box had. So a name typed over another one is a corrected name, and a new box is a new person.
- The story stands in the first screen of the game, through `data-slot`. The game moves it there each time it draws that screen.
- `before` in `cases.json` reads the buttons from the page, so the cases play whole games. It also puts a game of round 2 there, for the reload.
- Read "Before anyone else sees it" in the README first.
- A new English text needs its Spanish in `apps/languages/texts/ai-native-sdlc.es.json`. Run `node apps/languages/build.js --check ai-native-sdlc`.
