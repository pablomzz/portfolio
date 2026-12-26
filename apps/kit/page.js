/* ================= the kit as a project of its own (apps/kit) =================
   build.js puts this file in the kit's own scope, before the boot part. */
/* The eight steps: short name, title, what to do, and the views that help. The reader picks the step they are on, and
   this browser keeps it (rs2.step). Nothing counts or scores it. */
const JOURNEY=[
  ["Choose","Choose a direction","Read what real roles ask for, and pick the direction that is closest to what you like doing. Then open a plan.",[["careers","Example roles"]]],
  ["Gaps","Know your gaps","Set your level in each skill, and see where your plan starts.",[["skills","Skills"]]],
  ["Test","Test it small","Try the work inside your current job before you commit to it.",[["proof","Experiments"]]],
  ["Learn","Build the skill","Practise about one hour a week. Do more than you read.",[["path","Path"],["library","Learn"]]],
  ["Proof","Collect proof","Finish work with a before and an after. Ask someone in the field to check it, and link it to a skill.",[["field","Field"],["skills","Skills"]]],
  ["Story","Change your circle and your story","Meet people who do the work. Learn to explain your move in two sentences.",[["field","Field"],["change","Change"]]],
  ["Role","Get the role","The search has its own page, the Job Funnel: open roles, a CV editor and interview practice.",[["roles","Open the Job Funnel"],["careers","Example roles"]]],
  ["Start","Start your new role","Use a plan for your first 90 days. Then choose the next step.",[["first90","First 90 days"]]]];
/* Without a choice, a reader who already works on a plan starts at step 4. */
const jnStep=()=>{const v=LS.get("rs2.step"),n=+v;if(v&&n>=0&&n<JOURNEY.length)return Math.floor(n);return LS.get("rs2.goal")&&cardWeeksFor(GOAL).some(w=>w.dn||w.hrs>0)?3:0;};
function stepHTML(){const n=jnStep(),[,name,line,links]=JOURNEY[n];
  return String(html`<h4>${$f($t("Step {n}. {name}"),{n:n+1,name:$t(name)})}</h4><p>${$t(line)}</p><p class="jn-a">${links.map(([id,label],i)=>id==="roles"?html`<a class="btn sm" href="${FUNNEL_URL}#${CARD_SLUG[GOAL]}" target="_blank" rel="noopener noreferrer">${$t(label)}<span class="sr"> ${$t("(opens in a new tab)")}</span></a>`:html`<button class="btn sm${i?" ghost":""}" type="button" data-one-go="${id}">${$t(label)}</button>`)}</p>`);}
function journeyHTML(){const n=jnStep();return String(html`<section class="jn" aria-labelledby="jn-h"><h3 id="jn-h">${$t("Where are you now?")}</h3><div class="jn-r" role="group" aria-labelledby="jn-h">${JOURNEY.map(([short,name],i)=>html`<button type="button" data-jn="${i}" aria-pressed="${i===n}" aria-label="${$f($t("{n} {short}. {name}"),{n:i+1,short:$t(short),name:$t(name)})}"><b>${i+1}</b> <span>${$t(short)}</span></button>`)}</div><div class="jn-b" id="jn-b" aria-live="polite">${trusted(stepHTML())}</div></section>`);}
const plansTitle=()=>String(html`<h3 class="jn-p">${$t("Two plans for AI transformation and enablement")}</h3>`);
/* A person with no plan and nothing begun. The page then starts with the plans, and leaves out the weeks of a plan that nobody chose. */
/* The page itself fills in these parts of the main store: the date moves with the day, and the profile and the plan of the week start as samples. */
const bare=d=>{const{startDate,play,profile,kata,persona,...rest}=d;return rest;};
/* A first visit has the store as the page first makes it, and a later one the store as it was read back. Both take the same shape here, and an empty part says nothing. */
const lean=v=>v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,lean(v[k])]).filter(([,x])=>x&&(typeof x!=="object"||Object.keys(x).length))):v;
const same=(a,b)=>JSON.stringify(lean(a))===JSON.stringify(lean(b));
const untouched=k=>{const now=S[k].norm(S[k].data),none=S[k].norm(null);return k==="main"?same(bare(now),bare(none))&&profileBlank():same(now,none);};
function fresh(){return!LS.get("rs2.goal")&&!LS.get("rs2.wl1")&&Object.keys(S).every(untouched)&&!OV_SESSION.some(g=>cardWeeksFor(g).some(w=>w.dn||w.hrs>0));}
/* The mark changes with each redraw of the top, with each save, and after the start, because a link can open a plan there. */
const markNew=()=>document.documentElement.classList.toggle("kit-new",fresh());
beforeTop.add(markNew);setTimeout(markNew,0);
/* What the first twelve weeks of each plan aim for. Each line says less than its source: the challenge of Part 1 in the pack, and "What this kit is for" for the plan ai. */
const FIRST12={
  ai:"Three things that you built and other people use, and three engineers who reviewed your work.",
  aen:"Ten uses of AI scored, and the first workflow of your own to redesign.",
  atl:"One agent that someone else uses every week, and numbers that show what changed.",
  fdpm:"The basics of an AI workflow that you can run and explain, and one deployment case with a named reviewer.",
  safety:"One evaluation that you ran yourself, and a test set with expected answers."};
