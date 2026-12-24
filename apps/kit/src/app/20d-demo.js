/* ================= demo mode covers the whole kit (v58) ================= */
/* Demo mode used to add only Alice, Bob and Charly to the cohort. Now it also swaps in a sample coach's own data,
   seven weeks into Part 1: ticks, hours, reading, skills, first users, reviewers, conversations, builds, a certificate,
   a kata log, ADKAR scans, Recall history and stamps. So Today, Path, Skills, Field, Proof, Reports, Change and Recall
   all show something real to look at. The viewer's own data is kept aside and comes back when demo mode is turned off.
   Nothing is saved while demo mode is on, and the viewer's cohort row is never written with demo numbers. */
const DEMO_STORES=["main","growth","change","recall"];let demoReal=null,demoSet=null;
function demoMonday(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d;}
function demoBuild(W){W=W||7;
  const w1=addDays(demoMonday(),-(W-1)*7),sd=iso(w1),day=n=>iso(addDays(w1,(n-1)*7+4));
  const m=blankMain();const tk=m.tracks[GOAL]=blankTrack();m.startDate=sd;m.startPicked=true;m.commitment="light";m.kataEdited=true;
  const lv=loopFor("light");
  for(let n=0;n<=W;n++){const w=weekOf(n);if(!w)continue;const c={};
    w.target.forEach((_,i)=>{if(n<W||i===0)if(!(n===5&&i===w.target.length-1))c["t"+i]=true;});
    if(n<W){c.build=true;c.field=n!==4;c.publish=n!==3&&n!==5;if(w.checkpoint)c.demo=true;}
    tk.checks2[n]=c;
    if(n>=1){const h={};lv.forEach(L=>{h[L[0]]=n===W?Math.round(L[2]*0.4*4)/4:(n===5?L[3]:L[2]);});tk.hours[n]=h;}
    if(n<W)w.learn.forEach(l=>{if(!isOpt(l[1]))m.done[l[0]]=true;});}
  tk.mvw=W>5?{5:true}:{};
  m.kata.target=$t("By Friday: build two has one real user outside my team, and the failure log has ten entries.");
  m.kata.current=$t("Build one is used every week by two engineers. I can read a diff and explain it. Build two runs, but only I have used it.");
  m.kata.obstacles=$t("Teams are busy with a release.\nI still rewrite the agent's code instead of fixing the spec.");
  m.kata.step=$t("Ask the platform team for 20 minutes on Thursday to try build two.");m.kata.expect=$t("They find at least one thing that does not work.");
  m.kata.log=[{d:day(3),step:$t("Wrote the spec before asking the agent"),expect:$t("Fewer rewrites"),result:$t("Two rewrites instead of five"),learned:$t("The spec is the real work")},
    {d:day(5),step:$t("Showed build one to a staff engineer"),expect:$t("Comments on the code"),result:$t("She asked about the data, not the code"),learned:$t("Start from the data flow next time")},
    {d:day(6),step:$t("Logged every agent failure for a week"),expect:$t("About five"),result:$t("Eleven, most of them missing context"),learned:$t("Context beats a bigger model")}];
  m.exps=[{date:day(2),tried:$t("Wrote the spec for build two before the agent touched it"),expected:$t("Fewer rewrites than last time"),happened:$t("Three rewrites instead of five"),learned:$t("A written spec cuts rework, but not all of it")},
    {date:day(4),tried:$t("Asked a platform engineer to try build two for ten minutes"),expected:$t("A comment on the code"),happened:$t("She asked which data it reads, and I could not say"),learned:$t("Map the data before the code")},
    {date:day(6),tried:$t("Logged every agent failure for a week"),expected:$t("About five failures"),happened:$t("Eleven, most of them missing context"),learned:$t("Context beats a bigger model")}];
  m.profile=$t("Me: agile coach for eleven years at a mid-size software company. I coach four teams.\nHistory: developer, then Scrum Master, then coach.\nGoal: an Engineering Enabler role inside my company within a year.\nStrengths: running workshops, reading team data, getting people to try new things.\nGaps: I write little code. I have not shipped an agent to real users yet.\nTime: about four hours a week, mostly early mornings.");m.why="risk";m.little={5:$t("It kept me honest about who used the build. I also watched two conference talks outside the kit."),6:$t("The three things at the top of Today. Outside it, I read the Claude Code docs.")};m.play={seen:[],q:{1:true,2:true,3:true,5:true},nd:{},hide:false};
  const g=blankGrowth(),base={C1:1,C2:0,C3:1,C4:0,C5:1,C6:2,C7:1,C8:0},now={C1:2,C2:2,C3:2,C4:1,C5:2,C6:3,C7:2,C8:1};
  COMPETENCIES.forEach(c=>{g.levels[c.id]={l:now[c.id]||1,ev:$t("See your experiments in Experiments."),rv:now[c.id]>=3?"Marta":""};});
  g.snaps=[{d:day(1),label:$t("Baseline"),levels:base},{d:day(4),label:$t("Checkpoint week 4"),levels:{C1:2,C2:1,C3:1,C4:0,C5:2,C6:2,C7:1,C8:0}}];
  g.ledger=[{title:$t("Flow snapshot: cycle time from Jira, every Monday"),url:"https://example.com/demo/flow-snapshot",used:$t("Two engineers read it every Monday"),rv:"Marta",comp:"C1",date:day(4),team:"",so:"",sod:"",sos:"",sou:"",part:"1"},
    {title:$t("Failure log agent: sorts agent errors by cause"),url:"https://example.com/demo/failure-log",used:"",rv:"Leo",comp:"C2",date:day(6),team:"",so:"",sod:"",sos:"",sou:"",part:"1"},
    {title:$t("Draft of the Rovo twin"),url:"",used:"",rv:"",comp:"C7",date:day(7),team:"",so:"",sod:"",sos:"",sou:"",part:"1"}];
  g.users=[{who:"Nico",build:$t("Flow snapshot"),did:$t("Ran it on his team's board"),hit:$t("The weekly chart"),again:$t("Yes, every Monday"),before:$t("A spreadsheet he updated by hand on Fridays"),date:day(4),team:""},
    {who:"Ana",build:$t("Flow snapshot"),did:$t("Used it in a retro"),hit:$t("Spotted a blocked story"),again:"",date:day(5),team:""}];
  g.reviewers=[{role:$t("Staff or senior engineer"),name:"Marta",last:$t("Flow snapshot"),date:day(4)},{role:$t("Engineering manager or leader"),name:"Pablo",last:$t("Failure log agent"),date:day(6)},{role:$t("Builder peer"),name:"Leo",last:$t("Failure log agent"),date:day(6)}];
  g.convos=[1,2,3,4,5,6].map(i=>({who:["Rosa","Iván","Lucía","Tomás","Carla","Diego"][i-1],role:["Platform or DevEx engineer","Engineering manager or leader","Enablement or L&D lead","Staff or senior engineer","Product manager","Platform or DevEx engineer"][i-1],date:day(i+1),kind:(i===2||i===6)?CONVO_KINDS[1]:CONVO_KINDS[0],nextd:i===2?iso(addDays(demoMonday(),3)):"",learned:[$t("Teams trust numbers they can check themselves."),$t("Managers want one metric, not ten."),$t("Enablement works best inside real work."),$t("Read the diff before you praise the agent."),$t("Start from the decision the data should change."),$t("Measure friction, not only speed.")][i-1],next:""}));
  g.outcomes=[{text:$t("Get my teams using agents without slowing releases"),who:"Iván",imp:"5",sat:"2"},{text:$t("Know what we spend on AI and what it buys"),who:"Diego",imp:"4",sat:"1"},{text:$t("Keep code review from becoming the bottleneck"),who:"Iván",imp:"4",sat:"3"}];
  g.li=[{date:day(2),post:$t("What I learned writing my first spec for an agent"),lang:"EN",imp:"420",target:"",convos:"1"},{date:day(5),post:$t("Cycle time from Jira in 40 lines"),lang:"ES",imp:"610",target:"",convos:"2"}];
  g.teams=[{name:$t("Payments team"),who:"Nico",how:$t("Weekly flow review"),stage:"Talking",part:"1",agreed:"",owner:"",handover:"",gone:"",closed:"",run30:""}];
  g.wo=[{what:$t("Nico ran the flow review without me"),kind:"Someone using it without me",who:"Nico",date:day(6),link:""}];
  g.certs=[{name:"Rovo Fundamentals certificate",status:"Passed",exam:day(3),passed:day(3),link:"",comp:"C7",show:"Yes"},{name:"GitHub Copilot certification (GH-300)",status:"Studying",exam:iso(addDays(demoMonday(),25)),passed:"",link:"",comp:"C1",show:"Yes"}];
  g.piece={what:$t("The failure log agent"),judge:"Marta",pass:$t("It finds the cause of 8 of 10 failures"),plain:$t("It tells you why the agent got it wrong.")};
  const ch=blankChange(),sc=[{A:3,D:4,K:2,B:1,R:2},{A:4,D:4,K:3,B:2,R:2}];
  ADKAR.forEach(a=>{ch.adkar[a.k]={s:sc[1][a.k]||2,e:""};});ch.scans=[{d:day(1),scores:sc[0]},{d:day(5),scores:sc[1]}];
  const rc=blankRecall();CARDS.slice(0,30).forEach((c,i)=>{rc.prog[c[0]]={s:1+(i%4),d:iso(addDays(demoMonday(),(i%6)-2)),n:1+(i%3)};});
  ch.ik_love=$t("Helping a team see its own work clearly, and watching it decide something better.");ch.ik_good=$t("Running workshops, reading team data, getting people to try new things.");
  ch.ik_need=$t("Engineering leaders need teams to get value from AI without slowing releases.");ch.ik_paid=$t("Enablement that shows results in numbers a finance lead accepts.");
  ch.ik_mid=$t("An AI enablement lead who helps teams build and measure their own tools.");
  m.mgr="backs";m.jobst={1:$t("When engineering leaders need teams to use agents without slowing releases, they come to me because two engineers already use my flow snapshot every week.")};
  ch.kata=m.kata;ch.kataEdited=true;ch.jobst=m.jobst;ch.side={}; /* v111: these live in the shared Change store */
  return{main:m,growth:g,change:ch,recall:rc};}
