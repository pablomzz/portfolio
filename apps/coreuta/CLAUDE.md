# Coreuta
A singing coach that reads a recording and plays warm-ups. A wrong note teaches a wrong tune, and a range that is too high can tire a voice.

## Must hold
- A person who has not measured a range gets exercises from G3 to C5. Check: `with no measured range, the exercises go from G3 to C5`
- An exercise, the siren too, stays inside the range. One that needs more notes does not play, and the page says why. Check: `each exercise sounds inside the range of the person`, `an exercise stays inside a range of a fifth`, `a warm-up that does not fit the range plays nothing and says why`, `the reason for an exercise that does not play is true for each range, also one under a fifth`
- A range test sets only notes that the person sang, and a range that is too narrow grows down, never up. Check: `a range test sets only notes that the person sang`
- The note that sounds is the note that the page names. Check: `the note that sounds is the note with that name`, `the ear game plays what its right answer says`
- No warm-up goes on when the page is closed, behind another one, or hidden by the portfolio. Check: `a warm-up stops when the person leaves the page`
- The page reads the right note from a clear tone, from a low bass to a high soprano. Check: `the pitch of a clear voice is right from a low bass to a high soprano`
- A short squeak does not make the range higher, and a note sung one octave lower counts. Check: `a short squeak does not make the range higher`, `the right note one octave lower counts as the right note`
- The page has no lyrics of its nine songs. The case knows the first verses only, so a person also reads a new text. Check: `the page has no known line of the first verse of its songs`
- The newer copy counts, from the browser or from the account. Check: none, the cases have no account, so a person reads the load of the state

## Commands
- `node tools/project.js coreuta`: the checks of this project, in seconds.
- `node tools/cases.js apps/coreuta "<part of a name>"`: one case.
- Open `apps/coreuta/site/index.html` in a browser. There is no build. The coach and the account work only on claude.ai. On the public site, `PORTFOLIO_CLAUDE.link` makes their links, and `npm run test:site` presses each one.

## Before you change it
- Never copy the live page here. It was made for one person, and [the README](README.md) lists what differs.
- Two warm-ups need twelve semitones, and the others seven. With a smaller range `roots` gives them no start, and `startWarm` leaves them out.
- An analysis with no held note has null for its three numbers, not 0. A text that shows one must work without it.
- The portfolio hides a project and does not close it. So the page looks at its own size while a warm-up plays.
- The cases call `apply({range:false})` to remove a range, because `apply` ignores null.
- `before` in `cases.json` records each tone that the page plays. A case hears only the first turn of an exercise.
- A new or changed text needs its English pair in `apps/languages/texts/coreuta.en.json`.
