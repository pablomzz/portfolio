/* ================= cohort, forum and stamps: data =================
   v110: the shared state and the questions about it (who I am, my row, asks, unread posts, stamps earned),
   with no drawing, so Today, Path and the header can use them without depending on the Cohort or Forum views. */
/* Concurrency model: every viewer writes ONE document, cohort/<their id>, and nothing else.
   Platform rules (db.rules on publish) enforce it. A claim on somebody else's ask therefore
   lives in the claimant's own row, not the owner's, so no write can ever erase another
   person's data. Two people claiming the same ask both succeed; every client then resolves
   the winner identically — earliest timestamp, then lowest id. */
let dbOff=false,cohortCol=null,cohortSnap=[],cohortRows=[],meId=null,userApi=null,kitDb=null,mineLocal=null;
const ASKKIND={review:$t("Review an artifact"),run:$t("Run my build for 20 minutes"),talk:$t("Be one of my four conversations"),teach:$t("Let me teach you what I just learned")};
const MAXASK=6,QUIET=14,PAIR_EPOCH="2026-10-05",ROUND_DAYS=14;
function askBorn(id){const n=parseInt(String(id).slice(1),36);return(n>16e11&&n<4e12)?n:0;}
function toCohort(d){
  const x=po(d.data());
  return{id:d.id,on:x.on!==false,stuck:str(x.stuck,200),start:str(x.start,140),name:str(x.name,40),week:Math.max(0,Math.min(13,parseInt(x.week,10)||0)),part:Math.max(1,Math.min(3,parseInt(x.part,10)||1)),fin:Math.max(0,Math.min(3,parseInt(x.fin,10)||0)),notes:(function(){const n=po(x.notes),o={};["1","2","3"].forEach(k=>{const v=str(n[k],400).trim();if(v)o[k]=v;});return o;})(),pause:/^\d{4}-\d\d-\d\d$/.test(x.pause||"")?x.pause:"",
    ship:parseInt(x.ship,10)||0,users:parseInt(x.users,10)||0,revs:parseInt(x.revs,10)||0,at:str(x.at,10),
    asks:pa(x.asks).filter(a=>a&&typeof a==="object"&&a.text).slice(0,MAXASK).map(a=>({id:str(a.id,20),kind:ASKKIND[a.kind]?a.kind:"review",text:str(a.text,160),to:str(a.to,80),w:a.w==="ahead"?"ahead":"",at:parseInt(a.at,10)||askBorn(str(a.id,20)),by:str(a.by,80),done:!!a.done})),
    claims:pa(x.claims).filter(c=>c&&typeof c==="object"&&c.o&&c.a).slice(0,40).map(c=>({o:str(c.o,80),a:str(c.a,20),at:parseInt(c.at,10)||0,d:!!c.d})),
    stamps:pa(x.stamps).filter(s=>typeof s==="string"&&STAMP_BY[s]).slice(0,STAMPS.length),certs:pa(x.certs).filter(c=>typeof c==="string"&&c.trim()).slice(0,5).map(c=>str(c,60)),posts:fClean(x.posts),since:/^\d{4}-\d\d-\d\d$/.test(x.since||"")?x.since:"",pzOn:/^\d{4}-\d\d-\d\d$/.test(x.pzOn||"")?x.pzOn:"",ws:/^\d{4}-\d\d-\d\d$/.test(x.ws||"")?x.ws:""};
}
/* cohortSnap is what the store last told us; cohortRows is that with our own row overlaid by
   whatever we last wrote. Only we can write our row, so our copy of it is the newer truth. */
/* v48: demo mode adds three demo coaches to this viewer's screen only; they are never written anywhere */
const isDemo=id=>String(id||"").indexOf("demo:")===0;
function demoOn(){return LS.get("rs2.demo")==="1";}
let demoRows=null;
/* v142: the sample coach in the card 1 cohort (src/data/80-demo.js) was written for the week of Monday 5 October 2026.
   Its dates move by the days from that Monday to this week's Monday, so its start is always this week and nothing in it reads as past. */