/* v76: three demos, one for each kind of viewer. "start" is week 1, for someone thinking of starting.
   "mid" is week 7, the everyday view. "done" is week 12, for a leader who wants the finished result. */
const DEMO_KINDS=[["start",$t("Week 1: just starting"),1],["mid",$t("Week 7: in the middle"),7],["done",$t("Week 12: Part 1 finished"),12]];
function demoKind(){const k=LS.get("rs2.demoKind");return DEMO_KINDS.some(x=>x[0]===k)?k:"mid";}
/* v113: a reinvention whose pack has a "demo" block (cards 2 and 3) builds its sample coach from that block, one kind (week 7).
   Card 1 keeps the hand-built sample above. */
function demoBuildPack(W){
  const P=PACK.demo,c=P.coach,w1=addDays(demoMonday(),-(W-1)*7),sd=iso(w1),day=n=>iso(addDays(w1,(n-1)*7+4));
  const m=blankMain();const tk=m.tracks[GOAL]=blankTrack();m.startDate=sd;m.startPicked=true;m.commitment="light";m.kataEdited=true;m.why="risk";m.mgr="backs";
  const lv=loopFor("light");
  for(let n=0;n<=W;n++){const w=weekOf(n);if(!w)continue;const ck={};
    w.target.forEach((_,i)=>{if(n<W||i===0)if(!(n===5&&i===w.target.length-1))ck["t"+i]=true;});
    if(n<W){ck.build=true;ck.field=n!==4;ck.publish=n!==3&&n!==5;if(w.checkpoint)ck.demo=true;}
    tk.checks2[n]=ck;
    if(n>=1){const h={};lv.forEach(L=>{h[L[0]]=n===W?Math.round(L[2]*0.4*4)/4:(n===5?L[3]:L[2]);});tk.hours[n]=h;}
    if(n<W)w.learn.forEach(l=>{if(!isOpt(l[1]))m.done[l[0]]=true;});}
  tk.mvw=W>5?{5:true}:{};
  const K=c.kata;
  m.kata.target=K.target;m.kata.current=K.current;m.kata.obstacles=K.obstacles;m.kata.step=K.step;m.kata.expect=K.expect;
  m.kata.log=K.log.map(x=>({d:day(x.d),step:x.step,expect:x.expect,result:x.result,learned:x.learned}));
  m.profile=c.profile;m.jobst={1:c.jobst};m.little={5:c.little5,6:c.little6};
  m.play={seen:[],q:{1:true,2:true,3:true,5:true},nd:{},hide:false};
  const g=blankGrowth(),ids=COMPETENCIES.map(x=>x.id),lvl=arr=>{const o={};ids.forEach((id,i)=>{o[id]=arr[i]||0;});return o;};
  COMPETENCIES.forEach((cp,i)=>{g.levels[cp.id]={l:c.levels[i]||0,ev:$t("See your experiments in Experiments."),rv:(c.levels[i]||0)>=3?c.reviewers[0].name:""};});
  g.snaps=[{d:day(1),label:$t("Baseline"),levels:lvl(c.base)},{d:day(4),label:$t("Checkpoint week 4"),levels:lvl(c.snap4)}];
  g.ledger=c.ledger.map(x=>({title:x.title,url:x.url,used:x.used,rv:x.rv,comp:x.comp,date:day(x.wk),team:"",so:"",sod:"",sos:"",sou:"",part:x.part}));
  g.users=c.users.map(x=>({who:x.who,build:x.build,did:x.did,hit:x.hit,again:x.again,before:x.before,date:day(x.wk),team:""}));
  g.reviewers=c.reviewers.map(x=>({role:x.role,name:x.name,last:x.last,date:day(x.wk)}));
  g.convos=c.convos.map(x=>({who:x[0],role:x[1],date:day(x[2]),kind:CONVO_KINDS[x[3]],nextd:"",learned:x[4],next:""}));
  g.outcomes=c.outcomes.map(x=>({text:x.text,who:x.who,imp:x.imp,sat:x.sat}));
  g.li=c.li.map(x=>({date:day(x.wk),post:x.post,lang:x.lang,imp:x.imp,target:x.target,convos:x.convos}));
  g.teams=c.teams.map(x=>Object.assign({},x));
  g.wo=c.wo.map(x=>({what:x.what,kind:x.kind,who:x.who,date:day(x.wk),link:x.link}));
  g.certs=c.certs.map(x=>Object.assign({},x));
  g.piece=Object.assign({},c.piece);
  const ch=blankChange(),sc=c.scans;
  ADKAR.forEach(a=>{ch.adkar[a.k]={s:sc[1][a.k]||2,e:""};});ch.scans=[{d:day(1),scores:sc[0]},{d:day(5),scores:sc[1]}];
  const rc=blankRecall();CARDS.slice(0,30).forEach((cd,i)=>{rc.prog[cd[0]]={s:1+(i%4),d:iso(addDays(demoMonday(),(i%6)-2)),n:1+(i%3)};});
  const I=c.ikigai;ch.ik_love=I.love;ch.ik_good=I.good;ch.ik_need=I.need;ch.ik_paid=I.paid;ch.ik_mid=I.mid;
  ch.kata=m.kata;ch.kataEdited=true;ch.jobst=m.jobst;ch.side={};
  return{main:m,growth:g,change:ch,recall:rc};}
