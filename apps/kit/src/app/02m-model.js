/* ================= model =================
   v110: questions the views ask about the saved data. No markup and no drawing here, so any view can use them
   without depending on another view. */
/* v39: the next part starts the Monday after the one prep week that follows a part, never in the past.
   270101: with three days from today, at least one day from Monday to Friday is left for that prep hour. */
function suggestStart(p){const a=mondayOnOrAfter(addDays(partEnd(p),8)),b=mondayOnOrAfter(addDays(new Date(),3));return a<b?b:a;}
/* checked dates (v21): the date an item entered the library, or a later re-check from the daily job */
const MY=new Intl.DateTimeFormat(KIT_LOCALE,{month:"short",year:"numeric"}),STALE_DAYS=183;
function ckOf(r){const c=checks[r.id];return(c&&c.ck>(r.ck||""))?c.ck:(r.ck||"");}
function staleRes(r){const d=ckOf(r);return!!d&&daysSince(d)>STALE_DAYS;}
function changedRes(r){const c=checks[r.id];return(c&&!c.ok)?(c.note||$t("Something in it has changed since it was added.")):"";}
function certEvents(today,soon){return pa(S.growth.data.certs).filter(c=>c.status==="Booked"&&/^\d{4}-\d\d-\d\d$/.test(c.exam||"")&&c.exam>=today&&c.exam<=soon).map(c=>({d:c.exam,e:c.exam,t:$f("Exam: {name}",{name:c.name}),id:""}));}
function certsPassed(){return pa(S.growth.data.certs).filter(c=>c.status==="Passed"&&(c.name||"").trim());}
/* v62 */
function convoMissing(p){const G=S.growth.data,have=new Set(G.convos.filter(c=>(c.who||"").trim()).map(c=>(c.role||"").trim().toLowerCase()));return CONVO_MIX[p-1].r.filter(r=>!have.has(r.toLowerCase()));}
function convoDue(){const G=S.growth.data,lim=iso(addDays(new Date(),7));return G.convos.filter(c=>(c.who||"").trim()&&c.nextd&&c.nextd<=lim).sort((a,b)=>a.nextd<b.nextd?-1:1);}
function ledgerRows(){return S.growth.data.ledger.filter(r=>(r.title||"").trim());}
function hasLink(r){return /^https?:\/\/\S/i.test((r.url||"").trim());}
/* v138 (backlog 34): who can see an artifact. A public or cohort-only row needs a link. A row sent privately to three
   named people needs their replies instead (the names stay out of the pack). */
const SEE_OPTS=["Public link","Cohort only","Three people, privately"];
function privateThree(r){return r.see===SEE_OPTS[2];}
function shownOk(r){return privateThree(r)?!!(r.replies||"").trim():hasLink(r);}
/* v138 (backlog 33): bring your own build. A week's build can name the tool built instead. The evidence bar holds
   when this part has a ledger row that shownOk. */
function ownBuildOf(n){return str(po(M().ownBuild)[n]||"",300).trim();}
function ownBarHolds(){return ledgerRows().some(r=>(r.part||"1")===String(curPart())&&shownOk(r));}
/* teams, sign-offs and what others did without you (v21) */
/* v217: solo only. The teams list and team scores are gone. An old ledger row from a team's work with no sign-off is still held back from the pack. */
function isTeam(r){return!!(r.team||"").trim();}
function signed(r){return!!(r.so||"").trim();}
function partRows(p){return ledgerRows().filter(r=>(r.part||"1")===String(p));}
function teamsOf(p){return[];}
function engaged(t){return t.stage==="Invited"||t.stage==="Closed out";}
function closedOut(t){return!!((t.owner||"").trim()&&(t.handover||"").trim()&&(t.gone||"").trim()&&(t.closed||"").trim());}
function woOf(k){return pa(S.growth.data.wo).filter(w=>(w.what||"").trim()&&(k==null||(w.kind==="A team using it without me"?WO_KINDS[1]:w.kind)===k));}
/* each part is scored on its own evidence: Part 1 on what you built and who used it,
   Part 2 on what was used and reviewed, Part 3 on what other people did without you (v216: solo only) */
