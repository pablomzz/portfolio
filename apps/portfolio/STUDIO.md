# The studio

The projects in the portfolio come from one studio. They share a feeling, not a template. The source of it is the survival kit, because the owner likes that one most: "survival project feels good". These rules say what that feeling is made of, so that a new project can start from it.

## What makes the survival kit feel good

- **Order.** A small label, one large title, one quiet sentence, and then the work.
- **Space.** The view after the title is empty before the work starts.
- **One colour.** Ink, sky and buttons share one green.
- **A place.** There is a sky and there are hills, and they end before the work begins.

## The rules

1. **The light.** A screen opens under a sky in the project's own colour. Soft hills lie below the sky, and they fade into plain paper before the work begins. No text sits on the edge of a hill.
2. **The voice.** The title of a screen is in a light serif face, with a short line under it. There is one title on a screen.
3. **The text.** Everything that a person reads is in Inter, upright, in every project and in both languages. The owner chose it. Only the title of a screen and the name of a thing have another face. Numbers in columns, codes and typed text keep the face where all letters are equally wide.
4. **The pace.** A screen settles in half a second, once. A person who asks for less motion sees none.
5. **The work stays plain.** Lists, boards, forms and long texts have no decoration behind them that a reader can notice while reading.
6. **A project keeps its character.** A project with its own title face keeps it. A project with its own landscape needs nothing.
7. **Weight needs size.** Light type at weight 300 starts at 56 pixels. Below that it is 400.

## The shared parts

These come from the home of the survival kit. A project uses the ones that help its work, in its own colour. `studio/parts.css` has them, and `studio/drawings.js` has the small drawings.

| Part | What it is | Use it for |
|---|---|---|
| `label` | Small wide letters above a title | The place or the step: "Round 1 of 3" |
| `title`, `line` | The serif title and its short line | One in each screen |
| `quiet` | A sentence in a soft colour, in the text font | What the screen is for, in one sentence |
| `name` | A serif name of normal weight | The name of a card, a step or a row |
| `nav`, `tab`, `now` | One soft pill of views, with the current one filled | The main views of a project |
| `main`, `second` | Round buttons | One main action on a screen, and the others |
| `card`, `press` | Paper, a hair of a line, round corners | Things to open or to choose |
| `rows`, `row` | 01, 02, 03 with a hair of a line | A short list with an order |
| `field` | A box to write in, or a list to choose from: an edge of 3 to 1, round corners, text of 16 pixels and one arrow. `field: true` takes every one on the page | Forms, searches and filters. A dense board keeps its small lists |
| `note` | A soft ground in the colour of the project | A quiet fact, such as "this is an example". A warning keeps its own colours |
| `close` | A quiet last sentence, in the text font | The end of a path |
| `marks` | A small line drawing | One for each kind of thing, never only for decoration in a dense list |

A text on the sky, on a hill or on `deep` needs a contrast of 4.5 to 1. When the look and a standard disagree, the standard wins. The golden light has four tenths of its strength in the dark, because a bright light behind a white text hides it. `apps/quality-smoke.js` reads the pixels behind each text.

## The front page

Each slide of the front page is a place, as the home of the survival kit is: a sky, hills, one light title, one quiet sentence and one main button. Its title is the title of the screen, and a `label` above it says what the project is an example of. The first slide is about Pablo: it takes `title`, `line`, `label` and `rows`, in the blue of the page. The slide leaves out the lines of light, because ten of them slow down a phone. The name that shows is filled with its colour, as `now` is.

## Where each one stands

| Project | What it takes | What it keeps |
|---|---|---|
| AI Coach Kit | Sky and hills over each view, the serif title, one quiet sentence, a drawing for each plan, the pill of views, and round buttons | Its short lists, its white space and its few words: it is minimal on purpose |
| Job Funnel | A first visit that opens like a place, the opening on each inner tool, one violet in place of gradients, serif names on the cards of the tools, and a drawing in each empty column | The dense cards of the board, because they are data |
| Survival Kit | Only the text font for its sentences: it is the source. The emergency pill was made in its own style | All the rest |
| Roleplay Academy | Sky and hills in the colour of the chosen game, a drawing for each game, the pill of views, cards, a table to play on, and a close after each level | Its title face, Pip, the five stones, and the parchment choices |
| Noche de los Museos | A panel that opens under a night sky with a moon and low hills, the pill of views, a drawing and a colour for each walk, serif names on the stops, and a close at the foot | The map at night, its stars, the colours by organiser and the numbers of a walk |
| Córdoba Cultural | A panel that opens under a light sky with two low hills, the pill of views with a drawing for each one, cards, and the serif title | The map with its pins, and the colour of each route. It is a map by day, so it stays light in the dark, and so does the bar over it |
| Dinner, Decided | Sky and low hills behind the name, one large card, the serif for each title and each step, and a close at the foot | The plate of each dinner, in the colour of its food |
| Vaivén | Two hills in the colour of each part, a drawing for each part, an index of cards and numbered rows, and a close after the four minutes | Its title face, its three glows, and the dark for the four minutes |
| AI-Native SDLC | The opening on every screen, a drawing for each of the six stages and a line that joins them, numbered rounds, and a close | The bold scenarios, which people read aloud, and the scale |
| AugenLoop Toolkit | One opening for the menu and the 20 tools, a pill with a drawing for each stage, cards, and a close | Its titles in two colours, and its own dark theme |
| Coreuta | The text font, plain cards, one quiet sentence and one gold drawing on the inner views, and a close | The theatre with its curtain |
| Movie picks | The opening with its hills, the serif title, one pill of views, round buttons and plain cards | The coloured cards of the films |
| Clarita la Cuenta | The opening with a drawing, a label and a drawing for each step, cards, round buttons, and a pill that keeps the result in view | The numbers of the bill |

## How it works

`studio/build.js` adds one `<style>` to each page of a project when the portfolio is built. No project changes its source, and outside the portfolio each one looks as before. `light.css` and `voice.css` say how each part looks. The file `studio/projects/<id>.js` says which element of a project is which part.

`studio/text.js` gives every project its text font. It lists the text fonts that each source names, and the build writes Inter in their place, in the HTML, the CSS and the scripts. It takes the old fonts out of the links to Google Fonts. It also has the sentences that a project sets in its title face. `npm run check:text` fails when another text font comes back.

A new project needs a file there, with `null` and the reason in a comment when it takes nothing. The build stops without one. It needs its text fonts in `studio/text.js` too.

## How we got here

Three directions were built and compared on the real screens: only the light, only the voice, and both. The first version of "both" was worse than either one:

- The hills ran behind the first texts of the kit, and across the inner tools of the Job Funnel.
- The board's title lost its strength in a thin serif.
- The brown of the Roleplay Academy turned to mud.

So the hills got their own space, the data got its bold face back, and two projects were left alone.