function demoBuildKind(){const k=demoKind(),W=(DEMO_KINDS.find(x=>x[0]===k)||[])[2]||7;if(PACK.demo)return demoBuildPack(W);const D=demoBuild(W),g=D.growth;
  if(k==="start"){COMPETENCIES.forEach(c=>{g.levels[c.id]={l:c.id==="C6"?1:0,ev:"",rv:""};});g.snaps=g.snaps.slice(0,1);g.snaps[0].levels={C1:0,C2:0,C3:0,C4:0,C5:0,C6:1,C7:0,C8:0};
    g.ledger=[];g.users=[];g.wo=[];g.teams=[];g.li=[];g.outcomes=[];g.certs=g.certs.slice(1);g.reviewers=g.reviewers.slice(0,1);g.convos=g.convos.slice(0,1).map(c=>Object.assign(c,{nextd:""}));
    g.piece={what:"",judge:"",pass:"",plain:""};D.main.kata.log=[];D.main.exps=[];D.change.scans=D.change.scans.slice(0,1);}
  if(k==="done"){COMPETENCIES.forEach(c=>{g.levels[c.id]={l:c.target,ev:$t("See your experiments in Experiments."),rv:c.target>=3?"Marta":""};});
    g.snaps.push({d:iso(addDays(demoMonday(),-24)),label:$t("Checkpoint week 8"),levels:{C1:2,C2:2,C3:2,C4:1,C5:2,C6:3,C7:2,C8:1}});
    g.ledger[2]=Object.assign({},g.ledger[2],{title:$t("Rovo twin of the failure log agent"),url:"https://example.com/demo/rovo-twin",used:$t("The platform team uses it in triage"),rv:"Marta"});
    g.users=g.users.concat([{who:"Leo",build:$t("Failure log agent"),did:$t("Sorted a week of agent errors"),hit:$t("Missing context"),again:$t("Yes, after each release"),before:$t("Reading logs by hand"),date:iso(addDays(demoMonday(),-10)),team:""},{who:"Sara",build:$t("Rovo twin"),did:$t("Used it in triage"),hit:$t("Too many tools at first"),again:$t("Yes, daily"),before:$t("A shared triage doc"),date:iso(addDays(demoMonday(),-4)),team:""}]);
    [["Pedro","Staff or senior engineer"],["Julia","Engineering manager or leader"]].forEach((x,i)=>g.convos.push({who:x[0],role:x[1],date:iso(addDays(demoMonday(),-14+i*7)),kind:CONVO_KINDS[0],nextd:"",learned:$t("They would use it if it saves one meeting a week."),next:""}));}
  return D;}