function demoShiftDates(x){const t=new Date();t.setHours(0,0,0,0);const mon=addDays(t,-((t.getDay()+6)%7)),n=Math.round((mon-new Date(2026,9,5))/864e5);if(!n)return x;
  const walk=(v,k)=>{if(Array.isArray(v))return v.map(e=>walk(e,k));
    if(v&&typeof v==="object"){const o={};Object.keys(v).forEach(q=>{o[q]=walk(v[q],q);});return o;}
    if(typeof v==="string"&&/^\d{4}-\d\d-\d\d$/.test(v))return iso(addDays(parseD(v),n));
    if(typeof v==="number"&&k==="at"&&v>1e12)return v+n*864e5;
    return v;};
  return walk(x,"");}
function demoCohort(){if(!demoOn())return[];if(!demoRows)demoRows=DEMO_COHORT.map(x=>{const s=demoShiftDates(x);return toCohort({id:s.id,data:()=>s});});return demoRows;}
const afterRecompute=hooks();
function recompute(){cohortRows=((mineLocal&&meId)?cohortSnap.filter(r=>r.id!==meId).concat([mineLocal]):cohortSnap.slice()).filter(r=>!isDemo(r.id)).concat(demoCohort());afterRecompute();}
function myCohort(){return cohortRows.find(r=>r.id===meId)||null;}
function cohortStats(){const G=S.growth.data,cw=curWeek();
  /* v27: the date this plan week began, so others can tell a week number that is still current from one left over from last week */
  let ws="";if(cw.n>0&&!cw.after){const s0=partStart(cw.part);if(s0){const k=Math.floor(Math.round((parseD(isoToday())-parseD(s0))/864e5)/7);ws=iso(addDays(parseD(s0),k*7));}}
  return{ws:ws,week:cw.n===0?0:(cw.after?13:cw.local),part:cw.part||1,fin:cw.n===0?(cw.part||1)-1:(cw.after?cw.part:cw.part-1),pause:cw.paused?cw.resume:"",ship:G.ledger.filter(r=>(r.title||"").trim()).length,
    users:G.users.filter(u=>(u.who||"").trim()).length,
    revs:G.reviewers.filter(r=>(r.name||"").trim()&&(r.last||"").trim()).length};}
function cIndex(){
  const m={};
  cohortRows.forEach(r=>r.claims.forEach(c=>{const k=c.o+"|"+c.a,p=m[k];
    if(!p||c.at<p.at||(c.at===p.at&&r.id<p.by))m[k]={by:r.id,at:c.at};}));
  cohortRows.forEach(r=>r.asks.forEach(a=>{if(a.by){const k=r.id+"|"+a.id;if(!m[k])m[k]={by:a.by,at:0};}}));
  return m;
}
function dormant(r){return daysSince((r.pause&&r.pause>(r.at||""))?r.pause:r.at)>QUIET;}
function openAsks(ci){ci=ci||cIndex();const out=[];
  cohortRows.forEach(r=>{if(!r.on||r.id===meId||dormant(r))return;
    r.asks.forEach(a=>{if(a.done||ci[r.id+"|"+a.id])return;if(a.to&&a.to!==meId)return;out.push([r,a]);});});
  return out.sort((x,y)=>(x[1].at||0)-(y[1].at||0));}
