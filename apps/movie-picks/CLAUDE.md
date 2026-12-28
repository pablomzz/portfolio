# Movie picks
A board where a small group of friends recommends films. It came from a private page with the picks of real people, and this repository is public.

## Must hold
- Each friend, note and mark here is made up. Check: `the example has only made-up friends, and says so`
- Nothing leads to the private page or to its database. Check: `nothing leads to the private page or to its database`, `the notes and the story do not name the private page`
- The page says that it is decommissioned, and that it saves only in the browser. Check: `the page says that it is decommissioned, and where the picks are saved`, `a browser that cannot save says so, and the page still works`
- A person changes only their own picks, and the last deletion can be undone. Check: `an edit changes that pick and not its place, and the example has no Edit and no Delete`, `a deletion takes the mark along, and Undo brings both back`
- Damaged data and a second tab lose nothing that still fits. Check: `damaged data opens the page and keeps what still fits`, `a second tab does not lose what the first one saved`, `a pick that was not saved stays on the screen, and its warning too`
- What a person types never becomes code in the page. Check: `a title, a note or a name never becomes code in the page`

## Commands
- `node tools/project.js movie-picks`: the checks of this project, in seconds.
- `node apps/movie-picks/build.js <new folder>`: makes the page. Open `index.html` in that folder.

## Before you change it
- It is decommissioned: repair what is broken, and add nothing new.
- Never copy a text, a name or a pick from the private page. Do not name its address here.
- The example is in the code and is never saved, so it follows the language of the page. Only the person's own picks and marks are saved.
- A genre is saved by its id, the first word of its row in `GENRES`.
- `before` in `cases.json` is a stand-in for the screen. The cases fill in the form and press the buttons there.
- A new or changed text needs its Spanish pair in `apps/languages/texts/movie-picks.es.json`.
