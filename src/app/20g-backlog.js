/* ===== v148: Ideas board as the article's pipeline (Settings > Ideas board) =====
   The artifact database collection `backlog`: one document per idea. The columns are the six stages of the AI-native SDLC
   article (Plan, Design, Build, Test, Deploy, Maintain) and an Idea column before them. Parked and Dropped sit below, collapsed.
   A card names its intent by `ref`. The artifacts of the repo (intent, spec, plan, incident) are looked up in REPO_DOCS, which
   the build writes from docs/. A stored column from before v148 is read through BK_LEGACY and written under its new name.
   The rules (declared at publish, see the current page) let only the owner read and write it, so for anyone else the
   collection is empty and the button is hidden. Nothing about the ideas is in the page code: every card comes from the database.
   Moving a card is a select, not a drag, so it works by touch and by keyboard. Cards are never deleted: an idea is parked,
   or dropped. Drop asks once, inline, and moves the card to Dropped. Restore moves it back to the Idea column. */
let bkRows=null,bkOwner=null,bkListening=false,bkEditing=null,bkAddOpen=false,bkDropping=null;
const BK_REPO="https://github.com/pablomzz/portfolio/blob/main/";
const BK_STAGES=[
  ["idea","Idea","Before the pipeline: a note that may become an intent.md.",""],
  ["plan","Plan","The intent.md, which kicks off the software development process, can enter through different routes.","docs/playbook/01-plan.md"],
  ["design","Design","Requirements and design collapse into one session. Policy is applied while the spec is written, not discovered in a review weeks later.","docs/playbook/02-design.md"],
  ["build","Build","Nothing is implemented without an accepted plan. Institutional knowledge becomes files the agent reads, and the guardrails run as code rather than as habits.","docs/playbook/03-build.md"],
  ["test","Test","Every session checks its own work before a human sees it, and the configuration that steers the agent gets regression-tested like the code it writes.","docs/playbook/04-test.md"],
  ["deploy","Deploy","Review runs in both directions, and governance is enforced as the agent acts. The agent does everything up to the production gate and nothing past it.","docs/playbook/05-deploy.md"],
  ["maintain","Maintain","The loop closes. A trigger invokes Claude with no person in the invocation path, and what it finds re-enters the pipeline as intent.md.","docs/playbook/06-maintain.md"]];
const BK_PARKED=[["parked","Parked"],["dropped","Dropped"]];
const BK_LEGACY={inbox:"idea",ready:"build",done:"maintain",parked:"parked",dropped:"dropped"},BK_SIZES=["S","M","L",""];
/* the repo artifacts a card can reach, in order: the stage each one marks, its file (or PR) and its label */
const BK_ARTIFACTS=[["intent","plan","docs/intent/","intent.md"],["spec","design","docs/spec/","spec.md"],["plan","build","docs/plan/","plan.md"],["incident","maintain","docs/incidents/","incident record"]];
function toIdea(d){const x=po(d.data())||{},id=String(d.id||"").slice(0,80);
  const raw=String(x.col||""),col=BK_STAGES.some(c=>c[0]===raw)||BK_PARKED.some(c=>c[0]===raw)?raw:(BK_LEGACY[raw]||"idea");
  return{id:id,title:str(x.title,160),from:str(x.from,200),size:BK_SIZES.indexOf(x.size)>=0?x.size:"",col:col,
    note:str(x.note,1000),version:str(x.version,30),ref:/^[\w.-]{1,40}$/.test(String(x.ref||""))?String(x.ref):"",
    pr:/^\d{1,6}$/.test(String(x.pr||""))?String(x.pr):"",order:typeof x.order==="number"?x.order:0,
    stages:BK_STAGES.reduce((o,c)=>{o[c[0]]=str(((x.stages||{})[c[0]])||"",300);return o;},{})};}
/* the artifacts of a card: one entry per repo artifact, reached when its file (or PR) is in the build's list */
function bkArtifacts(r){
  if(!r.ref&&!r.pr)return[];
  const docs=typeof REPO_DOCS==="object"?REPO_DOCS:{};
  const out=BK_ARTIFACTS.map(a=>{const kind=a[0],reached=!!r.ref&&(docs[kind]||[]).indexOf(r.ref)>=0;
    return{kind:kind,stage:a[1],label:a[3],href:reached?BK_REPO+a[2]+r.ref+".md":"",reached:reached};});
  if(r.pr)out.push({kind:"pr",stage:"deploy",label:"PR #"+r.pr,href:"https://github.com/pablomzz/reinvention-kit/pull/"+r.pr,reached:true});
  return out;}
