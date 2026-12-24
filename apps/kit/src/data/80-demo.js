/* v48: demo mode. Three demo coaches from the future who finished the whole 40-week journey.
   Shown only in the viewer's own browser while demo mode is on (Settings); never written to the shared cohort. */
const DEMO_COHORT = (PACK.demo&&PACK.demo.coaches)||[
{
"id": "demo:alice",
"on": true,
"name": "Alice",
"week": 13,
"part": 3,
"fin": 3,
"pause": "",
"at": "2027-07-02",
"since": "2026-10-05",
"ws": "2027-06-28",
"pzOn": "",
"ship": 5,
"users": 4,
"revs": 6,
"stuck": "",
"start": "Two years of scrum mastering and some Python scripts. No agents yet.",
"notes": {
"1": "Write the failure log by hand before you automate anything. It teaches you more than any reading.",
"2": "Sign the working agreement before you touch a team's data. It protects you and them.",
"3": "Ask finance what they would stop funding. Prepare that answer early."
},
"asks": [
{
"id": "Ademo-a1",
"kind": "review",
"text": "Review my flow report before week 12",
"to": "",
"w": "",
"at": 1797260400000,
"by": "",
"done": true
}
],
"claims": [
{
"o": "demo:bob",
"a": "Ademo-b1",
"at": 1793113200000,
"d": true
},
{
"o": "demo:charly",
"a": "Ademo-c2",
"at": 1809529200000,
"d": true
}
],
"posts": [
{
"id": "Fdemo-a1",
"t": "thread",
"sp": "w0",
"ti": "Week 0 in two evenings",
"tx": "I split setup into two evenings: tools first, then the Atlassian site with sample data. One tiny commit on Thursday made week 1 feel easy.",
"to": "",
"at": 1790694000000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-a2",
"t": "reply",
"sp": "w8",
"ti": "",
"tx": "Writing the failure log by hand first was the part that taught me most.",
"to": "demo:charly|Fdemo-c2",
"at": 1795791600000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-a3",
"t": "thread",
"sp": "w12",
"ti": "The piece I put forward in week 12",
"tx": "The flow report. Two teams used it every week without me. That was the result, not the slides.",
"to": "",
"at": 1798038000000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-a4",
"t": "reply",
"sp": "w13",
"ti": "",
"tx": "Permissions. The agent sees what the person sees, so a demo account hides half the problems.",
"to": "demo:bob|Fdemo-b4",
"at": 1799334000000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-a5",
"t": "thread",
"sp": "w24",
"ti": "Part 2 close-out: the handover",
"tx": "The team owns the agent now. I wrote the handover note with them, and they changed half of it. That is a good sign.",
"to": "",
"at": 1805900400000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-a6",
"t": "reply",
"sp": "w30",
"ti": "",
"tx": "A monthly demo slot where they present, not me. They like being seen.",
"to": "demo:charly|Fdemo-c5",
"at": 1810220400000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-a7",
"t": "thread",
"sp": "w36",
"ti": "Defending the case to the panel",
"tx": "Finance asked the hardest question: what would you stop funding? I had an answer only because of the skeptic reviews in Part 1.",
"to": "",
"at": 1813762800000,
"ed": 0,
"ans": true
},
{
"id": "Fdemo-a8",
"t": "reply",
"sp": "wins",
"ti": "",
"tx": "Congratulations. See you at the 30-day check-in.",
"to": "demo:charly|Fdemo-c7",
"at": 1814540400000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-a10",
"t": "thread",
"sp": "journal",
"ti": "Week 3: I miss being the expert in the room",
"tx": "Today an engineer explained a diff to me, slowly. I felt like a beginner again. That is exactly what the plan said would happen, and it still stung.",
"to": "",
"at": 1792681200000,
"ed": 0,
"ans": false,
"pw": "1:3"
},
{
"id": "Fdemo-a11",
"t": "reply",
"sp": "journal",
"ti": "",
"tx": "Same order for me. The title was the easy part.",
"to": "demo:bob|Fdemo-b11",
"at": 1814454000000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-a9",
"t": "thread",
"sp": "tools",
"ti": "Keeping the secret out of the repo",
"tx": "A secrets manager and one environment variable name in the repo. My reviewer checked the history for leaks too.",
"to": "",
"at": 1791990000000,
"ed": 0,
"ans": false
}
],
"stamps": [
"tick",
"core",
"fullweek",
"ship",
"user",
"revs",
"talks",
"helped",
"journal",
"recall",
"quests",
"showup",
"part",
"cert"
]
},
{
"id": "demo:bob",
"on": true,
"name": "Bob",
"week": 13,
"part": 3,
"fin": 3,
"pause": "",
"at": "2027-07-02",
"since": "2026-10-05",
"ws": "2027-06-28",
"pzOn": "",
"ship": 4,
"users": 3,
"revs": 5,
"stuck": "",
"start": "Agile coach for ten years. I had shipped one small script with an agent.",
"notes": {
"1": "Get one real user to run build one in week 4, even if it is rough. Their first question is your next week.",
"2": "Learn the credit costs before you promise anything to a team.",
"3": "Draw the data flow before the panel. Someone will ask."
},
"asks": [
{
"id": "Ademo-b1",
"kind": "run",
"text": "Run my build one on your own board for 20 minutes",
"to": "",
"w": "",
"at": 1793026800000,
"by": "",
"done": true
},
{
"id": "Ademo-b2",
"kind": "teach",
"text": "Hear me teach back the credit model in ten minutes",
"to": "",
"w": "",
"at": 1800457200000,
"by": "",
"done": true
}
],
"claims": [
{
"o": "demo:alice",
"a": "Ademo-a1",
"at": 1797346800000,
"d": true
},
{
"o": "demo:charly",
"a": "Ademo-c1",
"at": 1795186800000,
"d": true
}
],
"posts": [
{
"id": "Fdemo-b1",
"t": "reply",
"sp": "w0",
"ti": "",
"tx": "Same split here. The sample data took longer than the tools.",
"to": "demo:alice|Fdemo-a1",
"at": 1790780400000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-b2",
"t": "thread",
"sp": "w4",
"ti": "Shipping build one: who ran it first?",
"tx": "My first user was a tech lead who ran it on his own board. His first question showed me a bug in the dates.",
"to": "",
"at": 1793286000000,
"ed": 0,
"ans": true
},
{
"id": "Fdemo-b3",
"t": "reply",
"sp": "w12",
"ti": "",
"tx": "I chose the triage agent for the same reason: someone used it while I was on holiday.",
"to": "demo:alice|Fdemo-a3",
"at": 1798038000000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-b4",
"t": "thread",
"sp": "w13",
"ti": "Mapping the platform: what surprised you?",
"tx": "Credits. I did not expect search and summaries to be free and agent calls to cost so much more.",
"to": "",
"at": 1799247600000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-b5",
"t": "reply",
"sp": "w18",
"ti": "",
"tx": "The written agreement made my manager comfortable too.",
"to": "demo:charly|Fdemo-c3",
"at": 1802358000000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-b6",
"t": "thread",
"sp": "w25",
"ti": "Part 3: framing a change across teams",
"tx": "I started with one diagnosis page and asked two leaders to argue with it. The strategy came after the arguments.",
"to": "",
"at": 1807110000000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-b7",
"t": "reply",
"sp": "w36",
"ti": "",
"tx": "The security reviewer asked me about the data flow twice. Draw it before the panel.",
"to": "demo:alice|Fdemo-a7",
"at": 1813849200000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-b8",
"t": "thread",
"sp": "w39",
"ti": "Closing week: what I kept doing",
"tx": "The weekly Recall habit and the Friday review. I dropped almost everything else, and that is fine.",
"to": "",
"at": 1814367600000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-b9",
"t": "reply",
"sp": "wins",
"ti": "",
"tx": "Well done. Thanks for all the reviews.",
"to": "demo:charly|Fdemo-c7",
"at": 1814540400000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-b11",
"t": "thread",
"sp": "journal",
"ti": "Closing week: who I am now",
"tx": "I still coach. I also build, measure and ship. The title on my profile changed last, after everything else.",
"to": "",
"at": 1814454000000,
"ed": 0,
"ans": false,
"pw": "3:13"
},
{
"id": "Fdemo-b10",
"t": "thread",
"sp": "general",
"ti": "Protecting the hours",
"tx": "Two fixed blocks a week in the calendar, Tuesday and Thursday mornings. Evenings did not last.",
"to": "",
"at": 1793804400000,
"ed": 0,
"ans": false
}
],
"stamps": [
"tick",
"core",
"fullweek",
"ship",
"user",
"revs",
"talks",
"helped",
"journal",
"recall",
"quests",
"showup",
"part"
]
},
{
"id": "demo:charly",
"on": true,
"name": "Charly",
"week": 13,
"part": 3,
"fin": 3,
"pause": "",
"at": "2027-07-02",
"since": "2026-10-05",
"ws": "2027-06-28",
"pzOn": "",
"ship": 5,
"users": 4,
"revs": 5,
"stuck": "",
"start": "Delivery lead. I had used AI coding assistants but never directed an agent.",
"notes": {
"1": "Fix one failure mode and measure again. Do not fix five at once.",
"2": "Let the team change your handover note. If they do, they own it.",
"3": "Champions need a stage. Give them the demo slot."
},
"asks": [
{
"id": "Ademo-c1",
"kind": "review",
"text": "Read my error analysis as a skeptic would",
"to": "",
"w": "",
"at": 1795100400000,
"by": "",
"done": true
},
{
"id": "Ademo-c2",
"kind": "review",
"text": "Review my change strategy page",
"to": "",
"w": "",
"at": 1809442800000,
"by": "",
"done": true
}
],
"claims": [
{
"o": "demo:bob",
"a": "Ademo-b2",
"at": 1800543600000,
"d": true
}
],
"posts": [
{
"id": "Fdemo-c1",
"t": "reply",
"sp": "w4",
"ti": "",
"tx": "Mine was a scrum master. She found the same kind of bug. Real data finds it in minutes.",
"to": "demo:bob|Fdemo-b2",
"at": 1793372400000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-c2",
"t": "thread",
"sp": "w8",
"ti": "Error analysis: my top failure mode",
"tx": "My agent invented ticket numbers when a board had none. I fixed the prompt and added a check. The pass rate went from 60% to 85%.",
"to": "",
"at": 1795705200000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-c3",
"t": "thread",
"sp": "w18",
"ti": "First team that invited me in",
"tx": "A platform team asked for help after they saw my flow report. We signed a one-page working agreement first.",
"to": "",
"at": 1802271600000,
"ed": 0,
"ans": true
},
{
"id": "Fdemo-c4",
"t": "reply",
"sp": "w25",
"ti": "",
"tx": "Same. The first version of my diagnosis was wrong, and the leaders were right.",
"to": "demo:bob|Fdemo-b6",
"at": 1807196400000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-c5",
"t": "thread",
"sp": "w30",
"ti": "Champions who stop volunteering",
"tx": "Two of my champions stopped when their own sprint got busy. What kept yours going?",
"to": "",
"at": 1810134000000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-c6",
"t": "reply",
"sp": "w39",
"ti": "",
"tx": "I kept the conversations. One a month is enough now.",
"to": "demo:bob|Fdemo-b8",
"at": 1814454000000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-c7",
"t": "thread",
"sp": "wins",
"ti": "Forty weeks done",
"tx": "Three parts, two teams still running what we built, and a role that did not exist when I started.",
"to": "",
"at": 1814540400000,
"ed": 0,
"ans": false
},
{
"id": "Fdemo-c8",
"t": "thread",
"sp": "journal",
"ti": "Halfway through Part 2",
"tx": "A team asked for me by name this week. Not for a retro, for the agent I built. I wrote it down so I remember this feeling in the hard weeks.",
"to": "",
"at": 1803481200000,
"ed": 0,
"ans": false,
"pw": "2:7"
}
],
"stamps": [
"tick",
"core",
"fullweek",
"ship",
"user",
"revs",
"talks",
"helped",
"journal",
"recall",
"quests",
"showup",
"part",
"cert"
]
}
];
