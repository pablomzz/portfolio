# Live portfolio

One page that holds the projects of this repository. It starts with a slide about Pablo. A visitor swipes from one large slide to the next, or presses a name to go straight to a project. It opens on the same page, under a bar that goes back to its slide or to another project. The page is built from `apps/projects.json`, so the list is in one place.

## Add a project

1. Put its source in a new folder in `apps/`, with a short `README.md`. The folder has a `site/` with the finished page, or a `build.js` with `build(<new folder>)`.
2. Add an entry to `apps/projects.json`: `id`, `name`, `url` (its own address, if it has one), `folder`, `group` (`work` or `life`), `status` (`published`, `prototype` or `decommissioned`, which a person reads as Archived), `label` (a few words: what the project is an example of), `line` (one short sentence), `idea` (why it is here, in one or two sentences from its story, 30 words at most), `about`, `for`, `start` (the first thing to do), `note` (its language, and if it needs a Claude account), `es` (the same eight texts in Spanish of Argentina, with "vos"). The projects of one group stand together in the file, `work` first, and the archived ones last. A project that asks Claude for something also has `account`: what a person cannot do without a Claude account. Then come `colour`, `phone` and `needs`, and `ground` (`light` or `dark`) for a project that never changes its light. In `phone` goes the part of its picture that a phone shows: the `left`, `top` and `width` in pixels of 1440 by 900. Choose a part of 600 to 800 pixels with the title in it. In `needs` goes what the project asks claude.ai for, such as `{"sample": {}}`, or `{}` for nothing.
3. Add the project to `apps/languages/build.js`, and write its texts in the other language. `apps/languages/README.md` says how. The build stops when a text is missing.
4. Add the project to `apps/portfolio/pictures.js`, and run it. It takes two pictures of 1440 by 900, `apps/portfolio/pictures/<id>.en.jpg` and `<id>.es.jpg`, and makes two WebP files from each one. Commit them all, with `small.json`.
5. Write how it was built, in `apps/portfolio/stories/<id>.json`. The part below says how. The build stops without it.
6. Choose its look in `apps/portfolio/studio/build.js`, by the rules in `STUDIO.md`. The build stops without an entry. Name its text fonts in `apps/portfolio/studio/text.js`, so that its texts are in Inter as well.
7. Run `npm run test:portfolio`, then publish the page again.

Leave out `"selector": true`. It is only for a page that has the row of links at its top, now the kit and the Job Funnel.

### Settle these with the owner

Ask at the start, because each one changes the build. They come from what the owner asked for on the news page, in December 2026.

- **The need:** which question does the project answer, and for whom? It gives the card its title.
- **The place:** its group, its place in the menu, and whether it gets a card on the first slide. A new card can carry the "New" stamp (`new` in `start.json`), until the owner takes it off.
- **On the site or on claude.ai:** a page with no AI inside can open on the site. Say so to the owner, and give it a folder name in `apps/site/site.json`.
- **Sharing:** does one item of the project need an address of its own? The site makes one with a title for LinkedIn (`STORIES` in `apps/site/build.js`).
- **Order and age:** for content that gets old, show the newest first, and say how old each item is.
- **Filters:** which ones help a reader find an item?
- **Reactions:** stars for a tool, or a like and a comment for an item (`apps/reviews/README.md`). The page says what they save.
- **What never goes public:** the repository is public. A view of the page can stand, marked as a view. Private notes cannot.
- **A look of its own:** a font or a colour that the other projects do not have. Write it in `docs/decisions.md`.

### Passes before the pull request

- **Screen and access:** a phone of 320 pixels, contrast in light and dark, buttons of 44 pixels, names of buttons, high contrast, and a keyboard.
- **Engineering:** rules for the data that stop the build, cases, and only the rights that the page needs.
- **The subject:** read it as an expert would. For news, that is an editor: a headline says whose claim it is, and each item links its source. The page names no expert who did not read it.
- **A second reader:** for a critical change, a reader with a fresh context, and its record in `docs/reviews/`.

### Lists that name each project

