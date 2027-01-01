/* ================= the kit as a project of its own (apps/kit) =================
   build.js puts this file in the kit's own scope, before the boot part. */
/* The Overview: the one thing of this week, from the plan that the person follows. It asks for no choice. A first visit sees
   week 1 of the example that Today shows too, and no plan is saved for it. nextThing says what is true on this day, as
   label, title, line, button and cards. A card is a label, the title of a week, and a word about its main target. */
const firstSentence=s=>(s.match(/^.*?[.!?](?=\s|$)/)||[s])[0];
const hasPlan=()=>!!LS.get("rs2.goal")||cardWeeksFor(GOAL).some(w=>w.dn||w.hrs>0)||M().startPicked;
/* A pause can lie between two weeks, so a week is the last or the next one only when seven days separate them. */
const sideBySide=(a,b)=>Math.round((weekRange(b)[0]-weekRange(a)[0])/864e5)===7;
function nextThing(){
  const cw=curWeek(),p=cw.part,plan=$t(OV_CARD[GOAL]),n=focusWeek(),end=partFirst(p)+11,w=weekOf(n);
  if(!hasPlan())return{label:$t("AI Coach Kit"),title:$t("One hour a week, one thing done"),line:$f($t("You learn to lead AI work here, in small steps. This example is week 1 of the plan {c}."),{c:plan}),button:$t("Open week 1"),cards:[1,2,12].map(k=>[$f($t("Week {n}"),{n:k}),WEEKS[k-1].t,""])};
  if(cw.after){const over=lapsed(cw);return{label:plan,title:over?$t("The twelve weeks are over"):p===3?$t("The three parts are over"):$f($t("Part {p} is over"),{p:p}),
    line:over?$t("Everything that you ticked and wrote is still here. You can start the twelve weeks again."):p===3?$t("Today shows what keeps the new work alive."):$t("Today shows what to do before the next part."),button:$t("Open Today"),cards:[]};}
  const s=partStart(p),live=cw.n>0&&!cw.paused,core=firstSentence(w.target[w.c]),wk=k=>$f($t("Week {n}"),{n:localOf(k)});
  const when=cw.paused?$f($t("paused until {d}"),{d:MF.format(parseD(cw.resume))}):cw.n?$f($t("week {n} of 12"),{n:localOf(n)}):s?$f($t("week 1 starts {d}"),{d:MF.format(parseD(s))}):$t("week 1 has no date");
  const line=cw.paused?$f($t("This week is a pause, and nothing is due. After it: {x}"),{x:core}):!cw.n?s?$f($t("Nothing is due before that day. The first thing will be: {x}"),{x:core}):$t("This part has no start date. You can set one on Path."):
    coreDoneFor(GOAL,n)?$t("The core target of this week is done. The rest is extra."):$f($t("One thing this week: {x}"),{x:core});
  const cards=[cw.n&&localOf(n)>1&&[live&&sideBySide(n-1,n)?$t("Last week"):wk(n-1),weekOf(n-1).t,coreDoneFor(GOAL,n-1)?$t("The core target is done"):$t("The core target is still open")],
    n<end&&[live&&sideBySide(n,n+1)?$t("Next week"):wk(n+1),weekOf(n+1).t,""],n<end-1&&[live?$f($t("The last week of Part {p}"),{p:p}):wk(end),weekOf(end).t,""]].filter(Boolean);
  return{label:plan+" · "+(p>1?$f($t("part {p}"),{p:p})+", ":"")+when,title:w.t,line:line,button:live?$t("Open this week"):$t("See the week"),cards:cards};}
function nextHTML(){const x=nextThing();
  return String(html`<div class="sec-h"><p class="eyebrow">${x.label}</p><h2>${x.title}</h2><p>${x.line}</p><div class="nx-a"><button class="btn" type="button" data-one-go="today">${x.button}</button></div></div>`);}