/* ---- writes: only ever cohort/<meId> ---- */
async function writeMine(row){
  if(!cohortCol||!meId)return false;
  const ref=cohortCol.doc(meId);
  try{if(myCohort())await ref.update(row);else await ref.set(row);return true;}
  catch(e){try{await ref.set(row);return true;}catch(e2){status($t("Couldn't reach the cohort just now."));return false;}}
}
let mineQ=Promise.resolve();
/* demo mode never writes the cohort row */
function saveMine(patch){if(demoOn())return Promise.resolve(false);const cur0=myCohort(),run=()=>saveMine0(patch,cur0),pr=mineQ.then(run,run);mineQ=pr.catch(()=>false);return pr;}
async function saveMine0(patch,cur0){
  if(!cohortCol||!meId)return false;
  const cur=cur0,p=patch||{},st=cohortStats();
  const row={id:meId,on:("on" in p)?!!p.on:(cur?cur.on:true),
    stuck:("stuck" in p)?str(p.stuck,200):(cur?cur.stuck:""),
    start:("start" in p)?str(p.start,140):(cur?cur.start:""),
    why:("why" in p)?str(p.why,20):(cur?(cur.why||""):""),
    name:("name" in p)?str(p.name,40):(cur?cur.name:""),
    asks:p.asks||(cur?cur.asks:[]),claims:p.claims||(cur?cur.claims:[]),posts:p.posts||(cur?(cur.posts||[]):[]),
    notes:("notes" in p)?po(p.notes):(cur?po(cur.notes):{}),
    stamps:M().play.hide?[]:stampsEarned(),certs:certsPassed().filter(c=>c.show==="Yes").map(c=>str(c.name,60)).slice(0,5),week:st.week,part:st.part,fin:st.fin,pause:st.pause,ship:st.ship,users:st.users,revs:st.revs,at:isoToday(),
    since:cur?(cur.since||""):isoToday(),pzOn:st.pause?((cur&&cur.pause===st.pause&&cur.pzOn)?cur.pzOn:isoToday()):"",ws:st.ws};
  mineLocal=row;recompute();
  /* v29: the row used to be written whole from this view's copy, so a second device (or a laptop back online)
     wiped what the other had just posted. Now the stored row is read first and the lists are merged three ways:
     what this view had, what it changed, and what the store has now. */
  try{const g=await cohortCol.doc(meId).get();const f=g&&g.exists?toCohort({id:meId,data:()=>g.data()}):null;
    if(f){const m3=(k,key)=>{const th=f[k]||[];if(!(k in p))return th;const base=(cur&&cur[k])||[],ours=row[k]||[],B=new Map(base.map(x=>[key(x),JSON.stringify(x)])),T=new Set(th.map(key)),O=new Set(ours.map(key));
        return ours.filter(x=>{const kx=key(x);return T.has(kx)||!B.has(kx)||B.get(kx)!==JSON.stringify(x);}).concat(th.filter(x=>!O.has(key(x))&&!B.has(key(x))));};
      row.asks=m3("asks",a=>a.id);row.claims=m3("claims",c=>c.o+"|"+c.a);row.posts=m3("posts",x=>x.id);
      ["on","stuck","start","name","notes"].forEach(k=>{if(!(k in p))row[k]=f[k];});if(f.since)row.since=f.since;
      mineLocal=row;recompute();}}catch(e){}
  const body={};Object.keys(row).forEach(k=>{if(k!=="id")body[k]=row[k];});
  if(!(await writeMine(body))){mineLocal=null;recompute();return false;}
  return true;
}
/* Posts live in their author's own cohort row (posts[]), exactly like claims: nobody can edit or
   erase anybody else's post, a reply points at its thread as "<ownerId>|<threadId>", and every
   client assembles the same threads from everyone's rows. Only rows switched on are read, so
   switching yourself off takes your posts out of view along with your card. A deleted thread
   takes its replies out of view; the reply's author drops them from their own row next time
   they write. Forum text is never sent to the advisory board. */
const FORUM_MAX=100,FT_TI=120,FT_TX=1200,FORUM_NEW_DAYS=14;
const FORUM_OPEN=[["general","General",$t("Anything about the plan that is not tied to one week.")],["tools",$t("Tools and setup"),$t("Accounts, connectors, agents and the rest of the stack.")],["wins",$t("Wins"),$t("Something shipped, someone came back on their own, a session went well.")],["journal",$t("Journal"),$t("Your reinvention musings, like a public diary. Short entries are fine. Each entry shows where you were in the plan when you wrote it. Everyone in the cohort can read them and reply.")]];
let fView=(function(){const v=LS.get("rs2.cohview");return(v==="forum"||v==="people")?v:"asks";})(),fSeenMem=0;
const keepOpen={};
function validSp(s){s=String(s==null?"":s);if(FORUM_OPEN.some(x=>x[0]===s))return s;const m=/^w(\d{1,2})$/.exec(s);return(m&&+m[1]<=39)?"w"+(+m[1]):"";}
function fClean(x){const seen={};
  return pa(x).filter(p=>p&&typeof p==="object"&&(p.t==="thread"||p.t==="reply")).slice(0,FORUM_MAX)
    .map(p=>({id:str(p.id,24),t:p.t,sp:validSp(p.sp),ti:p.t==="thread"?str(p.ti,FT_TI):"",tx:str(p.tx,FT_TX),to:p.t==="reply"?str(p.to,110):"",at:parseInt(p.at,10)||0,ed:parseInt(p.ed,10)||0,ans:p.t==="thread"&&!!p.ans,pw:/^[123]:\d{1,2}$/.test(p.pw||"")?p.pw:""}))
    .filter(p=>{if(!p.id||seen[p.id]||!p.sp||!p.tx.trim())return false;if(p.t==="thread"?!p.ti.trim():p.to.indexOf("|")<1)return false;seen[p.id]=1;return true;});}
