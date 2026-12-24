/* ===== v83: Side Quests (under More) =====
   Optional journeys from data/89-side-quests.js. Ticks live in this coach's own main store as
   K().side[journey][step] = date (v111: in the shared Change store, the same in every reinvention). Nothing here feeds evidence, flags, progress, the verdict or Reports. */
function sideDone(q,st){const s=po(K().side)[q.id];return!!(s&&s[st.id]);}
function sideCount(q){const req=q.steps.filter(st=>!st.opt);return{done:req.filter(st=>sideDone(q,st)).length,all:req.length};}
function sideCertName(st){if(typeof st.cert==="string")return st.cert;const r=st.ref?findRes(st.ref):null;return r?r.t:"";}
function sideHasCert(name){const n=String(name||"").toLowerCase();return pa(S.growth.data.certs).find(c=>c&&String(c.name||"").toLowerCase()===n)||null;}
function sideNext(q){const c=COMPETENCIES.find(x=>x.id===q.comp);if(!c)return"";const lv=po(po(S.growth.data.levels)[c.id]),s=Math.max(0,Math.min(4,+lv.l||0));
  if(s>=4)return $f("You are at level {n}, the top of this skill. Keep the evidence behind it fresh.",{n:5});
  return $f("Your next level is {n}: “{w}” When that is true, add the link on Skills.",{n:s+2,w:c.l[s]});}
/* a card's first sentence, or its first two when the first is very short ("Free.") */
function sideGist(w){const p=String(w||"").split(/(?<=[.!?])\s+/);return p[0].split(/\s+/).length<8&&p[1]?p[0]+" "+p[1]:p[0];}
function sideStep(q,st,i,nextId){
  const r=st.ref?findRes(st.ref):null,done=sideDone(q,st),key=q.id+"|"+st.id,cid="sq-"+q.id+"-"+st.id,now=!done&&st.id===nextId;
  const title=st.next?$t("Reach your next level"):(st.t?$t(st.t):(r?r.t:st.ref));
  const text=st.next?sideNext(q):(st.x?$t(st.x):(r?sideGist(r.why):""));
  const meta=r?[FORMATS[r.f]||$t("Link"),fmtMin(r.m),COST[r.c]||""].filter(Boolean).join(" · "):"";
  let cert="";
  if(st.cert){const name=sideCertName(st),has=sideHasCert(name);
    cert=has?'<p class="sq-m">'+$f("In your certifications on Skills: {s}.",{s:esc($t(has.status||"Planned"))})+"</p>"
      :'<p><button type="button" class="link-btn" data-sq-cert="'+esc(key)+'">'+$t("Add to my certifications")+"</button></p>";}
  return'<li class="'+(done?"done":"")+(now?" now":"")+(st.opt?" opt":"")+'"><span class="sq-num" aria-hidden="true">'+(done?"✓":(i+1))+"</span>"
    +'<input type="checkbox" id="'+esc(cid)+'" data-sq="'+esc(key)+'"'+(done?" checked":"")
    +' aria-label="'+esc($f("Done: {t}",{t:title}))+'"><div class="sq-b"><p class="sq-t">'
    +(r?'<a href="'+esc(r.u)+'" target="_blank" rel="noopener">'+esc(title)+"</a>":"<strong>"+esc(title)+"</strong>")
    +(now?' <span class="stamp info">'+$t("Next")+"</span>":"")+(st.opt?' <span class="stamp">'+$t("Optional")+"</span>":"")+"</p>"
    +(meta?'<p class="sq-m">'+esc(meta)+"</p>":"")+(text?'<p class="small">'+esc(text)+"</p>":"")+cert+"</div></li>";}
/* what a closed card says at a glance: steps, about how long, paid exams */
function sideMeta(q){const req=q.steps.filter(st=>!st.opt);let min=0,paid=0;
  req.forEach(st=>{const r=st.ref?findRes(st.ref):null;if(r){min+=+r.m||0;if(r.c==="paid")paid++;}});
  /* exam cards carry no minutes, so a time is only honest for reading: path and skill journeys */
  return[$f(q.steps.length===1?"{n} step":"{n} steps",{n:q.steps.length}),q.kind!=="cert"&&min?$f("{t} of reading",{t:fmtMin(min)}):"",
    q.kind==="cert"?(paid?$f(paid===1?"{n} paid exam":"{n} paid exams",{n:paid}):$t("no paid exams")):(paid?"":$t("free"))].filter(Boolean).join(" · ");}
