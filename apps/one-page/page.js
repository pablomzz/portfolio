/* ================= one page: the kit with the job board inside (apps/one-page) =================
   build.js puts this file in the kit's own scope, before the boot part. The job views run in one frame (jobs/index.html)
   that loads when the reader opens the first of them and then stays, so a filter or an open form is kept. */
const JOB_VIEWS={"jf-compass":"compass","jf-grow":"grow","jf-board":"board","jf-cv":"cv","jf-coach":"coach"};
/* The eight steps: short name, title, what to do, and the views that help. The reader picks the step they are on, and
   this browser keeps it (rs2.step). Nothing counts or scores it. */
const JOURNEY=[
  ["Choose","Choose a direction","Set what you love in Compass, and see which plan your closest roles fit. Then open a plan below.",[["jf-compass","Compass"],["careers","Example roles"]]],
  ["Gaps","Know your gaps","See the gaps between you and real roles. Then set your level in each skill.",[["jf-grow","Grow"],["skills","Skills"]]],
  ["Test","Test it small","Try the work inside your current job before you commit to it.",[["proof","Experiments"]]],
  ["Learn","Build the skill","Practise about one hour a week. Do more than you read.",[["path","Path"],["library","Learn"]]],
  ["Proof","Collect proof","Finish work with a before and an after. Ask someone in the field to check it, and link it to a skill.",[["field","Field"],["skills","Skills"]]],
  ["Story","Change your circle and your story","Meet people who do the work. Learn to explain your move in two sentences.",[["field","Field"],["jf-coach","Interviews"],["change","Change"]]],
  ["Role","Get the role","Tailor your CV, apply to a few roles each week and prepare each interview.",[["roles","Roles for this plan"],["jf-board","All jobs"],["jf-cv","CV"],["jf-coach","Interviews"]]],
  ["Start","Start your new role","Use a plan for your first 90 days. Then choose the next step.",[["first90","First 90 days"]]]];
/* Without a choice, a reader who already works on a plan starts at step 4. */
const jnStep=()=>{const v=LS.get("rs2.step"),n=+v;if(v&&n>=0&&n<JOURNEY.length)return Math.floor(n);return LS.get("rs2.goal")&&cardWeeksFor(GOAL).some(w=>w.dn||w.hrs>0)?3:0;};
function stepHTML(){const n=jnStep(),[,name,line,links]=JOURNEY[n];
  return String(html`<h4>${$f($t("Step {n}. {name}"),{n:n+1,name:$t(name)})}</h4><p>${$t(line)}</p><p class="jn-a">${links.map(([id,label],i)=>html`<button class="btn sm${i?" ghost":""}" type="button" ${trusted(id==="roles"?'data-one-roles="'+CARD_SLUG[GOAL]+'"':'data-one-go="'+id+'"')}>${$t(label)}</button>`)}</p>`);}
function journeyHTML(){const n=jnStep();return String(html`<section class="jn" aria-labelledby="jn-h"><h3 id="jn-h">${$t("Where are you now?")}</h3><div class="jn-r" role="group" aria-labelledby="jn-h">${JOURNEY.map(([short,name],i)=>html`<button type="button" data-jn="${i}" aria-pressed="${i===n}" aria-label="${$f($t("Step {n}, {short}: {name}"),{n:i+1,short:$t(short),name:$t(name)})}"><b>${i+1}</b><span>${$t(short)}</span></button>`)}</div><div class="jn-b" id="jn-b" aria-live="polite">${trusted(stepHTML())}</div></section><h3 class="jn-p">${$t("Two plans for AI transformation and enablement")}</h3>`);}
/* The kit's focus is the work of AI transformation and enablement. Its two plans come first, and the other three are one click away. */
const MAIN_PLANS=["aen","ai"];
function manyPlans(){return OV_SESSION.filter(g=>cardWeeksFor(g).some(w=>w.dn||w.hrs>0)).length>1;}
function foldPlans(grid,cur){const rest=[...grid.children].filter(c=>!MAIN_PLANS.includes(c.dataset.goal));if(!rest.length)return;
  const more=document.createElement("details");more.className="more ov-more";more.open=rest.some(c=>c.dataset.goal===cur);
  more.innerHTML=String(html`<summary>${$f($t("Three more plans: {p}"),{p:rest.map(c=>$t(OV_CARD[c.dataset.goal])).join(", ")})}</summary><div class="pick-grid ov-grid"></div>`);
  more.lastElementChild.append(...rest);grid.after(more);}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-jn]");if(!b)return;LS.set("rs2.step",b.dataset.jn);$$("[data-jn]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("#jn-b").innerHTML=stepHTML();});
/* On Today, for a reader who is at the steps with the job search: one line, and one button. */
function moveLine(){return jnStep()<5||jnStep()>6?"":String(html`<p class="mv-line"><strong>${$t("Job search:")}</strong> ${$t("follow-ups first, then one application.")} <button class="link-btn" type="button" data-one-go="jf-board">${$t("Open Jobs")}</button></p>`);}

/* The job frame. Its page reads window.parent.claude, so a sign-in, the saved data and the Claude buttons work there too.
   Its saved documents get the prefix jf-, because the kit also has a document named coach. Objects are copied here, so
   the host page receives its own plain objects. */
