

/* Skills profile: 8 competencies, stored 0 to 4, shown as levels 1 to 5 (v73). l0 = the stored 0, shown as level 1, where most coaches start. target = level to reach by week 12. */
const COMPETENCIES = PACK.comps;

/* Change plan seeds */
const ADKAR = [
 {k:"A",n:"Awareness",q:"Answer in two factual sentences: why is 'agile coach' a risky identity to hold in 2027?",fix:"Read the market sources on the Market shelf and talk to two people already in the target role."},
 {k:"D",n:"Desire",q:"What do I gain and what do I lose if this works? Would I still want it if LinkedIn ignored it?",fix:"Do the immunity map. Do not add new content until it is done."},
 {k:"K",n:"Knowledge",q:"Name the five skills the role needs and rate yourself on each.",fix:"Learn only the essentials. Ask a practitioner what you are missing."},
 {k:"B",n:"Ability",q:"In the last 14 days, what did I build that someone else used, and what did an engineer say about it?",fix:"Read half as much and do twice as many repetitions. Book a weekly 20-minute review with an engineer."},
 {k:"R",n:"Reinforcement",q:"Who notices the new work? What in my job still rewards the old role?",fix:"Put the regular engineer review in the calendar. Book the monthly demo slot that you run yourself."}
];
const SEED_ENDINGS = [
 "The headline that is a list of certificates",
 "Certificates as my proof of competence",
 "Facilitating without being responsible for any output",
 "Saying that I code little or not at all",
 "Agile events as my main visible contribution",
 "Being the expert in the room"
];
const SEED_KEEPING = "Kata coaching. Facilitation. Judgment about measurement. [Earlier hands-on work you bring with you, if any: build, operations, data, support.] [One sentence on what that makes you, for example: a builder coming back, not a beginner.]";
const SEED_STAKE = [
 {who:"First users",need:"Two or three people who will actually run what I build and tell me what annoyed them",ask:"Will you run this on your own work for twenty minutes and tell me where it made things harder?"},
 {who:"People lead or manager",need:"A clear rule on what I may publish from work done inside a company initiative",ask:"What may I publish from initiative work, and what stays internal?"},
 {who:"Two engineers",need:"A weekly 20-minute critique of what I built",ask:"Will you review one artifact a week and be very direct with me?"},
 {who:"Contact in an AI practice or an Atlassian practice of your firm",need:"A realistic view of what delivery is missing",ask:"What is missing in measurement and enablement? What evidence would make you bring someone in?"},
 {who:"Family",need:"Agreement on where the weekly hours come from, and on the end date",ask:""},
 {who:"Audience",need:"Five to ten people in the target role who reply. I do not need reach.",ask:""}
];
const SEED_IFTHEN = [
 "If delivery work fills my time blocks, then I do the minimum week: one build step, Recall, one feedback request and one short post. No new reading.",
 "If I miss a week, then I plan again from today and remove one elective. I do not try to catch up.",
 "If a post gets fewer than 100 impressions, then I send the artifact to three specific people with one question.",
 "If I feel like a fraud before posting, then I add three lines: what I checked, what the agent did and what I do not understand yet.",
 "If nobody other than me has run a build by week 6, then I stop building that week. I use the hours to get one person to run one.",
 "After my last meeting on Tuesday and Thursday, I open the repo and write one line in the steering log."
];
const BOUNDARY = ("Publishing boundaries. Do public builds outside your working hours, in your own accounts, and with no employer or client data. Use your own Atlassian site, and public data or sample data. If a build needs real data, it must run inside your employer's tools, with written approval. Work you create as part of a company initiative may belong to your employer. Ask before you publish it. Nobody here has read your contract. Check the terms with your manager in week 1.").replace("Use your own Atlassian site,",PACK.ownSpace);