The build or a check stops on most of these, some only in CI. Search for the id of a similar project to find them.

- `apps/portfolio/saved.js`, `start.json`, `stories/`, `studio/`, `pictures.js` and `about.json` (what happens with a visitor's data).
- `ops/projects.json`, `refresh/`, `apps/README.md` (the count of projects), `apps/check-pages.js`, `docs/sdlc/breaks.md` and `THIRD-PARTY.md`.
- With reactions: `apps/reviews/` (`tools.json`, `setup.sql`, `visits.sql`, `visits-test.sql`, `stand-in.js`). The database changes first, and the merge comes after it.
- The browser tests. `apps/portfolio/smoke.js` has the cards, the count in each group of names and the saved parts. `apps/quality-smoke.js` has the pictures that a phone loads. `apps/site/smoke.js` needs a test for each box of reactions.
- The pictures of the first slide have a limit of weight (`small.js`). The picture of a shared link has room for three cards (`apps/site/share.js`).

## The front page

- **Who:** the last slide and the page `#about` say who Pablo is. The texts are in `about.json`, and `about.js` makes both. Each fact is in the owner's own CV, and the owner reads a new one before a publish. The build stops when a text or its Spanish is missing.
- **The first screen:** the projects come first, and the slide about Pablo is the last one. The first slide has one card for each project in `cards` of `start.json`, four now, led by the question that it answers. The owner chooses them. `new` puts a "New" stamp on a card. `parts` in the same file names the part of a project that its card opens: the Survival Kit opens its family plan. Above them stand the line on AI and the name. The owner removed the role and the number from work from this slide on 29 December 2026, to put less focus on him. The last slide has them. `npm run test:portfolio` asks for all of it on a phone and on a computer.
- **The questions:** they are in `start.json`, and `start.js` makes the slide. Each one is a short form of `need` in the story of its project. The build stops when a project has none. An archived one has no question there. The questions are a reading of the design, so no text calls them research.
- **Where to start:** a card opens its project, or how it was built. The question of each other project goes to its slide, and the ones for work come first. On a phone the slide also leads to the list of names, which opens at the left. The foot, each story and `#about` have a way to write to Pablo.
- **The idea:** under its line, each slide says the idea behind the project, in the words of its story. The line says what it does, and the idea says why it is in this portfolio. The first slide says what a person can do here (`here` in `start.json`).
- **Two groups:** "AI at work" comes first. Each name shows the label first and the name of the project under it. Each slide has its label above the title.
- **Status:** the ring of an icon shows it: closed is published, dashed is a prototype, and a line through it is archived. The menu has no key to the rings (the owner removed it on 29 December 2026). In the menu, "About me" has a line and space above it, so it does not read as a project. Each slide and each story says if the project is published, a prototype or archived. An archived one is last, in a group of its own, in grey and without a filled button. "Next" in a story passes over it. Its address, its page and what a person saved stay. To change one, change `status` in `apps/projects.json`, and its place in the file.
- **Uses Claude:** a slide says so when `needs` of its project has `sample`, so a person knows it before the project opens.
- **On the site of `apps/site/`:** the same page. There a slide says what needs an account (`account` in `apps/projects.json`, in both languages). A project in `claude` of `apps/site/site.json` opens on the site without its Claude parts, and the first slide says so (`siteHere` in `start.json`). One with no place in `site.json` opens on claude.ai: then change that sentence. `inside.js` gives it `PORTFOLIO_CLAUDE`, and its `link(words)` makes the link to the same project on claude.ai. It is one piece for every project, so use it for each button that needs Claude.
- **Back to the site:** a link of the site to claude.ai carries a mark, as in `#site--coreuta`. With it, the bar on claude.ai goes back to the slide on the site. The list of names is the same as everywhere, and what lives on the site is a plain link in it: a project that works whole there, the first slide and the page about Pablo. Without the mark the page keeps a person here, because their saved work is here. Plain links, because claude.ai blocks `window.open`. `fromSite` in `page.html` does it.
- **Two places, one list:** on the site, a name that needs claude.ai says "claude.ai" beside it. On both, such a name goes to its slide on the front page. Inside a project or a story it leaves, in a new tab, and shows an arrow (`linked` in `page.html`). The button there is quiet, so the project's own menu under it stays the louder one.
- **Moving:** the slides are a native scroller, so a finger, a trackpad and the arrow keys work without code. The script marks the slide that shows, and makes the others inert. Nothing moves by itself.
- **The names:** they are always at hand, because people reach few slides of a long carousel. A name goes straight to its slide. On a computer they are on the page. On a phone a bar stays at the top, with the name of the slide that shows and the two arrows, and a press on the name opens the same list at the left (`#index` in `page.html`). An open project has a button with its name at the top right, beside the language, and a story at its top, which stays while a person scrolls, on a computer too (`place` in `page.html`). There the list drops down under the button, so it does not cover the menu that a project has on its left. A name opens that project when one is open, and goes to its slide otherwise. The arrow keys move along the names then, and open nothing. A browser without popovers has the list below the slides, and no button. Each group is one column, the archived ones too. "Archived" opens and closes: it starts closed on a phone and on a window lower than 900 pixels, so the page about Pablo stays in view, unless the slide that shows is one of them. The count of the slides counts projects, so the first slide and the one about Pablo have none. A phone shows it between the arrows. The list of an open project starts with "How it was built", and the list of a story starts with its project (`first` in `page.html`). On a computer, the first press of the Tab key offers a way over the names (`#skip`).
- **Pictures:** a slide shows its picture under the words. A phone shows only the part in `phone`, so its words stay readable. Below 900 pixels the row is as high as the slide that shows (`fit` in `page.html`). With one height for all, the longest slide enlarged and cut each picture. Only the slide that shows and its neighbours load theirs, and the neighbours wait for the first screen.
- **Small pictures:** a slide and a card show a WebP file of 720 or 1440 pixels, the one that fits the screen (`SIZES` in `build.js`). `pictures.js` makes them, and not the build: the build has only Node, and nothing there writes WebP. The build stops when one is missing, too heavy or older than its JPEG (`small.js`, `npm run check:pictures`). `node apps/portfolio/pictures.js --small` makes them again. The JPEG is for a shared link. The opening of a story shows the same file on a computer. A phone does not load it (`look` in `page.html`).
- **What went wrong:** `#mistakes` says what the AI got wrong here. The texts are in `mistakes.json`, and `mistakes.js` makes the view. Each one links to its record, and says no more than it. The build stops when a record is missing.
- **Data and credits:** `#your-data` is a page of its own (`your-data.js`). It says what happens with the data of a visitor (`data` and `siteData` in `about.json`), with nothing about Pablo above it. Read it again when a project gets a new entry in `needs`. The foot leads to it, to the mistakes and to `THIRD-PARTY.md`.
- **Addresses:** `#coreuta` opens Coreuta, and `#about` the page about Pablo. `#ai-coach-kit--team-champion` opens a part of a project: the two hyphens stand for the second #, because claude.ai passes on only a plain name. The bar goes back to its slide. A bare `#projects` is the first slide. Back from a card comes there, with the focus on that card, and so does "Home". "Projects" in a bar leads to the slide of its project, `#projects--coreuta`.
- **The address follows the screen:** a walk, a museum, a place, a tool or a chapter writes its part into the address, and a slide writes `#projects--coreuta`. So a reload or a shared link opens the same screen. `address.js` changes the address in place, with no new step for the button to go back. `inside.js` tells it what the project has after its own #, or the name of its page. A project that has no name there calls `window.PORTFOLIO_AT`, when that exists. Only a short name of a public screen goes in, never what a person typed, picked or saved. `node apps/portfolio/address-test.js` tests it.
- **On paper:** a print has all the projects one under the other, with what is behind Details. An open project prints whole: the frame gets the height of its page for the print, and Ctrl+P prints the page of the project alone.
- **First words:** an open project shows when its title and its first words are there, or after two seconds. A large page does not wait for its last line. After twelve seconds of silence the page says that it takes long, and offers to try again. The project can still arrive.
- **The light of a project:** `ground` in `projects.json` names a project that is always `light` or always `dark`. Its bar and its list follow.
- **Delete what you saved:** on the site, `#your-data` lists the projects that keep something in this browser, and deletes one after a second press. The key of a review stays, because only it can take the review back. On claude.ai the account can hold a copy, so the list is not there.

## How each project was built

Each slide has a link, "How it was built". It opens a page to read before the project: who does what (`WHO` in `stories.js`), what it shows about Pablo, the need it is for, why it exists, the choice behind it, what it is made of, the six stages of the AI-native SDLC, and what comes next. The address is `#coreuta-built`, so a person can send it. `stories.js` makes it.

- `stories/<id>.json` has `need`, `why`, `choice`, `shows`, `with`, six `stages` and `open`, in English and in Spanish.
- The readers are recruiters and hiring managers for AI champion, enablement and transformation roles. Be candid and positive: say what a mistake taught, and what comes next.
- Say only what a record shows. A claim that rests on the word of the owner alone waits for the owner to confirm it.
- `need` has three texts, from the side of the person who has the need: `job` ("When..., I want..., so..."), `instead` (what they may use) and `doubt` (what could hold them back, and what the design does about it). No interview stands behind them, so no text says that people were asked. `why` does not repeat them.
- No text has a date. The build stops on one. `say` replaces the line of the slide when that line has one.
- Each stage has `see`: a file of this repository, or `commit/<id>`. The page links it as the proof.
- Write `{cases}` for the number of cases of the project, and `{caught}` for the planted mistakes that they catch. The build counts both.
- The build stops when a text, a stage, a language or a linked file is missing, and when an English sentence has more than 25 words.

## In two languages

The page and every project are in English and in Spanish. It starts in the language of the browser. One button changes it, on the front page and in the bar of an open project.

- The source of a project has one language. The build makes the page in the other one, in `projects/<id>/es/` or `projects/<id>/en/`.
- Both pages of a project save under the same names, so a change of language loses nothing. The open project starts again at the same place, from what it saved.
- A project with its own language setting has `keeps` in its entry, such as `{"rpa-lang": {"en": "English", "es": "Spanish"}}` for the Roleplay Academy. The portfolio sets it at the first start, when a link opens the page in another language than the last time, and when the person presses the button.
- When a project asks Claude for something, `inside.js` adds a line that asks for the answer in the language of the page.
- The kit's news and Library notes are in `apps/kit/content/`, and its example postings in the database. In both a document has one more field, `es`, with the Spanish text and a mark of the English one. When the English changes, the mark no longer fits. Then the check of the files stops, and a posting shows the English until someone writes the new Spanish.

These stay in their own language: job postings, company notes, titles of outside pages, books, exams and products, and names of places.

## The look of the studio

The projects look like the work of one studio. The look comes from the survival kit: a sky and soft hills in the colour of each project, a light serif title, and space before the work begins. `STUDIO.md` has the rules, what each project takes, and why.

- **On each slide and while a project opens:** the class `light` in `page.html`. It is behind the picture of a project and behind its name.
- **Inside a project:** `studio/`. The build adds it as one style, so no project changes its source.
- **The text font:** `studio/text.js` puts Inter behind every text, on the page and in each project. Titles keep the face of their project.

It does not move for a person who asks for less motion. High contrast takes each ground away, so there the drawings get the colour of the text, and an outline shows the view that is open.

## The older page of each project

Each project had a page of its own before this one, at its own address (`url` in `projects.json`). The projects are used here, so `moved/` makes a page for each older address. It says that the project moved, and its button opens the same project here, and the same part of it.

- **Work first:** `saved.js` lists the names that each project saves in the browser, and which of them are a person's work. When the older page finds work, it says what it is and gives a copy. A person pastes the copy in `#progress`, here. It can also be a file, where claude.ai lets the page save one.
- **`#progress`:** it is only on claude.ai, and the site leaves it out (`build.js`). `progress.js` has its texts, and `bring.js` does the work. It refuses any text that an older page did not make. When something is here already, it asks, keeps a copy of it, and has a button that brings it back.
- **The Job Funnel** reads a file of its own data. `#progress` hands it the text when the board opens, and the board asks its own question.
- **Nothing is deleted, and nobody is moved without a press.** The build stops when the page of a move can do either.
- **A new name:** when a project saves something new, add the name to `saved.js`. The build stops when a project is not in the list.
- **To publish:** `node apps/portfolio/moved/build.js <new folder>` writes one `index.html` for each project. It replaces the `index.html` of the older page, and each publish waits for the owner. To go back, publish the older `index.html` again. What a person saved stays in their browser all along.

## How it holds a project

- `build.js` puts each project in `projects/<id>/` and adds `inside.js` as the first script of each of its pages. The source of a project never changes for the portfolio.
- `inside.js` gives each project its own part of what the page saves. In the browser, `x` becomes `<id>/x`. In the database, a person's own document `x` becomes `<id>/own/x`, and a shared collection `x` becomes `<id>-x`. A project still uses the short names.
- It covers `localStorage`, `sessionStorage` and the database. A project that uses IndexedDB, cookies or `claude.use("room")` needs an addition there first.
- On claude.ai each frame has a `window.claude` of its own, which gives nothing there and which nobody can define again. `inside.js` replaces its `use`. The made-up claude.ai in `smoke.js` does the same, so a change there shows in the test.
- A project stays open in the background after a switch, so nothing is lost. It stops speaking and listening.
- The kit's and the Job Funnel's row of links hides here. The bar and the list of names do that work.
- A link from one project to the own address of another one opens it here. Before a person copies such a link, it becomes the address here.
- A project that shares its own address shares its place here. The build replaces its `url` in its pages.
- A link to another site opens in a new tab, also when the project gives it no `target`.
- Without claude.ai around the page, a project waits for it once, for three seconds. Then each part answers at once that it is not there.
- The Job Funnel can show the scores of its first reader. The build turns that off, because the job files here have none. So the owner sets up a search like any other person.
- The Job Funnel's two languages read the same job files, so the page has them once, in `projects/jobs-data/`. The kit has no job files here.

## Build it and publish it

```sh
node apps/portfolio/build.js /tmp/portfolio                  # a new folder, with made-up jobs
node apps/portfolio/build.js /tmp/portfolio <job files>      # with the real job files; only what everyone may see goes in
```

1. Declare what is in `/tmp/portfolio.needs.json` for the portfolio's artifact, when it changed.
2. Publish every file in the folder, after the owner approves.
3. The kit's example postings and event sources are in its database, not in the files. The news, Library items and check dates there are from before they became files, and the page adds only the ones that the files do not have. They are in the portfolio's database with `reinvention-kit-` in front of the name of each collection, the id that the kit had before (`STORE` in `saved.js`), and with their Spanish.

The page starts private, and only the owner can share it. To share it shares every project in it, also one whose own page is private.

## What fills this page each week

One weekly run (`refresh/weekly.md`) fills this page, and only this page. It also compares the page with the repository, and each older address with the page of its move.

| Refresh | Where it writes |
|---|---|
| Jobs | The three job files, in `projects/jobs-data/` |
| Kit | `roles` and `sources` in the database, with `reinvention-kit-` in front of each name, and with their Spanish. The news, Library items and check dates come with the page, after the owner's yes |
| Good news of the survival kit | `projects/survival-kit/index.html` and `projects/survival-kit/en/index.html`, after the owner's yes |

The steps are in `refresh/`. A change to the code of a project reaches this page only when someone builds and publishes it.

## Limits

- The picture of each project comes from the source here, with made-up jobs. Take it again after a project changes its look.
- The browser test uses a made-up claude.ai. Open each project once on the real page after a publish.
- Dictation and reading aloud work where claude.ai offers them: not on Safari, Firefox or the phone apps. That is the same on the pages of the projects.