function aheadHTML(){const L=nextThing().cards;
  return L.length?String(html`<ul class="nx">${L.map(([label,title,state])=>html`<li><span class="small">${label}</span><strong>${title}</strong>${state?html`<span class="small">${state}</span>`:""}</li>`)}</ul>`):"";}
/* These views have no place in the menu, so their doors are here. */
function doorsHTML(){return String(html`<p class="small muted nx-d">${$t("Also here:")} <button class="link-btn" type="button" data-one-go="careers">${$t("Example roles")}</button> · <button class="link-btn" type="button" data-one-go="change">${$t("Change")}</button> · <a href="${FUNNEL_URL}#${CARD_SLUG[GOAL]}" target="_blank" rel="noopener noreferrer">${$t("Job Funnel")}<span class="sr"> ${$t("(opens in a new tab)")}</span></a></p>`);}
/* The kit's focus is the work of AI transformation and enablement, so its two plans come first. All the plans that the person does not follow are in one closed line. */
const MAIN_PLANS=["aen","ai"];
function manyPlans(){return OV_SESSION.filter(g=>cardWeeksFor(g).some(w=>w.dn||w.hrs>0)).length>1;}
function foldPlans(grid){const mine=hasPlan(),all=[...grid.children],main=c=>MAIN_PLANS.includes(c.dataset.goal),rest=all.filter(c=>!mine||c.dataset.goal!==GOAL);if(!rest.length)return;
  const more=document.createElement("details");more.className="more ov-more";
  more.innerHTML=String(html`<summary>${mine?$f($t("Your plan is {c}. See the other four plans"),{c:$t(OV_CARD[GOAL])}):$t("See all five plans")}</summary><div class="pick-grid ov-grid"></div>`);
  more.lastElementChild.append(...rest.filter(main),...rest.filter(c=>!main(c)));grid.replaceWith(more);more.insertAdjacentHTML("afterend",doorsHTML());}

/* ---- the way over for a person who used the job views while they were on this page ----
   A board, stars, notes, a CV, stories, Compass and Grow are still in this browser and in the account, under names that
   start with jf-. While they are there, the Overview offers them as the file that the Job Funnel loads (its move.js). */
const JF_STORE=["jf-stage","jf-notes","jf-moved","jf-next","jf-star","jf-chk","jf-board-at","jf-profile","jf-cv","jf-cvrec","jf-cvrec-aside","jf-cvrec-synced","jf-cvoff","jf-coach","jf-coach-sel","jf-compass","jf-compass-ui","jf-grow","jf-grow-res","jf-filt","jf-dens"];
const JF_DOCS=["profile","board","cv","coach","compass","grow","growres","recruit"];
const jfRead=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const jfFull=t=>{const o=po(typeof t==="string"?(()=>{try{return JSON.parse(t);}catch(e){return null;}})():t);return Object.keys(o).length>0;};
let jfAccount=null;
/* Every part of the account that the job views used. It fails when the account does not answer, because a file with a hole looks complete. */
async function jfDocs(){const c=window.claude;if(!c||typeof c.use!=="function")return{};const db=await c.use("db");if(!db)return{};
  const out={};await Promise.all(JF_DOCS.map(async n=>{const s=await db.doc("data/users/me/jf-"+n).get(),d=s&&s.exists?po(s.data()):{};const j=typeof d.json==="string"?d.json:d.rec&&typeof d.rec==="object"?JSON.stringify(d.rec):"";if(j)out[n]={json:j,updatedAt:+d.updatedAt||0};}));return out;}
