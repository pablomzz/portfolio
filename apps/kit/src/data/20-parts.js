
/* 12 weeks, second edition. learn: [id, note]. A note starting with "optional" keeps the item out of the week's score. */
const PHASES = PACK.phases;
/* Three parts of twelve weeks (v20). Part 1 is the original plan; Parts 2 and 3 use global week numbers 13-24 and 25-36. */
const PARTS = PACK.parts;
const WEEK0 = PACK.week0;
/* v39: the 40-week journey. An optional prep week before Parts 2 and 3 (like Week 0 before Part 1) and an optional
   closing week after Part 3. Ids 37, 38 and 39 keep them apart from the numbered weeks 0-36. */
const PREP_WEEKS = {2:PACK.prep["2"],3:PACK.prep["3"]};
const CLOSE_WEEK = PACK.close;
const EXTRA_WEEKS = [PREP_WEEKS[2], PREP_WEEKS[3], CLOSE_WEEK];
const TEAM_BOUNDARY = "Working alone. Use only your own work, sample data or public data, under a written working agreement with yourself. No data is split by person. Never put employer or client data in your own sandbox. If the work is for your employer, its rules on data and publishing apply. Mark every sign-off as your own review.";
const DEMO_SOLO = "Demo: record a five-minute demo of something running, then talk through What, So What, Now What. Keep the link. Where the checkpoint names a leader or a panel, write them a one-page memo and mark it as not reviewed.";
const DEMO_TEXT = "Demo day: each person has three minutes with the cohort. Show something running live, then talk through What, So What, Now What. If the cohort cannot meet, show your partner.";
const PART_TARGETS = PACK.targets;
/* v21: the entry bar for starting a later part directly. Tick what you can show, link it, start there. */
const PLACE_BAR = PACK.placebar;
/* v21: every team went through one private list. v216: the list is hidden (solo only); the stages stay for saved data. */
const TEAM_STAGES = ["On my list", "Talking", "Invited", "Closed out", "Not now"];
const WO_KINDS = ["A session someone else ran", "Someone using it without me", "A decision that changed", "Something else"];
/* v21: when each library item was last checked. The original library was verified when the kit was built (from September 17);
   later additions carry the day they were added. Re-checks by the daily job land in the checks collection. */
const CHECKED_BASE = "2026-09-17";
const CHECKED_ON = {"2026-12-24": ["BLD-22", "PLR-09", "MKT-05", "MKT-21"], "2026-09-26": ["CTX-15", "ENB-26", "OPS-10", "AGT-15", "ENB-27", "BLD-38", "AGT-16", "PLR-13"], "2026-09-21": ["IDN-16", "IDN-17", "PLR-07", "PLR-08"], "2026-09-22": ["LRN-10", "PLR-10", "PLR-11", "PLR-12", "ATL-32", "ATL-33", "ATL-34", "ATL-35", "ATL-36", "ATL-37", "ATL-38", "ATL-39", "ATL-40", "ATL-41", "ATL-42", "ATL-43", "ENB-19", "ENB-20", "ENB-21", "ENB-22", "ENB-23", "ENB-24", "EVL-27", "EVL-28", "EVL-29", "EVL-30", "EVL-31", "MSR-22"], "2026-09-25": ["CTX-11", "CTX-12", "CTX-13", "CTX-14", "ATL-48"], "2026-09-23": ["ENB-25", "ATL-44", "ATL-45", "ATL-46", "ATL-47", "BLD-37", "CTX-10", "OPS-09"]};