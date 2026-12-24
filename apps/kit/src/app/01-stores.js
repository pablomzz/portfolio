/* ================= stores ================= */
const LS={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}};
/* v152: solo coach journey, on by default. Off only when the coach stores "0". */
/* v216: the kit is for solo coaches only; the switch is gone */
function SOLO(){return true;}
function status(t){const el=$("#save-status");if(el)el.textContent=t||"";}
/* 261224: with no account and no storage nothing is kept, so a line above each view says it (#no-keep) */
let keepBad=false;
function keepNote(ok){if(keepBad===!ok)return;keepBad=!ok;const el=$("#no-keep");if(el)el.hidden=ok;status(ok?$t("Progress is kept in this browser only"):$t("This browser is not keeping your progress"));}
const DEFAULT_PROFILE=PACK.profile;

const DEFAULT_KATA=PACK.kata;

/* v137 (backlog idea 39): a coach who has not picked a Monday and has not started gets a plan that starts on a
   Monday at least a week ahead, so Week 0 is the coming week. Before 5 October 2026 the first default stays. A coach
   who picked a date, or already ticked or logged anything, keeps the date they have. */
function defaultStart(){const t=new Date();t.setHours(0,0,0,0);if(t<new Date(2026,9,12))return"2026-10-05";const x=new Date(t);x.setDate(x.getDate()+7);x.setDate(x.getDate()+(8-x.getDay())%7);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");}
/* the whole of week 1 went by without a tick: only then does an unpicked plan move */
function missedWeek1(sd){const p=String(sd).split("-").map(Number),d=new Date(p[0],p[1]-1,p[2]+7),t=new Date();t.setHours(0,0,0,0);return t>=d;}
function mainActive(s){const any=o=>Object.keys(po(o)).some(k=>{const v=po(o)[k];return v&&typeof v==="object"?Object.values(v).some(Boolean):!!v;});return Object.values(po(s.tracks)).some(t=>any(t.checks2)||any(t.hours)||any(t.notes))||any(s.checks2)||any(s.hours)||any(s.notes)||any(s.done);}
function blankMain(){return{v:2,startDate:defaultStart(),startPicked:false,done:{},saved:{},tracks:{},kata:clone(DEFAULT_KATA),kataEdited:false,profile:DEFAULT_PROFILE,commit:[],persona:"chair",commitment:"light",starts:{"2":"","3":""},pauses:{"1":[],"2":[],"3":[]},after:{"1":{},"2":{},"3":{}},placed:{"1":"","2":""},bar:{"2":{},"3":{}},play:{seen:[],q:{},nd:{},hide:false,off:true},why:"",mgr:"",jobst:{},fire:{},little:{},exps:[],ownBuild:{},side:{}};}
function normKata(k,edited){const kata=clone(DEFAULT_KATA);k=po(k);
  if(edited){["challenge","target","targetDate","current","obstacles","step","expect","result","learned"].forEach(f=>{if(typeof k[f]==="string")kata[f]=k[f];});}
  kata.log=pa(k.log).filter(e=>e&&typeof e==="object").slice(-100);return kata;}
/* the kata, the job statements and the Side Quests ticks live in the shared Change store, for all four cards */
/* C1a: the week-keyed fields live per track, one bucket per card, so the five plans in one store do not collide */
function blankTrack(){return{checks2:{},hours:{},mvw:{},notes:{},trail:{},walk:{}};}
function normTrack(raw){const t=po(raw),two=o=>{const r={};Object.keys(po(o)).forEach(w=>{r[w]=po(o[w]);});return r;};
  return{checks2:two(t.checks2),hours:two(t.hours),mvw:po(t.mvw),notes:po(t.notes),
        tickTime:(function(){const o={},x=po(t.tickTime);Object.keys(x).forEach(k=>{if(/^\d{1,2}:(build|field)$/.test(k)&&+x[k]>0)o[k]=+x[k];});return o;})(),
        trail:(function(){const o={};Object.keys(po(t.trail)).forEach(k=>{if(/^\d{1,2}$/.test(k)&&typeof t.trail[k]==="string")o[k]=t.trail[k].slice(0,200);});return o;})(),
        walk:(function(){const o={};Object.keys(po(t.walk)).forEach(k=>{const r=po(t.walk[k]);if(!/^\d{1,2}$/.test(k))return;const x={};["enjoyed","blocked","next"].forEach(q=>{if(typeof r[q]==="string")x[q]=r[q].slice(0,300);});o[k]=x;});return o;})()};}
/* a backup from before the tracks (v169 and earlier) keeps its week data at the top level: it moves into the open card's track, once */
function withLegacy(s){const t=normTracks(s.tracks),L={checks2:s.checks2,hours:s.hours,mvw:s.mvw,notes:s.notes,trail:s.trail,walk:s.walk};
  const has=Object.values(L).some(v=>v&&typeof v=="object"&&Object.keys(v).length);if(has&&!t[GOAL])t[GOAL]=normTrack(L);return t;}
function normTracks(raw){const s=po(raw),o={};Object.keys(s).forEach(g=>{if(GOAL_IDS.indexOf(g)>=0)o[g]=normTrack(s[g]);});return o;}
function normMain(raw){
  const b=blankMain(),s=po(raw),edited=!!s.kataEdited,kata=normKata(s.kata,edited);
  
  let profile=typeof s.profile==="string"&&s.profile.trim()?s.profile:b.profile;
  const starts={},pauses={},aft={},sS=po(s.starts),sP=po(s.pauses),sA=po(s.after),okD=x=>/^\d{4}-\d\d-\d\d$/.test(x||"");
  ["2","3"].forEach(k=>{starts[k]=okD(sS[k])?sS[k]:"";});
  ["1","2","3"].forEach(k=>{pauses[k]=pa(sP[k]).map(x=>parseInt(x,10)).filter(x=>x>=1&&x<=12).slice(0,2);const a=po(sA[k]),o={};["30","60","90"].forEach(d=>{if(okD(a[d]))o[d]=a[d];});if(typeof a.still==="string"&&a.still.trim())o.still=a.still.slice(0,600);aft[k]=o;});
  const placed={},bar={},sPl=po(s.placed),sB=po(s.bar);["1","2"].forEach(k=>{placed[k]=okD(sPl[k])?sPl[k]:"";});
  ["2","3"].forEach(k=>{const x=po(sB[k]),o={};Object.keys(x).forEach(f=>{if(/^b\d$/.test(f)&&x[f]===true)o[f]=true;});if(typeof x.link==="string")o.link=x.link.slice(0,300);bar[k]=o;});
  const picked=s.startPicked===true,sdRaw=okD(s.startDate)?s.startDate:b.startDate,fresh=!picked&&!mainActive(s)&&missedWeek1(sdRaw),sd=fresh?b.startDate:sdRaw;
  /* v51: stamps already seen, quests ticked (by week), nudges put off (by week), stamps hidden from the cohort */
  const pl=po(s.play),okW=o=>{const r={};Object.keys(po(o)).forEach(k=>{if(/^\d{1,2}$/.test(k)&&o[k]===true)r[k]=true;});return r;};
  const play={seen:pa(pl.seen).filter(x=>typeof x==="string"&&/^[a-z]{2,12}$/.test(x)).slice(0,40),q:okW(pl.q),nd:okW(pl.nd),hide:pl.hide===true,off:pl.off===true};
  return{v:2,startDate:sd,startPicked:picked,done:po(s.done),saved:po(s.saved),tracks:withLegacy(s),kata:kata,kataEdited:edited,profile:profile,
    commit:pa(s.commit).filter(c=>c&&typeof c==="object"&&c.text).slice(-40),persona:PERSONAS.some(p=>p.id===s.persona)?s.persona:"chair",commitment:COMMIT_LEVELS.some(l=>l[0]===s.commitment)?s.commitment:"light",starts:starts,pauses:pauses,after:aft,placed:placed,bar:bar,play:play,why:WHY_NOW.some(x=>x[0]===s.why)?s.why:"",mgr:MGR_NOW.some(x=>x[0]===s.mgr)?s.mgr:"",jobst:(function(){const o={},j=po(s.jobst);[1,2,3].forEach(k=>{if(j[k])o[k]=str(j[k],600);});return o;})(),fire:(function(){const o={};Object.keys(po(s.fire)).forEach(k=>{if(/^\d{1,2}$/.test(k)&&FIRE_WHY.some(x=>x[0]===s.fire[k]))o[k]=s.fire[k];});return o;})(),ownBuild:(function(){const o={};const b=po(s.ownBuild);Object.keys(b).forEach(k=>{if(/^\d{1,2}$/.test(k)&&typeof b[k]==="string")o[k]=b[k].slice(0,300);});return o;})(),little:(function(){const o={};Object.keys(po(s.little)).forEach(k=>{if(/^\d{1,2}$/.test(k)&&typeof s.little[k]==="string")o[k]=s.little[k].slice(0,1000);});return o;})(),
    exps:(Array.isArray(s.exps)?s.exps:[]).filter(x=>x&&typeof x==="object").slice(-60).map(x=>({date:str(x.date,10),tried:str(x.tried,300),expected:str(x.expected,300),happened:str(x.happened,300),learned:str(x.learned,300)})),
    side:(function(){const o={},sd=po(s.side);SIDE_QUESTS.forEach(q=>{const x=po(sd[q.id]),y={};q.steps.forEach(st=>{if(/^\d{4}-\d\d-\d\d$/.test(x[st.id]||""))y[st.id]=x[st.id];});if(Object.keys(y).length)o[q.id]=y;});return o;})()};
}
function blankGrowth(){const levels={};COMPETENCIES.forEach(c=>{levels[c.id]={l:0,ev:"",rv:""};});
  return{levels:levels,snaps:[],ledger:[],convos:[],outcomes:[],li:[],piece:{what:"",judge:"",pass:"",plain:""},
    reviewers:[{role:PACK.rev[0],name:"",last:"",date:""},{role:PACK.rev[1],name:"",last:"",date:""},{role:$t("Builder peer"),name:"",last:"",date:""}],revPast:[],
    users:[{who:"",build:"",did:"",hit:"",again:"",date:""},{who:"",build:"",did:"",hit:"",again:"",date:""}],teams:[],wo:[],certs:[]};}
function rowsOf(a,fields,max){return pa(a).filter(r=>r&&typeof r==="object").slice(0,max||200).map(r=>{const o={};fields.forEach(f=>{o[f]=str(r[f],600);});return o;});}
function normGrowth(raw){
  const b=blankGrowth(),s=po(raw),lv=po(s.levels);
  COMPETENCIES.forEach(c=>{const x=po(lv[c.id]);b.levels[c.id]={l:Math.max(0,Math.min(4,parseInt(x.l,10)||0)),ev:str(x.ev,500),rv:str(x.rv,120)};});
  b.snaps=pa(s.snaps).filter(x=>x&&typeof x==="object").slice(-12).map(x=>({d:str(x.d,10),label:str(x.label,40),levels:po(x.levels)}));
  b.ledger=rowsOf(s.ledger,["title","url","used","rv","comp","date","team","so","sod","sos","sou","part","see","replies"]);b.ledger.forEach(r=>{if(!/^[123]$/.test(r.part))r.part="1";});
  b.teams=rowsOf(s.teams,["name","who","how","stage","part","agreed","owner","handover","gone","closed","run30"]);
  b.wo=rowsOf(s.wo,["what","kind","who","date","link"]);
  b.certs=rowsOf(s.certs,["name","status","exam","passed","link","comp","show"]);
  const pc=po(s.piece);["what","judge","pass","plain"].forEach(f=>{b.piece[f]=str(pc[f],400);});
  b.convos=rowsOf(s.convos,["who","role","kind","date","learned","next","nextd"]);
  b.outcomes=rowsOf(s.outcomes,["text","who","imp","sat"]);
  b.li=rowsOf(s.li,["date","post","lang","imp","target","convos"]);
  if(Array.isArray(s.reviewers))b.reviewers=rowsOf(s.reviewers,["role","name","last","date"]);
  /* v53: reviewers swapped out stay here, so their reviews still count as history */
  b.revPast=rowsOf(s.revPast,["role","name","last","date","until"],40);
  if(Array.isArray(s.users))b.users=rowsOf(s.users,["who","build","did","hit","again","date","team","before"]);
  return b;
}
function blankChange(){const ad={};ADKAR.forEach(a=>{ad[a.k]={s:0,e:""};});
  return{adkar:ad,scans:[],endings:SEED_ENDINGS.map(t=>({what:t,stop:"",tell:"",instead:""})),keeping:$t(SEED_KEEPING),carrying:"",
    stake:SEED_STAKE.map(x=>({who:x.who,need:x.need,ask:x.ask,date:""})),ifthen:SEED_IFTHEN.map(t=>({text:t})),reinforce:{},ik_love:"",ik_good:"",ik_need:"",ik_paid:"",ik_mid:"",expect:[],role2:"",...sharedFrom({})};}
function sharedFrom(m){const t={};Object.keys(po(m.jobst)).forEach(p=>{if(typeof m.jobst[p]==="string")t[p]=m.jobst[p].slice(0,600);});
  return{kata:normKata(m.kata,!!m.kataEdited),kataEdited:!!m.kataEdited,jobst:t,side:po(m.side)};}
function normChange(raw){
  const s=po(raw); if(!s.adkar&&!s.endings)return blankChange();
  const b=blankChange(),ad=po(s.adkar);
  ADKAR.forEach(a=>{const x=po(ad[a.k]);b.adkar[a.k]={s:Math.max(0,Math.min(5,parseInt(x.s,10)||0)),e:str(x.e,1500)};});
  b.scans=pa(s.scans).filter(x=>x&&typeof x==="object").slice(-12).map(x=>({d:str(x.d,10),scores:po(x.scores)}));
  b.endings=rowsOf(s.endings,["what","stop","tell","instead"]);
  b.keeping=str(s.keeping,2000);b.carrying=str(s.carrying,2000);["ik_love","ik_good","ik_need","ik_paid","ik_mid"].forEach(k=>{b[k]=str(s[k],2000);});
  b.stake=rowsOf(s.stake,["who","need","ask","date"]);
  b.ifthen=rowsOf(s.ifthen,["text"]);
  b.expect=rowsOf(s.expect,["what","when","saw"],20);
  b.role2=str(s.role2,200);
  b.reinforce=po(s.reinforce);
  if(s.kata)Object.assign(b,sharedFrom(s));
  return b;
}
function blankRecall(){return{prog:{},custom:[],day:{date:"",rev:0,nw:0}};}
function normRecall(raw){const s=po(raw),b=blankRecall();
  Object.keys(po(s.prog)).slice(0,600).forEach(id=>{const x=po(s.prog[id]);b.prog[id]={s:Math.max(0,Math.min(6,parseInt(x.s,10)||0)),d:str(x.d,10),n:parseInt(x.n,10)||0};});
  b.custom=pa(s.custom).filter(c=>c&&typeof c==="object"&&c.q).slice(-150).map(c=>({id:str(c.id,20)||("U"+Math.random().toString(36).slice(2,7)),q:str(c.q,400),a:str(c.a,600),src:str(c.src,300),tag:str(c.tag,8)||"C1"}));
  const d=po(s.day);b.day={date:str(d.date,10),rev:parseInt(d.rev,10)||0,nw:parseInt(d.nw,10)||0};
  return b;
}
function blankCoach(){return{notes:[]};}
function normCoach(raw){return{notes:pa(po(raw).notes).filter(n=>n&&typeof n==="object"&&n.text).slice(-40).map(n=>({d:str(n.d,10),who:str(n.who,40),text:str(n.text,300)}))};}

/* v111: a shared store keeps one copy for all three reinventions (the More tabs: Change, Side Quests);
   the others are kept per reinvention. */
function makeStore(name,blank,norm,shared){
  if(GOAL!=="ai"&&!shared){name=GOAL+"-"+name;}
  const s={name:name,data:null,ref:null,timer:null,writing:false,localDirty:false,norm:norm};
  s.read=function(){try{const j=LS.get("rs2."+name);s.data=j?norm(JSON.parse(j)):blank();}catch(e){s.data=blank();}};s.read();
  /* 261224: a part that the browser refused is tried again with each save, and the line stays until all of them are kept */
  s.keep=function(){s.refused=!LS.set("rs2."+name,JSON.stringify(s.data));};
  s.save=function(){s.keep();const L=Object.values(S);L.forEach(x=>{if(x.refused)x.keep();});if(!s.ref){s.localDirty=true;keepNote(!L.some(x=>x.refused));return;}clearTimeout(s.timer);s.timer=setTimeout(s.flush,700);};
  s.flush=async function(){s.timer=null;if(!s.ref)return;if(s.writing){s.timer=setTimeout(s.flush,400);return;}s.writing=true;
    try{await s.ref.set(clone(s.data));s.retry=0;LS.set("rs2."+name+".dirty","");status($t("Saved"));}
    catch(e){
      /* v29: a failed write used to wait for the next edit, and a reload then let the older copy in the store win;
         now it is marked in this browser and retried until it lands */
      LS.set("rs2."+name+".dirty","1");
      if(e&&e.code==="invalid_argument")status($t("This view can't save. Changes stay in this browser."));
      else{s.retry=Math.min((s.retry||2500)*2,60000);clearTimeout(s.timer);s.timer=setTimeout(s.flush,s.retry);status($t("Couldn't save just now. Trying again; changes stay in this browser."));}}
    finally{s.writing=false;}};
  s.attach=function(db){
    s.ref=db.doc("data/users/me/"+name);
    listen(s.ref,snap=>{
      if(snap.metadata&&snap.metadata.hasPendingWrites)return;
      /* a write waiting to go (or a retry) is left alone; a change this browser never managed to save is pushed first */
      if(s.timer||s.writing)return;
      if(s.localDirty||LS.get("rs2."+name+".dirty")==="1"){s.localDirty=false;s.save();return;}
      if(!snap.exists){if(!saveTrouble())status($t("Progress saves to this page"));return;}
      const remote=norm(snap.data());
      if(JSON.stringify(remote)===JSON.stringify(s.data)){if(!saveTrouble())status($t("Saved"));return;}
      const was=s.data;s.data=remote;s.keep();if(!saveTrouble())status($t("Saved"));
      SHELL.remoteChange(!sameLists(was,remote));
    },()=>{s.ref=null;status($t("Lost the connection to saved progress. Changes stay in this browser."));});
  };
  return s;
}
const S={main:makeStore("main",blankMain,normMain),growth:makeStore("growth",blankGrowth,normGrowth),change:makeStore("change",blankChange,normChange,true),recall:makeStore("recall",blankRecall,normRecall),coach:makeStore("coach",blankCoach,normCoach)};
const M=()=>S.main.data;
/* the current card's track bucket (C1a): the week-keyed fields for this card only */
const TRK=()=>{const t=M().tracks;return t[GOAL]||(t[GOAL]=blankTrack());};
const K=()=>S.change.data; /* v111: shared across the reinventions: Change, kata, job statements, Side Quests ticks */
function saveTrouble(){return Object.keys(S).some(k=>S[k].retry);}
function commitLevel(){return COMMIT_LEVELS.find(l=>l[0]===M().commitment)||COMMIT_LEVELS[1];}
let custom=[],tab="today",resCol=null,partView=0;const openWeeks=new Set();
let newsCol=null,newsItems=[];const newsFlt={cat:""};
let checks={},checksSig="";
const NEWSCAT={story:$t("Success story"),trend:$t("Trend"),tool:$t("Tool launch"),career:$t("Market & career"),event:$t("Events & Meetups")};
const flt={q:"",track:"",format:"",status:"",tier:1,nocode:false,free:false,short:false,es:false};
/* v27: the library is written in English and in the plan's own words; these are the words coaches search with instead.
   A term that matches nothing directly also matches its neighbours here, and the page says so. */
const SYN={kanban:["flow","cycle time","wip","throughput"],wip:["flow","work in progress"],pipeline:["github actions","continuous integration","deploy"],"ci/cd":["github actions","continuous integration","deploy"],cicd:["github actions","continuous integration","deploy"],devops:["dora","platform","deploy"],remote:["async","distributed"],remoto:["async","distributed"],okr:["goal","outcome"],okrs:["goal","outcome"],agente:["agent"],agentes:["agent"],evaluacion:["eval"],evaluaciones:["eval"],pruebas:["test","eval"],calidad:["quality","eval"],metricas:["metric","measure"],metrica:["metric","measure"],flujo:["flow"],gobierno:["government","governance","public sector"],equipo:["team"],equipos:["team"],liderazgo:["leader"],carrera:["career"],seguridad:["security","secret"],datos:["data"],aprendizaje:["learning"],facilitacion:["facilitat","workshop"]};
const fold=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function hayOf(r){return fold(r.id+" "+r.t+" "+(r.t0||"")+" "+r.by+" "+r.why+" "+(r.a||"")+" "+(TRACK_NAME[r.track]||""));}
function qTerms(){return fold(flt.q).split(/\s+/).filter(Boolean);}
function allRes(){return RESOURCES.concat(custom);}
function findRes(id){return allRes().find(r=>r.id===id)||null;}
/* v110: the page shell. Views ask it to change tab or redraw through these; 19-settings fills SHELL in when it loads.
   beforeRender and afterRender let a part of the page act around every full redraw (demo mode, stamps). */
const SHELL={},beforeRender=hooks(),afterRender=hooks();
/* A box in a list saves by the number of its row, so a list that changed elsewhere has to be drawn again before the person types on */
function sameLists(a,b){const lists=d=>JSON.stringify(Object.values(po(d)).filter(Array.isArray));return lists(a)===lists(b);}
/* 261224: a second tab of this browser saved, or deleted everything. Each save writes a whole store, so this tab takes the new copy first. */
window.addEventListener("storage",e=>{/* not over what this browser refused to keep, nor over a save on its way to the account: the other tab can have an older copy from there */
  const L=Object.values(S).filter(s=>!e.key||e.key==="rs2."+s.name&&!s.refused&&(s.retry||!s.timer&&!s.writing));let rows=false;L.forEach(s=>{const was=s.data;s.read();rows=rows||!sameLists(was,s.data);});if(L.length)SHELL.remoteChange(rows);});
function setTab(t,keepScroll){return SHELL.setTab(t,keepScroll);}
function renderAll(){beforeRender();SHELL.renderAll();afterRender();}
function renderTab(){SHELL.renderTab();}
