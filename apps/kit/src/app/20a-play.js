/* ================= play (v51) ================= */
/* celebrations: a short toast (and a small burst, unless the viewer asked for less motion) */
function playToast(h,t,id){let el=$("#play-toast");
  if(!el){el=document.createElement("div");el.id="play-toast";el.className="play-toast";el.setAttribute("role","status");el.setAttribute("aria-live","polite");document.body.appendChild(el);}
  el.innerHTML='<span class="pt-i">'+stampSVG(id)+'<span class="pt-burst" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<i style="--a:'+(i*30)+'deg"></i>').join("")+"</span></span><span class=\"pt-t\"><b>"+esc(h)+"</b>"+esc(t)+"</span>";
  el.classList.remove("show");void el.offsetWidth;el.classList.add("show");clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove("show"),5200);}
let playBase=null,playTimer=0;const playBoot=performance.now();
function playSoon(){if(!playTimer)playTimer=setTimeout(()=>{playTimer=0;playCheck();},600);}
function playCheck(){const m=M();if(!m||!m.play)return;
  const now=stampsEarned(),seen=new Set(m.play.seen),fresh=now.filter(id=>!seen.has(id)),n=focusWeek();let full=false;
  try{const w=weekOf(n);full=!!w&&weekStats(w).pct>=100;}catch(e){}
  /* the first look after loading, or several at once (saved progress arriving from another device): file them quietly */
  const quiet=playBase===null||performance.now()-playBoot<4000||fresh.length>2;
  if(fresh.length){m.play.seen=m.play.seen.concat(fresh).slice(-40);S.main.save();if(myCohort()&&!m.play.hide)saveMine({});}
  if(!quiet){if(fresh.length)playToast($t("Stamp earned"),STAMP_BY[fresh[0]].t,fresh[0]);
    else if(full&&playBase.n===n&&!playBase.full)playToast($t("Week complete"),$t("Every line of this week's Done means is ticked."),"fullweek");}
  playBase={n:n,full:full};}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.quest){M().play.q[d.quest]=true;S.main.save();renderToday();playToast($t("Quest done"),$t("See you at next week's quest."),"quests");return;}
  if(d.questUndo){delete M().play.q[d.questUndo];S.main.save();renderToday();return;}
  if(d.nudgeOff){M().play.nd[d.nudgeOff]=true;S.main.save();renderToday();return;}
  if(d.playGuide){const r=$("#rail");if(r&&!r.hidden&&r.getAttribute("aria-expanded")!=="true")r.click();else setTab("guide");}});
/* check after every render, save and cohort change */
{afterRender.add(playSoon);afterRecompute.add(playSoon);
 Object.keys(S).forEach(k=>{const st=S[k],o=st.save;st.save=function(){o.apply(st,arguments);playSoon();};});}
