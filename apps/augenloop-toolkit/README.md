# AugenLoop Toolkit

A menu of 20 small tools for a team that wants to know if AI helps it, and to improve step by step. A person answers three questions, and the menu gives an ordered path through the tools. A field guide explains the method: see, measure, target, experiment and learn.

On claude.ai the menu and each tool are separate pages. Here they are one project, and each link opens the copy in this folder. The menu's own page is https://claude.ai/artifact/Mt9aw2yhbQBU1xAMvKUhJB. Its owner decides who can open it, so the link may not open for you.

## What is here

| Path | What it holds |
|---|---|
| `source/index.html` | The menu, without the lines that claude.ai puts around a page. |
| `source/tools/` | The 20 tools and the field guide (`method.html`), one page each. |
| `source/shared.js` | What each page shares: downloads through claude.ai, a question in the page in place of `confirm()`, the number boxes, the columns of people that no tool saves, and the return to the open tool after a change of language. |
| `source/shared.css` | The opening, the pill of the five stages and the end of each page. |
| `build.js` | `node apps/augenloop-toolkit/build.js <new folder>` copies the pages. It adds `shared.js` and `shared.css` to each one. Each tool also gets the pill of the stages, its label and the last line. |
| `dark.js` | The dark theme. The pages have light colours only, and the build gives each colour a dark partner. |
| `live.json` | The version and the hash of each live page when it was last read. |

The source is in English. `apps/languages/texts/augenloop-toolkit.es.json` has the Spanish. The jargon decoder has both languages in its source, and starts in the language of the page.

## What it saves

Each tool saves only in the browser, under its own name. No tool asks Claude, and none has a shared database. The baseline diff and the friction hunter also keep the CSV text that a person pastes, without the columns that name people. It stays until that person presses Clear, and both pages say so. The adoption index hands its levels to the skilling planner in the same way.

Every example is made up: the teams, the people, the companies and the numbers. A tool that loads an example says so. In the budget case, the return, the radar and the index, each number keeps that mark until a person types it. The codes between the tools carry it too, and each tool that reads one shows it.

## Changes from the live pages

On 23 December 2026 five live tools got the repairs of rounds 5 and 6, and nothing else: Baseline Diff, Budget Case, DevEx Radar, Friction Hunter and Target Condition.

- Three pages of the toolkit are not here, because they are personal or about people. No link goes to them.
- The field guide has no line about its author's career, and the plan for the first 90 days is for any reader.
- The adoption index has no link to share a result, because a link cannot reach a page inside the portfolio.
- Each tool opens in the same way: its stage, its title, one quiet sentence, and "About this tool" for the longer text.
- No text is smaller than 12 pixels, also in a chart on a phone. The one-pager is a sheet to print, so its preview keeps its size.
- A button that deletes asks first, and so does a button that puts the sample in the place of what a person typed. The question names the action, and "Cancel" has the focus.
- Links open on the same page. The target condition and the skilling planner show a link where they opened a new tab.
- The buttons that print are hidden inside another page, because claude.ai does not print from there. Each tool exports a file or a text to copy.
- The tools that read words, such as the guardrail auditor and the target condition, also understand Spanish.

For these reasons `npm run check:pages` always says that this project differs from the live version.

## Before anyone else sees it

- The definitions name their sources: DORA, SPACE, DevEx, DX Core 4, the DX AI Measurement Framework, Team Topologies and Toyota Kata. The texts are written for this project. The names belong to their owners.
- The money and time models are simple and use made-up starting values. They are not benchmarks.

## Publish it

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js augenloop-toolkit` checks this project alone. The owner approves each publish.
