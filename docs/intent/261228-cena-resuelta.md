# Intent: a dinner that is already decided

Author: Pablo Augusto Mazzeo
Date: 261228

## Problem
Some people do not mind what they eat, and dislike the question. Each night they decide again, or they order in. The tools for this ask first: what is in the fridge, what they feel like, how much time they have. Then they give a list to choose from.

The owner tried it in chats with Claude first. The answers went from two ways to organise the week, to 31 dinners, to a shopping list for seven days. The list was too much, and nobody used it. One dinner with plain steps worked the same night.

## Outcome
A person opens a page and sees one dinner for tonight, with three things to buy at most. The page asks nothing first. The steps suppose that the person has never cooked.

## Who and what it touches
- Users: adults with little practice in the kitchen, who do not want to decide
- Cards and screens: a new project, `apps/cena-resuelta/`, and its slide in the portfolio
- Data or packs: a fixed list of dinners in the page. No account and no database
- Build, scripts or release steps: one more project in each list of projects

## What the research says
- Products: the ones read on 28 December 2026 ask first or show several. FixDinner asks for ingredients, time and a way to cook, then gives five ideas a round. Simmerly asks for goals and tastes, then plans a week. Two products are no survey, so the page does not say that it is the only one.
- Choice: more options do not harm everybody. A meta-analysis of 50 experiments found a mean effect of almost zero ([Scheibehenne and others, 2010](https://abcwest.cogs.indiana.edu/pmwiki/pdf/scheibehenne.options.2010.pdf)). A later one names four conditions that matter, and one is not knowing what one prefers ([Chernev and others, 2015](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual)). So this is for some people, and the page says so.
- The number "200 food decisions a day" is an artefact of how it was measured ([Max Planck Institute](https://www.mpib-berlin.mpg.de/press-releases/myth-food-decisions)). No text of ours uses it.

## Constraints
- No raw meat, chicken or fish in any dinner: a person who has never cooked cannot judge when it is done. Eggs are cooked until firm.
- No calories, no advice on health, no streaks and no guilt. Ordering in is a valid end of the night.
- It is not for allergies. The page says so where a person sets what they do not eat.
- The chats of the owner are private. The public texts say only what this file says. Three small facts from there are in the README and the story: the first recipe named the food before the tools, half a cup of polenta "for two" filled one bowl, and scaled amounts came out as 437 ml and 0.9 g. The owner approves them, or they go.
- Places to eat in Córdoba belong to Córdoba Cultural.

## Open questions
- The name, the status and the sentences about the owner wait for the owner.
- Nobody has cooked these dinners from the page yet, except that the size of the polenta comes from a real try.

## Done when
- [ ] The first screen shows one dinner and asks nothing.
- [ ] A night has two changes at most, and then an end.
- [ ] The page works on a phone, with no network, in English and in Spanish.

## Status
Proposed
