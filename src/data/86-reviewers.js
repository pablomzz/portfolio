/* v53: a pool of reviewer roles to pick from (or type your own), and a suggested mix for each part. */
const REVIEWER_ROLES = PACK.roles.reviewer_roles;
const REVIEWER_MIX = PACK.roles.reviewer_mix;
/* v64: eight conversations per part, not twelve. Graduates said twelve crowded out the building. */
/* 261025 (coach panel T9): about one conversation every three weeks, so four in each part, not eight */
const CONVO_TARGET = 4;
/* v62: the same for conversations: a pool of roles, a mix for each part, and a date to talk again. */
const CONVO_ROLES = PACK.roles.convo_roles;
const CONVO_MIX = PACK.roles.convo_mix;
/* v68: the job people need done. Plain words on screen; the method behind them is Jobs to be Done (see AGT-16).
   v82: five more answers after the first four. Ids are stored, so never rename or reorder the first four. */
const WHY_NOW = [
 ["risk","My current role is losing value"],
 ["chance","A new opportunity showed up"],
 ["curious","I am curious and want to explore"],
 ["asked","My employer asked me to do this"],
 ["teams","My teams keep asking me about AI"],
 ["build","I want to build things myself, not only coach"],
 ["lead","My organisation is changing and I want to help lead it"],
 ["proof","I want to see evidence before I go further"],
 ["back","I am coming back after a break"]
];
const WHY_ADVICE = {
 risk:"Time matters most for you. Aim for the first person outside your team to use a build as early as you can, and keep the reading short.",
 chance:"Shape your builds and your one-page summary around that opportunity. Ask the people behind it what they need done.",
 curious:"Keep it light and follow what you enjoy. Not sure of the target yet? Give Claude your CV and ask for fifteen roles that fit, ranked by fit, demand and how hard they are to enter. Stop and decide at each checkpoint whether to go on.",
 asked:"Agree with your employer what good looks like by week 12. Put it in writing, and keep your own evidence too.",
 teams:"Start from their questions. Write down the three you hear most this week, and choose a first build that answers one of them.",
 build:"Put your build hours first and keep the reading short. Show each build to one person who will use it before you start the next one.",
 lead:"Find out who already drives the change and what they need done. Show them one small build early, and ask what would help them next.",
 proof:"Treat the first four weeks as a test. At the week 4 checkpoint, look at your own evidence and ask The Skeptic to read it. Then go on, change the plan or stop.",
 back:"Start with the one-hour week and keep to the core target. Use Week 0 to get your tools working again before any target counts."
};
const FIRE_WHY = [
 ["time","No time"],
 ["fear","Worried about looking bad"],
 ["habit","Fell back into my old work"],
 ["value","Could not see the value"],
 ["work","Work got busy"],
 ["family","Family or home took the time"],
 ["next","Did not know what to do next"],
 ["tools","The tools did not work for me"]
];
const FIRE_ADVICE = {
 time:"Keep to the one-hour week on Path for the next two weeks. Do only the three things at the top of Today.",
 fear:"Share one unfinished thing with one person you trust this week, not in public. Small, private and safe is enough.",
 habit:"Block one hour in your calendar this week for building only, and tell one person you are doing it.",
 value:"Ask the advisory board what this week would change for you. If nobody can answer, change the plan, not yourself.",
 work:"Keep to the one-hour week on Path for the next two weeks. Do only the three things at the top of Today.",
 family:"Keep to the one-hour week on Path for the next two weeks, and keep the core target only.",
 next:"Open Path and pick the first target that is not ticked. Do only that one this week.",
 tools:"Write the tool that failed in Field, under Notes, and move on. The plan does not need that tool to count."
};
const CONVO_KINDS = ["Their story", "A leader who started this work", "A follow-up", "Showing a build"];
/* v77: two or three starter questions for each conversation role */
const CONVO_QS = {
 "Someone already in the role you want":["What did your first three months in this role look like?","What do you do every week that I would not guess?","What would you learn first if you started again?"],
 "Engineering manager or leader":["Where does AI help your teams today, and where does it get in the way?","What would you need to see before you trust a new tool?","Who on your teams is already ahead with AI?"],
 "Staff or senior engineer":["What does a good AI change look like in review?","Where do agents waste your time?","What would you want a coach who builds to understand?"],
 "Platform or DevEx engineer":["What slows developers down most right now?","How do you measure developer experience today?","What would you never let an agent touch?"],
 "AI or ML engineer":["How do you test that a model or agent still works after a change?","What do people outside your team get wrong about AI?","Which small tool would save you an hour a week?"],
 "Product manager":["How has AI changed the way your team plans work?","What do you need from engineering that you do not get?","How do you decide if an AI feature is worth it?"],
 "Enablement or L&D lead":["What training on AI has worked here, and what has not?","How do you know a session changed how people work?","Who asks you for help that you cannot give yet?"],
 "HR or talent partner":["Which AI skills do you see teams asking for?","How are roles like mine described inside the company?","What makes an internal move work well?"],
 "Atlassian admin or Rovo specialist":["What are teams doing with Rovo today?","What stops people from using agents on their real work?","What would you check before an agent goes live?"],
 "A former agile coach in a new role":["What did you stop doing first, and what was hard to let go?","What from coaching still helps you every week?","What would you tell me to skip?"],
 "A community organiser":["What topics bring people to your events now?","What makes a talk useful for your members?","Who else should I talk to?"],
 "Someone outside your company":["How does your company handle AI in engineering?","What surprised you most in the last year?","What would you do differently in my place?"]
};
/* v77: one more question, so the advice fits the coach's situation, not only the reason they started */
const MGR_NOW = [["backs","My manager backs this"],["unaware","My manager does not know yet"],["doubts","My manager has doubts"]];
const MGR_ADVICE = {
 backs:"Use that support. Agree one result for week 12 and show it at each checkpoint.",
 unaware:"Keep public builds outside working hours. Tell your manager once you have one thing a colleague uses.",
 doubts:"Start with a build that saves your own team time, and let the numbers speak before you ask for anything."
};
