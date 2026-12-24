/* ================= the reinvention tree (v199) =================
   The All reinventions button opens a tree: card > part > week, for all five cards.
   Choosing a week opens it on Path. A week or part on another card switches the card first
   (the page reloads, and boot opens the target from rs2.jump). Week lists come from every pack. */
function jumpLabel(n){return n===0?$t("Week 0"):(n===37||n===38?$t("Prep"):(n===39?$t("End"):"W"+String(localOf(n)).padStart(2,"0")));}
/* the pack's weeks plus its extras (Week 0, the two prep weeks, the closing week), in order, for one part */
function jumpWeeks(g,p){const pk=PACK_OF[g];if(!pk)return[];
  const ex=[pk.week0,pk.prep&&pk.prep["2"],pk.prep&&pk.prep["3"],pk.close].filter(Boolean);
  return pk.weeks.concat(ex).filter(w=>partOf(w.n)===p).sort((a,b)=>a.n-b.n).map(w=>({n:w.n,label:jumpLabel(w.n),t:w.t}));}
function jumpHTML(){
  const cw=curWeek(),curN=cw.n;let h='<h3>'+$t("Go to")+'</h3><button type="button" class="jp-top" data-jump-overview="1">'+$t("Overview")+'</button>';
  OV_SESSION.forEach(g=>{const pk=PACK_OF[g];if(!pk)return;const isCur=g===GOAL;
    h+='<details class="jp-card"><summary>'+esc($t(OV_CARD[g]||pk.title))+(isCur?' <small>'+$t("current")+'</small>':'')+'</summary>'
     +'<button type="button" class="jp-open" data-jump-goal="'+g+'">'+$t("Open on Path")+'</button>';
    [1,2,3].forEach(p=>{      h+='<details class="jp-part"><summary>'+$t("Part ")+p+' · '+esc(pk.parts[p-1].name)+'</summary>'
       +'<button type="button" class="jp-open" data-jump-goal="'+g+'" data-jump-part="'+p+'">'+$t("Open Part ")+p+'</button><ul class="jp-weeks">'
       +jumpWeeks(g,p).map(x=>'<li><button type="button" data-jump-goal="'+g+'" data-jump-week="'+x.n+'"'+(isCur&&x.n===curN?' aria-current="step"':'')+'><span class="jp-n">'+esc(x.label)+'</span>'+esc(x.t)+'</button></li>').join("")
       +'</ul></details>';});
    h+='</details>';});
  return h;}
function jumpOpen(on){const p=$("#jump-pop"),b=$("#pick-back");if(!p||!b)return;
  if(on)p.innerHTML=jumpHTML();
  p.hidden=!on;b.setAttribute("aria-expanded",String(on));
  if(on){const f=p.querySelector(".jp-top");if(f)f.focus({preventScroll:true});}}
function jumpTo(g,p,n){
  jumpOpen(false);
  if(g!==GOAL){LS.set("rs2.goal",g);LS.set("rs2.tab","path");LS.set("rs2.jump",n!=null?String(n):"p"+p);location.hash="";location.reload();return;}
  if(n!=null){gotoWeek(n);return;}
  partView=p;renderTop();if(tab!=="path")setTab("path");else renderPath();}
document.addEventListener("click",e=>{
  const t=e.target;if(!t||!t.closest)return;
  if(t.closest("#pick-back")){jumpOpen($("#jump-pop").hidden);return;}
  const pop=$("#jump-pop");if(!pop)return;
  if(t.closest("#jump-pop [data-jump-overview]")){jumpOpen(false);setTab("overview");return;}
  const j=t.closest("#jump-pop [data-jump-goal]");
  if(j){jumpTo(j.dataset.jumpGoal,j.dataset.jumpPart?+j.dataset.jumpPart:null,j.dataset.jumpWeek!=null?+j.dataset.jumpWeek:null);return;}
  if(!pop.hidden&&!t.closest("#jump-pop"))jumpOpen(false);});
document.addEventListener("keydown",e=>{const pop=$("#jump-pop");if(e.key==="Escape"&&pop&&!pop.hidden){jumpOpen(false);$("#pick-back").focus();}});