/* every thread with its replies, from every row that is switched on */
function fAll(){
  const th=[],rp=[],by={};
  cohortRows.forEach(r=>{if(!r.on)return;(r.posts||[]).forEach(p=>{(p.t==="thread"?th:rp).push({r:r,p:p,k:r.id+"|"+p.id});});});
  th.forEach(t=>{t.replies=[];t.last=t.p.at;by[t.k]=t;});
  rp.forEach(x=>{const t=by[x.p.to];if(!t)return;t.replies.push(x);if(x.p.at>t.last)t.last=x.p.at;});
  th.forEach(t=>t.replies.sort((a,b)=>(a.p.at-b.p.at)||(a.k<b.k?-1:1)));
  return th;}
function fSeen(){return Math.max(+LS.get("rs2.forumSeen")||0,fSeenMem);}
function fSince(){return Math.max(fSeen(),Date.now()-FORUM_NEW_DAYS*864e5);}
function fUnreadOf(F){if(!cohortCol||!meId)return 0;const s=fSince();let n=0;F.forEach(t=>[t].concat(t.replies).forEach(x=>{if(x.r.id!==meId&&x.p.at>s)n++;}));return n;}
function fUnread(){return fUnreadOf(fAll());}
/* Gentle game layer: stamps for first times and milestones (never taken away), one optional quest a week,
   a "weeks shown up" count that missed weeks never reset, one nudge on Today that can be put off for the week,
   and a short celebration when something new happens. No points and no ranking. */
const STAMP_BY={};STAMPS.forEach(s=>{STAMP_BY[s.id]=s;});
/* a week counts as shown up when anything in it is ticked or any hours are logged */
function weeksShownUp(){const ws=new Set();
  Object.keys(TRK().checks2).forEach(k=>{if(Object.values(po(TRK().checks2[k])).some(Boolean))ws.add(k);});
  Object.keys(TRK().hours).forEach(k=>{if(Object.values(po(TRK().hours[k])).some(v=>+v>0))ws.add(k);});
  return ws.size;}
function playCtx(){const m=M(),G=S.growth.data,mine=myCohort();let tick=0,core=0,full=0,rv=0;
  Object.keys(TRK().checks2).forEach(k=>{const c=po(TRK().checks2[k]),n=+k;if(Object.values(c).some(Boolean))tick=1;
    const w=(n>=0&&n<=39)?weekOf(n):null;if(!w||!w.target)return;
    if(w.c!=null&&c["t"+w.c])core=1;try{if(weekStats(w).pct>=100)full=1;}catch(e){}});
  Object.keys(S.recall.data.prog).forEach(id=>{rv+=S.recall.data.prog[id].n||0;});
  return{tick:tick,core:core,fullweek:full,ship:G.ledger.filter(r=>(r.title||"").trim()&&hasLink(r)).length,
    user:G.users.filter(u=>(u.who||"").trim()).length,revs:G.reviewers.filter(r=>(r.name||"").trim()).length,talks:G.convos.length,
    helped:mine?mine.claims.filter(c=>c.d).length:0,journal:mine?(mine.posts||[]).filter(p=>p.sp==="journal").length:0,
    recall:rv,quests:Object.keys(m.play.q).length,showup:weeksShownUp(),cert:certsPassed().length,part:cohortStats().fin};}