const jfHere=()=>["jf-stage","jf-notes","jf-star","jf-cvrec","jf-coach","jf-compass","jf-grow"].some(k=>jfFull(jfRead(k)));
const jfAny=()=>jfHere()||!!jfAccount&&["board","cv","coach","compass","grow"].some(n=>jfAccount[n]&&jfFull(jfAccount[n].json));
function leaveHTML(){return String(html`<section class="jf-left" id="jf-left" aria-labelledby="jf-left-h" ${trusted(jfAny()&&LS.get("rs2.jfleft")!=="no"?"":"hidden")}><h3 id="jf-left-h">${$t("Your job search has moved")}</h3><p>${$t("Your board, stars and CV from this page go to the Job Funnel in one file. Save it here. Then load it there: open the menu ⋯ and choose Back up my job data.")}</p><p class="jn-a"><button class="btn sm" type="button" id="jf-save">${$t("Save my data to a file")}</button><a class="btn sm ghost" href="${FUNNEL_URL}" target="_blank" rel="noopener noreferrer">${$t("Open the Job Funnel")}<span class="sr"> ${$t("(opens in a new tab)")}</span></a><button class="btn sm ghost" type="button" id="jf-done">${$t("Hide this")}</button></p><p class="small muted" id="jf-note" role="status"></p></section>`);}
async function jfSave(){const say=m=>{const n=$("#jf-note");if(n)n.textContent=m;};say($t("Getting your data…"));
  let docs;try{docs=await Promise.race([jfDocs(),new Promise((ok,no)=>setTimeout(()=>no(new Error("slow")),15000))]);}catch(e){return say($t("Your account did not answer, so no file was saved. Try again."));}
  const store={};JF_STORE.forEach(k=>{const v=jfRead(k);if(v!==null)store[k]=v;});
  const at=new Date().toISOString(),name="job-funnel-data-"+at.slice(0,10)+".json",text=JSON.stringify({app:"job-funnel",v:1,at:at,store:store,docs:docs});
  try{const d=window.claude&&window.claude.use?await window.claude.use("downloads"):null;
    if(d)await d.save({filename:name,data:new TextEncoder().encode(text).buffer});
    else{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
  }catch(e){return say($t("The file was not saved. Try again."));}
  say($f($t("Saved {f}. It holds your CV and notes, so keep it private. Your data also stays here."),{f:name}));}
document.addEventListener("click",e=>{const id=e.target.id;if(id==="jf-save")jfSave();else if(id==="jf-done"){LS.set("rs2.jfleft","no");$("#jf-left").hidden=true;}});
jfDocs().then(d=>{jfAccount=d;const el=$("#jf-left");if(el&&jfAny()&&LS.get("rs2.jfleft")!=="no")el.hidden=false;},()=>{});

/* First 90 days: a short plan for a new role. Shared by the five cards, saved like the other plans. */
const F90=[
  ["Days 1 to 30: listen",["Ask your manager what a good first 90 days looks like, and write the answer down.","Talk to ten people who depend on your role. Ask each one what works and what does not.","Write a one-page map: the people, the tools, the numbers and the open problems.","Choose one small problem that you can finish in the next month."]],
  ["Days 31 to 60: deliver one thing",["Take a baseline before you change anything.","Finish the small problem, and show the before and the after.","Ask two colleagues what to keep and what to change in how you work.","Keep one hour a week for practice, on the plan that brought you here."]],
  ["Days 61 to 90: make it yours",["Show your result to your manager, and agree on the next two goals.","Write how you did it, so another person can repeat it.","Thank three people who helped you to make the move.","Write your new two-sentence story. Update your profile and your CV."]]];
const normF90=raw=>{const s=po(raw),done={};F90.forEach(([,L],b)=>L.forEach((x,i)=>{if(po(s.done)[b+"-"+i]===true)done[b+"-"+i]=true;}));return{start:/^\d{4}-\d\d-\d\d$/.test(s.start)?s.start:"",done,note:str(s.note,8000)};};
S.first90=makeStore("first90",()=>({start:"",done:{},note:""}),normF90,true);BACKUP_STORES.push("first90");
/* A save to the account waits a moment. The mark keeps the change if the page closes before that: the next visit sends it. An account
   that was here and went away gets the mark too. */
Object.keys(S).forEach(k=>{const s=S[k],save=s.save,attach=s.attach;s.attach=function(db){s.had=true;attach(db);};s.save=function(){if(s.ref||s.had)LS.set("rs2."+s.name+".dirty","1");save();};});
function renderFirst90(){
  const d=S.first90.data,all=F90.reduce((n,b)=>n+b[1].length,0),n=Object.keys(d.done).length;
  const day=d.start?Math.round((parseD(isoToday())-parseD(d.start))/864e5)+1:0;
  const when=!d.start?$t("Set a day to see the dates."):day<1?$f($t("You start in {n} days. Until then, ask your manager what to read, and list ten people to meet."),{n:1-day}):day>90?$t("Your first 90 days are over."):$f($t("Today is day {n} of 90."),{n:day});
  $("#sec-first90").innerHTML=String(html`<div class="sec-h">${trusted(crumbs("first90"))}<h2>${$t("First 90 days")}</h2></div>
  <div class="block"><label class="fld f90-s">${$t("The day you start")}<input type="date" id="f90-start" value="${d.start}"></label><p class="small muted" role="status">${when} ${$f($t("{n} of {all} done."),{n:n,all:all})}</p>${day>90?html`<p><button class="btn sm" type="button" data-one-go="overview">${$t("See the other plans")}</button></p>`:""}</div>
  <div class="cols">${F90.map(([name,list],b)=>html`<div class="block"><h3>${$t(name)}</h3>${d.start?html`<p class="small muted">${fmtRange(addDays(parseD(d.start),b*30),addDays(parseD(d.start),b*30+29))}</p>`:""}<ul class="checks">${list.map((x,i)=>html`<li><label><input type="checkbox" data-f90="${b}-${i}"${d.done[b+"-"+i]?trusted(" checked"):""}><span>${$t(x)}</span></label></li>`)}</ul></div>`)}</div>
  <div class="block"><label class="fld">${$t("What you heard, and what you will do about it")}<textarea id="f90-note" rows="5" maxlength="8000">${d.note}</textarea></label></div>`);}
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.closest||!t.closest("#sec-first90"))return;const d=S.first90.data;
  if(t.dataset.f90){if(t.checked)d.done[t.dataset.f90]=true;else delete d.done[t.dataset.f90];}
  else if(t.id==="f90-start"){if(t.value&&t.value<"2000")return;d.start=t.value;}else return;
  S.first90.save();const key=t.dataset.f90;renderFirst90();/* the date box gives the focus on by itself (dateDone, keepFocus) */if(key)document.querySelector('[data-f90="'+key+'"]')?.focus();});
