/* ================= help (v51) ================= */
/* A small i next to titles opens a one- or two-sentence explanation (hover with a mouse, tap or Enter otherwise).
   Titles are matched by their text on screen, in either language, so the renderers stay as they are.
   The first h2 of each tab explains the tab. Tabs also get the same text as a tooltip. Plus a short tour. */
const HELP_KEYS=HELP.concat(HELP.filter(k=>k.al&&k.al!==k.h).map(k=>({h:k.al,x:k.x}))).sort((a,b)=>b.h.length-a.h.length),TAB_X={};TAB_HELP.forEach(x=>{TAB_X[x.to]=x.x;});
const IB_SVG='<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.2"/><path d="M8 7.3v3.9"/><circle cx="8" cy="4.9" r=".85" fill="currentColor" stroke="none"/></svg>';
function helpFor(el){const t=el.textContent.replace(/\s+/g," ").trim();
  for(const k of HELP_KEYS){if(t.indexOf(k.h)===0){const nx=t.charAt(k.h.length);if(!nx||!/[a-zà-ÿ']/.test(nx))return k;}}return null;}
function ibAdd(el,title,x){if(!x||el.querySelector(":scope > .ib"))return;/* a fold: the button stands beside its summary, not inside it */const fold=el.tagName==="SUMMARY";if(fold&&el.nextElementSibling&&el.nextElementSibling.classList.contains("ib"))return;const b=document.createElement("button");b.type="button";b.className="ib";b.dataset.x=x;
  b.setAttribute("aria-label",$f("What is {t}?",{t:title}));b.setAttribute("aria-expanded","false");b.innerHTML=IB_SVG;if(fold)el.after(b);else el.appendChild(b);}
let helpQ=0;
function helpDecorate(){helpQ=0;
  $$(".tab[data-tab],.sidenav [data-tab]").forEach(b=>{const x=TAB_X[b.dataset.tab];if(x&&b.title!==x)b.title=x;});
  const sec=$("#sec-"+tab);if(!sec||tab==="how"){tourMaybe();return;}
  const h2=sec.querySelector("h2");if(h2&&!helpFor(h2))ibAdd(h2,navLabel(tab),TAB_X[tab]);
  sec.querySelectorAll("h2,h3,h4,summary").forEach(el=>{if(el.closest("article,li,.card,#cards,.msgs,.cp"))return;const k=helpFor(el);if(k)ibAdd(el,k.h,k.x);});
  if(ibOpen&&!ibOpen.isConnected)ibClose();
  tabStops();
  tourMaybe();}
new MutationObserver(()=>{if(!helpQ)helpQ=requestAnimationFrame(helpDecorate);}).observe($("#shell"),{childList:true,subtree:true});
/* the popover */
let ibOpen=null,ibHover=false;
function ibPop(){let p=$("#ib-pop");if(!p){p=document.createElement("div");p.id="ib-pop";p.className="ib-pop";p.setAttribute("role","tooltip");p.hidden=true;document.body.appendChild(p);}return p;}
function ibShow(b,hover){const p=ibPop();if(ibOpen&&ibOpen!==b)ibClose();ibOpen=b;ibHover=!!hover;p.textContent=b.dataset.x;p.hidden=false;
  b.setAttribute("aria-expanded","true");b.setAttribute("aria-describedby","ib-pop");
  const r=b.getBoundingClientRect(),W=window.innerWidth,H=window.innerHeight,pw=Math.min(300,W-24);p.style.width=pw+"px";
  const ph=p.offsetHeight;let left=Math.max(12,Math.min(r.left+r.width/2-pw/2,W-pw-12)),top=r.bottom+8;if(top+ph>H-8)top=Math.max(8,r.top-ph-8);
  p.style.left=left+"px";p.style.top=top+"px";}
function ibClose(){const p=$("#ib-pop");if(p)p.hidden=true;if(ibOpen){ibOpen.setAttribute("aria-expanded","false");ibOpen.removeAttribute("aria-describedby");}ibOpen=null;ibHover=false;}
document.addEventListener("click",e=>{const b=e.target.closest(".ib");
  if(b){e.preventDefault();e.stopPropagation();if(ibOpen===b&&!ibHover)ibClose();else ibShow(b,false);return;}
  if(ibOpen&&!e.target.closest("#ib-pop"))ibClose();},true);
document.addEventListener("mouseover",e=>{const b=e.target.closest&&e.target.closest(".ib");if(b&&(!ibOpen||ibHover))ibShow(b,true);});
document.addEventListener("mouseout",e=>{const b=e.target.closest&&e.target.closest(".ib");if(b&&ibHover&&ibOpen===b&&!(e.relatedTarget&&b.contains(e.relatedTarget)))ibClose();});
window.addEventListener("scroll",()=>{if(ibOpen)ibClose();},{passive:true});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(ibOpen){const b=ibOpen;ibClose();b.focus();}else if(tourI>=0)tourEnd();});
/* the tour: six short steps, once, after the welcome card is done. Settings has "Take the tour again". */
let tourI=-1,tourAuto=false;
function tourMaybe(){if(tourAuto||tourI>=0||LS.get("rs2.tour")||!LS.get("rs2.welcome"))return;tourAuto=true;setTimeout(()=>{if(tourI<0&&!LS.get("rs2.tour"))tourStart(true);},1500);}
function tourTarget(s,last){const side=s.to&&$('.sidenav [data-tab="'+s.to+'"]');if(side&&side.offsetParent)return side;const tb=s.to&&$("#tab-"+s.to);if(tb&&tb.offsetParent)return tb;return last?$("#set-tg"):null;}
function tourStart(auto){tourI=0;tourShow(!auto);}
function tourEnd(){tourI=-1;LS.set("rs2.tour","1");const el=$("#tour");if(el)el.hidden=true;$$(".tour-hi").forEach(x=>x.classList.remove("tour-hi"));}
function tourShow(focus){let el=$("#tour");
  if(!el){el=document.createElement("div");el.id="tour";el.className="tour";el.setAttribute("role","dialog");el.setAttribute("aria-label",$t("Tour of the kit"));document.body.appendChild(el);}
  const s=TOUR[tourI],last=tourI===TOUR.length-1;$$(".tour-hi").forEach(x=>x.classList.remove("tour-hi"));
  const tg=tourTarget(s,last);if(tg){tg.classList.add("tour-hi");try{tg.scrollIntoView({block:"nearest",inline:"nearest"});}catch(e){}}
  el.innerHTML='<p class="tour-n">'+$f("Step {i} of {n}",{i:tourI+1,n:TOUR.length})+'</p><p class="tour-x">'+esc(s.x)+'</p><div class="tour-a"><button class="link-btn" type="button" data-tour-skip="1">'+$t("Skip the tour")+'</button><span class="tour-sp"></span>'
    +(tourI?'<button class="btn sm ghost" type="button" data-tour-back="1">'+$t("Back")+"</button>":"")+'<button class="btn sm" type="button" data-tour-next="1">'+(last?$t("Finish"):$t("Next"))+"</button></div>";
  el.hidden=false;if(focus){const nb=el.querySelector("[data-tour-next]");if(nb)nb.focus({preventScroll:true});}}
document.addEventListener("click",e=>{const b=e.target.closest("#tour button");if(!b)return;const d=b.dataset;
  if(d.tourSkip)tourEnd();else if(d.tourBack){tourI=Math.max(0,tourI-1);tourShow(true);}else if(d.tourNext){if(tourI>=TOUR.length-1)tourEnd();else{tourI++;tourShow(true);}}});