function bkSizeOpts(cur){return BK_SIZES.map(s=>'<option value="'+s+'"'+(s===cur?" selected":"")+">"+(s||esc($t("Not set")))+"</option>").join("");}
/* v149: the board is a grid. Each column is one of the four latest ideas; each row is one stage, from Idea at the top to Maintain at the bottom.
   Parked and Dropped ideas take no column and are not listed. They stay in the database. */
const BK_LATEST=4;
function bkAddedAt(r){return parseInt(String(r.id).slice(1),36)||0;}
function bkLatest(){return bkRows.filter(r=>r.col!=="parked"&&r.col!=="dropped").sort((a,b)=>bkAddedAt(b)-bkAddedAt(a)).slice(0,BK_LATEST);}
function bkMoveHTML(r){
  return html`<label class="bk-move"><span class="small">${$t("Move to")}</span><select data-bk-move="${r.id}">${BK_STAGES.concat(BK_PARKED).map(c=>html`<option value="${c[0]}"${c[0]===r.col?" selected":""}>${$t(c[1])}</option>`)}</select></label>`;}
function bkEditHTML(r){
  return html`<article class="bk-card bk-edit" data-bk-id="${r.id}">
    <label>${$t("Idea")}<textarea data-bk-f="title" rows="3" maxlength="160">${r.title}</textarea></label>
    <label>${$t("Came from")}<input type="text" data-bk-f="from" maxlength="200" value="${r.from}"></label>
    <label>${$t("Size")}<select data-bk-f="size">${trusted(bkSizeOpts(r.size))}</select></label>
    <label>${$t("Intent name (its file in docs/intent, without .md)")}<input type="text" data-bk-f="ref" maxlength="40" value="${r.ref}"></label>
    <label>${$t("Pull request number")}<input type="text" data-bk-f="pr" maxlength="6" value="${r.pr}"></label>
    <label>${$t("Notes")}<textarea data-bk-f="note" rows="4" maxlength="1000">${r.note}</textarea></label>
    <label>${$t("Version")}<input type="text" data-bk-f="version" maxlength="30" value="${r.version}"></label>
    ${BK_STAGES.map(c=>html`<label>${$t("What happened at")} ${$t(c[1])}<textarea data-bk-s="${c[0]}" rows="2" maxlength="300">${r.stages[c[0]]}</textarea></label>`)}
    <p><button type="button" class="link-btn" data-bk-save="${r.id}">${$t("Save")}</button> <button type="button" class="link-btn" data-bk-cancel="1">${$t("Cancel")}</button> <span class="small" data-bk-msg role="status"></span></p></article>`;}
function bkColHead(r){
  const size=r.size?html`<span class="bk-size bk-size-${r.size}">${r.size}</span> `:"";
  const drop=bkDropping===r.id
    ?html`<span class="small">${$t("Drop this idea?")}</span> <button type="button" class="link-btn" data-bk-drop-yes="${r.id}">${$t("Yes, drop it")}</button> <button type="button" class="link-btn" data-bk-drop-no="1">${$t("Keep it")}</button>`
    :html`<button type="button" class="link-btn" data-bk-drop="${r.id}">${$t("Drop")}</button>`;
  return html`<div class="bk-colhead" data-bk-id="${r.id}"><p class="bk-title">${r.title}</p><p class="small">${size}${r.from}${r.version?" · "+r.version:""}</p>${bkMoveHTML(r)}<p><button type="button" class="link-btn" data-bk-edit="${r.id}">${$t("Edit")}</button> ${drop}</p></div>`;}
function bkRowHead(c){
  const link=c[3]?html` <a href="${BK_REPO+c[3]}" target="_blank" rel="noopener" class="bk-stage-link">${$t("Playbook")}</a>`:"";
  return html`<div class="bk-rowhead"><h3>${$t(c[1])}${link}</h3><p class="small bk-stage-line">${$t(c[2])}</p></div>`;}
function bkCellHTML(r,c){
  const arts=bkArtifacts(r).filter(a=>a.stage===c[0]).map(a=>a.reached
    ?html`<a class="bk-art bk-art-on" href="${a.href}" target="_blank" rel="noopener">${a.label}</a>`
    :html`<span class="bk-art">${a.label} · ${$t("not reached")}</span>`);
  const narr=r.stages[c[0]];
  return html`<div class="bk-cell${r.col===c[0]?" bk-cell-now":""}" data-bk-cell="${c[0]}">${narr?html`<p class="bk-narr">${narr}</p>`:""}${arts.length?html`<p class="bk-arts">${arts}</p>`:""}</div>`;}