function proofScore(){
  const G=S.growth.data,p=curPart();
  const users=G.users.filter(u=>(u.who||"").trim());
  const claimed=COMPETENCIES.filter(c=>G.levels[c.id].l>0);
  const conv={v:G.convos.filter(c=>(c.who||"").trim()).length,d:CONVO_TARGET*p,lab:$t("conversations with people already in the role")};
  const lv={v:claimed.filter(c=>(G.levels[c.id].ev||"").trim()).length,d:claimed.length,lab:$t("skill levels backed by evidence")};
  if(p===1){const L=ledgerRows(),posts=G.li.filter(x=>(x.post||"").trim());
    return[
     {v:L.filter(r=>(r.used||"").trim()).length,d:L.length,lab:$t("artifacts used by someone who is not you")},
     {v:L.filter(r=>(r.rv||"").trim()).length,d:L.length,lab:$t("artifacts reviewed by a named person")},
     conv,
     {v:users.filter(u=>(u.hit||"").trim()).length,d:users.length,lab:$t("first users who told you what they hit")},
     {v:users.filter(u=>(u.again||"").trim()).length,d:users.length,lab:$t("first users who came back on their own")},
     {v:posts.filter(x=>(x.imp||"").trim()).length,d:posts.length,lab:$t("posts judged at day 7")},
     lv];}
  const L=partRows(p);
  
  
  if(p===2)return[
   {v:L.filter(r=>(r.used||"").trim()).length,d:L.length,lab:$t("Part 2 artifacts used by someone who is not you")},
   {v:L.filter(r=>(r.rv||"").trim()).length,d:L.length,lab:$t("Part 2 artifacts reviewed by a named person")},
   {v:users.filter(u=>(u.again||"").trim()).length,d:users.length,lab:$t("first users who came back on their own")},
   conv,lv];
  return[
   {v:woOf(WO_KINDS[0]).length,d:3,lab:$t("sessions someone else ran without you")},
   {v:woOf(WO_KINDS[1]).length,d:3,lab:$t("people using what you built without you")},
   {v:woOf(WO_KINDS[2]).length,d:2,lab:$t("decisions that changed because of the work")},
   conv,lv];
}
/* v27: "0 / 1 artifacts" read wrong; the label follows the denominator */
function proofFlags(){
  const G=S.growth.data,L=ledgerRows(),P=G.piece,n=curWeek().n,out=[];
  const posts=G.li.filter(p=>(p.post||"").trim()).length;
  if(L.length&&(n>=4||curWeek().after||curPart()>1)&&!L.some(r=>(r.used||"").trim()))out.push([$t("Nothing on the wall has a second user. A thing only you have run is a demo, not a result yet."),"field"]);
  /* v26: Proof says the link can wait, so a new item gets a week before it counts as missing one */
  const nolink=L.filter(r=>!shownOk(r)&&daysSince(r.date)>=7).length;
  if(nolink)out.push([nolink+(nolink===1?$t(" artifact has no link. If a stranger cannot open it, it does not count."):$t(" artifacts have no link. If a stranger cannot open it, it does not count.")),"field"]);
  if(L.length&&posts>=L.length+3)out.push([$t("You published ")+posts+$t(" times and shipped ")+L.length+$t(" artifact")+(L.length===1?"":"s")+$t(". You are posting more than you are building."),"field"]);
  const noev=COMPETENCIES.filter(c=>G.levels[c.id].l>0&&!(G.levels[c.id].ev||"").trim()).map(c=>c.id);
  if(noev.length)out.push([$t("Levels claimed with no evidence link: ")+noev.join(", ")+".","skills"]);
  const norv=COMPETENCIES.filter(c=>G.levels[c.id].l>=3&&!(G.levels[c.id].rv||"").trim()).map(c=>c.id);
  if(norv.length)out.push([$t("Level 4 or higher with no named reviewer: ")+norv.join(", ")+$t(". Level 4 is a claim about what someone else saw."),"skills"]);
  let cons=0,prac=0;Object.keys(TRK().hours).forEach(w=>{const h=po(TRK().hours[w]);cons+=+h.consume||0;prac+=+h.practice||0;});
  if(cons>prac)out.push([$t("You logged ")+fmtH(cons)+$t(" of consuming but only ")+fmtH(prac)+$t(" of practising. Reading is the comfortable way to fail."),"today"]);
  /* v28: in Part 2 this counted Part 1's weeks as well, so a finished part kept raising the flag */
  let blank=0;const cwk=curWeek(),last=cwk.n===0?0:(cwk.after?cwk.n:cwk.n-1);
  for(let i=cwk.n===0?1:partFirst(cwk.part||1);i<=last;i++){const c=TRK().checks2[i];if(!c||!Object.keys(c).length)continue;
    const r=weekRange(i),a=iso(r[0]),b=iso(r[1]);
    if(!L.some(x=>{const d=(x.date||"").trim();return d>=a&&d<=b;}))blank++;}
  if(blank)out.push([blank+$t(" past week")+(blank===1?"":"s")+$t(" with boxes ticked and nothing dated on the wall. Ticks are self-reported. Artifacts are not."),"path"]);
  for(let i=2;i<=36;i++)if(partOf(i)===partOf(i-1)&&TRK().mvw[i]&&TRK().mvw[i-1]){out.push([$t("Two minimum weeks in a row (weeks ")+localOf(i-1)+$t(" and ")+localOf(i)+(partOf(i)>1?$t(" of Part ")+partOf(i):"")+$t("). Plan again with the advisory board and cut the scope. Do not try to catch up."),"today"]);break;}
  const named=G.users.filter(u=>(u.who||"").trim());
  if(n>=2&&!named.length)out.push([$t("No first users are named. Finding two people who will run what you build is week-2 work. You do not need permission from anyone to do it."),"field"]);
  if(n>=5&&named.length&&!named.some(u=>(u.hit||"").trim()))out.push([$t("First users are named, but none of them has told you what got in the way. Either they have not run it, or you have not asked."),"field"]);
  if(n>=9&&named.length&&!named.some(u=>(u.again||"").trim()))out.push([$t("Nobody has come back to a build on their own yet. A first run shows curiosity. A second run that nobody asked for is the evidence."),"field"]);
  const rv=G.reviewers.filter(r=>(r.name||"").trim());
  if(n>=4&&rv.length&&!rv.some(r=>(r.last||"").trim()))out.push([$t("Reviewers are named but none has reviewed an artifact yet. A named reviewer who has seen nothing is not evidence."),"field"]);
  if(n>=2&&!(P.what||"").trim())out.push([$t("The piece is unnamed. Decide which single artifact week 12 is judged on, and who judges it."),"proof"]);
  const cw2=curWeek();
  const unsigned=L.filter(r=>isTeam(r)&&!signed(r)).length;
  if(unsigned)out.push([unsigned+$t(" item")+(unsigned===1?"":"s")+$t(" from a team's work ")+(unsigned===1?"has":"have")+$t(" no written sign-off, so ")+(unsigned===1?$t("it stays"):$t("they stay"))+$t(" out of the evidence pack."),"field"]);
  if(cw2.part===3&&(cw2.local>=8||cw2.after)&&!woOf().length)out.push([$t("Nothing is logged that someone did without you. In Part 3 that is most of what you have to show."),"field"]);
  return out;
}
/* v76: ikigai. Four questions about the person, and where they meet. It tests whether the target role fits you,
   not only whether you can reach it. Once at the start, then again at the end of each part. */
