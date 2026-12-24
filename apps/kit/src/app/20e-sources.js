/* ===== v122: Event sources (Settings > Event sources) =====
   The artifact database collection `sources` (mirrored from claude/event-sources.md), shown as a board: one column per status.
   Every viewer can read it. Only the owner (user.isOwner()) gets edit controls. The daily job writes the `checked`
   field, and this page never writes it. Outside Claude (no shared database) the board says so and shows nothing.
   v145: the table became a board of cards in the same Trello-style look as the ideas board (src/app/20g-backlog.js).
   Moving a card is a select, so it works by touch and by keyboard. Editing a card opens its fields in place. */
let srcRows=null,srcOwner=false,srcListening=false,srcEditing=null;
const SRC_STATUS=["opened","invite","lead","past","skip"],SRC_CARDS=["ai","atl","fdpm","safety","aen"],SRC_CARD_NAME={ai:"Engineering Enabler",atl:"Atlassian Specialist",fdpm:"Field Consultant",safety:"Safety Assessor",aen:"Team Champion"};
const SRC_COLS=[["lead","Lead"],["invite","Invite"],["opened","Opened"],["past","Past"],["skip","Skipped"]];
function toSource(d){const x=po(d.data())||{},id=String(d.id||"").slice(0,80);
  return{id:id,name:str(x.name,120),group:str(x.group,40),url:/^https:\/\//i.test(String(x.url||""))?String(x.url).slice(0,500):"",
    platform:str(x.platform,80),status:SRC_STATUS.indexOf(x.status)>=0?x.status:"lead",
    fit:(Array.isArray(x.fit)?x.fit:[]).filter(c=>SRC_CARDS.indexOf(c)>=0),
    note:str(x.note,300),checked:/^\d{4}-\d\d-\d\d$/.test(x.checked||"")?x.checked:"",skip:x.skip===true,every_run:x.every_run===true};}
function srcColOf(r){return r.status==="skip"?"skip":r.status;}
function srcChipsHTML(r){
  return(r.fit.length?'<p class="src-chips">'+r.fit.map(c=>'<span class="src-chip">'+esc(SRC_CARD_NAME[c])+"</span>").join("")+"</p>":"")
    +(r.every_run?'<p class="src-chips"><span class="src-chip src-chip-run">'+esc($t("Every run"))+"</span></p>":"");}
function srcCardRead(r){
  const link=r.url?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.name||r.id)+"</a>":esc(r.name||r.id);
  const meta=[r.group,r.platform].filter(Boolean).join(" · ");
  const move=srcOwner?'<label class="bk-move"><span class="small">'+esc($t("Move to"))+'</span><select data-src-move="'+esc(r.id)+'">'
    +SRC_COLS.map(c=>'<option value="'+c[0]+'"'+(c[0]===srcColOf(r)?" selected":"")+">"+esc($t(c[1]))+"</option>").join("")+"</select></label>":"";
  return'<article class="bk-card src-card" data-src-id="'+esc(r.id)+'"><p class="bk-title">'+link+"</p>"
    +(meta?'<p class="small">'+esc(meta)+"</p>":"")+srcChipsHTML(r)
    +(r.note?'<p class="small bk-note">'+esc(r.note)+"</p>":"")
    +(r.checked?'<p class="small src-checked">'+esc($t("Checked"))+": "+esc(r.checked)+"</p>":"")
    +move+(srcOwner?'<p><button type="button" class="link-btn" data-src-edit="'+esc(r.id)+'">'+esc($t("Edit"))+"</button></p>":"")+"</article>";}
function srcCardEdit(r){
  const sel=SRC_STATUS.map(s=>'<option value="'+s+'"'+(s===r.status?" selected":"")+">"+s+"</option>").join("");
  const fit=SRC_CARDS.map(c=>'<label class="src-chk"><input type="checkbox" data-f="fit" value="'+c+'"'+(r.fit.indexOf(c)>=0?" checked":"")+"> "+esc(SRC_CARD_NAME[c])+"</label>").join("");
  return'<article class="bk-card src-card src-card-edit" data-src-id="'+esc(r.id)+'">'
    +'<label>'+esc($t("Name"))+'<input type="text" data-f="name" value="'+esc(r.name)+'"></label>'
    +'<label>'+esc($t("Link"))+'<input type="text" data-f="url" value="'+esc(r.url)+'"></label>'
    +'<label>'+esc($t("Group"))+'<input type="text" data-f="group" value="'+esc(r.group)+'"></label>'
    +'<label>'+esc($t("Platform"))+'<input type="text" data-f="platform" value="'+esc(r.platform)+'"></label>'
    +'<label>'+esc($t("Status"))+'<select data-f="status">'+sel+"</select></label>"
    +'<fieldset class="src-fit"><legend>'+esc($t("Card fit"))+"</legend>"+fit+"</fieldset>"
    +'<label>'+esc($t("Note"))+'<textarea data-f="note" rows="3">'+esc(r.note)+"</textarea></label>"
    +'<label class="src-chk"><input type="checkbox" data-f="skip"'+(r.skip?" checked":"")+"> "+esc($t("Skip"))+"</label>"
    +'<label class="src-chk"><input type="checkbox" data-f="every_run"'+(r.every_run?" checked":"")+"> "+esc($t("Every run"))+"</label>"
    +'<p><button type="button" class="link-btn" data-src-save="'+esc(r.id)+'">'+esc($t("Save"))+'</button> <button type="button" class="link-btn" data-src-cancel="1">'+esc($t("Cancel"))+'</button> <span class="small" data-src-msg role="status"></span></p></article>';}
