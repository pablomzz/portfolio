/* ================= panels from other tabs =================
   v110: cohort notes, the pairing card and stamps, which Today, Path and Cohort show. Drawing only. */
function notesHTML(p){
  const k=String(p),L=cohortRows.filter(r=>r.on&&r.id!==meId&&po(r.notes)[k]).sort((a,b)=>(b.at||"").localeCompare(a.at||"")).slice(0,3);
  if(!L.length)return"";
  return $t('<div class="block"><h3>From people who finished Part ')+p+'</h3><ul class="ev">'+L.map(r=>"<li>"+esc(r.notes[k])+' <span class="small muted">— '+uid(r.id)+"</span></li>").join("")+"</ul></div>";
}
/* v71: the cohort's weekly jobs, shown on Today only when there is something to do */
function cohTodayHTML(){try{if(!cohortCol||!meId)return"";const mine=myCohort();if(!mine||!mine.on||pausedNow(mine))return"";
  const it=[],mp=myPair(),forMe=openAsks(cIndex()).filter(w=>w[1].to===meId);
  if(mp&&mp.partner&&!tradedWith(mp.partner,mp.ri))it.push($t("Trade one review with ")+uid(mp.partner)+$t(" before ")+esc(fEnd(mp.ri))+".");
  if(forMe.length)it.push(forMe.length===1?$t("One ask is waiting for you."):$f("{n} asks are waiting for you.",{n:forMe.length}));
  if(!it.length)return"";
  return'<div class="block coh-today"><h3>'+$t("Cohort")+'</h3><p>'+it.join(" ")+' <button class="link-btn" type="button" data-goto="cohort">'+$t("Open Cohort")+"</button></p></div>";}catch(e){return"";}}
const STAMP_ICON={
 tick:'<path d="M3.5 8.5l3 3 6-7"/>',
 core:'<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2"/>',
 fullweek:'<rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M5.5 9l2 2 3.5-4"/>',
 ship:'<path d="M8 1.8c2.6 1.6 3.6 4.1 3.6 6.7L10 11.2H6L4.4 8.5c0-2.6 1-5.1 3.6-6.7z"/><circle cx="8" cy="6.3" r="1.2"/><path d="M6.4 11.2l-.9 2.8M9.6 11.2l.9 2.8"/>',
 user:'<circle cx="8" cy="5.5" r="2.5"/><path d="M3.5 13.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4"/>',
 revs:'<circle cx="8" cy="8" r="2"/><path d="M1.8 8S4 3.8 8 3.8 14.2 8 14.2 8 12 12.2 8 12.2 1.8 8 1.8 8z"/>',
 talks:'<path d="M2.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 13.5 4v5A1.5 1.5 0 0 1 12 10.5H7l-3 3v-3a1.5 1.5 0 0 1-1.5-1.5z"/>',
 helped:'<path d="M8 13.5S2.5 10.2 2.5 6.3A2.8 2.8 0 0 1 8 5a2.8 2.8 0 0 1 5.5 1.3C13.5 10.2 8 13.5 8 13.5z"/>',
 journal:'<path d="M3.5 2.5h8a1 1 0 0 1 1 1v10h-8a1 1 0 0 1-1-1z"/><path d="M6 6h4M6 8.5h4"/>',
 recall:'<rect x="2.5" y="4.5" width="8" height="9" rx="1.5"/><path d="M5.5 4.5v-1a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-2"/>',
 quests:'<path d="M3.5 13.5v-11M3.5 3h8l-2 2.5 2 2.5h-8"/>',
 showup:'<path d="M2.5 13.5h11M4 13.5v-3M7 13.5v-5M10 13.5v-7M13 13.5v-9"/>',
 cert:'<circle cx="8" cy="6.5" r="4"/><path d="M5.8 10l-1 4 3.2-1.6 3.2 1.6-1-4"/>',
 part:'<path d="M5 2.5h6v3a3 3 0 0 1-6 0z"/><path d="M5 3.5H3a2 2 0 0 0 2 3M11 3.5h2a2 2 0 0 1-2 3M8 8.5v3M5.5 13.5h5"/>'};
