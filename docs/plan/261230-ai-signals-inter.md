# Plan: Inter on the AI news page, and a plainer filter of sources

## Intent
none: two changes to one project. No coach-facing file of the kit changes.

## Spec
The owner asked on 30 December 2026, after the page went live:

- The page reads in Inter, like the other projects. The switch to OpenDyslexic goes, with its font files and licence.
- The filter of sources read badly to the owner, above all its option "From a company that sells this".

The filter mixed two questions: what sort of evidence a story rests on, and who it comes from. They are now apart:

- `kind` is the sort of evidence only: study, survey, usage data, opinion or interviews, draft rule or standard.
- `sells: true` marks a story of a company that sells what it reports on. The story says it in one sentence. It is not a filter.

Added the same day: the owner found the share on LinkedIn poor, with no text.

- The LinkedIn button brings a post text: headline, note for AI champions, step, limit, source and link.
- A computer opens LinkedIn's feed page with the text in the post box. LinkedIn does not promise this, so the text is in the clipboard too.
- A phone opens LinkedIn's share page, which shows the link. The person pastes the text.
- A shared link of the project shows a picture that can be read when small (`apps/site/pictures/`).

Skills: none
Prompt: none

## Files to change, in order
1. `apps/ai-signals/`: page, data, rules, cases, build, fonts and texts for people who change it.
2. `apps/languages/texts/ai-signals.es.json`.
3. What named the font or its key: `apps/site/build.js`, `apps/portfolio/` (story, look, pictures, tests, saved keys, guide), `apps/projects.json`, `apps/quality-smoke.js`, `THIRD-PARTY.md`, `docs/decisions.md`.
4. `refresh/ai-signals.md`: how to mark a new story.
