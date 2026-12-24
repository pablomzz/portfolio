

/* Weekly loop for an 8-hour week, and the minimum viable week (hours). */
const LOOP = [
  ["practice","Practise",4,1.5,"One build on real material, now mostly on your own Atlassian site. It includes a ten-minute block with no agent."],
  ["feedback","Feedback",1,0.35,"Send one artifact to one reviewer, or check it against its list."],
  ["consume","Consume",1.5,0,"One item, or one part of a long one. While the ecosystem is the main focus, it is about the ecosystem. It ends with a short summary from memory."],
  ["retrieve","Retrieve",0.75,0.65,"One Recall session of about five minutes in each hour."],
  ["publish","Publish",0.75,0.5,"One artifact, what failed, one question."]
];
/* v114: a card may word its practise and consume lines itself (pack field loopText); card 1 keeps these */
if(PACK.loopText)LOOP.forEach(L=>{if(PACK.loopText[L[0]])L[4]=PACK.loopText[L[0]];});

/* 261025 (coach panel): one hour a week for each card, because a coach has one hour each weekday and each weekday is one
   card's session. The split keeps the shares below: 30, 3, 18, 6 and 3 minutes. The id stays "light", so a saved level
   needs no change.
   v167 (WD version A): one time commitment, then two hours a week. The three picker levels are retired (no migration:
   a saved minimum, light or medium reads as the two-hour week). The split follows Pablin's 2026-10-18 decision:
   practice 50%, feedback 5%, consume 30%, retrieve 10%, publish 5% (60, 6, 36, 12, 6 minutes).
   [id, label, weekly hours, spelled-out "N hours a week"] */
const COMMIT_LEVELS = [
  ["light","One hour a week",1,"One hour a week"]
];
const LOOP_HOURS_BY_LEVEL = {
  light:{practice:0.5,feedback:0.05,consume:0.3,retrieve:0.1,publish:0.05}
};
function loopFor(level){
  /* A short week (the minimum week) never asks for more than the normal week's hours. */
  const H=LOOP_HOURS_BY_LEVEL[level]||LOOP_HOURS_BY_LEVEL.light;
  return LOOP.map(L=>[L[0],L[1],H[L[0]],Math.min(L[3],H[L[0]]),L[4]]);
}

const EVENTS = [
  {d:"2026-09-22",e:"2026-09-26",t:"Nerdearla Argentina. Free and streamed.",id:"SIG-13"},
  {d:"2026-10-11",e:"2026-10-11",t:"AIE CODE 2026 call for talks closes. The online track takes prerecorded talks.",id:"MKT-12"},
  {d:"2026-11-10",e:"2026-11-12",t:"AI Engineer Code Summit. Free livestream.",id:"SIG-12"},
  {d:"2026-12-03",e:"2026-12-03",t:"Rovo extra-usage billing starts. Check your spending limit.",id:"ATL-12"}
];