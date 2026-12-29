# Plan: the Overview of the AI Coach Kit opens on one next thing

## Intent
`docs/intent/261228-one-next-thing.md`

## Spec
1. A person with a plan reads the plan and the week, the title of the week, and the first sentence of its core target. One button opens Today. When the core target is ticked, the sentence says that it is done.
2. Before week 1 and in a pause the label gives the date, the sentence says that nothing is due, and the button says "See the week". After a part ends, the title and the sentence say that. The button always opens Today.
3. Below are up to three cards to read: the week before and whether its core target is done, the week after, and the last week of the part. They are no buttons. A card says "Last week" or "Next week" only when that is true, and else "Week" and its number.
4. The other four plans are in one closed line. A link from Today or First 90 days that promises the plans opens that line.
5. A first visit reads what the kit is, and sees week 1 of the example that Today shows. No plan is saved. All five plans are in the closed line. A person who picked a start date or ticked something follows the example plan, so they read its real week.
6. Example roles, Change and the Job Funnel have a link each, because only the steps opened them.
7. The line that names another plan for this weekday leaves the Overview. Today has it for a person with several plans.

Skills: plain-english@71253f9
Prompt: "i notice that I do not like so much the overview screen, in particular the choose aspect", and then the choice of mock-up A

## Files to change, in order
1. `apps/kit/cases.json`: new cases for points 1 to 5. The case about saved work loses its part about the picked step, because the step is gone.
2. `apps/kit/page.js`, `apps/kit/texts.js`, `apps/kit/build.js`, `apps/kit/page.css`: the new Overview, without the steps.
   `apps/one-page/build.js` takes the old texts of the Overview from `apps/kit/texts.js`, so the older page stays as it is. `npm run test:one-page` found this on GitHub.
3. `apps/portfolio/studio/projects/ai-coach-kit.js`: the look of the new parts, without the old ones.
4. `apps/languages/texts/ai-coach-kit.es.json`: the Spanish.
5. `apps/kit/CLAUDE.md`: the name of the changed case, and a rule for the new one.
6. `apps/kit/smoke.js`: the same in a browser, on a computer and a phone.

## Risk and the test that covers it
- Risk: saved progress changes. Test: the cases that guard ticks, hours and levels, and a case that says that opening the Overview saves no plan.
- Risk: a view has no door any more. Test: `apps/kit/smoke.js` opens each one.
- Risk: the sentence is false before, between or after the weeks. Test: a case with a date in each of them.
- Removed callers: `jnStep`, `stepHTML`, `journeyHTML` and `JOURNEY` go, with their styles. Lint shows a leftover.

## Not in this change
Version bump, Version history entry, publish and visual baseline: none. The new Overview reaches the site with the merge, and claude.ai with a publish. The owner says yes to each.

## How we will know
- Leading measure (read during the change): choices that the first screen asks for. Before: two. After: none.
- Lagging measure (read after the change lands): the owner uses the Overview, or asks for less. Source: the owner.

## Status
Accepted 261228 by owner

The owner chose the design on a card in the project thread. The pull request is for the merge.