const SIDE_KIND_LABEL={route:"Route",cert:"Certification",path:"Path",skill:"Skill",situation:"Situation"};
function sideCard(q){const k=sideCount(q),pct=k.all?Math.round(k.done/k.all*100):0,full=k.all&&k.done===k.all;
  const next=(q.steps.find(st=>!st.opt&&!sideDone(q,st))||{}).id;
  return'<details class="block sq'+(full?" done":"")+'" id="sq-c-'+esc(q.id)+'" data-keep="sq-'+esc(q.id)+'"'+(keepOpen["sq-"+q.id]?" open":"")+'><summary>'
    +'<span class="sq-top"><span class="stamp flat">'+$t(SIDE_KIND_LABEL[q.kind]||"")+"</span>"+q.goals.map(g=>'<span class="stamp flat">'+esc($t(SIDE_CARD_NAME(g)))+"</span>").join("")+(full?'<span class="stamp ok">'+$t("Done")+"</span>":"")+"</span>"
    +'<span class="sq-n">'+esc($t(q.n))+'</span><span class="sq-meta">'+esc(sideMeta(q))+"</span>"
    +'<span class="sq-mini"><span class="meter'+(full?" ok":"")+'" style="--w:'+pct+'"><i></i></span><span class="small muted">'+$f("{d} of {a}",{d:k.done,a:k.all})+"</span></span></summary>"
    +'<p class="small">'+esc($t(q.x))+(q.kind==="situation"?' '+esc($t("You work alone, so treat it as practice: play the team yourself, or ask a friend to play it.")):"")+'</p><div class="sq-head"><span class="meter'+(full?" ok":"")+'" style="--w:'+pct+'"><i></i></span><span class="small muted">'
    +$f("{d} of {a} steps",{d:k.done,a:k.all})+'</span></div><ol class="sq-steps">'+q.steps.map((st,i)=>sideStep(q,st,i,next)).join("")+"</ol></details>";}
/* the header: what is going on, where to pick up, and a quick way to each group */
/* v115: everything under More is shared, so every journey is listed on every card. The card filter narrows the list:
   pick one or more cards; none picked, or all three, means every journey. Each journey lists its cards in `goals`. */
let sideCardFlt=[];
const SIDE_CARD_NAME=id=>(SIDE_CARDS.find(c=>c[0]===id)||[id,id])[1];
const SIDE_HERE=()=>SIDE_QUESTS.filter(q=>!sideCardFlt.length||q.goals.some(g=>sideCardFlt.indexOf(g)>=0));
function sideFilter(){return'<div class="tracks sq-filter" role="group" aria-label="'+esc($t("Filter by card"))+'"><button type="button" class="trk" data-sq-card="" aria-pressed="'+(sideCardFlt.length?"false":"true")+'">'+esc($t("All cards"))+'</button>'
  +SIDE_CARDS.map(([id])=>'<button type="button" class="trk" data-sq-card="'+id+'" aria-pressed="'+(sideCardFlt.indexOf(id)>=0?"true":"false")+'">'+esc($t(SIDE_CARD_NAME(id)))+'</button>').join("")+"</div>";}
function sideOverview(){let prog=0,done=0,last=null,lastAt="";
  SIDE_HERE().forEach(q=>{const k=sideCount(q),t=po(po(K().side)[q.id]);if(!Object.keys(t).length)return;
    if(k.all&&k.done===k.all){done++;return;}prog++;const at=Object.values(t).sort().pop()||"";if(at>=lastAt){lastAt=at;last=q;}});
  const jump='<div class="sq-jump" role="group" aria-label="'+esc($t("Go to a group"))+'">'+SIDE_KINDS.map(([k,name])=>{const n=SIDE_HERE().filter(q=>q.kind===k).length;
    return n?'<button type="button" data-sq-jump="'+k+'">'+esc($t(name))+' <span class="stamp flat">'+n+"</span></button>":"";}).join("")+"</div>";
  if(!prog&&!done)return'<div class="block sq-sum"><p class="small">'+$t("Nothing started yet. Open any journey below and tick a step when you finish it. None of it is required.")+"</p>"+jump+"</div>";
  return'<div class="block sq-sum"><div class="sq-tiles"><div><strong>'+prog+"</strong><span>"+$t("in progress")+"</span></div><div><strong>"+done+"</strong><span>"+$t("done")+"</span></div>"
    +(last?'<div class="sq-cont"><button type="button" class="btn sm" data-sq-open="'+esc(last.id)+'">'+$f("Continue: {n}",{n:esc($t(last.n))})+"</button></div>":"")+"</div>"+jump+"</div>";}