function stampsEarned(c){c=c||playCtx();return STAMPS.filter(s=>(c[s.id]||0)>=(s.n||1)).map(s=>s.id);}
/* an announced pause keeps a row from going quiet, and keeps it out of the pairing, until it ends */
function pausedNow(r){return!!r.pause&&r.pause>isoToday();}
/* ---- the fortnightly pairing: derived from the rows, written nowhere ---- */
function roundInfo(){const e=parseD(PAIR_EPOCH).getTime(),span=ROUND_DAYS*864e5,
  r=Math.floor((Date.now()-e)/span),s=e+r*span;
  return{r:r,start:s,end:s+span,half:(Date.now()-s)>=7*864e5?2:1};}
/* v27: the pairs are set by who was showing when the fortnight began. They used to be worked out afresh
   from whoever was showing at each look, so one pause, one newcomer or one quiet row coming back
   reshuffled every partner mid-fortnight and stranded asks already sent. Now a pair stands for the
   fortnight; whoever is left without one (a partner paused, went quiet or left, a newcomer, the odd
   one out) pairs with the next person in the same position, oldest in the cohort first. */
function pairing(){
  const ri=roundInfo(),s=iso(new Date(ri.start));
  const quietAt=r=>{const d=(r.pause&&r.pause>(r.at||""))?r.pause:r.at;if(!/^\d{4}-\d\d-\d\d$/.test(d||""))return true;return Math.floor((ri.start-parseD(d).getTime())/864e5)>QUIET;};
  const pausedAt=r=>!!r.pause&&r.pause>s&&(!r.pzOn||r.pzOn<s);
  const here={};cohortRows.forEach(r=>{if(r.on&&!dormant(r)&&!pausedNow(r))(isDemo(r.id)||(here[r.id]=r));});
  const base=cohortRows.filter(r=>!isDemo(r.id)&&(r.since||"")<=s&&(r.on||(r.at||"")>=s)&&!quietAt(r)&&!pausedAt(r)).map(r=>r.id).sort();
  const pairs=[],bp={},used={},odd=[],rem=[];
  pairsFor(base,ri.r).forEach(p=>{if(p[0]&&p[1]){bp[p[0]]=p[1];bp[p[1]]=p[0];if(here[p[0]]&&here[p[1]]){pairs.push(p);used[p[0]]=used[p[1]]=1;}else p.forEach(x=>{if(here[x]){rem.push(x);used[x]=1;}});}
    else{const x=p[0]||p[1];if(x&&here[x]){odd.push(x);used[x]=1;}}});
  /* the odd one out first, then newcomers in the order they joined, then anyone whose partner dropped out: a new arrival never breaks a pair already made */
  const sk=id=>(here[id].since||"0000")+"|"+id,pool=odd.concat(Object.keys(here).filter(id=>!used[id]).sort((a,b)=>sk(a)<sk(b)?-1:1),rem.sort());
  for(let i=0;i<pool.length;i+=2)pairs.push([pool[i],pool[i+1]||""]);
  return{ri:ri,pairs:pairs,here:here,bp:bp};}
function pairsFor(ids,r){
  const a=ids.slice();if(a.length%2)a.push("");
  const m=a.length;if(m<2)return[];
  const rest=a.slice(1),L=m-1,k=((r%L)+L)%L,off=(L-k)%L,
        rot=rest.slice(off).concat(rest.slice(0,off)),arr=[a[0]].concat(rot),out=[];
  for(let i=0;i<m/2;i++)out.push([arr[i],arr[m-1-i]]);
  return out;}
function myPair(){
  if(!meId)return null;const P=pairing();if(!P.here[meId]||Object.keys(P.here).length<2)return null;
  for(const p of P.pairs){if(p[0]===meId||p[1]===meId){const o=p[0]===meId?p[1]:p[0];return{partner:o||null,ri:P.ri,base:P.bp[meId]||""};}}
  return null;}
function tradedWith(pid,ri){
  const mine=myCohort();if(!mine||!pid)return false;
  if(mine.claims.some(c=>c.o===pid&&c.at>=ri.start))return true;
  const p=cohortRows.find(x=>x.id===pid);
  return!!(p&&p.claims.some(c=>c.o===meId&&c.at>=ri.start));}
function nameOf(id){if(id===meId)return"you";const r=cohortRows.find(x=>x.id===id);return((r&&r.name)?r.name:$t("A coach"))+(isDemo(id)?$t(" (demo)"):"");}
function uid(id){return esc(nameOf(id));}
