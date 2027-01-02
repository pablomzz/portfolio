/* v137 (idea 71): the site of each link, so a coach on a work network knows what will open */
function hostOf(u){try{return new URL(u).hostname.replace(/^www\./,"");}catch(e){return"";}}
/* ================= library ================= */
/* v130: a card filter for the Library. Pick one or more cards and the Library shows the resources that a card's pack
   uses. None picked, or all four, means every resource. Resources the person added always show. */
let libCardFlt=[];
const LIB_CARDS=[["ai","Engineering Enabler"],["atl","Atlassian Specialist"],["fdpm","Field Consultant"],["safety","Safety Assessor"],["aen","Team Champion"]];
let libRefMap=null;
function libRefs(){
  if(libRefMap)return libRefMap;
  const packs={ai:AIPACK,atl:ATL,fdpm:FDPM,safety:SAFETY,aen:AENPACK};libRefMap={};
  LIB_CARDS.forEach(([id])=>{const s={};const walk=o=>{if(typeof o==="string"){if(/^[A-Z]{2,4}-\d+$/.test(o))s[o]=true;}else if(Array.isArray(o))o.forEach(walk);else if(o&&typeof o==="object")Object.values(o).forEach(walk);};walk(packs[id]);libRefMap[id]=s;});
  return libRefMap;
}
function matches(r,anyTier){
  if(!anyTier&&r.k>flt.tier&&!r.custom)return false;
  if(libCardFlt.length&&!r.custom){const R=libRefs();if(!libCardFlt.some(c=>R[c][r.id]))return false;}
  if(flt.track&&r.track!==flt.track)return false;
  if(flt.format&&r.f!==flt.format)return false;
  if(flt.nocode&&r.code!==0)return false;
  if(flt.free&&r.c!=="free")return false;
  if(flt.short&&!(r.m>0&&r.m<30))return false;
  if(flt.es&&r.l!=="es")return false;
  if(flt.status==="done"&&!M().done[r.id])return false;
  if(flt.status==="todo"&&M().done[r.id])return false;
  if(flt.status==="saved"&&!M().saved[r.id])return false;
  if(flt.status==="due"&&!(staleRes(r)||changedRes(r)))return false;
  if(flt.q){const hay=hayOf(r);if(!qTerms().every(x=>hay.indexOf(x)>=0||(SYN[x]||[]).some(y=>hay.indexOf(y)>=0)))return false;}
  return true;
}
const TIER=["",$t("Essential"),$t("Elective"),$t("Reference")];
/* v141: a date from the daily job's re-check (checks ok, opened on the item's own page) reads "Re-checked on its page"; a date from when the item was added reads "Checked". */
/* v143: a small evidence tag on each Library card. Rule by format (the tag is a reading guide, not a judgement of
   each item): video, podcast, newsletter and community are Opinion, one person's view; article, book, event, and any
   report from a vendor (s "vendor") are Reported, someone else's account of a source; everything else is Verified, a
   primary source (docs, course, guide, tool, certificate, or a report from its own publisher). An item may carry
   ev ("verified", "reported" or "opinion") to override the rule. Hover shows what the word means. */