const IKIGAI=[["ik_love",$t("What I love doing"),$t("For example: helping a team see its own work clearly")],
 ["ik_good",$t("What I am good at"),$t("For example: running workshops, reading team data")],
 ["ik_need",$t("What teams and leaders need"),$t("For example: getting value from AI without slowing releases")],
 ["ik_paid",$t("What organisations pay for"),$t("For example: enablement that shows results in numbers")]];
function ikigaiFilled(C){C=C||S.change.data;return IKIGAI.filter(x=>(C[x[0]]||"").trim()).length;}
const LADDER=[0,1,3,7,16,35,90];
/* v65: the daily Recall limits follow the weekly commitment. A coach on four hours a week gets a shorter session. */
function capRev(){const c=M().commitment;return c==="minimum"?4:(c==="medium"?9:6);}
function capNew(){const c=M().commitment;return c==="minimum"?1:(c==="medium"?3:2);}
function allCards(){return CARDS.map(c=>({id:c[0],tag:c[1],q:c[2],a:c[3],src:c[4]})).concat(S.recall.data.custom.map(c=>Object.assign({},c)));}
function dayState(){const R=S.recall.data,t=isoToday();if(R.day.date!==t)R.day={date:t,rev:0,nw:0};return R.day;}
function recallQueue(peek){
  const R=S.recall.data,t=isoToday(),day=R.day.date===t?R.day:{rev:0,nw:0},cards=allCards();
  const due=cards.filter(c=>R.prog[c.id]&&R.prog[c.id].d<=t).sort((a,b)=>R.prog[a.id].d<R.prog[b.id].d?-1:1).slice(0,Math.max(0,capRev()-day.rev));
  const fresh=cards.filter(c=>!R.prog[c.id]);
  const seen={},mixed=[];fresh.forEach(c=>{seen[c.tag]=(seen[c.tag]||0)+1;c._o=seen[c.tag];});fresh.sort((a,b)=>a._o-b._o);
  fresh.slice(0,Math.max(0,capNew()-day.nw)).forEach(c=>mixed.push(c));
  return due.concat(mixed);
}
/* Required reading fits the commitment's Consume minutes: the week's core read first, then
   the other assigned items in order, each only if it still fits. The rest is "if there is time". */
