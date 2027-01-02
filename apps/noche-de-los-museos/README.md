# Noche de los Museos a pie

A map of the Noche de los Museos in Córdoba, Argentina: 97 places, 24 ready walks from Patio Olmos, the times of each place and a way to build your own walk. It is the map of the 2026 edition, on November 13, so that night is over and the page says so. It is a fan's map, not the official page. The page is a claude.ai artifact: https://claude.ai/artifact/BiNdEGuEgUV9A6jJALNcNY. Everyone can open it.

## What is here

| Path | What it holds |
|---|---|
| `site/index.html` | The page, with the places, the walks and the streets of the map in it. It started as the live page, and takes Leaflet from `site/lib/`. After the UX pass of December 2026 it says that the walks work on any day and that the night is over, keeps the focus, and offers an undo. |
| `site/lib/leaflet.js` | Leaflet 1.9.4 (BSD 2-Clause), so the map works without another server. |
| `hours.js` | Copies the usual hours of 13 museums from `apps/cordoba-cultural/` into the page. A walk by day says when one of them does not usually open. |
| `live.json` | The version and the hash of the live page when it was last read. |

The source is in Spanish. The portfolio has it in English too, from `apps/languages/texts/noche-de-los-museos.en.json`. The names of places and streets, the search words and the KML file stay in Spanish.

The phone numbers in it are the public ones of the museums. A walk that a person builds stays in their own browser.

## Whose data

The programme comes from the official site of the event, in this project's own words. The streets are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the Open Database License (ODbL). The MIT and CC BY licences of this repository do not cover them, and `THIRD-PARTY.md` has the terms.

## Publish it

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js noche-de-los-museos` checks this project alone. The owner approves each publish.
