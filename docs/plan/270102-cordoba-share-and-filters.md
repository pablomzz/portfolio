# Plan: share, calendar and three filters in Córdoba Cultural

## Intent
none: a third step of `apps/cordoba-cultural/`, with no change to what a coach does. After the full test of 1 January 2027 the owner read a list of ideas, and wrote: "Build 6 and 7. Store (in git?) the other ideas as possibilities in the future."

## Spec
- An activity and a route each have a button to share them. On a phone it opens the menu of the phone. On a computer it copies the text. The text has the name, the day, the place, the price and the address that opens that screen.
- An address of something that is gone says so, and shows the agenda.
- An activity with a day and a route with a day to go out have "Add to calendar": Google Calendar, or a file for the other calendars. When a source gives no end, the event lasts one hour and says that nobody gave the end. An activity with no known day has no such button.
- The list of places has three filters: open now, free on the chosen day, and with children. Each place says why it is there.
- The page never calls a place open or free without a source. It says how many places give no hours or no price. Four museums that charge are free on Wednesdays, as the city says, so the data has that as `freeDays`.
- "Open now" is about this minute, so it goes back to today, and another day turns it off.
- A filter never ends in silence: with nothing open it gives the next place to open, and with nothing free the next day.
- The agenda of a day leads to the same two lists of places.
- Every new text is in Spanish and in English.
- The other six ideas are in `docs/project/ideas.md`.

Skills: none
Prompt: the owner's message of 2 January 2027

## Files to change, in order
1. `apps/cordoba-cultural/cases.json` and `data-test.js`: the new rules, each with a case that fails first
2. `apps/cordoba-cultural/source/places.json` and `data.js`: `freeDays`
3. `apps/cordoba-cultural/source/index.html`
4. `apps/languages/texts/cordoba-cultural.en.json`
5. `apps/projects.json`: the page saves a file on claude.ai
6. `apps/cordoba-cultural/CLAUDE.md`, `refresh/cordoba-cultural.md`, `docs/project/ideas.md`
7. `apps/site/smoke.js`: the three filters, a shared address and the file of the calendar in a browser

## Risk and the test that covers it
- Risk: a person goes to a closed door, or puts a wrong hour in a calendar. A clock in another zone moves each event.
- Test: the cases on the hours of Córdoba, on the end of an event and on a Wednesday at a museum. None of them passes before this change.
- Removed callers: none. The filter "Con juegos infantiles" becomes part of "Para infancias".

## Not in this change
No merge and no publish: each one needs the owner's yes. No reminder before an event, and no list of saved activities.

## How we will know
- Leading measure (read during the change): the new cases fail before the change and pass after it.
- Lagging measure (read after the change lands): the visits of the page, and a comment of a person who used it.

## Status
Proposed