function stampSVG(id){return'<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(STAMP_ICON[id]||STAMP_ICON.tick)+"</svg>";}
function questOf(n){return QUESTS[((n%QUESTS.length)+QUESTS.length)%QUESTS.length];}
function playGo(to){return to==="guide"?'<button class="link-btn" type="button" data-play-guide="1">'+$t("Open the AI board")+"</button>"
  :'<button class="link-btn" type="button" data-goto="'+to+'">'+$f("Go to {tab}",{tab:esc(navLabel(to))})+"</button>";}
function playHTML(n){if(M().play.off)return"";const c=playCtx(),got=stampsEarned(c),q=questOf(n),done=!!M().play.q[n];
  const qb='<div class="block play-q"><h3>'+$t("This week's quest")+'</h3><p class="q-x">'+esc(q.x)+'</p><div class="row">'
    +(done?'<span class="stamp flat ok">'+$t("Done")+'</span><button class="link-btn" type="button" data-quest-undo="'+n+'">'+$t("Undo")+"</button>"
         :'<button class="btn sm" type="button" data-quest="'+n+'">'+$t("I did it")+"</button>"+playGo(q.to))
    +'</div><p class="small muted showup"><b>'+c.showup+"</b> "+$p(c.showup,"week shown up","weeks shown up")+". "+$t("Missed weeks never reset this count.")+"</p></div>";
  const sb='<div class="block play-s"><h3>'+$t("Your stamps")+' <span class="wk-p">'+got.length+"/"+STAMPS.length+'</span></h3><ul class="stamps">'
    +STAMPS.map(s=>{const on=got.indexOf(s.id)>=0,need=s.n||1,have=Math.min(c[s.id]||0,need),tip=s.x+(!on&&need>1?" "+$f("{have} of {need} so far.",{have:have,need:need}):"");
      return'<li class="stp'+(on?" on":"")+'" tabindex="0" title="'+esc(tip)+'" aria-label="'+esc(s.t+" · "+(on?$t("earned"):$t("not yet"))+". "+tip)+'">'+stampSVG(s.id)+"<span>"+esc(s.t)+"</span></li>";}).join("")+"</ul></div>";
  /* v65: quest and stamps fold away under one line, so Today stays short */
  return'<details class="more play-wrap" data-keep="play"'+(keepOpen.play?" open":"")+'><summary>'+$f("This week's quest and your stamps ({g} of {n})",{g:got.length,n:STAMPS.length})+(done?" · "+$t("quest done"):"")+'</summary><div class="cols play">'+qb+sb+"</div></details>";}
/* one gentle line on Today: the nearest stamp, this week's quest, waiting Recall cards, or a quiet Journal */
function nudgeHTML(n,cw){
  if(M().play.off||cw.paused||cw.n===0||M().play.nd[n])return"";
  const c=playCtx(),got=stampsEarned(c),mine=myCohort(),day=new Date().getDay();let t="",go="";
  const near=STAMPS.find(s=>(s.n||1)>1&&got.indexOf(s.id)<0&&(c[s.id]||0)>0&&(c[s.id]||0)>=(s.n-1));
  const due=recallQueue(true).length,q=questOf(n);
  if(near){t=$f("One more and you earn the stamp {t}. {x}",{t:near.t,x:near.x});go=near.id==="quests"?"":(near.id==="recall"?"recall":(near.id==="showup"?"":"field"));}
  else if(!M().play.q[n]&&(day>=3||day===0)){t=$f("This week's quest is still open: {x}",{x:q.x});go=q.to;}
  else if(due>=5){t=$f("{n} Recall cards are waiting. Ten minutes keeps them fresh.",{n:due});go="recall";}
  else if(mine&&mine.on&&!(mine.posts||[]).some(p=>p.sp==="journal"&&p.at>Date.now()-14*864e5)){t=$t("The cohort has not heard from you in the Journal for two weeks. Two lines are enough.");go="cohort";}
  if(!t)return"";
  return'<p class="play-nudge"><span class="nd-i" aria-hidden="true">'+stampSVG("quests")+"</span><span>"+esc(t)+" "+(go?playGo(go)+" · ":"")+'<button class="link-btn" type="button" data-nudge-off="'+n+'">'+$t("Not now")+"</button></span></p>";}