const plain=x=>x===undefined?x:JSON.parse(JSON.stringify(x));
function jobDb(db){return{doc(path){const at=String(path).lastIndexOf("/")+1,ref=db.doc(path.slice(0,at)+"jf-"+path.slice(at));
  return{get:()=>ref.get(),set:d=>ref.set(plain(d)),delete:()=>ref.delete(),onSnapshot:(ok,no)=>ref.onSnapshot(ok,no)};}};}
function jobSample(s){const opt=o=>{if(!o)return undefined;const c={};["modelTier","cache","model","effort"].forEach(k=>{if(o[k]!==undefined)c[k]=plain(o[k]);});if(typeof o.onText==="function")c.onText=e=>o.onText(e);return c;};
  const f=(x,o)=>s(plain(x),opt(o));if(s.json)f.json=(x,o)=>s.json(plain(x),opt(o));return f;}
function jobFiles(d){return{save:o=>d.save({filename:String(o.filename),data:new Uint8Array(o.data).slice().buffer})};}
window.KIT_ONE={
  claude:{use:async name=>{const c=window.claude;if(!c||typeof c.use!=="function")return null;const v=await c.use(name);return!v?null:name==="db"?jobDb(v):name==="sample"?jobSample(v):name==="downloads"?jobFiles(v):name==="tts"?{speak:(x,o)=>v.speak(plain(x),plain(o)),stop:()=>v.stop(),onState:f=>v.onState(f)}:v;}},
  view(v){const id="jf-"+v;if(JOB_VIEWS[id]&&tab!==id&&JOB_VIEWS[tab])setTab(id);},
  plan(slug){const g=Object.keys(CARD_SLUG).find(k=>CARD_SLUG[k]===slug);if(g)jumpTo(g,1,null);}};
let jobFrame=null,jobReady=null;
const jobApi=()=>{try{return jobFrame.contentWindow.JFSHELL||null;}catch(e){return null;}};
/* The frame can load again by itself, for example after a new profile or a data file. So its functions are read each
   time, and after each load the frame opens the view that the menu shows. */
function openJobs(){
  if(jobReady)return jobReady;
  const host=$("#jobs-host"),note=host.querySelector("p");note.hidden=false;note.textContent=$t("Opening the job views…");
  jobFrame=document.createElement("iframe");jobFrame.src="jobs/index.html";jobFrame.allow="microphone; autoplay";
  const mine=jobFrame,slow=setTimeout(()=>{note.textContent=$t("Still loading. The connection is slow.");},25000);
  jobReady=new Promise((ok,no)=>mine.addEventListener("load",()=>{clearTimeout(slow);if(!jobApi())return no(new Error("frame"));note.hidden=true;ok();if(JOB_VIEWS[tab])jobApi().view(JOB_VIEWS[tab]);}));
  /* a failed load is forgotten, so the next press on a job view tries again */
  jobReady.catch(()=>{jobReady=null;mine.remove();note.hidden=false;note.textContent=$t("The job views could not open. Choose one in the menu to try again.");});
  host.append(jobFrame);return jobReady;}
/* shellTab calls this for each tab: the frame shows for a job view and hides for the others */
function showJobs(t){const v=JOB_VIEWS[t],host=$("#jobs-host");host.hidden=!v;$("#shell").classList.toggle("on-jobs",!!v);$("#shelf").hidden=t!=="today"&&t!=="path";document.documentElement.style.setProperty("--one-bar",($(".top")&&getComputedStyle($(".top")).position!=="sticky"?$(".top").offsetHeight:0)+"px");
  if(jobApi()&&v!=="coach")jobApi().quiet();
  if(!v)return;$("#sec-"+t).hidden=true;
  openJobs().then(()=>{if(tab!==t||!jobApi())return;jobApi().view(v);if(v==="board"&&!document.activeElement.matches(":focus-visible"))jobFrame.contentWindow.focus();},()=>{});
  if(jobFrame)jobFrame.title=navLabel(t);}
function openRoles(slug){setTab("jf-board");openJobs().then(()=>{if(jobApi())jobApi().roles(slug);},()=>{});}
/* a press inside the frame does not reach this page, so an open menu closes when the frame takes the focus */
window.addEventListener("blur",()=>setTimeout(()=>{if(jobFrame&&document.activeElement===jobFrame&&!$("#set-pop").hidden)setOpen(false);},0));
function renderJobs(){}

/* First 90 days: a short plan for a new role. Shared by the five cards, saved like the other plans. */
const F90=[
  ["Days 1 to 30: listen",["Ask your manager what a good first 90 days looks like, and write the answer down.","Talk to ten people who depend on your role. Ask each one what works and what does not.","Write a one-page map: the people, the tools, the numbers and the open problems.","Choose one small problem that you can finish in the next month."]],
  ["Days 31 to 60: deliver one thing",["Take a baseline before you change anything.","Finish the small problem, and show the before and the after.","Ask two colleagues what to keep and what to change in how you work.","Keep one hour a week for practice, on the plan that brought you here."]],
  ["Days 61 to 90: make it yours",["Show your result to your manager, and agree on the next two goals.","Write how you did it, so another person can repeat it.","Thank three people who helped you to make the move.","Write your new two-sentence story. Update your profile and your CV."]]];