function demoApply(){
  if(demoOn()){
    if(!demoReal){demoReal={};DEMO_STORES.forEach(k=>{demoReal[k]=S[k].data;});demoSet=demoBuildKind();}
    DEMO_STORES.forEach(k=>{if(S[k].data!==demoSet[k]){demoReal[k]=S[k].data;S[k].data=demoSet[k];}});
  }else if(demoReal){DEMO_STORES.forEach(k=>{if(S[k].data===demoSet[k])S[k].data=demoReal[k];});demoReal=null;demoSet=null;}
  demoBanner();}
/* v74: the demo tells one story in five stops, result first (advice from coaches who showed the kit to others).
   The bar says what to notice on each tab. Back and Next move between stops; after the last one you explore freely.
   A link ending in #demo opens the kit straight into the demo, at the first stop. */
const DEMO_TOUR=PACK.demo?PACK.demo.tour.map(x=>[x[0],x[1]?$t(x[1]):""]):[
 ["proof",""],
 ["today",$t("Monday morning. One focus, the hours planned for the week, and what is due.")],
 ["path",$t("The plan. Twelve weeks per part. Each week has one core target, and the rest is optional.")],
 ["skills",$t("Eight skills from level 1 to 5. Each level above 1 links to real work.")]];
let demoStep=0;
function demoSay(i){if(i>0)return DEMO_TOUR[i][1];if(PACK.demo){const pk=demoKind();return pk==="mid"?$t(PACK.demo.say):pk==="start"?$t("Start with the result, even on day one. A sample coach in week 1: a baseline, one reviewer named, and nothing to show yet. That is normal."):$t("Start with the result. A sample coach at the end of Part 1: the records, the reviewers and the first evaluations are in place.");}const k=demoKind();
  return k==="start"?$t("Start with the result, even on day one. A sample coach in week 1: a baseline, one reviewer named, and nothing to show yet. That is normal.")
   :k==="done"?$t("Start with the result. A sample coach at the end of Part 1: three builds, four real users, named reviewers and skills at target. This is what a skeptic sees.")
   :$t("Start with the result. A sample coach, seven weeks into Part 1: two builds, two real users and named reviewers. This is what a skeptic sees.");}