function bkBoardHTML(){
  const latest=bkLatest();
  const edit=bkEditing?bkRows.find(r=>r.id===bkEditing):null;
  const grid=latest.length
    ?html`<div class="bk-grid"><div class="bk-corner"></div>${latest.map(bkColHead)}${BK_STAGES.map(c=>html`${bkRowHead(c)}${latest.map(r=>bkCellHTML(r,c))}`)}</div>`
    :html`<p class="small">${$t("No ideas to show yet. Add one below.")}</p>`;
  return html`${edit?bkEditHTML(edit):""}${grid}${trusted(bkAddHTML())}`;}
function bkAddHTML(){
  return'<details class="bk-add"'+(bkAddOpen?" open":"")+'><summary>'+esc($t("Add an idea"))+'</summary>'
    +'<label>'+esc($t("Idea"))+'<textarea data-bk-n="title" rows="3" maxlength="160"></textarea></label>'
    +'<label>'+esc($t("Came from"))+'<input type="text" data-bk-n="from" maxlength="200"></label>'
    +'<label>'+esc($t("Size"))+'<select data-bk-n="size">'+bkSizeOpts("")+'</select></label>'
    +'<p><button type="button" class="link-btn" data-bk-add="1">'+esc($t("Add to the Idea column"))+'</button> <span class="small" data-bk-addmsg role="status"></span></p></details>';}
