/* ================= progress ================= */
function pubLabel(n){return pubDue(n)?$t("Publish"):$t("Publish (optional this week)");}
function connText(w){return (SOLO()&&w.connectSolo)||w.connect||"";}
function cpText(w){const t=(SOLO()&&w.checkpointSolo)||w.checkpoint||"";return M().commitment==="minimum"?t.replace(/Answer twenty /g,"Answer ten ").replace(/twenty questions/g,"ten questions"):t;}
const NAV_ICON={
 overview:'<rect x="2.4" y="2.4" width="4.9" height="4.9" rx="1.2"/><rect x="8.7" y="2.4" width="4.9" height="4.9" rx="1.2"/><rect x="2.4" y="8.7" width="4.9" height="4.9" rx="1.2"/><rect x="8.7" y="8.7" width="4.9" height="4.9" rx="1.2"/>',
 today:'<rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M5 1.6v3M11 1.6v3M2.5 6.6h11"/>',
 path:'<path d="M3.2 13.4V9.2a2 2 0 0 1 2-2h5.6a2 2 0 0 0 2-2V2.6"/><circle cx="3.2" cy="13.4" r="1.5"/><circle cx="12.8" cy="2.6" r="1.5"/>',
 library:'<path d="M2.8 2.6h3.4v10.8H2.8zM7.4 2.6h3.2v10.8H7.4z"/><path d="M11.9 3.4l1.9 10.2"/>',
 skills:'<circle cx="8" cy="8" r="5.6"/><circle cx="8" cy="8" r="2.1"/>',
 field:'<circle cx="6.2" cy="5.8" r="2.4"/><path d="M2.4 13.4c0-2.2 1.7-3.7 3.8-3.7s3.8 1.5 3.8 3.7"/><path d="M11 3.8a2.1 2.1 0 0 1 0 4.1M11.4 13.4c0-1.6-.5-2.7-1.4-3.3"/>',
 proof:'<path d="M8 1.9l4.6 2v4.2c0 3-2.1 5.1-4.6 6.3-2.5-1.2-4.6-3.3-4.6-6.3V3.9z"/><path d="M5.9 8.1l1.6 1.6 3-3"/>',
 change:'<path d="M13.2 8.4a5.2 5.2 0 0 1-8.9 3.3M2.8 7.6a5.2 5.2 0 0 1 8.9-3.3"/><path d="M11.8 1.9v2.7H9.1M4.2 14.1v-2.7h2.7"/>',
 recall:'<rect x="2.4" y="4.8" width="8.8" height="8.8" rx="2"/><path d="M5.6 4.8V3.4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-.4"/>',
 news:'<rect x="2.5" y="3.4" width="11" height="10.2" rx="2"/><path d="M5 6.6h4M5 9.1h6M5 11.6h6"/>',
 cohort:'<circle cx="5.6" cy="5.6" r="2.2"/><circle cx="11" cy="9.4" r="1.8"/><path d="M1.9 13.4c0-2 1.6-3.4 3.7-3.4s3.7 1.4 3.7 3.4"/><path d="M10.2 13.4c0-1.3 1-2.2 2.3-2.2s1.9.6 2.1 1.5"/>',
 report:'<path d="M2.5 2.5v11h11"/><path d="M5 10.2l2.6-3.1 2.3 1.9 3.3-4.4"/>',
 notes:'<path d="M3.5 1.9h5.8l3.2 3.2v9H3.5z"/><path d="M9.1 1.9v3.4h3.4"/><path d="M5.8 8.2h4.4M5.8 10.6h4.4M5.8 13h2.4"/>',
 side:'<circle cx="8" cy="8" r="5.9"/><path d="M10.7 5.3l-1.6 3.8-3.8 1.6 1.6-3.8z"/>',
 careers:'<path d="M2.5 5.2h11v7.6h-11z"/><path d="M6 5.2V3.6h4v1.6"/><path d="M2.5 8.6h11"/>',
 how:'<circle cx="8" cy="8" r="5.9"/><path d="M6.4 6.3a1.7 1.7 0 0 1 3.2.6c0 1.2-1.6 1.4-1.6 2.5"/><circle cx="8" cy="11.5" r=".75" fill="currentColor" stroke="none"/>'};