const EV_LABELS={verified:"Verified",reported:"Reported",opinion:"Opinion"};
const EV_TIPS={verified:"Comes from the source itself: its own docs, course, tool or report",reported:"Someone else's write-up of a source",opinion:"One person's view, to weigh for yourself"};
function evOf(r){
  if(r.ev&&EV_LABELS[r.ev])return r.ev;
  const f=r.f||"";
  if(["video","podcast","newsletter","community"].indexOf(f)>=0)return"opinion";
  if(["article","book","event"].indexOf(f)>=0||(f==="report"&&r.s==="vendor"))return"reported";
  return"verified";
}
function evChip(r){const v=evOf(r);return'<span class="ev ev-'+v+'" title="'+esc($t(EV_TIPS[v]))+'">'+esc($t(EV_LABELS[v]))+"</span>";}
function ckSpan(r){const d=ckOf(r);if(!d)return"";const st=staleRes(r);const c=checks[r.id];const again=!!(c&&c.ok===true);return'<span class="ck'+(st?" due":"")+'">'+(st?$t("Due a check · last checked "):again?$t("Re-checked on its page "):$t("Checked "))+MY.format(parseD(d))+"</span>";}
function cardHTML(r){
  const d=!!M().done[r.id],s=!!M().saved[r.id],wk=IN_WEEKS[r.id];
  return'<article class="card t'+r.k+(d?" is-done":"")+'" data-card="'+esc(r.id)+'"><div class="card-h"><span class="cn">'+esc(r.id)+'</span><span class="card-tags"><span>'+esc(TRACK_NAME[r.track]||"")+'</span><span class="stamp flat'+(r.custom?" new":(r.k===1?" info":""))+'">'+(r.custom?$t("Added"):TIER[r.k])+'</span></span></div><h3'+(r.l==="es"?' lang="es"':"")+'><a href="'+esc(r.u)+'" target="_blank" rel="noopener">'+esc(r.t)+'</a></h3>'+(r.t0?'<p class="t0" lang="en">'+esc(r.t0)+"</p>":"")+'<p class="by">'+esc(r.by)+(hostOf(r.u)?'<span class="site"> · '+esc(hostOf(r.u))+"</span>":"")+'</p><p class="why">'+esc(r.why)+"</p>"+(r.w?'<p class="use-when"><b>'+$t("Use it when")+"</b> "+esc(r.w)+"</p>":"")+$t('<p class="apply"><b>Apply it</b>')+esc(r.a||$t("Write down one thing you will do differently this week because of it, and do it."))+"</p>"+'<div class="meta"><span>'+(FORMATS[r.f]||$t("Link"))+"</span><span>"+fmtMin(r.m)+"</span><span>"+(COST[r.c]||"")+"</span>"+(r.lic?'<span class="lic">'+esc($f("Needs a {l} licence",{l:r.lic}))+"</span>":"")+"<span>"+CODE[r.code]+"</span>"+(r.l==="es"?"<span>Español</span>":"")+(r.s?"<span>"+(r.s==="vendor"?$t("Vendor data"):$t("Independent"))+"</span>":"")+(wk?'<span class="wk">'+wk.map(wkName).join(", ")+"</span>":"")+evChip(r)+ckSpan(r)+'</div>'+(changedRes(r)?$t('<p class="chg"><b>Changed since it was added</b>')+esc(changedRes(r))+"</p>":"")+'<div class="acts"><label><input class="done-box" style="margin:0" type="checkbox" id="li-d-'+esc(r.id)+'" data-done="'+esc(r.id)+'"'+(d?" checked":"")+$t('> Done</label><button class="link-btn')+(s?" on":"")+'" type="button" data-save="'+esc(r.id)+'" aria-pressed="'+s+'">'+(s?$t("Saved"):$t("Save for later"))+'</button><button class="link-btn" type="button" data-ask-res="'+esc(r.id)+$t('">Ask the advisory board</button>')+(r.custom&&r.addedBy&&r.addedBy===meId?'<button class="link-btn" type="button" data-remove="'+esc(r.key)+$t('">Remove</button>'):"")+"</div></article>";
}
function renderTracks(){
  const all=allRes().filter(r=>r.k<=flt.tier||r.custom);
  $("#tracks").innerHTML='<button type="button" class="trk" data-track="" aria-pressed="'+(flt.track===""?"true":"false")+$t('">All shelves</button>')+TRACKS.map(t=>'<button type="button" class="trk" data-track="'+t[0]+'" aria-pressed="'+(flt.track===t[0]?"true":"false")+'" title="'+esc(t[2])+'"><b>'+t[0]+"</b>"+esc(t[1])+" "+all.filter(r=>r.track===t[0]).length+"</button>").join("");
}
function renderCards(){
  const all=allRes(),order={};TRACKS.forEach((t,i)=>{order[t[0]]=i;});
  /* 270101: a search with no match in the shelf of the plan shows what the other shelves have */
  const found=all.filter(r=>matches(r)),other=!found.length&&!!flt.q&&flt.tier<3?all.filter(r=>matches(r,true)):[];
  const list=(other.length?other:found).sort((a,b)=>(order[a.track]-order[b.track])||(a.k-b.k)||((a.custom?1:0)-(b.custom?1:0))||a.id.localeCompare(b.id));
  $("#count").textContent=list.length+$t(" of ")+all.length;
  /* v26: a search or the Spanish filter used to stop at the tier silently */
  const more=flt.tier<3&&!other.length?all.filter(r=>matches(r,true)).length-list.length:0,moreH=more>0?'<p class="lib-more">'+more+$t(" more match")+(more===1?"":"es")+$t(" in the electives and reference shelves. ")+'<button class="link-btn" type="button" data-lib-wide="1">'+(more===1?$t("Show it"):$t("Show them"))+"</button></p>":"";
  const synU=flt.q?qTerms().filter(x=>SYN[x]&&!all.some(r=>hayOf(r).indexOf(x)>=0)):[],
        synH=synU.length&&(list.length||more)?'<p class="lib-more">'+synU.map(x=>$t("No resource uses the word \u201c")+esc(x)+$t("\u201d, so this also finds ")+esc(SYN[x].join(", "))+".").join(" ")+"</p>":"";
  $("#cards").innerHTML=(other.length?'<p class="small muted">'+$t("From the electives and the reference shelves:")+"</p>":"")+synH+(list.length?list.map(cardHTML).join("")+moreH:(more?moreH:emptyHTML($t("Nothing matches."),flt.q?$t("Nothing in any tier matches that. The library is written in English, so try an English word, or clear a filter."):$t("Nothing in any tier matches these filters. Clear one to see more."))));
}
function renderLibCards(){
  const el=$("#lib-cards");if(!el)return;
  el.setAttribute("aria-label",$t("Filter by card"));
  el.innerHTML='<button type="button" class="trk" data-lib-card="" aria-pressed="'+(libCardFlt.length?"false":"true")+'">'+esc($t("All cards"))+'</button>'
    +LIB_CARDS.map(([id,name])=>'<button type="button" class="trk" data-lib-card="'+id+'" aria-pressed="'+(libCardFlt.indexOf(id)>=0?"true":"false")+'">'+esc($t(name))+"</button>").join("");
}
function toggleLibCard(id){
  if(!id)libCardFlt=[];else{const i=libCardFlt.indexOf(id);if(i>=0)libCardFlt.splice(i,1);else libCardFlt.push(id);}
  if(libCardFlt.length>=LIB_CARDS.length)libCardFlt=[];
  renderLibCards();renderCards();
}
function renderLibrary(){const sw=$("#lib-sw");if(sw)sw.innerHTML=learnSw("library");renderTracks();renderLibCards();renderCards();}
function toNewsItem(d){
  const x=d.data()||{},u=String(x.url||""),t=String(x.title||"").slice(0,200);
  if(!/^https?:\/\//i.test(u)||!t)return null;
  return{id:d.id,t:t,u:u.slice(0,500),source:String(x.source||"").slice(0,100),date:/^\d{4}-\d\d-\d\d$/.test(x.date)?x.date:"",cat:NEWSCAT[x.category]?x.category:"trend",why:String(x.why||"").slice(0,300)};
}
function newsCardHTML(n){
  return'<article class="news-card cat-'+n.cat+'"><div class="news-h"><span>'+(n.date?MF.format(parseD(n.date)):"")+'</span><span>'+esc(NEWSCAT[n.cat])+'</span></div><h3><a href="'+esc(n.u)+'" target="_blank" rel="noopener">'+esc(n.t)+'</a></h3>'+(n.source?'<p class="news-src">'+esc(n.source)+'</p>':"")+(n.why?'<p class="news-why">'+esc(n.why)+'</p>':"")+'<div class="acts"><button class="link-btn" type="button" data-ask-news="'+esc(n.id)+$t('">Ask the advisory board</button></div></article>');
}
function renderNews(){
  const cats=Object.keys(NEWSCAT);
  const list=newsItems.filter(n=>!newsFlt.cat||n.cat===newsFlt.cat);
  let h=learnSw("news")+'<div class="sec-h">'+crumbs("news")+$t('<h2>New items</h2><p>News about AI-native engineering, Atlassian and Rovo work, forward deployed roles, and the tools you use. New items are added after each research run, and each one is checked before it appears. If a run finds nothing new, the list stays as it is.</p></div>');
  h+=$t('<div class="tracks" role="group" aria-label="News category"><button type="button" class="trk newscat" data-newscat="" aria-pressed="')+(newsFlt.cat===""?"true":"false")+$t('">All</button>')+cats.map(c=>'<button type="button" class="trk newscat" data-newscat="'+c+'" aria-pressed="'+(newsFlt.cat===c?"true":"false")+'">'+esc(NEWSCAT[c])+'</button>').join("")+"</div>";
  h+='<div class="news-cards">'+(list.length?list.map(newsCardHTML).join(""):emptyHTML($t("Nothing yet."),$t("New items are added after each research run. Check back after the next one.")))+"</div>";
  $("#sec-news").innerHTML=h;
}
function toCustom(d){
  const x=d.data()||{},u=String(x.u||""),t=String(x.t||"").slice(0,160);
  if(!/^https?:\/\//i.test(u)||!t)return null;
  return{id:"MY-"+(String(d.id).replace(/[^A-Za-z0-9]/g,"").slice(0,6)||"x"),key:d.id,custom:true,addedBy:String(x.addedBy||"").slice(0,80),k:2,t:t,by:String(x.by||"").slice(0,120)||$t("Added later"),u:u.slice(0,500),f:FORMATS[x.f]?x.f:"article",m:Math.max(0,Math.min(6000,parseInt(x.m,10)||0)),c:COST[x.c]?x.c:"free",code:[0,1,2].indexOf(x.code)>=0?x.code:0,ck:/^\d{4}-\d\d-\d\d/.test(String(x.ck||x.addedAt||""))?String(x.ck||x.addedAt).slice(0,10):((String(d.id).match(/^[a-z]{3}(\d{4})(\d\d)(\d\d)/)||[]).slice(1).join("-")),why:String(x.why||"").slice(0,300),a:String(x.a||"").slice(0,300),l:x.l==="es"?"es":"",track:TRACK_NAME[x.track]?x.track:"SIG"};
}