document.addEventListener("input",e=>{if(e.target&&e.target.id==="f90-note"){S.first90.data.note=e.target.value;S.first90.save();}});
/* A button in another view that leads to the Overview promises the plans, so their line is open. */
function openPlans(){const m=$("#sec-overview .ov-more");if(m){m.open=true;m.scrollIntoView({block:"nearest"});}}
/* After a button inside a view opens another view, the focus goes to the new view, not to the hidden button. */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-one-go]");if(!b)return;setTab(b.dataset.oneGo);focusTitle();if(b.dataset.oneGo==="overview")openPlans();});

/* Undo for six seconds after a removal in the kit, and for as long as the focus is on it. It compares the saved data before and after. */
let undoT=null;
function undoOffer(was){let el=$("#one-undo");if(!el){el=document.createElement("div");el.id="one-undo";el.className="one-undo";el.setAttribute("role","status");document.body.append(el);}
  el.innerHTML=String(html`<span>${$t("Removed.")}</span> <button class="link-btn" type="button">${$t("Undo")}</button>`);el.hidden=false;const b=el.querySelector("button"),wait=()=>{undoT=setTimeout(()=>{if(document.activeElement===b&&b.matches(":focus-visible"))wait();else el.hidden=true;},6000);};clearTimeout(undoT);wait();setTimeout(()=>b.focus({preventScroll:true}),0);
  el.querySelector("button").addEventListener("click",()=>{was.forEach(([k,json])=>{S[k].data=S[k].norm(JSON.parse(json));S[k].save();});el.hidden=true;renderAll();focusTitle();});}
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("[data-exp-del],[data-snap-del],[data-le-del],[data-mem-del]"))return;
  const before=Object.keys(S).map(k=>[k,JSON.stringify(S[k].data)]);
  setTimeout(()=>{const was=before.filter(([k,json])=>JSON.stringify(S[k].data)!==json);if(was.length)undoOffer(was);},0);},true);