function readPlan(w){
  const L=loopFor(M().commitment).find(x=>x[0]==="consume"),budget=Math.round((L?L[2]:1.5)*60);
  const list=w.learn.filter(l=>!isOpt(l[1])).map(l=>l[0]);
  const order=(w.cr&&list.indexOf(w.cr)>=0)?[w.cr].concat(list.filter(x=>x!==w.cr)):list;
  /* v138 (ideas 49, 50): a core read longer than the whole budget counts as one slice of about the budget
     this week (it spans several weeks), and no week asks for more than three required items. */
  const req={},over={},slice={};let used=0,nreq=0,test=0;
  /* 261025 (coach panel C3, A4): a week's own slice (crs) is named on Today as on Path, and a test (cert) is never sliced:
     it takes its whole length in one session. */
  order.forEach(id=>{let m=(id===w.cr&&w.crs)?w.crs.m:(RES_MIN[id]||0);const r=findRes(id),cert=!!(r&&r.f==="cert");
    if(id===w.cr&&w.crs)slice[id]=$f("Read this part: {sec} (about {m} minutes)",{sec:w.crs.sec,m:w.crs.m});
    if(id===w.cr&&cert)test=m;
    if(id===w.cr&&m>budget&&!cert){if(!slice[id])slice[id]=budget;m=budget;}
    if(nreq<3&&(id===w.cr||used+m<=budget)){req[id]=1;used+=m;nreq++;}else over[id]=1;});
  return{req:req,over:over,slice:slice,used:used,budget:budget,test:test};
}
/* v69: at Minimum and Intermediate, the main post is due every two weeks (odd local weeks); in the other weeks
   it is optional and not counted. At Minimum, checkpoints ask ten questions from memory instead of twenty. */
function pubDue(n){if(M().commitment==="medium"||n===0||isExtra(n))return true;return localOf(n)%2===1;}
/* v186: a week counts only what the coach sees and can tick without opening See more: the core target (every target
   when a week has no core), Build (also on Today's focus card), the core read and the checkpoint demo. Publish, Talk and
   the other reads sit under See more, so they do not count. */