function srcAddHTML(){
  const sel=SRC_STATUS.map(s=>'<option value="'+s+'"'+(s==="lead"?" selected":"")+">"+s+"</option>").join("");
  const fit=SRC_CARDS.map(c=>'<label class="src-chk"><input type="checkbox" data-n-fit value="'+c+'"> '+esc(SRC_CARD_NAME[c])+"</label>").join("");
  return'<details class="bk-add src-add"><summary>'+esc($t("Add a source"))+'</summary><div class="src-grid">'
    +'<label>'+esc($t("Id (lower case, dashes)"))+'<input type="text" data-n="id"></label>'
    +'<label>'+esc($t("Name"))+'<input type="text" data-n="name"></label>'
    +'<label>'+esc($t("Link"))+'<input type="text" data-n="url" placeholder="https://"></label>'
    +'<label>'+esc($t("Group"))+'<input type="text" data-n="group"></label>'
    +'<label>'+esc($t("Platform"))+'<input type="text" data-n="platform"></label>'
    +'<label>'+esc($t("Status"))+'<select data-n="status">'+sel+"</select></label>"
    +'<fieldset class="src-fit"><legend>'+esc($t("Card fit"))+"</legend>"+fit+"</fieldset>"
    +'<label class="src-wide">'+esc($t("Note"))+'<textarea data-n="note" rows="2"></textarea></label>'
    +'</div><p><button type="button" class="link-btn" data-src-add="1">'+esc($t("Add the source"))+'</button> <span class="small" data-src-addmsg role="status"></span></p></details>';}
function srcBoardHTML(){
  return'<div class="bk-cols src-cols">'+SRC_COLS.map(c=>{
    const items=srcRows.filter(r=>srcColOf(r)===c[0]);
    return'<section class="bk-col src-col"><h3>'+esc($t(c[1]))+' <span class="small">('+items.length+")</span></h3>"
      +items.map(r=>srcEditing===r.id&&srcOwner?srcCardEdit(r):srcCardRead(r)).join("")
      +(c[0]==="lead"&&srcOwner?srcAddHTML():"")+"</section>";
  }).join("")+"</div>";}