/* ---- the news, the Library additions and the check dates come with the page (content/). A database can have more: an item that a
   person added there, or a run that came later. For the same item the page wins, and for a check the newer day. ---- */
const cameDocs=n=>pa(po(window.KIT_CONTENT)[n]).map(x=>({id:x.id,data:()=>x}));
const withCame=(n,docs)=>{const mine=cameDocs(n),ids=new Set(mine.map(d=>d.id));return mine.concat(docs.filter(d=>!ids.has(d.id)));};
/* Two items can share the six letters of the short name. The first one keeps it, because a tick is saved under it, and the others get the whole id. */
function setLibrary(docs){const seen={};custom=withCame("resources",docs).map(toCustom).filter(Boolean).map(r=>{if(seen[r.id])r.id="MY-"+r.key;seen[r.id]=1;return r;});}
/* An event leaves the list three days after its first day. */
const isOver=n=>n.cat==="event"&&!!n.date&&n.date<iso(addDays(parseD(isoToday()),-3));
function setNews(docs){newsItems=withCame("news",docs).map(toNewsItem).filter(n=>n&&!isOver(n)).sort((a,b)=>(b.date||"").localeCompare(a.date||""));}
function checksWith(docs){const m={};docs.concat(cameDocs("checks")).forEach(d=>{const x=po(d.data()),id=String(d.id);if(!/^[A-Z]{2,4}-\d{2,3}$/.test(id)||!/^\d{4}-\d\d-\d\d$/.test(x.ck||"")||m[id]&&m[id].ck>x.ck)return;m[id]={ck:x.ck,ok:x.ok!==false,note:str(x.note,200)};});return m;}
setLibrary([]);setNews([]);checks=checksWith([]);checksSig=JSON.stringify(checks);

/* ---- on the site of the portfolio, Claude does not answer. AWAY is the way to this kit on claude.ai (inside.js), and null elsewhere.
   An "ask" button copies its question there, with that way beside it, and the page of the advisors says where they are. ---- */
const AWAY=window.PORTFOLIO_CLAUDE||null;
if(AWAY)document.documentElement.classList.add("is-away");
const askNames=()=>$$("[data-ask-res],[data-ask-week],[data-ask],[data-rc-tutor],[data-ask-news]").forEach(b=>{if(b.dataset.away)return;b.dataset.away="1";b.textContent=b.dataset.askWeek?$t("Copy a prompt to plan this week"):$t("Copy the question");});
/* The profile is for the advisors, so the welcome asks only for the first Monday. */
const oneStep=()=>{const l=$(".wl-lede"),t=$t("One quick step. Everything else can wait for week 1.");if(l&&l.textContent!==t)l.textContent=t;};
/* A filter, a pick or a save draws these again, so the names go with what is drawn. */
if(AWAY)new MutationObserver(()=>{oneStep();if(guideDead)askNames();}).observe($("main"),{childList:true,subtree:true});
/* How it works names the button as it is here. */
function howNames(){const w=document.createTreeWalker($("#sec-how"),4);while(w.nextNode())w.currentNode.data=w.currentNode.data.replace(/The Ask the advisory board button|El botón Preguntarle al consejo asesor/,$t("The Copy the question button"));}
function askAway(){if(!AWAY)return;
  const r=$("#sec-how .route");oneStep();   /* How it works leaves the part of the advisors out */
  if(r)r.closest(".block").hidden=true;howNames();
  if(!guideDead)return;
  askNames();
  const g=$("#guide");if(g.classList.contains("away"))return;g.classList.add("away");
  $("#g-sub").textContent=$t("Eight advisors and a Chair");
  $(".g-head").insertAdjacentHTML("afterend",String(html`<div id="g-away"><p>${$t("The advisors are Claude, so they answer on claude.ai, with a Claude account. They read the plan that is saved there.")}</p><p class="g-go"></p><p class="small muted">${$t("What you wrote here does not go along by itself. Save a copy here, and bring it in there.")}</p><p>${trusted(carryButtons())}</p></div>`));
  $(".g-go").append(AWAY.link($t("Open on claude.ai ↗"),"btn"));}
