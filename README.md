# Pablo Mazzeo: AI transformation and enablement

I am a coach who builds. I help engineering teams make AI part of how they work, and see what really gets better.

I have spent more than 20 years in software, as a developer, Scrum Master, manager and agile coach. One question has stayed with me: how does a team get better at its own work?

Today, AI is part of that question. At Accenture I co-lead an initiative that helps engineers go from trying AI tools on their own to working with them as a team. I coach, I teach, and I build agents and small tools, so people have something real to try. I live in Córdoba, Argentina (GMT-3), and work in Spanish and English.

This repository has 10+ of those small tools, which I build with AI agents, and the way they are built. [![Checks](https://github.com/pablomzz/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/pablomzz/portfolio/actions/workflows/ci.yml)

- **[Open the live portfolio](https://pablomzz.github.io/portfolio/)**: all of them on one page, in English and in Spanish.
- **[About me](https://pablomzz.github.io/portfolio/#about)**: what I do in companies, how I work, my path, talks and certificates.
- **[Write to me on LinkedIn](https://www.linkedin.com/in/pablomzz/)**

## AI at work

| | |
|---|---|
| <img src="apps/portfolio/pictures/augenloop-toolkit.en.jpg" width="260" alt="AugenLoop Toolkit, its first screen"> | **AugenLoop Toolkit** · Measure if AI helps<br>Twenty small tools for engineering leaders: see if AI helps a team, with measures from DORA, SPACE and DevEx, and improve one step at a time. A prototype.<br>[Open](https://pablomzz.github.io/portfolio/augenloop/) · [Code](apps/augenloop-toolkit/README.md) |
| <img src="apps/portfolio/pictures/ai-coach-kit.en.jpg" width="260" alt="AI Coach Kit, its first screen"> | **AI Coach Kit** · Teach people to use AI<br>36 weeks for agile coaches to learn to work with AI, one hour a week, with proof of each skill.<br>[Open](https://pablomzz.github.io/portfolio/ai-coach-kit/) · [Code](apps/kit/README.md) |
| <img src="apps/portfolio/pictures/ai-native-sdlc.en.jpg" width="260" alt="AI-Native SDLC, its first screen"> | **AI-Native SDLC** · Build with AI agents<br>The six stages of building with AI agents, on Tanteo, one small game for meetings.<br>[Open](https://pablomzz.github.io/portfolio/ai-native-sdlc/) · [Code](apps/ai-native-sdlc/README.md) |
| <img src="apps/portfolio/pictures/ai-signals.en.jpg" width="260" alt="AI Adoption Signals, its first screen"> | **AI Adoption Signals** · Evidence before hype<br>News on how teams take up AI, with who measured it and what each story does not show. A prototype.<br>[Open](https://pablomzz.github.io/portfolio/signals/) · [Code](apps/ai-signals/README.md) |

## How they are built

**Who does what.** I decide what to build, set the rules and approve each publish. Claude writes most of the code and the tests, and a second session of Claude looks for mistakes.

**What it is made of.** Plain JavaScript, HTML and CSS, with Node.js for the build. Playwright and axe test the pages in a browser. GitHub Actions runs the checks. Claude Code writes the changes. Git checks [what each push makes public](.githooks/pre-push), a fresh reader [reviews each change to a page or to the code](REVIEW.md), and a person says yes before a merge. On a computer, [hooks ask that person first](docs/building.md#where-they-run). [Evals](evals/README.md) test the reviews and the rules.

Each change goes from an idea to a live page through the same steps, and each step leaves a file that you can read. This repository shows that work too, with what does not work yet.

- **Five minutes:** [the tour](docs/sdlc/tour.md), or [el recorrido en español](docs/sdlc/recorrido.md). It follows one defect that the checks found.
- **The numbers:** [where the work waits](docs/sdlc/README.md), round by round.
- **The method:** [each play of the playbook, and the file that shows it](docs/playbook/README.md), with [one change through every stage](docs/playbook/walkthrough.md).

The way of working follows two public articles: ["The path to an AI-native SDLC"](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start) and "The AI-native SDLC playbook" (Claude blog, 21 August 2026). This is independent work. Anthropic did not make, review or endorse it. The articles expect a team. Here one owner holds each gate: the owner accepts each intent and spec, and approves each pull request, release and publish.

## More, in everyday apps

| | |
|---|---|
| <img src="apps/portfolio/pictures/survival-kit.en.jpg" width="260" alt="Survival Kit, its first screen"> | **Survival Kit** · Responsible use of AI<br>A community guide for emergencies in Córdoba, Argentina. Each chapter lists its sources, and no person with first aid training has read it yet.<br>[Open](https://pablomzz.github.io/portfolio/survival-kit/) · [Code](apps/survival-kit/README.md) |
| <img src="apps/portfolio/pictures/job-funnel.en.jpg" width="260" alt="Job Funnel, its first screen"> | **Job Funnel** · Private data stays private<br>A board that follows each job application, with a coach for the CV and the interviews. The jobs on the site are made up, and the real list is on claude.ai.<br>[Open](https://pablomzz.github.io/portfolio/job-funnel/) · [Code](apps/job-funnel/README.md) |
| <img src="apps/portfolio/pictures/roleplay-academy.en.jpg" width="260" alt="Roleplay Academy, its first screen"> | **Roleplay Academy** · Practise with AI as a coach<br>Learn to play and to run tabletop roleplaying games, with 17 of them. A prototype.<br>[Open](https://pablomzz.github.io/portfolio/roleplay-academy/) · [Code](apps/roleplay-academy/README.md) |
| <img src="apps/portfolio/pictures/mas-cerca.en.jpg" width="260" alt="Vaivén, its first screen"> | **Vaivén** · Know when to leave AI out<br>A kit of small tools to get closer to other people. Archived: it still opens, and gets no new work.<br>[Open](https://pablomzz.github.io/portfolio/vaiven/) · [Code](apps/mas-cerca/README.md) |
| <img src="apps/portfolio/pictures/lo-justo.en.jpg" width="260" alt="Clarita la Cuenta, its first screen"> | **Clarita la Cuenta** · Numbers that add up<br>Split a bar bill so that each person pays for what they had. Archived: it still opens, and gets no new work.<br>[Open](https://pablomzz.github.io/portfolio/clarita/) · [Code](apps/lo-justo/README.md) |
| <img src="apps/portfolio/pictures/noche-de-los-museos.en.jpg" width="260" alt="Noche de los Museos, its first screen"> | **Noche de los Museos** · A useful tool for a city<br>Walks between 97 places of the museum night in Córdoba. The night was 13 November 2026.<br>[Open](https://pablomzz.github.io/portfolio/museos/) · [Code](apps/noche-de-los-museos/README.md) |
| <img src="apps/portfolio/pictures/cordoba-cultural.en.jpg" width="260" alt="Córdoba Cultural, a route on its map"> | **Córdoba Cultural** · Every fact has a source<br>A map of what is on in the city of Córdoba, with routes on foot. A prototype.<br>[Open](https://pablomzz.github.io/portfolio/cordoba/) · [Code](apps/cordoba-cultural/README.md) |
| <img src="apps/portfolio/pictures/cena-resuelta.en.jpg" width="260" alt="Dinner, Decided, the dinner of tonight"> | **Dinner, Decided** · Fewer choices, by design<br>One dinner for tonight, already chosen, for people who do not want to decide. Archived: it still opens, and gets no new work.<br>[Open](https://pablomzz.github.io/portfolio/cena/) · [Code](apps/cena-resuelta/README.md) |
| <img src="apps/portfolio/pictures/movie-picks.en.jpg" width="260" alt="Movie picks, its first screen"> | **Movie picks** · Archived: it still opens, and gets no new work<br>A board where a small group of friends recommends films. The friends here are made up.<br>[Open](https://pablomzz.github.io/portfolio/movies/) · [Code](apps/movie-picks/README.md) |
| <img src="apps/portfolio/pictures/coreuta.en.jpg" width="260" alt="Coreuta, its first screen"> | **Coreuta** · Archived: it still opens, and gets no new work<br>A singing coach for people who sing in a choir or at home.<br>[Open](https://pablomzz.github.io/portfolio/coreuta/) · [Code](apps/coreuta/README.md) |

The code builds each project in English and in Spanish, except chapters 01 to 23 of the guide, which are only in Spanish. The portfolio has both languages, and a page that belongs to one project has one. [How they fit together](apps/README.md).

## Try it

```sh
npm install
npm run check                               # every check that needs no browser
node apps/portfolio/build.js /tmp/portfolio # all of them on one page, in a new folder
python3 -m http.server -d /tmp/portfolio 8000   # then open http://localhost:8000
```

These commands build the page with all the projects, not the public site. [Rebuild the public site](docs/building.md#rebuild-the-public-site-from-a-clean-clone) has that one.

You need Node.js 20 or later, and Python 3. [Building and checking](docs/building.md) has the rest: the scripts, the layout, the hooks and the tests. [CONTRIBUTING.md](CONTRIBUTING.md) says how a change gets in.

Three short records: [what is decided](docs/decisions.md), [what must never fail](docs/never-fails.md) and [what to check before publishing](docs/before-publishing.md).

## Where this repository starts

It starts in December 2026 with the code as it was then, and without the older history. The work began in a private repository, and these parts stay there: the first two months of commits and pull requests, the ideas list, one incident record, and the job postings that a scheduled run collects. So a commit hash or a pull request number in `docs/` that is older than this repository names something in the private one. The measures and the control bands read git history, so they start again here.

## Licence

Copyright 2026 Pablo Augusto Mazzeo. This repository has two licences, one for the code and one for the content.

- **Code: MIT (`LICENSE`).** This covers `apps/` except the third-party files in `THIRD-PARTY.md` and the texts named below, `apps/kit/src/app/`, the styles, `apps/kit/src/shell.html`, the helper scripts in `apps/kit/src/`, the build and release scripts, `tools/`, `tests/`, `evals/`, `ops/`, `.github/` and `.claude/`. It also covers the code in `apps/kit/src/data/` and the code examples in the docs.
- **Content: Creative Commons Attribution 4.0 International (`LICENSE-CC-BY-4.0`).** This covers `apps/kit/README.md`, the text in `apps/kit/src/packs/`, `apps/kit/src/data/` and `apps/kit/content/`, `docs/`, and the Markdown files in the root folder. It also covers copies of that text in `tests/fixtures/`, and the text of the survival kit, the Roleplay Academy, Noche de los Museos, Vaivén, the SDLC exercise, the AugenLoop Toolkit, Coreuta, Clarita la Cuenta, Córdoba Cultural, "Dinner, Decided" and Movie picks, with their translations in `apps/languages/texts/`.
- **Not covered:** parts of those projects come from other people, such as libraries, fonts, map data, quotes, names of published games and a chapter under CC BY-SA 4.0. [`THIRD-PARTY.md`](THIRD-PARTY.md) lists them, and `LICENSES/` has their licences.

The built page holds both parts, and each part keeps its own licence.

To give credit for the content, name the author, link to the source, name the licence, and say if you changed anything. For example: "AI Coach Kit by Pablo Augusto Mazzeo, CC BY 4.0."

The licences do not cover the work of other people. This includes quotes from articles, the resources that the Library links to, and the names and logos of companies and products.
