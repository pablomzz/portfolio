# Intent: the Job Funnel opens on the site, with made-up jobs

Author: Pablo Augusto Mazzeo
Date: 270101

## Problem
The owner wants every page of the portfolio on GitHub Pages. The Job Funnel opens only on claude.ai, because its job list cannot be in this repository and a part of it needs Claude. The board, the CV editor, the stories and the plans need neither.

## Outcome
A person opens the whole board on the site with no account, in English and in Spanish, and tries it with ten jobs that say that they are made up. One press leads to the real list on claude.ai. A board that they saved goes along in one file, in both directions.

## Who and what it touches
- Users: people who come to the site and want to see how the board works, and people who look for a job from Argentina
- Cards and screens: the board, a job, the CV editor, the coach, the Compass, Grow, the slide of the project and the view that brings saved work
- Data or packs: the ten made-up jobs and the two made-up companies of `apps/job-funnel/sample/`
- Build, scripts or release steps: `apps/site/build.js` and a check of the finished files

## Constraints
No server, no key, no sign-in and no change in the database. No real job, rating of a company, name of a recruiter, CV or private field is in any file of the site. The board on claude.ai stays as it is, for everyone and for the owner.

## Open questions
- none

## Done when
- [ ] The finished files of the site hold the ten made-up jobs and no other, and the build stops when that is not so.
- [ ] No button on the site does nothing, in both languages, at the width of a phone.
- [ ] A board with stages, stars, notes and a CV goes from one address to the other, and nothing of the person is lost.

## Status
Accepted 270101 by owner