function bkRender(){
  const dlg=$("#bk-dlg");if(!dlg||dlg.hidden)return;
  let body;
  if(!kitDb)body='<p>'+esc($t("The ideas board is kept in the shared database, which is available when the kit is open inside Claude."))+"</p>";
  else if(bkOwner===false)body='<p>'+esc($t("Only the owner can open this board."))+"</p>";
  else if(!bkRows)body='<p>'+esc($t("Loading the board…"))+"</p>";
  else body=bkBoardHTML();
  dlg.querySelector(".bk-body").innerHTML=body;
}
function bkLocal(id,patch){const r=(bkRows||[]).find(x=>x.id===id);if(r)Object.assign(r,patch);}
async function bkWrite(id,patch,msg,btn){
  if(!kitDb||!bkOwner)return false;
  if(btn)btn.disabled=true;if(msg)msg.textContent=$t("Saving…");
  try{await kitDb.collection("backlog").doc(id).update(patch);if(msg)msg.textContent=$t("Saved");return true;}
  catch(e){if(msg)msg.textContent=$t("Could not save. Try again.");return false;}
  finally{if(btn)btn.disabled=false;}
}
function bkSaveCard(id,btn){
  const card=document.querySelector('#bk-dlg [data-bk-id="'+id+'"]');if(!card)return;
  const v=f=>{const el=card.querySelector('[data-bk-f="'+f+'"]');return el?String(el.value||""):"";};
  const msg=card.querySelector("[data-bk-msg]");
  const title=str(v("title").trim(),160);
  if(!title){if(msg)msg.textContent=$t("Write the idea first.");return;}
  const ref=v("ref").trim(),pr=v("pr").trim();
  if(ref&&!/^[\w.-]{1,40}$/.test(ref)){if(msg)msg.textContent=$t("The intent name uses letters, numbers, dots, dashes and underlines only.");return;}
  if(pr&&!/^\d{1,6}$/.test(pr)){if(msg)msg.textContent=$t("The pull request number is digits only.");return;}
  const patch={title:title,from:str(v("from").trim(),200),size:BK_SIZES.indexOf(v("size"))>=0?v("size"):"",note:str(v("note").trim(),1000),
    version:str(v("version").trim(),30),ref:ref,pr:pr,
    stages:BK_STAGES.reduce((o,c)=>{const el=card.querySelector('[data-bk-s="'+c[0]+'"]');const t=str(el?String(el.value||"").trim():"",300);if(t)o[c[0]]=t;return o;},{})};
  bkWrite(id,patch,msg,btn).then(ok=>{if(ok){bkLocal(id,patch);bkEditing=null;bkRender();}});
}
function bkSetCol(id,col){
  const order=Date.now();
  bkWrite(id,{col:col,order:order},null,null).then(ok=>{if(ok){bkDropping=null;bkLocal(id,{col:col,order:order});bkRender();}});
}
function bkMove(sel){
  const id=sel.dataset.bkMove,col=sel.value;if(BK_STAGES.concat(BK_PARKED).every(c=>c[0]!==col))return;
  bkSetCol(id,col);
}
async function bkAdd(btn){
  const dlg=$("#bk-dlg"),msg=dlg.querySelector("[data-bk-addmsg]"),g=k=>dlg.querySelector('[data-bk-n="'+k+'"]');
  const title=str(String(g("title").value||"").trim(),160);
  if(!title){msg.textContent=$t("Write the idea first.");return;}
  if(!kitDb||!bkOwner)return;
  const id="b"+Date.now().toString(36);
  const row={title:title,from:str(String(g("from").value||"").trim(),200),size:BK_SIZES.indexOf(g("size").value)>=0?g("size").value:"",
    note:"",version:"",ref:"",pr:"",col:"idea",order:Date.now()};
  btn.disabled=true;msg.textContent=$t("Saving…");
  try{await kitDb.collection("backlog").doc(id).set(row);bkRows=(bkRows||[]).concat([toIdea({id:id,data:()=>row})]);bkAddOpen=false;bkRender();}
  catch(e){msg.textContent=$t("Could not save. Try again.");btn.disabled=false;}
}
function bkClose(){const dlg=$("#bk-dlg");if(!dlg||dlg.hidden)return;dlg.hidden=true;bkEditing=null;bkDropping=null;const b=$('[data-backlog="open"]');if(b&&b.offsetParent)b.focus();}
function bkClick(e){
  if(e.target.closest("[data-bk-close]")){bkClose();return;}
  if(e.target.classList&&e.target.classList.contains("src-dlg")){bkClose();return;}
  const ed=e.target.closest("[data-bk-edit]");if(ed){bkEditing=ed.dataset.bkEdit;bkRender();return;}
  if(e.target.closest("[data-bk-cancel]")){bkEditing=null;bkRender();return;}
  const dr=e.target.closest("[data-bk-drop]");if(dr){bkDropping=dr.dataset.bkDrop;bkRender();return;}
  if(e.target.closest("[data-bk-drop-no]")){bkDropping=null;bkRender();return;}
  const dy=e.target.closest("[data-bk-drop-yes]");if(dy){bkSetCol(dy.dataset.bkDropYes,"dropped");return;}
  const rs=e.target.closest("[data-bk-restore]");if(rs){bkSetCol(rs.dataset.bkRestore,"idea");return;}
  const sv=e.target.closest("[data-bk-save]");if(sv){bkSaveCard(sv.dataset.bkSave,sv);return;}
  const ad=e.target.closest("[data-bk-add]");if(ad){bkAdd(ad);return;}
}
async function bkOpen(){
  let dlg=$("#bk-dlg");
  if(!dlg){
    dlg=document.createElement("div");dlg.id="bk-dlg";dlg.className="src-dlg bk-dlg";dlg.hidden=true;
    dlg.setAttribute("role","dialog");dlg.setAttribute("aria-modal","true");dlg.setAttribute("aria-labelledby","bk-h");
    dlg.innerHTML='<div class="src-box block bk-box"><div class="src-top"><h2 id="bk-h">'+esc($t("Ideas board"))+'</h2><button type="button" class="link-btn" data-bk-close>'+esc($t("Close"))+'</button></div>'
      +'<p class="small">'+esc($t("Only you can see and change this board. Each card is one idea. A card moves through the six stages of the AI-native SDLC article, and its intent, spec, plan and incident files show the stages it has reached. Nothing is deleted: a parked idea stays parked, and a dropped idea sits under Dropped until you restore it."))+'</p><div class="bk-body"></div></div>';
    document.body.appendChild(dlg);
    dlg.addEventListener("click",bkClick);
    dlg.addEventListener("change",e=>{const s=e.target.closest&&e.target.closest("[data-bk-move]");if(s)bkMove(s);});
    dlg.addEventListener("toggle",e=>{if(e.target.classList&&e.target.classList.contains("bk-add"))bkAddOpen=e.target.open;},true);
    dlg.addEventListener("keydown",e=>{if(e.key==="Escape")bkClose();});
  }
  const sp=$("#set-pop");if(sp&&!sp.hidden&&$("#set-tg"))$("#set-tg").click();
  dlg.hidden=false;bkRender();
  if(kitDb){
    if(bkOwner===null){try{bkOwner=!!(userApi&&await userApi.isOwner());}catch(e){bkOwner=false;}}
    if(bkOwner&&!bkListening){bkListening=true;
      listen(kitDb.collection("backlog"),qs=>{bkRows=qs.docs.map(toIdea).filter(r=>r.id);if(!isTyping())bkRender();},()=>{bkRows=bkRows||[];bkRender();});}
    bkRender();
  }
  const c=dlg.querySelector("[data-bk-close]");if(c)c.focus();
}
/* The button exists in every Settings view but is shown only to the owner, after the database and the owner check answer. */
async function bkShowIfOwner(){
  if(!kitDb||!userApi)return;
  if(bkOwner===null){try{bkOwner=!!(await userApi.isOwner());}catch(e){bkOwner=false;}}
  if(bkOwner)document.querySelectorAll('[data-backlog="open"]').forEach(b=>{b.hidden=false;});
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest('[data-backlog="open"]');if(b){bkOpen();return;}
  if(e.target.closest&&e.target.closest("#set-tg"))setTimeout(bkShowIfOwner,60);
});
