# Vaivén: a kit for getting closer

The first screen shows five tools, and one tap starts one: Ocho minutos (a message that asks for a short call), Hace mucho (a message to someone you miss), Una canción (one song per person and its story), Cuatro (twelve questions for the table) and the 36 questions for two people. The page is a claude.ai artifact: https://claude.ai/artifact/PQwCrtzJ5JDzMan9ad3jnB. Its owner decides who can open it, so the link may not open for you.

## What is here

| Path | What it holds |
|---|---|
| `site/index.html` | The first screen and four tools, in Spanish with "lenguaje inclusivo indirecto": no word says if a person is a woman or a man. |
| `site/preguntas.html` | The 36 questions. A pair that never came before starts at question 1, and the start screen has the names, which are optional. The first page shows it in a frame and puts one button in its header, to go back to the tools. |
| `live.json` | The version and the hash of the live page when it was last read. |

The portfolio has it in English too, from `apps/languages/texts/mas-cerca.en.json`. The names and the place in the questions stay in the person's own browser. A visit to the start keeps the place too (`r` in what it saves), and a reload keeps the time that is left of the four minutes (`t`).

In the four minutes the page asks the browser to keep the screen on, and a soft bell says the end. A browser or an app can refuse the first one. Then the screen can go dark, and the bell may wait until somebody turns it on. Nobody has tried it on a real phone yet.

The kit saves the place in Cuatro under `vaiven-cuatro` and the songs of a group under `vaiven-cancion`, until they press Listo. The message and the end of the eight minutes stay in the tab, under `vaiven-ahora`.

## What the kit asks for

As little as it can. The first version asked three questions before it offered a tool, and that was too much to do before anything began. The guide is the [W3C guidance on cognitive accessibility](https://www.w3.org/TR/coga-usable): five main choices or fewer on a screen, and only the steps that are needed.

| Tool | Taps before the first real moment | What was taken out |
|---|---|---|
| Ocho minutos | 2, it was 7 | The choice of a need. Another message is one tap away. |
| Hace mucho | 2, it was 7 | The friend's name and the warm-up as a step. The page still offers it. |
| Cuatro | 1, it was 5 | The number of people, the names and the order. The phone goes round. |
| 36 questions | 1, it was 6 | The start, the title of the part and the names as steps. The start has them for a pair that wants them. |
| Una canción | 4 for two people, with one song each | It is new. |

"Elegí por mí" asks how many people there are, and gives one of two tools: Hace mucho or Ocho minutos for one, Una canción or the 36 questions for two, Una canción or Cuatro for three or more.

## How it was reviewed

On 27 December 2026, a reviewer that did not build the kit read each screen in both languages, from 320 to 1280 pixels. The review used WCAG 2.2 (levels A and AA), the W3C guidance above, the ten usability heuristics of Nielsen, and the sizes that Android and Apple ask for. The reviewer was Claude with a fresh context, not a person.

What changed after it:

- A double tap does one thing. Before, the second tap could open WhatsApp or end a call.
- A song typed wrong can be taken back, and a person's own words stay as one of the messages.
- The number of the crisis line shows at once on a small phone.
- The borders of the text boxes, the names and the last thank you have enough contrast.
- On a phone on its side, and at 400% zoom, the buttons follow the text.

What stays open: the colours behind the text move slowly, and stop only for a person who asks the phone for less motion. The word Vaivén leads to the first screen of the kit, and inside the 36 questions it leads to their start. Only people can say if the names of the tools are clear, and only a real phone can say if the bell sounds during a call.

## Where the new tools come from

The signal of eight minutes is an idea from the book Mosaicos, by Victoria O'Donnell. The bell and the messages are of this project. The warm-up of Hace mucho is from Aknin and Sandstrom (2024). Their result is for people who did it, so a person who skips it gives up what the study found. Cuatro takes its plan from Slatcher (2010), for a table in place of two couples, and its twelve questions were written for this project. Una canción is the owner's idea, and has no study that tests it against loneliness. Nobody has tested the four. The help line was read on argentina.gob.ar on 27 December 2026.

## The name

It was called Más cerca until 23 December 2026, when the owner chose Vaivén, a back and forth. The page at its older address says that it moved into the portfolio. The folder and the key of what it saves, `mas-cerca-36`, keep the old name, so nobody loses their place.

## Whose questions

They come from the study of Aron, Melinat, Aron, Vallone and Bator (1997), and the page names it. The page asks for the same things in the same order, and both texts are written for this project, in other words than the study or a newspaper. The Spanish was written again for this on 23 December 2026. A person has not read it yet beside the study. The licences of this repository do not cover the study.

## Publish it

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js mas-cerca` checks this project alone. The owner approves each publish.
