# Córdoba Cultural
A map of what is on in the city of Córdoba, Argentina, with routes on foot. A wrong day or place sends a person to a closed door.

## Must hold
- Each activity names its source, links it and says on which day somebody read it. Check: `each activity on the screen names its source, links it and says the day it was read`
- Only the city of Córdoba in Argentina. A place outside it, or a source of Spain, stops the build. Check: `node apps/cordoba-cultural/data-test.js`
- What is over does not show, and an activity with no last day goes after 35 days. Check: `an activity leaves the list of today when it ends, and one with no end an hour after it starts`, `an activity with no last day goes 35 days after somebody read its source`, `with everything over, the agenda says when it was last read, and the places stay`
- A day that no source gives is never made up. Check: `an activity whose source gives no days is never put on a day`
- A route goes out only on a day when its activities are on and its museums are open. It gets to each one in time, never goes out on a holiday, and ends 35 days after the oldest reading of its stops. Check: `a route goes out only on a day when its activities are on`, `a route does not go out when one of its museums is closed`, `a route that gets late to its activity does not go out`, `a route with no last day ends 35 days after its oldest reading`, `each route of the data has a day to go out`
- The clock is the one of Córdoba. Check: `the day and the hour are the ones of Córdoba, also after midnight in Greenwich`
- A holiday says that places may close. Check: `the holidays are the ones of the calendar, and the agenda warns about them`
- The day of the agenda rules the places and the person's own route. On a holiday each place says that it may be closed, and the route names each place that does not open on that day. Check: `the day of the agenda rules the places too, and on a holiday each one says that it may be closed`, `a person's own route names each museum that is closed on its day`
- A route says the price and the age limit of its activities before its stops, and when a source gives no price. Check: `a route says the price and the age of its activities before a person goes`
- «Abierto ahora» and «Gratis» need a source: the hours of a place, its free entry or its free days. The list says how many places give none. «Abierto ahora» is only for today. Check: `«Abierto ahora» keeps the places whose hours hold at this minute, and says how many give no hours`, `«Gratis hoy» keeps what is free on the day, also on the free day of a museum that charges`, `«Abierto ahora» is about today, so another day turns it off`
- An event of a calendar has the hours of Córdoba. When no source gives its end, it lasts an hour and says so. Check: `an event of the calendar has the hours of Córdoba, and says when nobody gave its end`
- A shared address opens its activity or route, and one that is gone says so. Never change the `id` of an activity or a route that is out: people have its address. Check: `an address of something that is gone says so, and a page that is open does not`
- A filter or a search never ends in silence. Check: `a filter with nothing on a day gives the next day as a button`, `the number of results is told to a screen reader, once the person stops writing`, `the search finds areas, activities and routes, and the words that people use, with or without accents`
- A route of a person stays in their browser, and damaged data does not break the page. Check: `a damaged route of a person opens as an empty one, and a place that is gone is left out`
- A place to eat enters only when a guide, a news note, a contest or the city names it. Check: `node apps/cordoba-cultural/data-test.js`, `each place to eat says who names it, and the list of sources has each source of a place`
- A layer that is off never hides a stop of the open route, or of the person's own one. Check: `a layer that is off never hides a stop of the open route, or a place of the person's own route`
- The texts of an activity are our own words, and short. Check: none, a person reads them

## Commands
- `node tools/project.js cordoba-cultural`: the checks of this project, in seconds.
- `node apps/cordoba-cultural/build.js <new folder>`: the page. `refresh/cordoba-cultural.md` has the weekly steps.
- `node apps/cordoba-cultural/walks.js`: measures the walks again, after a change to a place or to the stops of a route.

## Before you change it
- The streets and Leaflet come from `apps/noche-de-los-museos/`. A change there changes this map too.
- The data has both languages side by side (`es`, `en`). Only the texts of `source/index.html` need `apps/languages/`.
- Days of the week go from 0, Sunday, to 6. `on` is one day. `from`, `to` and `days` are a season. `holidays: true` beside `days` adds the public holidays.
- `freeDays` are the free days of a place that charges. `until` decides if a fair or a visit is open now.
- `age` is the lowest age that a source asks for. Write it as a number, also when the text says it.
- No source draws the borders of the areas. The search takes the nearest name of an area on the map, and another one that is almost as near.
- Set `window.__ts` to a time to see another day.
- Two sources can give two times. Take the hours on which both agree, say it in `note`, and put the second page in `also`, as at the Jardín Botánico.
- A new kind of place goes in `LAYERS` of `data.js` and in `LAYER`, `PLACE`, `ONE`, `ICON` and the colours of the page.
