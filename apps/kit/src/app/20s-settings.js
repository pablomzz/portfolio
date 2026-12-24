/* ================= theme (v23) ================= */
/* v32: light mode by default. Only the toggle turns dark mode on; the choice (rs2.theme, this browser only)
   is remembered, and themeMem keeps it working when storage is blocked. The device and the host's stamp no
   longer decide. */
const darkMQ=window.matchMedia("(prefers-color-scheme: dark)");let themeMem="";
function themePick(){const t=LS.get("rs2.theme")||themeMem;return(t==="dark"||t==="light")?t:"";}
function themeNow(){return themePick()||"light";}
function applyTheme(){const r=document.documentElement;r.setAttribute("data-kit-theme",themeNow());
  const dark=themeNow()==="dark",b=$("#theme-tg");if(b){b.setAttribute("aria-pressed",String(dark));b.title=dark?$t("Switch to light mode"):$t("Switch to dark mode");}}
function toggleTheme(){const next=themeNow()==="dark"?"light":"dark";themeMem=next;LS.set("rs2.theme",next);applyTheme();}
const RENDER={overview:renderOverview,today:renderToday,path:renderPath,library:renderLibrary,skills:renderSkills,field:renderField,proof:renderProof,change:renderChange,recall:renderRecall,news:renderNews,report:renderReport,side:renderSide,careers:renderCareers,how:renderHow,notes:renderNotes};
function shellTab(t,keepScroll){
  vzHide();
  /* v216: solo only; an old link to the cohort opens Change */
  if(t==="cohort")t="change";
  if(wide.matches&&t==="guide")t="today";
  tab=t;$("#shell").dataset.tab=t;
  if(t!=="path"&&partView){partView=0;renderTop();}
  $$(".tab").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===t||(NAV_ALIAS[t]===b.dataset.tab))));
  Object.keys(RENDER).forEach(n=>{$("#sec-"+n).hidden=(n!==t);});
  if(t==="how"&&!LS.get("rs2.how")){LS.set("rs2.how","1");renderToday();}
  if(RENDER[t])RENDER[t]();
  tabStops();LS.set("rs2.tab",t);revealTab();if(!keepScroll)window.scrollTo(0,0);setComposer();
}
/* v45: settings and a full reset to a clean slate */
let setStep=0;
function renderSettings(){const p=$("#set-pop");if(!p)return;
  p.innerHTML=setStep===0?(()=>{
    /* v72: minimal settings. One row per switch: a label and one short line under it. Links at the bottom. */
    const row=(id,on,lab,hint,extra)=>'<label class="set-row" for="'+id+'"><span class="set-txt"><span class="set-lab">'+lab+'</span><span class="set-hint">'+hint+'</span></span><input type="checkbox" role="switch" id="'+id+'"'+(extra||"")+(on?" checked":"")+"></label>";
    const coh=!!(cohortCol&&meId)&&!SOLO(),con=!!(myCohort()||{}).on;
    return'<h3>'+$t("Settings")+'</h3><div class="set-list">'
     +(coh?row("set-coh-on",con,$t("Show me in the cohort"),$t("Others see your week and counts. Notes stay private."),' data-coh-on="1"'):"")
     +(coh?row("stamps-on",!M().play.hide,$t("Show my stamps on my cohort card"),$t("Milestones you reached.")):"")
     +row("play-on",!M().play.off,$t("Weekly quest, stamps and nudges"),$t("Turn off for a quieter Today."))
     +(FEAT.demo?row("demo-on",demoOn(),$t("Demo mode"),$t("A sample coach fills every tab. Nothing is saved."))
     +'<label class="set-sel" for="demo-kind"><span class="set-hint">'+$t("Which demo")+'</span><select id="demo-kind">'+DEMO_KINDS.map(x=>'<option value="'+x[0]+'"'+(demoKind()===x[0]?" selected":"")+">"+esc(x[1])+"</option>").join("")+"</select></label>":"")
     +'</div>'+(fileMsg?'<div class="set-msg"><p class="small">'+esc(fileMsg.note)+'</p>'+(fileMsg.text?'<textarea readonly class="set-copy" rows="5" aria-label="'+$t("File contents")+'">'+esc(fileMsg.text)+'</textarea>':"")+"</div>":"")+'<div class="set-foot"><button class="link-btn" type="button" data-backlog="open" hidden>'+$t("Ideas board")+'</button><button class="link-btn" type="button" data-sources="open">'+$t("Event sources")+'</button><button class="link-btn" type="button" data-tour="again">'+$t("Take the tour again")+'</button><button class="link-btn set-danger" type="button" data-reset="ask">'+$t("Reset all my data")+"</button></div>";})()
   :(setStep===1?'<h3>'+$t("Reset all my data?")+'</h3><p>'+$t("This deletes your start date, ticks, hours, notes, skills, evidence, change plan, Recall history, the advisory board's memory and chat, and your row in the cohort (with your asks and forum posts). It cannot be undone. Dark mode stays as it is.")+'</p><div class="row"><button class="btn sm danger" type="button" data-reset="go">'+$t("Delete everything")+'</button><button class="btn sm ghost" type="button" data-reset="no">'+$t("Cancel")+'</button></div>'
   :'<h3>'+$t("Resetting…")+'</h3><p>'+$t("Deleting your data. The page reloads when it is done.")+'</p>');}
function setOpen(open){const p=$("#set-pop"),b=$("#set-tg");if(!p||!b)return;setStep=0;if(open){fileMsg=null;}p.hidden=!open;b.setAttribute("aria-expanded",String(open));if(open){renderSettings();const f=p.querySelector("button");if(f)f.focus();}}
async function resetAll(){setStep=2;renderSettings();
  for(const k of Object.keys(S)){const st=S[k];clearTimeout(st.timer);st.timer=null;
    if(st.ref){try{await st.ref.delete();}catch(e){try{await st.ref.set({});}catch(e2){}}}}
  if(cohortCol&&meId){try{await cohortCol.doc(meId).delete();}catch(e){try{await cohortCol.doc(meId).set({id:meId,on:false,name:"",stuck:"",start:"",asks:[],claims:[],posts:[],notes:{},at:isoToday()});}catch(e2){}}}
  try{const keep={"rs2.lang":1,"rs2.theme":1},ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k.indexOf("rs2.")===0||k==="rs.state")&&!keep[k])ks.push(k);}ks.forEach(k=>localStorage.removeItem(k));}catch(e){}
  setTimeout(()=>{try{location.reload();}catch(e){}},200);}
function shellRenderAll(){renderTop();if(RENDER[tab])RENDER[tab]();const gp=$("#g-profile");if(document.activeElement!==gp)gp.value=M().profile;renderMem();renderWho();}
function gotoWeek(n){partView=n===0?1:partOf(n);openWeeks.add(n);setTab("path",true);const el=$("#week-"+n);if(el)el.scrollIntoView({block:"start"});}
Object.assign(SHELL,{setTab:shellTab,renderAll:shellRenderAll,renderTab:()=>{if(RENDER[tab])RENDER[tab]();},remoteChange:()=>{if(isTyping())renderTop();else renderAll();}});

/* v152: the solo switch. Off writes "0"; on removes the key, so the default stays on. */