/* v144 (backlog idea 12): three journeys for this week. Journeys already started come first (most recent first),
   then situation journeys, then the rest in list order. Every other journey is behind See all. */
function sideWeek(){const open=SIDE_HERE().filter(q=>{const k=sideCount(q);return!(k.all&&k.done===k.all);});
  const touched=q=>Object.values(po(po(K().side)[q.id])).sort().pop()||"";
  const prog=open.filter(q=>touched(q)).sort((a,b)=>touched(a)<touched(b)?1:-1);
  const sit=open.filter(q=>!touched(q)&&q.kind==="situation");
  const rest=open.filter(q=>!touched(q)&&q.kind!=="situation");
  return prog.concat(sit,rest).slice(0,3);}
function renderSide(){
  let h='<div class="sec-h">'+crumbs("side")+"<h2>"+$t("Side Quests")+"</h2><p>"
    +$t("Optional journeys outside the three parts. Pick one when you want to go further in one direction. They never count toward your evidence, flags or progress verdict.")+"</p></div>"+sideFilter()+sideOverview();
  const week=sideWeek(),wIds=week.map(q=>q.id);
  if(week.length)h+='<div class="sq-group sq-week"><h3>'+$t("For this week")+'</h3><p class="small muted">'+$t("Three to start with. The rest are behind See all.")+'</p><div class="sq-grid">'+week.map(sideCard).join("")+"</div></div>";
  const rest=SIDE_HERE().filter(q=>wIds.indexOf(q.id)<0);
  if(rest.length){let g="";SIDE_KINDS.forEach(([k,name,x])=>{const qs=rest.filter(q=>q.kind===k);if(!qs.length)return;
    g+='<div class="sq-group" id="sq-g-'+k+'"><h3>'+$t(name)+'</h3><p class="small muted">'+$t(x)+'</p><div class="sq-grid">'+qs.map(sideCard).join("")+"</div></div>";});
    h+='<details class="more sq-all"><summary>'+$f("See all the other {n} journeys",{n:rest.length})+"</summary>"+g+"</details>";}
  $("#sec-side").innerHTML=h;}
document.addEventListener("click",e=>{const j=e.target.closest&&e.target.closest("[data-sq-jump],[data-sq-open]");if(!j)return;
  if(j.dataset.sqJump){const g=document.getElementById("sq-g-"+j.dataset.sqJump);if(g)g.scrollIntoView({block:"start"});return;}
  const id=j.dataset.sqOpen;keepOpen["sq-"+id]=true;renderSide();const d=document.getElementById("sq-c-"+id);
  if(d){d.scrollIntoView({block:"start"});const sm=d.querySelector("summary");if(sm)sm.focus();}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sq-card]");if(!b)return;
  const id=b.dataset.sqCard;
  if(!id)sideCardFlt=[];else{const i=sideCardFlt.indexOf(id);if(i>=0)sideCardFlt.splice(i,1);else sideCardFlt.push(id);}
  if(sideCardFlt.length>=SIDE_CARDS.length)sideCardFlt=[];
  renderSide();});
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.sq)return;
  const [qid,sid]=t.dataset.sq.split("|"),q=SIDE_QUESTS.find(x=>x.id===qid);if(!q||!q.steps.find(s=>s.id===sid))return;
  const m=K();m.side=po(m.side);const o=po(m.side[qid]);if(t.checked)o[sid]=isoToday();else delete o[sid];
  if(Object.keys(o).length)m.side[qid]=o;else delete m.side[qid];S.change.save();if(tab==="side")renderSide();});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sq-cert]");if(!b)return;
  const [qid,sid]=b.dataset.sqCert.split("|"),q=SIDE_QUESTS.find(x=>x.id===qid),st=q&&q.steps.find(s=>s.id===sid);if(!st)return;
  const name=sideCertName(st);if(!name||sideHasCert(name))return;
  S.growth.data.certs=pa(S.growth.data.certs);S.growth.data.certs.push({name:name,status:"Planned",exam:"",passed:"",link:"",comp:"",show:""});
  S.growth.save();if(tab==="side")renderSide();});