function askedAway(a){a.textContent=AWAY?$t("Question copied"):$t("Prompt copied");if(AWAY&&!(a.nextElementSibling&&a.nextElementSibling.matches(".ask-go")))a.after(AWAY.link($t("Open on claude.ai ↗"),"ask-go"));}
function rolesAway(){const s=$("#sec-careers");
  s.innerHTML=String(html`<div class="sec-h">${trusted(crumbs("careers"))}<h2>${$t("Example roles")}</h2><p>${$t("Real job postings for each plan are on claude.ai, with what they ask for and the skills of this kit that match.")}</p><p class="g-go"></p></div>`);
  s.querySelector(".g-go").append(AWAY.link($t("Open on claude.ai ↗"),"btn"));}
/* A browser download, for a page with no way of its own to save a file. */
async function saveHere({filename,data}){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/octet-stream"}));a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}

/* ---- a plan goes along in one file: the portfolio makes it from all that the kit saved (PORTFOLIO_COPY), and its view "Bring your work" takes it in ---- */
/* What only the screen has: a part that the browser refused to keep, or one that the account has not seen. */
function unkept(){const o={};Object.keys(S).forEach(k=>{const s=S[k],own=demoReal&&s.data===demoSet[k]?demoReal[k]:s.data;if(s.refused||s.localDirty)o["rs2."+s.name]=JSON.stringify(own);});if(Object.keys(o).length&&!LS.get("rs2.goal"))o["rs2.goal"]=GOAL;return o;}
const carryButtons=()=>'<button class="link-btn" type="button" data-file="backup">'+esc($t("Save a copy of my plan"))+'</button> · <button class="link-btn" type="button" data-bring>'+esc($t("Bring a plan"))+"</button>";
const keptHTML=()=>'<p class="note-box offline-note">'+esc($t("Your plan stays in this browser, and clearing the browser clears it."))+" "+carryButtons()+"</p>";
const SITE_KIT="https://pablomzz.github.io/portfolio/ai-coach-kit/";
/* One line on the Overview: on the site for a person with no plan here, and on claude.ai for a person with one, until they hide it. */
function carryHTML(){if(!window.PORTFOLIO_COPY)return"";
  if(AWAY)return hasPlan()?"":String(html`<p class="small muted carry">${$t("Did you use this kit on claude.ai?")} <button class="link-btn" type="button" data-bring>${$t("Bring your plan")}</button></p>`);
  return !hasPlan()||LS.get("rs2.carry")==="no"?"":String(html`<p class="small muted carry" id="carry">${$t("The kit also opens with no Claude account, on")} <a href="${SITE_KIT}" target="_blank" rel="noopener">pablomzz.github.io</a>. ${$t("Your plan can go along in one file.")} <button class="link-btn" type="button" data-file="backup">${$t("Save a copy of my plan")}</button> · <button class="link-btn" type="button" data-carry-no>${$t("Hide this")}</button></p>`);}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bring],[data-carry-no]");if(!t)return;
  if("bring" in t.dataset)window.PORTFOLIO_BRING();else{LS.set("rs2.carry","no");$("#carry").remove();focusTitle();}});