/* the dates of a part went by and most of its weeks have no tick, so the part is over and not done */
function weeksDone(p){return WEEKS.filter(w=>partOf(w.n)===p&&weekStats(w).done).length;}
function fewDone(cw){return cw.after&&!partStart(cw.part+1)&&weeksDone(cw.part)<6;}
/* the same, after the last check-in, which was due 90 days after the end */
function lapsed(cw){return fewDone(cw)&&daysSince(iso(partEnd(cw.part)))>90;}
function weekStats(w){
  const c=TRK().checks2[w.n]||{},hasCore=w.c!=null&&w.target[w.c]!=null;
  let total=0,done=0;
  (hasCore?[w.c]:w.target.map((_,i)=>i)).forEach(i=>{total++;if(c["t"+i])done++;});
  total++;if(c.build)done++;
  if(w.cr&&w.learn.some(l=>l[0]===w.cr)){total++;if(M().done[w.cr])done++;}
  if(w.checkpoint){total++;if(c.demo)done++;}
  return{done:done,total:total,pct:Math.round(done/total*100),core:hasCore&&!!c["t"+w.c]};
}
/* v171 (WD C1b): a card's core target for a week, read from that card's own pack and track. Used by the weekday strip on Today;
   the open card keeps using weekStats. Nothing here is scored: a tick is a fact the coach logged. */
const PACK_OF={ai:AIPACK,atl:ATL,fdpm:FDPM,safety:SAFETY,aen:AENPACK};
/* 261025 (coach panel F1): each card keeps its own main store (rs2.main for ai, rs2.<card>-main for the others, as in
   makeStore), so another card's track is read from that store. Read only: nothing here writes it. A broken or missing
   store reads as an empty track, and an old copy kept in this card's store is the fallback. */
function trackOf(g){if(g===GOAL)return TRK();
  let t=null;try{const j=LS.get("rs2."+(g==="ai"?"main":g+"-main"));if(j)t=normTracks(po(JSON.parse(j)).tracks)[g]||null;}catch(e){t=null;}
  return t||(M().tracks||{})[g]||{};}
function coreDoneFor(g,n){const pk=PACK_OF[g],w=pk&&pk.weeks[n-1];if(!w||w.c==null)return false;
  const t=trackOf(g);return !!(t&&t.checks2&&t.checks2[n]&&t.checks2[n]["t"+w.c]);}
/* v173 (WD, reports per card): one card's own weeks, read from its own pack and track. Counts only; nothing here is graded. */
function cardWeeksFor(g){const pk=PACK_OF[g],t=trackOf(g),cs=po(t.checks2),hs=po(t.hours);
  return pk?pk.weeks.map((w,i)=>{const n=i+1,c=po(cs[n]),hh=po(hs[n]);
    return{n:n,p:partOf(n),core:w.c!=null,hit:w.c!=null&&!!c["t"+w.c],dn:w.target.filter((_,k)=>c["t"+k]).length,tgt:w.target.length,
      hrs:Math.round(Object.values(hh).reduce((a,v)=>a+(+v||0),0)*100)/100};}):[];}
/* a card's part, for the reports: weeks it has any ticks or hours in ("started"), and the core targets hit among them */
function cardSumFor(g,p){const W=cardWeeksFor(g).filter(x=>x.p===p),st=W.filter(x=>x.dn||x.hrs>0),core=st.filter(x=>x.core);
  return{started:st.length,core:core.length,hit:core.filter(x=>x.hit).length,hrs:Math.round(W.reduce((a,x)=>a+x.hrs,0)*10)/10,dn:W.reduce((a,x)=>a+x.dn,0)};}
/* v174 (C2, per track): the flags that read one card's own weeks, in the same words as proofFlags. Counts only; nothing is graded. */
function cardFlagsFor(g){const t=trackOf(g),hs=po(t.hours),mv=po(t.mvw),out=[];
  let cons=0,prac=0;Object.keys(hs).forEach(w=>{const h=po(hs[w]);cons+=+h.consume||0;prac+=+h.practice||0;});
  if(cons>prac)out.push("consume");
  let twice=0;for(let i=2;i<=36;i++)if(partOf(i)===partOf(i-1)&&mv[i]&&mv[i-1])twice++;
  if(twice)out.push("minweeks");
  return out;}
/* v160: the experiment log. Counts only; nothing here is graded. */
function expsTotal(){return (M().exps||[]).length;}
function expsThisWeek(){const cw=curWeek();if(!cw.n)return 0;const r=weekRange(cw.n),a=iso(r[0]),b=iso(r[1]);return (M().exps||[]).filter(x=>x.date>=a&&x.date<=b).length;}