const normF90=raw=>{const s=po(raw),done={};F90.forEach(([,L],b)=>L.forEach((x,i)=>{if(po(s.done)[b+"-"+i]===true)done[b+"-"+i]=true;}));return{start:/^\d{4}-\d\d-\d\d$/.test(s.start)?s.start:"",done,note:str(s.note,8000)};};
S.first90=makeStore("first90",()=>({start:"",done:{},note:""}),normF90,true);BACKUP_STORES.push("first90");
/* A save to the account waits a moment. The mark keeps the change if the page closes before that: the next visit sends it. */
Object.keys(S).forEach(k=>{const s=S[k],save=s.save;s.save=function(){if(s.ref)LS.set("rs2."+s.name+".dirty","1");save();};});
function renderFirst90(){
  const d=S.first90.data,all=F90.reduce((n,b)=>n+b[1].length,0),n=Object.keys(d.done).length;
  const day=d.start?Math.round((parseD(isoToday())-parseD(d.start))/864e5)+1:0;
  const when=!d.start?$t("Set a day to see the dates."):day<1?$f($t("You start in {n} days. Until then, ask your manager what to read, and list ten people to meet."),{n:1-day}):day>90?$t("Your first 90 days are over."):$f($t("Today is day {n} of 90."),{n:day});
  $("#sec-first90").innerHTML=String(html`<div class="sec-h">${trusted(crumbs("first90"))}<h2>${$t("First 90 days")}</h2></div>
  <div class="block"><label class="fld f90-s">${$t("The day you start")}<input type="date" id="f90-start" value="${d.start}"></label><p class="small muted" role="status">${when} ${$f($t("{n} of {all} done."),{n:n,all:all})}</p>${day>90?html`<p><button class="btn sm" type="button" data-one-go="jf-compass">${$t("Choose a direction again")}</button></p>`:""}</div>
  <div class="cols">${F90.map(([name,list],b)=>html`<div class="block"><h3>${$t(name)}</h3>${d.start?html`<p class="small muted">${fmtRange(addDays(parseD(d.start),b*30),addDays(parseD(d.start),b*30+29))}</p>`:""}<ul class="checks">${list.map((x,i)=>html`<li><label><input type="checkbox" data-f90="${b}-${i}"${d.done[b+"-"+i]?trusted(" checked"):""}><span>${$t(x)}</span></label></li>`)}</ul></div>`)}</div>
  <div class="block"><label class="fld">${$t("What you heard, and what you will do about it")}<textarea id="f90-note" rows="5" maxlength="8000">${d.note}</textarea></label></div>`);}
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.closest||!t.closest("#sec-first90"))return;const d=S.first90.data;
  if(t.dataset.f90){if(t.checked)d.done[t.dataset.f90]=true;else delete d.done[t.dataset.f90];}
  else if(t.id==="f90-start"){if(t.value&&t.value<"2000")return;d.start=t.value;}else return;
  S.first90.save();const id=t.id||"",key=t.dataset.f90;renderFirst90();const back=key?document.querySelector('[data-f90="'+key+'"]'):$("#"+id);if(back)back.focus();});
document.addEventListener("input",e=>{if(e.target&&e.target.id==="f90-note"){S.first90.data.note=e.target.value;S.first90.save();}});
/* After a button inside a view opens another view, the focus goes to the new view, not to the hidden button. */
function focusView(){if(JOB_VIEWS[tab]){if(jobFrame)jobFrame.focus();return;}const h=$("main section:not([hidden]) h2");if(h){h.setAttribute("tabindex","-1");h.focus({preventScroll:true});}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-one-go],[data-one-roles]");if(!b)return;
  if(b.dataset.oneRoles)openRoles(b.dataset.oneRoles);else setTab(b.dataset.oneGo||"jf-board");focusView();});

/* Undo for six seconds after a removal in the kit, as on the job board. It compares the saved data before and after. */
let undoT=null;
function undoOffer(was){let el=$("#one-undo");if(!el){el=document.createElement("div");el.id="one-undo";el.className="one-undo";el.setAttribute("role","status");document.body.append(el);}
  el.innerHTML=String(html`<span>${$t("Removed.")}</span> <button class="link-btn" type="button">${$t("Undo")}</button>`);el.hidden=false;clearTimeout(undoT);undoT=setTimeout(()=>{el.hidden=true;},6000);
  el.querySelector("button").addEventListener("click",()=>{was.forEach(([k,json])=>{S[k].data=S[k].norm(JSON.parse(json));S[k].save();});el.hidden=true;renderAll();});}
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("[data-exp-del],[data-snap-del],[data-le-del],[data-mem-del]"))return;
  const before=Object.keys(S).map(k=>[k,JSON.stringify(S[k].data)]);
  setTimeout(()=>{const was=before.filter(([k,json])=>JSON.stringify(S[k].data)!==json);if(was.length)undoOffer(was);},0);},true);