/* v69: fewer items in the sidebar. Reports lives inside Proof ("Over time"), and the tabs used less often are under More. */
const NAV=[
 [$t("Daily"),["overview","today","recall"]],
 [$t("The plan"),["path","skills","proof"]],
 [$t("More"),["field","library","change","side","careers","how","notes"],1]];
/* v175: More is collapsed by default; the coach opens it with its header. Its subsections are hidden until then. */
let moreOpenPref=LS.get("rs2.more")==="open";
function navOpen(g){return !g[2]||moreOpenPref;}
const NAV_ALIAS={report:"proof",news:"library",cohort:"change"};
/* v75: Learn holds the Library and News; Change holds your change plan and the Cohort. One switch at the top of each. */
function subSwitch(cur,items,label){return'<div class="subtabs pv-switch" role="tablist" aria-label="'+esc(label)+'">'+items.map(x=>'<button class="subtab" type="button" role="tab" data-goto="'+x[0]+'" aria-selected="'+(cur===x[0])+'">'+x[1]+(x[2]?'<span class="n" data-n="'+x[2]+'"></span>':"")+"</button>").join("")+"</div>";}
function learnSw(cur){return subSwitch(cur,[["news",$t("News")+' <span class="n">'+newsItems.length+"</span>"],["library",$t("Library")+' <span class="n">'+allRes().length+"</span>"]],$t("Learn views"));}
function changeSw(cur){const L=[["change",$t("Change")],["tools",$t("Tools")]];if(!SOLO())L.push(["cohort",$t("Cohort"),"coh"]);return subSwitch(cur,L,$t("Change views"));}
const NAV_N={library:"learn",proof:"proof",recall:"rc",change:"coh"};
/* v63: Field, Proof and Report all say "evidence" in their own headline; this one-line hint in the sidebar
   says which of the three does what, so a first-time visitor does not have to open all three to find out. */
