/* Saves a person's data to one file, and loads that file on another copy of this board: from the job views that the
   AI Coach Kit had, or back from a copy. It reads and writes only the names in KEYS (this browser) and DOCS (the
   private account), so nothing else of the page is in the file. index.html lends it window.JFMOVE. */
(function(){
'use strict';
const J='json',T='text',KEYS={'jf-stage':J,'jf-notes':J,'jf-moved':J,'jf-next':J,'jf-star':J,'jf-role':J,'jf-chk':J,'jf-board-at':T,'jf-profile':J,'jf-cv':J,'jf-cvrec':J,'jf-cvrec-aside':J,'jf-cvrec-synced':T,'jf-cvoff':T,
  'jf-coach':J,'jf-coach-sel':J,'jf-compass':J,'jf-compass-ui':J,'jf-grow':J,'jf-grow-res':J,'jf-filt':J,'jf-dens':T};
const DOCS=['profile','board','cv','coach','compass','grow','growres','recruit'];
/* the parts that live in both places, with the browser's name for each */
const TWIN={profile:'jf-profile',cv:'jf-cvrec',coach:'jf-coach',compass:'jf-compass',grow:'jf-grow'};
const BOARD={state:'jf-stage',notes:'jf-notes',moved:'jf-moved',nexts:'jf-next',chk:'jf-chk',stars:'jf-star',roles:'jf-role'};
const MAX=2e7,$=s=>document.querySelector(s),H=window.JFMOVE,inKit=document.documentElement.classList.contains('one');
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const parse=t=>{try{return JSON.parse(t)}catch(e){return undefined}};
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const size=o=>isObj(o)?Object.keys(o).length:0;
const soon=p=>Promise.race([p,new Promise((ok,no)=>setTimeout(()=>no(new Error('slow')),15000))]);
let waiting=null;

/* messages show in the panel, or in the first form while it is open */
function say(m){$('#mvS').textContent=m;const d=$('#profd');if(d.open)$('#pferr').textContent=m;else $('#mvP').hidden=false}
function show(on){$('#moreM').hidden=true;$('#moreB').setAttribute('aria-expanded','false');$('#mvYes').hidden=true;waiting=null;H.asking=false;$('#mvS').textContent='';$('#mvP').hidden=!on;if(on)$('#mvSave').focus();else{$('#moreB').focus();H.form()}}
/* what a set of data holds, in words */
function count({store,docs}){const b=parse(docs.board?docs.board.json:'')||{},of=(n,k)=>size(b[n])||size(parse(store[k]||'')),cv=parse(docs.cv?docs.cv.json:store['jf-cvrec']||'')||{},co=parse(docs.coach?docs.coach.json:store['jf-coach']||'')||{};
  const n=(x,one)=>`${x} ${one}${x===1?'':'s'}`,has=!!(cv.basics&&(cv.basics.name||(cv.roles||[]).length));
  return[n(of('state','jf-stage'),'stage'),n(of('stars','jf-star'),'star'),n(of('notes','jf-notes'),'note'),n((co.stories||[]).length,'story').replace('storys','stories'),has?'a CV':'no CV'].join(', ')}

/* the account part. A part that cannot be read stops the save, because a file with a hole looks complete */
async function readDocs(){const out={};if(!await soon(H.account()))return null;
  await Promise.all(DOCS.map(async n=>{const st=await H.doc(n),d=st&&await soon(st.load());if(d&&d.json)out[n]={json:String(d.json),updatedAt:+d.updatedAt||0}}));return out}
/* a made-up job stays here, and so does the CV version for it: in a real search it would be a role that nobody can find */
const isMade=id=>/^sample-\d+$/.test(id);
const onlyReal=s=>{for(const k of['jf-cvrec','jf-cvrec-aside']){const r=parse(s[k]||'');if(isObj(r)&&Array.isArray(r.apps)&&r.apps.some(a=>a&&isMade(a.jobId)))s[k]=JSON.stringify({...r,apps:r.apps.filter(a=>!(a&&isMade(a.jobId)))})}
  const c=parse(s['jf-coach-sel']||'');if(isObj(c)&&isMade(String(c.target||'').slice(2))){delete c.target;s['jf-coach-sel']=JSON.stringify(c)}
  for(const k of Object.values(BOARD)){const o=parse(s[k]||'');if(isObj(o))s[k]=JSON.stringify(Object.fromEntries(Object.entries(o).filter(([id])=>!isMade(id))))}return s};
const readStore=()=>{const s={};Object.keys(KEYS).forEach(k=>{const v=get(k);if(v!==null)s[k]=v});
  /* the browser refused to keep the board, so the file takes it from the screen */
  if(H.lost&&H.lost()){const b=H.board();for(const[n,k]of Object.entries(BOARD))s[k]=JSON.stringify(b[n]||{});s['jf-board-at']=String(Date.now())}
  return s};
/* one version of each part: the newer of the browser's and the account's */
function newest({store,docs}){const s={...store},d={...docs},when=t=>{const o=parse(t||'');return isObj(o)?+o.updatedAt||0:-1};
  for(const[n,k]of Object.entries(TWIN)){const mine=when(s[k]),acc=d[n]?Math.max(when(d[n].json),0):-1;if(mine<0&&acc<0)continue;const js=n==='profile'?(d[n]?d[n].json:s[k]):acc>=mine?d[n].json:s[k];s[k]=js;d[n]={json:js,updatedAt:Math.max(mine,acc,0)}}
  const at=+s['jf-board-at']||0,has=Object.values(BOARD).some(k=>s[k]);
  if(d.board&&(!has||d.board.updatedAt>=at)){const b=parse(d.board.json)||{};for(const[n,k]of Object.entries(BOARD))s[k]=JSON.stringify(isObj(b[n])?b[n]:n==='roles'&&parse(s[k]||'')||{})}
  else if(has)d.board={json:JSON.stringify(Object.fromEntries(Object.entries(BOARD).map(([n,k])=>[n,parse(s[k]||'{}')||{}]))),updatedAt:at};
  return{store:s,docs:d}}

async function save(){say('Getting your data…');let docs;try{docs=await readDocs()}catch(e){return say('Your account did not answer, so no file was saved. Try again.')}
  const made=!!(H.made&&H.made()),day=new Date().toISOString(),name='job-funnel-data-'+day.slice(0,10)+'.json',here=readStore(),f=newest({store:made?onlyReal(here):here,docs:docs||{}}),text=JSON.stringify({app:'job-funnel',v:1,at:day,store:f.store,docs:docs?f.docs:{}});
  try{if(!await H.download(name,text)){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}}catch(e){return say('The file was not saved. Try again.')}
  say(`Saved ${name}: ${count(f)}. It holds your CV and notes, so keep it private.${made?' The made-up jobs stay here. To load it, open ⋯ on the other page of the Job Funnel and choose Back up my job data.':docs?'':' This page cannot use your Claude account, so the file holds what this browser has.'}`)}

/* the file as {store,docs,at} with known names only, or null when any part of it is not right */
function read(text){const f=text.length<=MAX?parse(text):null;if(!isObj(f)||f.app!=='job-funnel'||f.v!==1||!isObj(f.store)||!isObj(f.docs))return null;
  const store={},docs={};
  for(const[k,kind]of Object.entries(KEYS)){if(!Object.hasOwn(f.store,k))continue;const v=f.store[k];if(typeof v!=='string'||(kind===J?parse(v)===undefined:v.length>200))return null;store[k]=v}
  for(const n of DOCS){if(!Object.hasOwn(f.docs,n))continue;const d=f.docs[n];if(!isObj(d)||typeof d.json!=='string'||!isObj(parse(d.json)))return null;docs[n]={json:d.json,updatedAt:+d.updatedAt||0}}
  return size(store)||size(docs)?{...newest({store,docs}),at:String(f.at||'').slice(0,10)}:null}
const inUse=({store,docs})=>Object.keys(docs).some(n=>n!=='profile')||['jf-stage','jf-star','jf-notes','jf-coach','jf-compass','jf-grow'].some(k=>size(parse(store[k]||'')))||!!(store['jf-cvrec']||store['jf-cv']);
async function pick(file){const text=file.size<=MAX?await file.text():'',f=read(text);$('#mvYes').hidden=true;waiting=null;
  if(!f)return say('This is not a Job Funnel data file. Nothing changed.');
  say('Reading your data here…');let here=null;try{here=newest({store:readStore(),docs:await readDocs()||{}})}catch(e){}
  if(here&&!inUse(here))return put(f);
  const d=$('#profd');if(d.open){H.asking=true;d.close()}
  waiting=f;say(`The file${f.at?' from '+f.at:''} has ${count(f)}. This page has ${here?count(here):'data that did not answer'}. The file replaces what is here, and you cannot undo that. Save your data here first.`);$('#mvYes').hidden=false;$('#mvSave').focus()}

/* the file goes in whole, or what was here comes back. The old parts go first, so that both never need room at once */
function swap(store){const names=Object.keys(KEYS),was=Object.fromEntries(names.map(k=>[k,get(k)])),fill=o=>{names.forEach(k=>localStorage.removeItem(k));for(const k of names)if(o[k]!=null)localStorage.setItem(k,o[k])};
  try{fill(store);return true}catch(e){try{fill(was)}catch(x){}return false}}
async function put(f){const unsaved=H.lost&&H.lost();say('Loading your data…');$('#mvYes').hidden=true;waiting=null;
  /* the load is the person's newest choice, so each part gets the time of the load. Then no older copy on another device wins */
  const now=Date.now(),store={...f.store},docs={...f.docs},stamp=t=>{const o=parse(t);return isObj(o)&&'updatedAt'in o?JSON.stringify({...o,updatedAt:now}):t};
  for(const n of Object.keys(docs))docs[n]={json:stamp(docs[n].json),updatedAt:now};
  for(const[n,k]of Object.entries(TWIN))if(docs[n])store[k]=docs[n].json;
  store['jf-board-at']=String(now);if(store['jf-cvrec'])store['jf-cvrec-synced']=String(now);
  /* close the open views first: each one saves its last edit when it closes, and that must not come after the file */
  H.stop();document.querySelectorAll('.cvv iframe').forEach(i=>i.remove());await new Promise(r=>setTimeout(r,300));
  let how='all';
  try{if(await soon(H.account()))for(const[n,d]of Object.entries(docs)){const st=await H.doc(n);if(!st)throw new Error('account');await soon(st.save(d.json,d.updatedAt))}else how='here'}catch(e){how='part'}
  if(!swap(store)&&how!=='all'){how='none';
    /* the newest moves are only on this screen, and a reload would lose them */
    if(unsaved){say('The file was not loaded, because this browser has no room for it. Your newest changes are only on this screen. Save them to a file before you close this page.');$('#mvSave').focus();return}}
  try{sessionStorage.setItem('jf-loaded',how+'|'+count({store,docs}))}catch(e){}
  location.reload()}

$('#mvB').addEventListener('click',()=>show(true));
$('#mvX').addEventListener('click',()=>show(false));
$('#mvSave').addEventListener('click',save);
$('#mvYes').addEventListener('click',()=>{if(waiting)put(waiting)});
$('#mvFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)pick(f);e.target.value=''});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mv]');if(!b)return;const a=b.dataset.mv;
  if(a==='open')show(true);else if(a==='pick')$('#mvFile').click();else if(a==='no'){$('#mvO').hidden=true;try{localStorage.setItem('jf-offer','no')}catch(x){}}});
{let r=null;try{r=sessionStorage.getItem('jf-loaded');sessionStorage.removeItem('jf-loaded')}catch(e){}
  if(r){const[how,what]=r.split('|');say({all:`Your data is here: ${what}.`,here:`Your data is here: ${what}. It is in this browser only, because this page cannot use your Claude account.`,part:`Your data is in this browser: ${what}. Your account did not answer. Load the file again later to save it there.`,none:'The file was not loaded, because this browser has no room for it or keeps no data. What was here is still here.'}[how]||'')}}
/* In the portfolio, a person can bring the data from the old page of this board. It comes as a file does, with the same question */
{const text=window.PORTFOLIO_BRINGS&&window.PORTFOLIO_BRINGS();if(text){H.asking=true;pick({size:text.length,text:async()=>text}).then(()=>{if(!waiting)H.asking=false})}}
if(inKit){
  const empty=()=>!['jf-stage','jf-star','jf-notes'].some(k=>size(parse(get(k)||'')))&&!get('jf-cvrec');
  if(get('jf-offer')!=='no'&&empty())Promise.all(['board','cv'].map(async n=>{const st=await H.doc(n);return st&&await st.load()})).then(d=>{$('#mvO').hidden=d.some(x=>x&&x.json)||!empty()},()=>{})}
})();
