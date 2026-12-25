# Intent: a visitor can read how each project was built, before opening it

Author: Pablo Mazzeo
Date: 261225

## Problem
Recruiters and hiring managers open the portfolio, and some of them the repository. A slide says what a project does and who it is for. It does not say why the project exists, which choices shaped it, what it is made of, or how the work went. Those answers are spread over the records of this repository, and few visitors go that far.

## Outcome
From the slide of each project, a visitor reads how it was built in about two minutes: the intent, the choice behind it, the technology, and what happened in each of the six stages of Anthropic's AI-native SDLC. Each stage links to its proof. From there the project opens with one press.

## Who and what it touches
- Users: recruiters, hiring managers, and people who learn from the repository.
- Cards and screens: the front page of the portfolio gets one link on each slide and one new view. The ten projects do not change.
- Data or packs: one new file for each project, `apps/portfolio/stories/<id>.json`.
- Build, scripts or release steps: `apps/portfolio/build.js` reads the stories, and stops when one has a hole.

## Constraints
- Only what the records show.
- No dates. Candid and positive, for readers who hire for AI champion, enablement and transformation roles (the owner, 261225).
- No text says or suggests that Anthropic made, reviewed or endorses this work.
- Both languages. English is plain, and Spanish has "vos" and names no gender.
- The way to open a project stays one press. The old addresses stay as they are.

## Open questions
- Settled 261225: the first request of most projects is older than this repository. The owner asked for the idea "from the earlier versions I did in claude". It comes from the first pages, an earlier portfolio, the first repository of the kit, and the first chats of three projects, as the coordinator of the project summed them up. Nothing private from there is in a story.
- The owner confirms two claims that rest on the earlier portfolio alone: the organisers of the museum night liked the map and asked for it, and the Job Funnel began as a personal board.

## Done when
- [x] Each of the ten slides leads to its story, on a phone and on a computer, in both languages.
- [x] The build stops when a story, a stage, a translation or a linked file is missing.
- [x] A browser test opens each story, in light in English and in dark in Spanish.

## Status
Accepted 261225 by owner

The owner asked for it in the project chat on 25 December 2026: recruiters and hiring managers "would be interested in knowing the how of each of the projects, how it was built, what was the intent, etc., and the thought process and the technology behind", with "how each stage or step of the AI native SDLC from Anthropic was used in each of the projects". The owner added "Or as part of the overview of each project in the carousel perhaps". That accepts the work on a branch. It does not accept a merge or a publish.
