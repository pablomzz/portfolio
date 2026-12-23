/* Grow > Resources. Data-driven: one track per entry in resources.json. Add a track there; no code change needed.
   Ticks and the chosen track save in this browser only (localStorage 'jf-grow-res').
   resources.json is public and generic. A signed-in person's own notes (hide, hideWhy, notes, have, partial) come from their
   private account doc 'growres' via JFB.resStore(), so nobody else ever sees them. */
(function(){
'use strict';
const KEY='jf-grow-res';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https:\/\/[^\s"'<>]+$/.test(String(u||''))?u:'';
let S={t:'',done:{},free:0};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
let DATA=null,P=null,ST=null,open=false,loading=null,hiG='';
const btn=document.getElementById('resB'),box=document.getElementById('res'),main=document.getElementById('main');
if(!btn||!box||!main)return;
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
function normP(o){if(!o||typeof o!=='object')return null;const r={hide:Array.isArray(o.hide)?o.hide.map(String):[],hideWhy:obj(o.hideWhy),notes:obj(o.notes),have:obj(o.have),partial:obj(o.partial),asof:String(o.asof||''),from:String(o.from||'')};
  return (r.hide.length||Object.keys(r.notes).length||Object.keys(r.have).length||Object.keys(r.partial).length)?r:null;}
function loadP(){let BR=null;try{BR=window.parent&&window.parent.JFB;}catch(e){}if(!BR||typeof BR.resStore!=='function')return Promise.resolve(null);
  return Promise.resolve().then(()=>BR.resStore()).then(st=>{ST=st&&st.load&&st.save?st:null;return ST?ST.load():null;}).then(d=>{P=d&&d.json?normP(JSON.parse(d.json)):null;return P;}).catch(()=>{P=null;return null;});}
function load(){if(DATA)return Promise.resolve(DATA);if(loading)return loading;
  loading=Promise.all([fetch('resources.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}),loadP()]).then(([d])=>{DATA=d;return d;}).catch(()=>{loading=null;return null;});return loading;}
const hidden=i=>!!(P&&!S.all&&P.hide.includes(i.u));
const note=i=>P&&typeof P.notes[i.u]==='string'?P.notes[i.u]:'';
const ev=v=>typeof v==='string'?v:'';
const isFree=c=>/^free/i.test(c||'');
function render(){
  if(!DATA){box.innerHTML='<div class="card empty">Resources could not load. Try again in a moment.</div>';return;}
  const tr=DATA.tracks||[];if(!tr.length){box.innerHTML='<div class="card empty">No resource tracks yet.</div>';return;}
  const T=tr.find(x=>x.id===S.t)||tr[0];S.t=T.id;
  const items=(T.items||[]).filter(i=>(!S.free||isFree(i.c))&&!hidden(i));
  const nh=P?(T.items||[]).filter(i=>P.hide.includes(i.u)).length:0;
  const all=T.items||[],nd=all.filter(i=>S.done[T.id+'|'+i.u]).length;
  let h='<div class="rhead card"><div class="row"><h2 style="margin:0">Resources</h2>';
  if(tr.length>1)h+='<span class="chips" role="tablist" aria-label="Tracks">'+tr.map(x=>'<button type="button" class="chip" role="tab" data-rt="'+esc(x.id)+'" aria-pressed="'+(x.id===T.id)+'">'+esc(x.name)+(x.prio==='later'?' <small>later</small>':'')+'</button>').join('')+'</span>';
  else h+='<span class="tag acc">'+esc(T.name)+'</span>';
  h+='<span class="save">'+nd+' of '+all.length+' done</span>';
  h+='<button type="button" class="chip" data-rfree="1" aria-pressed="'+(!!S.free)+'">Free only</button></div>';
  if(T.intro)h+='<p class="hint" style="margin-bottom:0">'+esc(T.intro)+(T.umb?' Matches the <b>'+esc(T.umb)+'</b> filter on the board.':'')+'</p>';
  h+='</div>';
  const imp='<label class="lnk" style="cursor:pointer">'+(P?'Replace from file':'Load notes file')+'<input type="file" accept=".json,application/json" data-rimp="1" class="vh"></label>'+
    ' <details style="display:inline-block"><summary class="lnk">or paste</summary><textarea data-rtxt="1" rows="4" style="width:100%;margin-top:4px" aria-label="Paste your profile notes"></textarea><button type="button" class="chip" data-rpaste="1">Save notes</button></details>'+
    '<span class="hint" data-rmsg="1" role="status" style="margin-left:6px"></span>';
  if(ST&&!P)h+='<section class="card rplan rmine"><h3>Tailor this to you <small>saved to your private account, only you see it</small></h3><p class="hint" style="margin:0 0 4px">Load the profile notes file Claude made for you. It hides what you already know and adds a line on why each resource matters for you.</p>'+imp+'</section>';
  if(P){const hv=Object.keys(P.have).filter(k=>ev(P.have[k]));
    h+='<section class="card rplan rmine"><h3>Tailored to you <small>only you see this, from your private account</small></h3>';
    if(hv.length)h+='<p class="hint" style="margin:0 0 4px">Gaps your profile already covers. Postings may still list them; use their wording on your CV, no course needed.</p><ul class="rlist">'+hv.map(k=>'<li><b>'+esc(k)+':</b> '+esc(P.have[k])+'</li>').join('')+'</ul>';
    if(nh)h+='<p class="hint" style="margin:6px 0 0">'+(S.all?'Showing all '+nh+' resources hidden for your level. ':nh+' resources in this track are hidden because they are below your level. ')+'<button type="button" class="lnk" data-rall="1">'+(S.all?'Hide them again':'Show them')+'</button></p>';
    if(P.from)h+='<p class="hint" style="margin:6px 0 0">Based on '+esc(P.from)+(P.asof?' ('+esc(P.asof)+')':'')+'.</p>';
    if(ST)h+='<p class="hint" style="margin:6px 0 0">'+imp+' <button type="button" class="lnk" data-rdel="1">Remove my notes</button></p>';
    h+='</section>';}
  h+='<div class="rgrid">';
  (T.groups||[]).forEach(g=>{const its=items.filter(i=>i.g===g.id);if(!its.length)return;
    h+='<section class="card'+(g.id===hiG?' rhl':'')+'" id="rg-'+esc(T.id+'-'+g.id)+'"><h2>'+esc(g.name)+'<small>'+its.length+'</small></h2>';
    if(g.gaps&&g.gaps.length)h+='<div class="rmeta" style="margin:-2px 0 6px"><span class="hint" style="margin:0">Grow gaps:</span>'+g.gaps.map(x=>'<span class="tag">'+esc(x)+'</span>').join('')+'</div>';
    if(g.why)h+='<p class="hint">'+esc(g.why)+'</p>';
    h+='<ul class="rlist">';
    its.forEach(i=>{const k=T.id+'|'+i.u,u=safeUrl(i.u),d=!!S.done[k];
      h+='<li class="ritem'+(d?' rdone':'')+'"><label class="rck"><input type="checkbox" data-rk="'+esc(k)+'"'+(d?' checked':'')+'><span class="vh">Done</span></label><div>'+
        (u?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(i.n)+'</a>':esc(i.n))+
        '<div class="rmeta"><span class="tag">'+esc(i.t)+'</span>'+(i.h?'<span class="tag">'+esc(i.h)+(/[a-z]/i.test(i.h)?'':' h')+'</span>':'')+'<span class="tag '+(isFree(i.c)?'ok':'warn')+'">'+esc(i.c)+'</span></div>'+
        '<div class="rgap">'+esc(i.gap)+'</div>'+(note(i)?'<div class="rgap rmine"><b>For you:</b> '+esc(note(i))+'</div>':'')+(P&&S.all&&P.hide.includes(i.u)&&ev(P.hideWhy[i.u])?'<div class="rgap rmine"><b>Hidden for you:</b> '+esc(P.hideWhy[i.u])+'</div>':'')+'</div></li>';});
    h+='</ul></section>';});
  h+='</div>';
  if(DATA.asof)h+='<p class="hint" style="text-align:center">Links checked '+esc(DATA.asof)+'. Hours and prices are rough.</p>';
  box.innerHTML=h;}
function forGap(gap){const out=[];if(!DATA||!gap)return out;(DATA.tracks||[]).forEach((T,ti)=>(T.groups||[]).forEach(g=>{if((g.gaps||[]).includes(gap))out.push({T,g,ti});}));
  return out.sort((a,b)=>(a.T.prio==='later')-(b.T.prio==='later')||a.ti-b.ti);}
function setOpen(v,gap){open=v;hiG='';box.hidden=!v;main.hidden=v;btn.setAttribute('aria-pressed',String(v));btn.textContent=v?'Back to plan':'Resources';
  if(v){box.innerHTML='<div class="card empty">Loading resources</div>';load().then(()=>{const m=forGap(gap)[0];if(m){S.t=m.T.id;hiG=m.g.id;save();}render();
    if(m){const el=document.getElementById('rg-'+m.T.id+'-'+m.g.id);if(el&&el.scrollIntoView)el.scrollIntoView({block:'start'});}});}}
/* In the Grow plan: show the checked resources for the selected gap, under its learning paths. */
function planBox(){const pl=document.getElementById('plan'),hd=document.getElementById('planH');if(!pl||!hd||pl.querySelector('.rplan'))return;
  const gap=hd.textContent.trim();load().then(()=>{if(!pl.isConnected||pl.querySelector('.rplan'))return;
    const lll=pl.querySelector('.lll'),put=sec=>{if(lll)lll.after(sec);else pl.appendChild(sec);};
    if(P&&ev(P.have[gap])){const sec=document.createElement('section');sec.className='rplan rmine';
      sec.innerHTML='<h3>Already on your profile <small>only you see this</small></h3><p style="margin:0">'+esc(P.have[gap])+'</p><p class="hint" style="margin:4px 0 0">Make sure your CV uses the posting\'s own words for it. No course needed.</p>';put(sec);return;}
    const ms=forGap(gap);const pn=P?ev(P.partial[gap]):'';if(!ms.length&&!pn)return;
    const its=[];ms.forEach(m=>(m.T.items||[]).forEach(i=>{if(i.g===m.g.id&&!hidden(i)&&!its.some(x=>x.u===i.u))its.push(i);}));
    const sec=document.createElement('section');sec.className='rplan';
    sec.innerHTML=(pn?'<p class="rmine" style="margin:0 0 6px"><b>Where you stand:</b> '+esc(pn)+' <small>(only you see this)</small></p>':'')+(its.length?'<h3>Checked resources for this gap'+(ms[0].T.prio==='later'?' <small>lower priority</small>':'')+'</h3><ul class="rlist">'+its.slice(0,4).map(i=>{const u=safeUrl(i.u);
      return '<li>'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(i.n)+'<span class="vh"> (opens in a new tab)</span></a>':esc(i.n))+' <span class="rc">'+esc(i.t)+(i.h?' · '+esc(i.h)+(/[a-z]/i.test(i.h)?'':' h'):'')+' · '+esc(i.c)+'</span>'+(note(i)?'<div class="rc rmine">For you: '+esc(note(i))+'</div>':'')+'</li>';}).join('')+'</ul>'+
      '<button type="button" class="lnk" data-rgap="'+esc(gap)+'">'+(its.length>4?'See all '+its.length+' in Resources':'Open in Resources')+'</button>':'');
    put(sec);});}
const mid=document.getElementById('mid');
if(mid){new MutationObserver(planBox).observe(mid,{childList:true});planBox();
  mid.addEventListener('click',e=>{const b=e.target.closest('[data-rgap]');if(b)setOpen(true,b.dataset.rgap);});}
btn.addEventListener('click',()=>setOpen(!open));
box.addEventListener('click',e=>{const t=e.target.closest('[data-rt],[data-rfree],[data-rall]');if(!t)return;
  if(t.dataset.rall){S.all=S.all?0:1;save();render();return;}
  if(t.dataset.rt){S.t=t.dataset.rt;save();render();return;}
  if(t.dataset.rfree){S.free=S.free?0:1;save();render();}});
function savePriv(txt){const msg=box.querySelector('[data-rmsg]'),say=m=>{if(msg)msg.textContent=m;};let o=null;
  try{o=normP(JSON.parse(txt));}catch(e){}if(!o){say('That does not look like a profile notes file.');return;}
  if(!ST){say('Sign in to the board to save notes to your account.');return;}
  say('Saving');ST.save(JSON.stringify(o),Date.now()).then(()=>{P=o;render();refreshPlan();}).catch(()=>say('Could not save. Try again.'));}
function refreshPlan(){const pl=document.getElementById('plan');if(pl)pl.querySelectorAll('.rplan').forEach(x=>x.remove());planBox();}
box.addEventListener('change',e=>{const f=e.target;if(f.dataset&&f.dataset.rimp&&f.files&&f.files[0]){f.files[0].text().then(savePriv);}});
box.addEventListener('click',e=>{const b=e.target.closest('[data-rpaste],[data-rdel]');if(!b)return;
  if(b.dataset.rpaste){const ta=box.querySelector('[data-rtxt]');savePriv(ta?ta.value:'');return;}
  if(b.dataset.rdel&&ST){ST.save('{}',Date.now()).then(()=>{P=null;render();refreshPlan();}).catch(()=>{});}});
box.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.rk)return;if(t.checked)S.done[t.dataset.rk]=1;else delete S.done[t.dataset.rk];save();render();});
window.JFRES={open:g=>setOpen(true,typeof g==='string'?g:''),forGap:g=>{return load().then(()=>forGap(g).map(m=>m.T.id+'/'+m.g.id));},close:()=>setOpen(false),_data:()=>DATA,_mine:()=>!!P};
})();