function demoReset(){if(demoReal){DEMO_STORES.forEach(k=>{if(S[k].data===demoSet[k])S[k].data=demoReal[k];});}demoReal=null;demoSet=null;}
function demoGo(i){demoStep=Math.max(0,Math.min(DEMO_TOUR.length,i));if(demoStep<DEMO_TOUR.length)setTab(DEMO_TOUR[demoStep][0]);demoBanner();}
function demoBanner(){let b=$("#demo-bar");const on=demoOn();
  if(!on){if(b)b.hidden=true;return;}
  if(!b){b=document.createElement("div");b.id="demo-bar";b.className="demo-bar";b.setAttribute("role","status");const t=$(".tabbar");t.parentNode.insertBefore(b,t.nextSibling);}
  const n=DEMO_TOUR.length,st=DEMO_TOUR[demoStep];
  b.innerHTML='<span class="demo-tag">'+$t("Demo")+'</span>'
   +(st?'<span class="demo-step">'+$f("{i} of {n}",{i:demoStep+1,n:n})+'</span><span class="demo-say">'+demoSay(demoStep)+"</span>"
       :'<span class="demo-say">'+$t("That is the tour. Open any tab: everything shows the sample coach. Nothing you change is saved.")+"</span>")
   +'<span class="demo-nav">'+(demoStep>0?'<button class="link-btn" type="button" data-demo-step="'+(demoStep-1)+'">'+$t("Back")+"</button>":"")
   +(st?'<button class="btn sm" type="button" data-demo-step="'+(demoStep+1)+'">'+(demoStep===n-1?$t("Finish"):$t("Next"))+"</button>":"")
   +'<button class="link-btn" type="button" data-demo-off="1">'+$t("Exit demo")+"</button></span>";
  b.hidden=false;}
/* while demo mode is on: nothing is saved, the cohort row is left alone, and saved data arriving from elsewhere is kept aside */
{DEMO_STORES.forEach(k=>{const st=S[k],o=st.save;st.save=function(){if(demoOn()&&demoSet&&st.data===demoSet[k])return;return o.apply(st,arguments);};});
 beforeRender.add(demoApply);beforeTop.add(()=>{if(demoOn())demoApply();});}
document.addEventListener("click",e=>{const s=e.target.closest("[data-demo-step]");if(s){demoGo(+s.dataset.demoStep);}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-demo-off]");if(!b)return;LS.set("rs2.demo","");recompute();demoApply();renderAll();});
if(location.hash==="#demo"&&FEAT.demo){LS.set("rs2.demo","1");window.__demoLink=true;}
demoApply();