const NAV_HINT={}; /* v75: no subtext in the sidebar */
function setN(k,txt,due){$$('[data-n="'+k+'"]').forEach(el=>{el.textContent=txt==null?"":String(txt);el.className="n"+(due?" due":"");});}
function navLabel(id){const b=$("#tab-"+id);if(!b)return id;const c=b.cloneNode(true);c.querySelectorAll(".n").forEach(x=>x.remove());return c.textContent.trim();}
/* v22: breadcrumbs, empty states, avatars and the sidebar's part header */
function crumbs(id){const g=NAV.find(x=>x[1].indexOf(NAV_ALIAS[id]||id)>=0);return'<p class="crumbs">'+(g?"<span>"+esc(g[0])+"</span>":"")+"<span>"+esc(navLabel(id))+"</span></p>";}
const EMPTY_ART='<svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true" focusable="false"><rect x="16" y="20" width="80" height="52" rx="6" fill="var(--ds-neutral-hovered)"/><rect x="26" y="10" width="80" height="52" rx="6" fill="var(--ds-surface)" stroke="var(--ds-border-bold)" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M66 26v20M56 36h20" stroke="var(--ds-brand)" stroke-width="2.5" stroke-linecap="round"/></svg>';
function emptyHTML(t,b){return'<div class="empty">'+EMPTY_ART+'<p class="e-t">'+esc(t)+"</p>"+(b?'<p class="small">'+esc(b)+"</p>":"")+"</div>";}
function spaceSub(cw){{const x=nowExtra(cw);if(x!=null)return x===39?$t("Closing week"):$t("Week 0 · getting set up");}if(cw.n===0){const s0=partStart(cw.part);return s0?$t("Week 0 starts ")+MF.format(addDays(parseD(s0),-7)):$t("Not scheduled yet");}if(cw.after)return fewDone(cw)?$t("The twelve weeks are over"):$t("Done");if(cw.paused)return $t("Paused this week");return $t("Week ")+cw.local+$t(" of 12");}
/* The sections are tabs: one Tab stop for each strip, and the arrow keys, Home and End move inside it. Enter or Space opens a section. */
const TAB_STRIPS=".tabbar .tabs,#sidenav,.subtabs[role=tablist]";
const stripTabs=s=>[...s.querySelectorAll('[role="tab"]')].filter(b=>!b.hidden);
function tabStops(){$$(TAB_STRIPS).forEach(s=>{const L=stripTabs(s),on=L.find(b=>b.getAttribute("aria-selected")==="true")||L[0];L.forEach(b=>{b.tabIndex=b===on?0:-1;});});}
document.addEventListener("keydown",e=>{const b=e.target.closest&&e.target.closest('[role="tab"]'),s=b&&b.closest(TAB_STRIPS);if(!s||e.altKey||e.ctrlKey||e.metaKey)return;
  const L=stripTabs(s),i=L.indexOf(b),k=e.key,n=k==="Home"?0:k==="End"?L.length-1:k==="ArrowRight"||k==="ArrowDown"?(i+1)%L.length:k==="ArrowLeft"||k==="ArrowUp"?(i-1+L.length)%L.length:-1;
  if(n<0)return;e.preventDefault();L.forEach(x=>{x.tabIndex=x===L[n]?0:-1;});L[n].focus();L[n].scrollIntoView({block:"nearest",inline:"nearest"});});
