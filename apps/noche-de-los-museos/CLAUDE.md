# Noche de los Museos
A map of one night of museums in Córdoba, with walks and times. A wrong time or distance sends a person to a closed door, at night and on foot.

## Must hold
- Each stop of a ready walk is a place on the map, and the length is the sum of the legs. Check: `each stop of a walk is a place on the map, once, and there are 24 walks`, `the length of a walk is the sum of its legs from Patio Olmos`
- The numbers for opening and closing say the same as the text. Check: `the times of a place are the ones in its text`
- An arrival in the last ten minutes, or later, has a warning. Check: `a late arrival has a warning before the door closes`, `a walk on the screen shows each arrival, the closed doors and the end after 01:00`
- The agenda and the first line use the time of Córdoba, also after midnight. The time to leave is the start less the walk. Check: `the clock of the night is the one of Córdoba`, `the page says before, during and after the night`, `the agenda says when to leave to be there at the start, and what is on now`
- After 01:00 on 14 November 2026, a walk goes by day. No text says that a door, the bus or the programme is open. Check: `after the night a walk goes by day: no closed doors, no free bus, and nothing is on now`
- No saved plan is ever lost: an empty plan starts with a new name, a save over other places can be undone, the list has no limit, and two tabs keep the plans of both. Check: `a walk that starts after the plan is empty is a new plan, and a save never writes over the old one`, `a save over a plan with other places can be undone`, `no saved plan goes away when there are many`, `two open tabs keep the saved plans of both`
- The usual hours of a museum are a copy of the ones in Córdoba Cultural, with the day of their reading. The page says «suele abrir», and never that a door is open. Check: `after the night a museum shows the usual hours that Córdoba Cultural read, with the day of the reading`, `a walk by day names each museum that usually does not open on that day, or at that hour, and never says that a door is open`
- A saved plan keeps its name, its places and their order. Check: `a plan saved under another name is a second plan, and each opens with its own places`, `a plan keeps what the person adds, moves and removes`, `what a person takes away by mistake comes back in its place, once`
- Without `lib/leaflet.js` the walks and the lists still work, and Back on a phone closes a walk or a place. Check: `without the library of the map, its stand-in answers everything and draws nothing`, `the Back button of the phone closes a place and a walk, and does not leave the page`
- The times and places are the ones of the official programme. Check: none, the programme is on another site, so a person compares them

## Commands
- `node tools/project.js noche-de-los-museos`: the checks of this project, in seconds.
- `node tools/cases.js apps/noche-de-los-museos "<part of a name>"`: one case.
- Open `apps/noche-de-los-museos/site/index.html` in a browser. There is no build, and the map needs the folder `site/lib/` next to it.

## Before you change it
- `node apps/noche-de-los-museos/hours.js` copies the usual hours from `apps/cordoba-cultural/source/places.json` into the line `const HOURS`. The pairs of museums are in that file, matched by hand. The data test of Córdoba Cultural fails when the copy is old.
- The night is over, so a page that you open shows the text for after it. Set `window.__ts` to a time in 2026 and draw the page again to see the text for before it.
- A new screen that opens from another one needs a step in the history (`mark(true)`), and its button on the screen takes the step back (`unstep`). In a frame, as in the portfolio, the button changes the step in place, because the last step of the tab can belong to the page around.
- `hhmm`, `km` and `hours` write another form when the page is in English. A test that reads `19:59` needs the page in Spanish.
- Times are minutes from midnight of November 13, so 1500 is 01:00 of the next day.
- One place has its times twice: as text in `hrs`, and as numbers in `open` and `close`. Change both.
- In the table of distances, row 0 and column 0 are Patio Olmos. The place with number `i` is at `i + 1`.
- `optimize` tries one way to find a short order, and does not always find the best one. So it keeps the order of the person when its own is not shorter.
- A new or changed text needs its English pair in `apps/languages/texts/noche-de-los-museos.en.json`. Names of places stay in Spanish.
