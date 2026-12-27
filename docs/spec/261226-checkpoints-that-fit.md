# Spec: the nine checkpoints of the AI enablement card fit their 40 minutes

## Intent
`docs/intent/261025-one-hour-weekday.md` (Accepted 261025 by owner). This is the first item that `docs/project/coach-panel-261025-rerun.md` left open: the label of each checkpoint went from 90 to 40 minutes, and its tasks stayed.

## Requirements
1. **The steps of each checkpoint add up to 40 minutes.** Each step says its own minutes, so a coach can see when to stop.
2. **A step gets at least the minutes of the rates.** The rates are in `docs/project/checkpoint-minutes.md`, so another person can repeat the estimate.
3. **The checkpoint and the core read of its week fit in one hour.** What the Build line asks for "in the time left" fits in the time that is left. What does not fit says so.
4. **Where it can, the checkpoint does the work of the week.** The core target of the week comes out of its steps.
5. **Both languages say the same**, with the same minutes.
6. **The guard keeps it.** A case fails when the steps of a checkpoint do not add up, in either language.

## Design
- **R1, R2, R4:** `apps/kit/src/packs/ai.json`, `checkpoint` and `checkpointSolo` of weeks 4, 8, 12, 16, 20, 24, 28, 32 and 36. Each has four steps: "First 7 minutes:", "Next 18 minutes:" and so on.
- **Less work, and not a longer time.** The label stays at 40 minutes, because the hour of the coach is fixed. What goes out:
  - the one-page memo beside a recording. One of the two is enough evidence for a coach who works alone;
  - the second recording. The recording of the checkpoint is also its demo (`DEMO_SOLO` in `apps/kit/src/data/20-parts.js`);
  - ten of the twenty outputs in week 20, as week 8 already does. The core target of that week says ten too;
  - in weeks 8, 20, 24 and 28, the work that stood beside the checkpoint moves into it, and the extra work becomes optional.
- **Two texts around the checkpoints** asked for the same work again: the line on How it works (`apps/kit/src/app/17-how-it-works.js`), and the one for a coach with no reviewer (`apps/kit/src/app/05-today.js`). They now name what the checkpoint makes. The reading of week 20 says ten outputs too.
- **R3:** the Build line of the same weeks, except week 36, which already fits. Week 16 is the exception: its core target is a Forge app, and no version of it fits beside a checkpoint. The line says that it needs a session of its own.
- **R5:** `apps/languages/texts/reinvention-kit.es.json`.
- **R6:** two cases in `apps/kit/cases.json`. The first adds the minutes in the built page. The second compares the Spanish texts with the English ones.

## Policies applied
Skills: plain-english@1a7189f
Prompt: "Make the nine checkpoints of the AI enablement card fit the 40 minutes that they promise. Estimate in a way that another person can repeat."

- `plain-english`: 25 words or fewer in a sentence, no contractions and no idioms. The list in `tools/copy-baseline.json` does not grow.

## Flagged concerns
1. The minutes are an estimate. No coach has timed a checkpoint. The record says so, and it asks for a real time.
2. Week 20 reviews ten outputs and not twenty. A pass rate on ten moves by ten points with each output. The text asks for the rate before and after on the same ten, and claims nothing more. Week 8 runs again only the ones that failed, so a change that breaks another one is not seen there. The Build line says so, and asks for all ten when there is time.
3. The core target of week 16 does not fit in its hour. The target stays, because the targets are a choice of the owner (the first open question of the intent). The Build line says it openly.

## Out of scope
- Weeks 18 and 30, Week 0 and the closing week of this card, which the panel also found too long.
- The targets of the parts, the bars for starting later, and the other four cards. They have no checkpoints.
- A publish, a version and a new run of the coach panel.

## Status
Accepted 261226 by owner
The owner said yes in chat on 261226 to a start on the 40-minute promise. The owner has not read these texts yet, and confirms or corrects them with the merge of the pull request.
