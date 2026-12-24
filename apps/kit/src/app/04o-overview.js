/* ================= overview (v176, timetable v178) =================
   The first tab: the five cards the coach can pick, inside the kit's own header and side menu.
   Like a gym timetable, each weekday is one card's one-hour session (two hours before 261025) (the WD rotation: Monday Team Champion,
   Tuesday Safety Assessor, Wednesday Atlassian Specialist, Thursday Engineering Enabler, Friday Field Consultant). Today's session is marked, and so is its card. Weekends have no session.
   The cards come from the picker's markup (#pick .pick-grid). Choosing a card works as in the picker. */
const OV_DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday"];
const OV_SESSION=["aen","safety","atl","ai","fdpm"];
/* v181: part names as the Overview shows them (the pack keeps the full names) */
/* v181: the card titles, short enough for one line in a card. 261221: read from SIDE_CARDS, so each card has one name */
const OV_CARD=Object.fromEntries(SIDE_CARDS);
const OV_PART_SHORT={"Field craft":"Craft"};
function ovToday(){const d=new Date().getDay();return d>=1&&d<=5?d-1:-1;}
function renderOverview(){
  const sec=$("#sec-overview");if(!sec)return;
  const cur=LS.get("rs2.goal"),di=ovToday(),src=$("#pick .pick-grid");
  sec.innerHTML='<div class="sec-h"><p class="eyebrow">'+$t("Reinvention Kit")+'</p><h2>'+$t("Overview")+'</h2><p>'+$t("Pick the change you want to work on. Each weekday is one card's one-hour session, so the week covers all five. You can come back here at any time.")+'</p></div>'
   +'<p class="small muted">'+(di<0?$t("No session on weekends."):$f($t("Today is {d}: {c}."),{d:$t(OV_DAYS[di]),c:$t(OV_CARD[OV_SESSION[di]])}))+'</p>'
   +'<div class="pick-grid ov-grid">'+(src?src.innerHTML:"")+'</div>';
  const grid=sec.querySelector(".ov-grid");
  if(grid)[...grid.children].sort((a,b)=>OV_SESSION.indexOf(a.dataset.goal)-OV_SESSION.indexOf(b.dataset.goal)).forEach(c=>grid.appendChild(c));
  sec.querySelectorAll(".pick-card").forEach(c=>{
    c.classList.toggle("pick-cur",!!cur&&c.dataset.goal===cur);
    const i=OV_SESSION.indexOf(c.dataset.goal);
    /* v180: the goal (pick-desc, shown here), the part names from the card's pack, and one progress line from that card's own track */
    const g=c.dataset.goal,pk=PACK_OF[g];
    const nm=c.querySelector("strong");if(nm&&OV_CARD[g])nm.textContent=$t(OV_CARD[g]);
    if(pk){const W=cardWeeksFor(g),st=W.filter(x=>x.dn||x.hrs>0).length,hrs=Math.round(W.reduce((a,x)=>a+x.hrs,0)*10)/10;
      const prog=st?$f($t("{s} of {n} plan weeks started · {h} h logged"),{s:st,n:W.length,h:hrs}):$t("Not started yet");
      const d=c.querySelector(".pick-desc");if(d)d.insertAdjacentHTML("afterend",'<span class="ov-parts">'+esc(pk.parts.map(x=>OV_PART_SHORT[x.name]||x.name).join(" · "))+'</span><span class="ov-prog">'+esc(prog)+'</span>');}
    if(i>=0){c.classList.toggle("is-today",i===di);c.insertAdjacentHTML("afterbegin",'<span class="ov-when">'+esc($t(OV_DAYS[i].slice(0,3)))+' · '+$t("1 hour")+'</span>');}
  });
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("#sec-overview .pick-go");if(!b)return;
  /* v182: Open takes the coach into that reinvention's Path (its 36 weeks), not just a context change.
     261025 (coach panel T4): today's card opens on Today, so today's hour is one tap away. */
  const g=GOAL_IDS.indexOf(b.dataset.goal)>0?b.dataset.goal:"ai",di=ovToday(),tb=di>=0&&OV_SESSION[di]===g?"today":"path";LS.set("rs2.goal",g);LS.set("rs2.tab",tb);
  if(g!==GOAL){LS.set("rs2.focus","1");location.hash="";location.reload();return;}
  setTab(tb);focusTitle();
});
