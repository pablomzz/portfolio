/* ================= boot ================= */
$("#f-format").insertAdjacentHTML("beforeend",Object.keys(FORMATS).map(f=>'<option value="'+f+'">'+FORMATS[f]+"</option>").join(""));
$("#a-format").innerHTML=Object.keys(FORMATS).map(f=>'<option value="'+f+'"'+(f==="article"?" selected":"")+">"+FORMATS[f]+"</option>").join("");
$("#a-track").innerHTML=TRACKS.map(t=>'<option value="'+t[0]+'">'+t[0]+" · "+esc(t[1])+"</option>").join("");
$("#g-profile").value=M().profile;profCount(M().profile.length);
openWeeks.add(focusWeek());
const setTopH=()=>{const hd=$(".top"),tb=$("#top"),st=!!hd&&getComputedStyle(hd).position==="sticky",h=(hd&&st?hd.offsetHeight:0),t=(tb?tb.offsetHeight:0);
  document.documentElement.style.setProperty("--head-h",h+"px");
  document.documentElement.style.setProperty("--top-h",(h+t)+"px");};
setTopH();window.addEventListener("resize",setTopH);
if(window.ResizeObserver){const ro=new ResizeObserver(setTopH);ro.observe($("#top"));ro.observe($(".top"));}
wide.addEventListener("change",()=>{if(wide.matches&&tab==="guide")setTab("today");applyPanel();});
renderNav();renderTop();applyPanel();
{const kf=$("#kit-foot");if(kf)kf.innerHTML=$t("<span>Reinvention Kit · Version ")+KIT_LABEL+"</span><span class=\"kit-quote\">\u201C"+esc(motivationOfToday())+"\u201D</span>"+$t("<span>Created by ")+esc(KIT_AUTHOR)+"</span>";}
applyTheme();if(darkMQ.addEventListener)darkMQ.addEventListener("change",applyTheme);if(window.MutationObserver)new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
{const tb=$(".tabbar .tabs");if(tb){const f=()=>tb.classList.toggle("at-end",tb.scrollLeft+tb.clientWidth>=tb.scrollWidth-4);tb.addEventListener("scroll",f,{passive:true});window.addEventListener("resize",f);f();}}
const savedTab=LS.get("rs2.tab");setTab(RENDER[savedTab]?savedTab:"today",true);
/* A plan opened on the Overview can reload the page: the focus goes to the title of what it opened. */
if(LS.get("rs2.focus")){LS.set("rs2.focus","");history.scrollRestoration="manual";scrollTo(0,0);focusTitle();}
/* v199: a card, part or week chosen in the tree on another card: the page reloaded, so open it now. */
{const jv=LS.get("rs2.jump");if(jv){LS.set("rs2.jump","");if(jv[0]==="p"){partView=+jv.slice(1);setTab("path",true);}else gotoWeek(+jv);}}
initGuide();initDb();initUser();
/* v74: a link ending in #demo opens the tour at its first stop */
if(window.__demoLink)setTimeout(()=>{try{recompute();renderAll();demoGo(0);}catch(e){}},60);
/* v95: the reinvention selector is the first screen until a choice is saved. Automated browsers and #demo links skip it; #pick forces it. */
{const pk=$("#pick");if(pk){const hide=()=>{pk.hidden=true;document.body.style.overflow="";},show=()=>{pk.hidden=false;document.body.style.overflow="hidden";const cur=(()=>{try{return LS.get("rs2.goal");}catch(e){return null;}})();pk.querySelectorAll(".pick-card").forEach(c=>c.classList.toggle("pick-cur",!!cur&&c.dataset.goal===cur));const g=pk.querySelector('.pick-go[data-goal="'+GOAL+'"]')||pk.querySelector(".pick-go");if(g)g.focus();};
  pk.querySelectorAll(".pick-go").forEach(btn=>btn.addEventListener("click",()=>{const g=GOAL_IDS.indexOf(btn.dataset.goal)>0?btn.dataset.goal:"ai";LS.set("rs2.goal",g);if(g!==GOAL){location.hash="";location.reload();return;}hide();}));
  /* 261221: a link that ends in a card's short address (CARD_SLUG) opens that card's Path, as the reinvention tree does. */
  const linked=Object.keys(CARD_SLUG).find(g=>location.hash==="#"+CARD_SLUG[g]);
  if(linked){LS.set("rs2.goal",linked);LS.set("rs2.tab","path");location.hash="";if(linked!==GOAL){location.reload();return;}setTab("path");}
  const forced=location.hash==="#pick",saved=LS.get("rs2.goal");
  /* v179: a first visit (no card chosen yet, or data cleared) opens the Overview tab, not the old picker. #pick still forces the picker. */
  const firstVisit=GOAL_IDS.indexOf(saved)<0&&!window.__demoLink&&!navigator.webdriver;
  if(forced)show();else{hide();if(firstVisit)setTab("overview");}
  {const tg=$("#kit-tagline");if(tg){tg.textContent=PACK.tagline;tg.title=PACK.taglineTitle;}document.title=PACK.title;}}}
})();
