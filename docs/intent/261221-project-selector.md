# Intent: a project selector for the Reinvention Kit and the Job Funnel

Author: Pablo Mazzeo
Date: 261221

## Problem
The owner has two tools: the Reinvention Kit and the Job Funnel. Each has its own page and its own source. The owner wants one bigger project that holds both, and one click to go from one to the other.

## Outcome
Everyone who opens either page sees a selector with both projects. A click opens the other one. All saved progress stays where it is.

## Who and what it touches
- Users: everyone who opens the kit or the Job Funnel.
- Cards and screens: the header of the kit and the header of the Job Funnel.
- Data or packs: none. Each page keeps its own saved data.
- Build, scripts or release steps: a kit release and a Job Funnel publish, each approved by the owner.

## Constraints
- The two pages stay separate and keep their addresses. One merged page would lose the progress, stars and notes saved on each page now.
- Everyone sees the selector in the kit. The kit is public, so each reader can open the owner's Job Funnel from it. The owner chose this.
- The rule on job-search wording stays for the kit. The project name "Job Funnel" in the selector is the only exception.
- No job data, CV or application note enters this repository.

## Open questions
- Settled 261221: should other people who open the kit see the selector too? The owner answered "Everyone".

## Done when
- [ ] Every reader sees the selector on both pages, and each link opens the other project.
- [ ] The checks in `README.md` pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261221 by owner, PR #59

The owner chose who sees the selector in the chat about this pull request. The merge of the pull request confirms the rest.