function srcRender(){
  const dlg=$("#src-dlg");if(!dlg||dlg.hidden)return;
  let body;
  if(!kitDb)body='<p>'+esc($t("The event sources list is kept in the shared database, which is available when the kit is open inside Claude. Nothing is shown here until then."))+"</p>";
  else if(!srcRows)body='<p>'+esc($t("Loading the list…"))+"</p>";
  else if(!srcRows.length)body='<p>'+esc($t("The list is empty."))+"</p>";
  else body=srcBoardHTML();
  dlg.querySelector(".src-body").innerHTML=body;
  dlg.querySelector(".src-note").textContent=!kitDb?"":(srcOwner?$t("You can edit this list. Changes go to the shared database, and the daily job reads them on its next run. The checked date is written by the job."):$t("You can read this list. Only the owner can change it."));
}
function srcLocal(id,patch){const r=(srcRows||[]).find(x=>x.id===id);if(r)Object.assign(r,patch);}
async function srcSetStatus(id,status){
  if(!kitDb||!srcOwner||SRC_STATUS.indexOf(status)<0)return;
  try{await kitDb.collection("sources").doc(id).update({status:status});srcLocal(id,{status:status});srcRender();}
  catch(e){const card=document.querySelector('#src-dlg [data-src-id="'+id+'"]');const m=card&&card.querySelector("[data-src-msg]");if(m)m.textContent=$t("Could not save. Try again.");}
}
async function srcSave(id,btn){
  const card=document.querySelector('#src-dlg [data-src-id="'+id+'"]');if(!card||!kitDb||!srcOwner)return;
  const msg=card.querySelector("[data-src-msg]"),v=f=>card.querySelector('[data-f="'+f+'"]');
  const url=String(v("url").value||"").trim();
  if(url&&!/^https:\/\//i.test(url)){msg.textContent=$t("The link must start with https://");return;}
  const patch={name:str(v("name").value,120),url:url.slice(0,500),group:str(v("group").value,40),platform:str(v("platform").value,80),
    status:SRC_STATUS.indexOf(v("status").value)>=0?v("status").value:"lead",
    fit:[...card.querySelectorAll('[data-f="fit"]:checked')].map(i=>i.value).filter(c=>SRC_CARDS.indexOf(c)>=0),
    note:str(v("note").value,300),skip:!!v("skip").checked,every_run:!!v("every_run").checked};
  if(btn)btn.disabled=true;msg.textContent=$t("Saving…");
  try{await kitDb.collection("sources").doc(id).update(patch);srcLocal(id,patch);srcEditing=null;srcRender();}
  catch(e){msg.textContent=$t("Could not save. Try again.");}
  if(btn)btn.disabled=false;
}
async function srcAdd(btn){
  const dlg=$("#src-dlg"),msg=dlg.querySelector("[data-src-addmsg]"),g=k=>dlg.querySelector('[data-n="'+k+'"]');
  const id=String(g("id").value||"").trim().toLowerCase();
  if(!/^[a-z0-9][a-z0-9-]{1,60}$/.test(id)){msg.textContent=$t("Use 2 to 61 letters, digits or dashes for the id.");return;}
  if((srcRows||[]).some(r=>r.id===id)){msg.textContent=$t("That id is already in the list.");return;}
  const url=String(g("url").value||"").trim();
  if(url&&!/^https:\/\//i.test(url)){msg.textContent=$t("The link must start with https://");return;}
  const patch={name:str(g("name").value,120),url:url.slice(0,500),group:str(g("group").value,40),platform:str(g("platform").value,80),
    status:SRC_STATUS.indexOf(g("status").value)>=0?g("status").value:"lead",
    fit:[...dlg.querySelectorAll("[data-n-fit]:checked")].map(i=>i.value),note:str(g("note").value,300),checked:"",skip:false,every_run:false};
  if(!patch.name){msg.textContent=$t("Give the source a name.");return;}
  if(btn)btn.disabled=true;msg.textContent=$t("Saving…");
  try{await kitDb.collection("sources").doc(id).set(patch);msg.textContent=$t("Added");dlg.querySelectorAll("[data-n]").forEach(i=>{i.value=i.tagName==="SELECT"?"lead":"";});dlg.querySelectorAll("[data-n-fit]").forEach(i=>{i.checked=false;});}
  catch(e){msg.textContent=$t("Could not save. Try again.");}
  if(btn)btn.disabled=false;
}
function srcClose(){const dlg=$("#src-dlg");if(!dlg||dlg.hidden)return;dlg.hidden=true;srcEditing=null;const b=$('[data-sources="open"]');if(b&&b.offsetParent)b.focus();}
function srcClick(e){
  if(e.target.closest("[data-src-close]")){srcClose();return;}
  const ed=e.target.closest("[data-src-edit]");if(ed){srcEditing=ed.dataset.srcEdit;srcRender();return;}
  if(e.target.closest("[data-src-cancel]")){srcEditing=null;srcRender();return;}
  const s=e.target.closest("[data-src-save]");if(s){srcSave(s.dataset.srcSave,s);return;}
  if(e.target.closest("[data-src-add]")){srcAdd(e.target.closest("[data-src-add]"));return;}
  if(e.target.classList&&e.target.classList.contains("src-dlg"))srcClose();
}
async function srcOpenDlg(){
  let dlg=$("#src-dlg");
  if(!dlg){
    dlg=document.createElement("div");dlg.id="src-dlg";dlg.className="src-dlg";dlg.hidden=true;
    dlg.setAttribute("role","dialog");dlg.setAttribute("aria-modal","true");dlg.setAttribute("aria-labelledby","src-h");
    dlg.innerHTML='<div class="src-box block src-board-box"><div class="src-top"><h2 id="src-h">'+esc($t("Event sources"))+'</h2><button type="button" class="link-btn" data-src-close>'+esc($t("Close"))+'</button></div><p class="small src-note"></p><div class="src-body"></div></div>';
    document.body.appendChild(dlg);
    dlg.addEventListener("click",srcClick);
    dlg.addEventListener("change",e=>{const s=e.target.closest&&e.target.closest("[data-src-move]");if(s)srcSetStatus(s.dataset.srcMove,s.value);});
    dlg.addEventListener("keydown",e=>{if(e.key==="Escape")srcClose();});
  }
  const sp=$("#set-pop");if(sp&&!sp.hidden&&$("#set-tg"))$("#set-tg").click();
  dlg.hidden=false;srcOwner=false;srcRender();
  if(kitDb){
    try{srcOwner=!!(userApi&&await userApi.isOwner());}catch(e){srcOwner=false;}
    if(!srcListening){srcListening=true;
      listen(kitDb.collection("sources"),qs=>{srcRows=qs.docs.map(toSource).filter(r=>r.id).sort((a,b)=>(a.group+a.name).localeCompare(b.group+b.name));
        if(!isTyping())srcRender();},()=>{srcRows=srcRows||[];srcRender();});}
    srcRender();
  }
  const c=dlg.querySelector("[data-src-close]");if(c)c.focus();
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sources]");if(b)srcOpenDlg();});