/* The kit's focus is the work of AI transformation and enablement. Its two plans come first, and the other three are one click away. */
const MAIN_PLANS=["aen","ai"];
function manyPlans(){return OV_SESSION.filter(g=>cardWeeksFor(g).some(w=>w.dn||w.hrs>0)).length>1;}
function foldPlans(grid,cur){const rest=[...grid.children].filter(c=>!MAIN_PLANS.includes(c.dataset.goal));if(!rest.length)return;
  const more=document.createElement("details");more.className="more ov-more";more.open=rest.some(c=>c.dataset.goal===cur);
  more.innerHTML=String(html`<summary>${$f($t("Three more plans: {p}"),{p:rest.map(c=>$t(OV_CARD[c.dataset.goal])).join(", ")})}</summary><div class="pick-grid ov-grid"></div>`);
  more.lastElementChild.append(...rest);grid.after(more);}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-jn]");if(!b)return;LS.set("rs2.step",b.dataset.jn);$$("[data-jn]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("#jn-b").innerHTML=stepHTML();});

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
/* A save to the account waits a moment. The mark keeps the change if the page closes before that: the next visit sends it. */
Object.keys(S).forEach(k=>{const s=S[k],save=s.save;s.save=function(){if(s.ref)LS.set("rs2."+s.name+".dirty","1");save();markNew();};});
function renderFirst90(){
  const d=S.first90.data,all=F90.reduce((n,b)=>n+b[1].length,0),n=Object.keys(d.done).length;
  const day=d.start?Math.round((parseD(isoToday())-parseD(d.start))/864e5)+1:0;
  const when=!d.start?$t("Set a day to see the dates."):day<1?$f($t("You start in {n} days. Until then, ask your manager what to read, and list ten people to meet."),{n:1-day}):day>90?$t("Your first 90 days are over."):$f($t("Today is day {n} of 90."),{n:day});
  $("#sec-first90").innerHTML=String(html`<div class="sec-h">${trusted(crumbs("first90"))}<h2>${$t("First 90 days")}</h2></div>
  <div class="block"><label class="fld f90-s">${$t("The day you start")}<input type="date" id="f90-start" value="${d.start}"></label><p class="small muted" role="status">${when} ${$f($t("{n} of {all} done."),{n:n,all:all})}</p>${day>90?html`<p><button class="btn sm" type="button" data-one-go="overview">${$t("Choose a direction again")}</button></p>`:""}</div>
  <div class="cols">${F90.map(([name,list],b)=>html`<div class="block"><h3>${$t(name)}</h3>${d.start?html`<p class="small muted">${fmtRange(addDays(parseD(d.start),b*30),addDays(parseD(d.start),b*30+29))}</p>`:""}<ul class="checks">${list.map((x,i)=>html`<li><label><input type="checkbox" data-f90="${b}-${i}"${d.done[b+"-"+i]?trusted(" checked"):""}><span>${$t(x)}</span></label></li>`)}</ul></div>`)}</div>
  <div class="block"><label class="fld">${$t("What you heard, and what you will do about it")}<textarea id="f90-note" rows="5" maxlength="8000">${d.note}</textarea></label></div>`);}
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.closest||!t.closest("#sec-first90"))return;const d=S.first90.data;
  if(t.dataset.f90){if(t.checked)d.done[t.dataset.f90]=true;else delete d.done[t.dataset.f90];}
  else if(t.id==="f90-start"){if(t.value&&t.value<"2000")return;d.start=t.value;}else return;
  S.first90.save();const key=t.dataset.f90;renderFirst90();/* the date box gives the focus on by itself (dateDone, keepFocus) */if(key)document.querySelector('[data-f90="'+key+'"]')?.focus();});
document.addEventListener("input",e=>{if(e.target&&e.target.id==="f90-note"){S.first90.data.note=e.target.value;S.first90.save();}});
/* After a button inside a view opens another view, the focus goes to the new view, not to the hidden button. */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-one-go]");if(!b)return;setTab(b.dataset.oneGo);focusTitle();});

/* Undo for six seconds after a removal in the kit, and for as long as the focus is on it. It compares the saved data before and after. */
let undoT=null;
function undoOffer(was){let el=$("#one-undo");if(!el){el=document.createElement("div");el.id="one-undo";el.className="one-undo";el.setAttribute("role","status");document.body.append(el);}
  el.innerHTML=String(html`<span>${$t("Removed.")}</span> <button class="link-btn" type="button">${$t("Undo")}</button>`);el.hidden=false;const b=el.querySelector("button"),wait=()=>{undoT=setTimeout(()=>{if(document.activeElement===b&&b.matches(":focus-visible"))wait();else el.hidden=true;},6000);};clearTimeout(undoT);wait();setTimeout(()=>b.focus({preventScroll:true}),0);
  el.querySelector("button").addEventListener("click",()=>{was.forEach(([k,json])=>{S[k].data=S[k].norm(JSON.parse(json));S[k].save();});el.hidden=true;renderAll();focusTitle();});}
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("[data-exp-del],[data-snap-del],[data-le-del],[data-mem-del]"))return;
  const before=Object.keys(S).map(k=>[k,JSON.stringify(S[k].data)]);
  setTimeout(()=>{const was=before.filter(([k,json])=>JSON.stringify(S[k].data)!==json);if(was.length)undoOffer(was);},0);},true);
