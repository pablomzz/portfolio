# Intent: the portfolio opens with a carousel

Author: Pablo Mazzeo
Date: 261224

## Problem
The front page of the portfolio is a list. On a phone it is ten names and lines, and a picture shows only after a press. The owner likes the feeling of the survival guide most, and the front page has little of it.

## Outcome
A person sees one project at a time, large and in its own colour, swipes to the next one, and opens it from there. The ten names stay on the page, so any project is one press away.

## Who and what it touches
- Users: every visitor of the portfolio, on a phone and on a computer.
- Cards and screens: the front page only. An open project and its bar stay as they are.
- Data or packs: none.
- Build, scripts or release steps: `apps/portfolio/build.js` reads one more field of each project.

## Constraints
- Nothing moves by itself.
- The keyboard, a reader and a person who asks for less motion can do all that a finger can.
- Both languages. The owner's name and the line about LinkedIn stay as they are.
- What a person saved, and each address that opens a project, stay as they are.

## Open questions
- none

## Done when
- [x] The front page shows the ten slides and the ten names, on a phone and on a computer.
- [x] The browser tests use it in each way: a finger, the keyboard, the arrows and the names.
- [x] A person or a session looked at each slide, in light and dark, and in both languages.

## Status
Accepted 261224 by owner

The owner asked for it in the project chat on 24 December 2026: "that front ui might be interesting as a carousel", "a portfolio that someone can choose a particular project to explore". After a private preview he chose where: "Everywhere". That accepts the work on a branch. It does not accept a merge or a publish.