/* After a view replaces the button that opened it, the focus goes to the title of the view. */
function focusTitle(){const h=$("main section:not([hidden]) h2");if(h){h.setAttribute("tabindex","-1");h.focus({preventScroll:true});}}
let navOff=LS.get("rs2.nav")==="off";
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-navtoggle]");if(!t)return;moreOpenPref=!moreOpenPref;LS.set("rs2.more",moreOpenPref?"open":"closed");renderNav();const b=$("#sidenav [data-navtoggle]");if(b)b.focus();});
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("#nav-col"))return;navOff=!navOff;LS.set("rs2.nav",navOff?"off":"on");renderNav();renderTop();const b=$("#nav-col");if(b)b.focus();});
function renderNav(){
  $("#sidenav").innerHTML='<button class="nav-space" type="button" id="nav-space" data-goto="path"></button>'+NAV.map(g=>'<div class="navgroup" role="tablist" aria-orientation="vertical" aria-label="'+esc(g[0])+'">'+(g[2]?'<button class="navhead" type="button" data-navtoggle="1" aria-expanded="'+navOpen(g)+'"><span>'+esc(g[0])+'</span><span aria-hidden="true">'+(navOpen(g)?"\u2212":"+")+"</span></button>":'<span aria-hidden="true">'+esc(g[0])+"</span>")+(navOpen(g)?g[1]:[]).map(id=>
    '<button class="tab" type="button" role="tab" data-tab="'+id+'" aria-selected="'+(tab===id)+'">'
    +'<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+NAV_ICON[id]+"</svg>"
    +'<span class="lbl"><span class="lbl-t">'+esc(navLabel(id))+"</span>"+(NAV_HINT[id]?'<small class="lbl-h">'+esc(NAV_HINT[id])+"</small>":"")+"</span>"
    +(NAV_N[id]?'<span class="n" data-n="'+NAV_N[id]+'"></span>':"")+(id==="change"?'<span class="n" data-n="fo"></span>':"")+"</button>").join("")+"</div>").join("")+'<button class="nav-col" type="button" id="nav-col" aria-expanded="'+!navOff+'" title="'+(navOff?$t("Show the menu"):$t("Hide the menu"))+'"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(navOff?"M6 3l5 5-5 5":"M10 3L5 8l5 5")+'"/></svg><span class="lbl">'+$t("Hide the menu")+'</span></button>';$("#shell").classList.toggle("nav-off",navOff);tabStops();
}
let shelfSig="";
const beforeTop=hooks();
function renderTop(){beforeTop();
  const cw=curWeek(),fw=focusWeek(),when=$("#when");
  const tag=$t("Part ")+cw.part+$t(" of 3 · "),vp=viewPart();
  const xw=nowExtra(cw);
  /* v75: one pattern for every week, week 0 included: "Part p of 3 · Week n of 12", then the dates */
  const W0=(p,r,extra)=>"<strong>"+$t("Part ")+p+$t(" of 3 · Week 0 of 12")+"</strong><span>"+fmtRange(r[0],r[1])+(extra||"")+"</span>";
  if(xw!=null){const r=weekRange(xw);when.innerHTML=xw===39?$t("<strong>Closing week</strong><span>")+fmtRange(r[0],r[1])+$t(" · after Part 3</span>"):W0(partOf(xw),r);}
  else if(cw.n===0)when.innerHTML=cw.until==null?$t("<strong>Part ")+cw.part+$t(" of 3 · not scheduled yet</strong><span>Pick its start date on Path</span>"):(cw.until>7?W0(cw.part,weekRange(prepOf(cw.part))," · "+$p(cw.until-7,"in {n} day","in {n} days")):(()=>{const s1=parseD(partStart(cw.part));return"<strong>"+$t("Part ")+cw.part+$t(" of 3 · Week 1 of 12")+"</strong><span>"+fmtRange(s1,addDays(s1,4))+" · "+$p(cw.until,"in {n} day","in {n} days")+"</span>";})());
  else if(fewDone(cw))when.innerHTML="<strong>"+$f($t("Part {p} of 3"),{p:cw.part})+"</strong><span>"+$t("The twelve weeks are over")+"</span>";
  else if(cw.after)when.innerHTML="<strong>"+(cw.part===3?$t("All three parts done"):$t("Part ")+cw.part+$t(" of 3 done"))+"</strong><span>"+(cw.part===3?$t("Check-ins at 30, 60 and 90 days"):(partStart(cw.part+1)?$t("Part ")+(cw.part+1)+$t(" starts ")+MF.format(parseD(partStart(cw.part+1))):$t("Part ")+(cw.part+1)+$t(" starts when you choose")))+"</span>";
  else if(cw.paused)when.innerHTML="<strong>"+tag+$t("paused</strong><span>Week ")+cw.local+$t(" resumes ")+MF.format(parseD(cw.resume))+"</span>";
  else{const r=weekRange(cw.n);when.innerHTML="<strong>"+tag+$t("Week ")+cw.local+$t(" of 12</strong><span>")+fmtRange(r[0],r[1])+"</span>";}
  $("#shelf").setAttribute("aria-label",$t("Part ")+vp+$t(" progress by week"));
  {const sh=$("#shelf"),hh=$t('<span class="shelf-lab">Part ')+vp+"</span>"+[weekOf(prepOf(vp))].concat(WEEKS.filter(w=>partOf(w.n)===vp),vp===3?[CLOSE_WEEK]:[]).map(w=>{const st=weekStats(w),x=isExtra(w.n);return'<button type="button" class="spine'+(x?" opt":"")+((xw!=null?xw===w.n:fw===w.n)?" now":"")+(st.core?" core":"")+'" data-week="'+w.n+'" style="--p:'+st.pct+'" title="'+esc(wkName(w.n))+": "+esc(w.t)+" · "+st.pct+'%" aria-label="'+esc(wkName(w.n))+", "+esc(w.t)+", "+st.pct+$t(' percent done"><i></i><b>')+(w.n===39?"END":localOf(w.n))+"</b></button>";}).join("");
   /* v29: rebuilt only when it changed, and the focus goes back to the same week */
   if(hh!==shelfSig){shelfSig=hh;const a=document.activeElement,fk=a&&sh.contains(a)?a.dataset.week:"";sh.innerHTML=hh;if(fk){const b=sh.querySelector('[data-week="'+fk+'"]');if(b)b.focus({preventScroll:true});}}}
  {const ns=$("#nav-space");if(ns){const np=(xw!=null&&xw!==39)?partOf(xw):(cw.part||1),P0=PARTS[np-1];/* v112: the journey you are in comes first; the part and week sit under it */
    ns.innerHTML='<span class="sp-tile" data-goal="'+esc(GOAL)+'" aria-hidden="true">'+esc(PACK.mark)+'</span><span class="sp-t"><b>'+esc(PACK.journey)+'</b><small>'+$t("Part ")+np+" · "+esc(P0.name)+"</small><small>"+esc(spaceSub(cw))+"</small></span>";ns.querySelectorAll(".sp-t>*").forEach(x=>x.after(" "));ns.title=$t(". Open it on Path").slice(2);}}
  setN("learn",newsItems.length+allRes().length);
  setN("proof",expsTotal()||"");
  setN("news",newsItems.length||"");
  {const w=openAsks();setN("coh",w.length||"",w.some(x=>x[1].to===meId));}
  {const fu=(tab==="cohort"&&fView==="forum")?0:fUnread();setN("fo",fu?(fu>9?"9+":fu)+$t(" new"):"");}
  const due=recallQueue(true).length;setN("rc",due?due+$t(" due"):"",due>0);
}
const tileIn=(lab,val,extra,foot)=>'<span class="t-lab">'+lab+'</span><span class="t-val">'+val+"</span>"+(extra||"")+'<span class="t-foot">'+foot+"</span>";
/* The time of the week. A tick on Build or Talk adds to it (tickTime), so refreshProgress draws it again and it names what was added. */
let tickAdd=null;
function timeTile(n){const h=po(TRK().hours[n]),mv=!!TRK().mvw[n],add=tickAdd&&tickAdd[0]===n?tickAdd[1]:0;let got=0,goal=0;loopFor(M().commitment).forEach(L=>{got+=+h[L[0]]||0;goal+=mv?L[3]:L[2];});
  return tileIn($t("Time logged"),"<b>"+fmtH(got)+$t("</b> of ")+fmtH(goal),'<span class="meter'+(goal&&got>goal*1.25?" over":"")+'" style="--w:'+(goal?Math.min(100,Math.round(got/goal*100)):0)+'"><i></i></span>',add>0?'<span class="stamp flat ok">'+esc($f($t("{t} added"),{t:fmtH(add)}))+"</span>":mv?$t("Minimum week"):$f("{lv} commitment",{lv:esc(commitLevel()[1]),lvl:esc(commitLevel()[1]).toLowerCase()}));}
function refreshProgress(){
  [WEEK0].concat(WEEKS,EXTRA_WEEKS).forEach(w=>{const st=weekStats(w),sp=$('.spine[data-week="'+w.n+'"]');if(sp){sp.style.setProperty("--p",st.pct);sp.classList.toggle("core",st.core);sp.title=wkName(w.n)+": "+w.t+" · "+st.pct+"%";}
    $$('[data-wp="'+w.n+'"]').forEach(lab=>{lab.textContent=st.done+"/"+st.total;});
    $$('[data-wpm="'+w.n+'"]').forEach(m=>{m.style.setProperty("--w",st.pct);});
    $$('[data-wpc="'+w.n+'"]').forEach(x=>{x.textContent=st.core?$t("Core done"):$t("Core to do");x.className="stamp flat"+(st.core?" ok":"");});});
  $$("[data-tl]").forEach(x=>{x.innerHTML=timeTile(+x.dataset.tl);});
}

