# Córdoba Cultural

A map of what is on in the city of Córdoba, Argentina: activities by day, routes on foot that join them, and the places around them in three layers: culture, food and outdoors. It is for a person who has a free afternoon and wants to know what is near and open. It is not the page of any organiser.

It grew from `apps/noche-de-los-museos/`, the map of one night. That night ends, and a city does not, so here the content changes each week.

## What a person can do

- **Agenda:** choose a day of the next two weeks, and a kind of activity. Each one says its place, its price when the source gives it, and its source. The day also rules the places and your own route.
- **Recorridos:** routes that join places and activities of one day. A route shows only when it has a day to go out.
- **Mi recorrido:** build a route, see what does not open on that day, change its order, make it shorter, and copy it for a group.
- **Lugares:** every place, by kind, name, street or area, with its hours on the day that you chose. The search finds activities and routes too. Three filters keep what is open now, free on that day, or for children, and each place says why it is there.
- **Share and calendar:** send an activity or a route to somebody, or add it to Google Calendar or to another calendar.
- **Capas:** turn culture, food or outdoors on and off, on the map and in the list. Food has coffee shops, lomitos, hamburgers, pizza, empanadas, ice cream and beer. Outdoors has parks, squares and reserves.
- **Fuentes:** each source of the agenda, the pages to read each week, and the Instagram accounts that publish activities.

## What is here

| Path | What it holds |
|---|---|
| `source/activities.json` | The activities, in Spanish and in English, with days, price and source |
| `source/places.json` | The places, with their coordinates, hours and source |
| `source/routes.json`, `source/sources.json` | The routes, and the list of sources |
| `source/walks.json` | The walk between every two places. `walks.js` makes it, along the streets |
| `source/index.html` | The page, with no data in it |
| `data.js`, `data-test.js` | The rules for the data. A wrong entry stops the build |
| `build.js` | Puts the page together. The streets and Leaflet come from `apps/noche-de-los-museos/` |

## Limits

- An activity can change after its source was read. The page says so, and links the source.
- The food is a short list, and not a guide to every place. Each one was named by a guide, a news note, a contest or the city, and nobody of this project tried them.
- The hours of most places to eat are not here, because no source gave them. Hours can also change on holidays and in January.
- When a source names no days, the page says that they are missing.
- A walk is measured on a simple map of the streets. It can differ from the one of a phone by some metres.
- The dotted line of a person's own route joins the places directly. Its length is measured along the streets.
- The point of some places comes from the number of their street, so it can be some doors away.
- The Parque Bustos has no point of its own, because no source gave one. The Parque del Chateau, opposite, names it.
- Bus lines on the map are an idea for later.

## Whose data

The words are this project's own. The facts come from the source of each entry. The streets are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the ODbL. Many coordinates and some places come from [Overture Maps](https://overturemaps.org/), and `THIRD-PARTY.md` has the terms.

## Refresh and publish it

`refresh/cordoba-cultural.md` has the weekly steps. They end in a pull request for the owner, because a page about dates and doors needs a person who reads it. Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. This project has no older address, so it has no `live.json`: its page is its part of the portfolio.
