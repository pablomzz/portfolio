/* ================= v136: files you can keep (backlog ideas 21 and 26) =================
   A backup of this card's data, and the plan as a calendar file. Nothing loads a backup since #38.
   Files go through the platform's downloads capability; the viewer confirms every save. Where a view
   cannot save files, the text is shown to copy instead. .ics is not a file type the platform allows,
   so the calendar is a .csv that Google Calendar and Outlook can import. */
let dlApi,fileMsg=null;
async function dlGet(){if(dlApi!==undefined)return dlApi;
  try{dlApi=(window.claude&&typeof window.claude.use==="function")?await window.claude.use("downloads"):null;}catch(e){dlApi=null;}
  return dlApi;}
const BACKUP_STORES=["main","growth","change","recall","coach"];
function backupText(){const o={kit:"reinvention-kit-backup",v:1,goal:GOAL,version:KIT_LABEL,date:isoToday(),stores:{}};
  BACKUP_STORES.forEach(k=>{if(S[k])o.stores[k]=S[k].data;});return JSON.stringify(o,null,1);}
function csvCell(s){s=String(s==null?"":s);return/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}
function usDate(d){return String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0")+"/"+d.getFullYear();}
function calWeekName(n){return n===0?$t("Week 0"):(n===37||n===38?$f("Prep week for Part {p}",{p:n===37?2:3}):(n===39?$t("Closing week"):$f("Part {p}, week {w}",{p:partOf(n),w:localOf(n)})));}
function calendarText(){const ns=[0];for(let i=1;i<=36;i++){ns.push(i);if(i===12)ns.push(37);if(i===24)ns.push(38);}ns.push(39);
  const rows=[["Subject","Start Date","End Date","All Day Event","Description"]];
  ns.forEach(n=>{const w=weekOf(n);if(!w)return;const r=weekRange(n);if(!r||!r[0])return;
    const tg=(w.target&&w.target.length)?w.target[w.c!=null?w.c:0]:"";
    const sub=$t("Reinvention Kit")+" · "+calWeekName(n)+": "+(w.t||""),desc=(w.checkpoint?$t("Checkpoint week. "):"")+(tg?$t("Core target: ")+tg:"");
    rows.push([sub,usDate(r[0]),usDate(addDays(r[0],4)),"True",desc]);});
  /* v137 (idea 56): the 30, 60 and 90-day check-ins after each part */
  [1,2,3].forEach(p=>{if(placedPart(p))return;const end=partEnd(p);[30,60,90].forEach(d=>{const x=onWeekday(addDays(end,d));rows.push([$t("Reinvention Kit")+" · "+$f("Part {p}: {d}-day check-in",{p:p,d:d}),usDate(x),usDate(x),"True",$t("A short kata cycle on the first real work since the part ended.")]);});});
  return rows.map(r=>r.map(csvCell).join(",")).join("\r\n")+"\r\n";}
/* v138 (ideas 79, 80, 81): this week as a text file, the evidence pack (full and one page), and my notes */
function weekText(n){const w=weekOf(n)||{},r=weekRange(n),c=TRK().checks2[n]||{},tk=k=>c[k]?"[x] ":"[ ] ",o=[];
  o.push($t("Reinvention Kit")+" · "+(PACK.journey||GOAL)+" · "+calWeekName(n)+": "+(w.t||""));if(r&&r[0])o.push(fmtRange(r[0],r[1]));o.push("");
  if(connText(w))o.push($t("Before you start: ")+connText(w),"");
  o.push($t("Done means"));(w.target||[]).forEach((t,i)=>o.push(tk("t"+i)+(i===w.c?$t("(core) "):"")+t));
  o.push("",$t("Build"),tk("build")+(w.build||""),"",$t("Talk"),tk("field")+(w.field||""),"",$t("Publish"),tk("publish")+(w.publish||""));
  const rp=readPlan(w);o.push("",$t("Reading"));(w.learn||[]).forEach(l=>{const x=findRes(l[0]);if(x)o.push((rp.req[l[0]]?"- ":"- ("+$t("if there is time")+") ")+l[0]+" "+x.t+(l[1]?" · "+l[1]:"")+" · "+x.u);});
  if(w.checkpoint)o.push("",$t("Checkpoint: ")+cpText(w));
  const note=(TRK().notes[n]||"").trim();if(note)o.push("",$t("My notes"),note);
  return o.join("\r\n")+"\r\n";}
function packShortText(){const L=ledgerRows(),G=S.growth.data,o=["# "+$t("Evidence, one page"),""];
  L.forEach(r=>o.push("- "+r.title+(r.url?" ("+r.url+")":"")+(r.used?$t(" · used by ")+r.used:"")+(r.rv?$t(" · reviewed by ")+r.rv:"")+(r.date?" · "+r.date:"")));
  if(!L.length)o.push($t("- Nothing in the evidence ledger yet."));
  const users=G.users.filter(u=>(u.who||"").trim()).length,back=G.users.filter(u=>(u.who||"").trim()&&(u.again||"").trim()).length,revs=G.reviewers.filter(r=>(r.name||"").trim()).map(r=>r.name.trim());
  o.push("",$f("First users: {u}, came back on their own: {b}. Conversations: {c}. Posts: {p}.",{u:users,b:back,c:G.convos.filter(x=>(x.who||"").trim()).length,p:G.li.length}));
  if(revs.length)o.push($t("Reviewers: ")+revs.join(", ")+".");
  return o.join("\n")+"\n";}
function notesText(){const o=[$t("Reinvention Kit")+" · "+$t("my notes")+" · "+isoToday(),""];
  Object.keys(po(TRK().notes)).map(Number).sort((a,b)=>a-b).forEach(k=>{const t=String(TRK().notes[k]||"").trim();if(t)o.push(calWeekName(k)+": "+((weekOf(k)||{}).t||""),t,"");});
  S.growth.data.convos.filter(c=>(c.who||"").trim()&&((c.learned||"").trim()||(c.next||"").trim())).forEach(c=>o.push($t("Conversation with ")+c.who+(c.date?" ("+c.date+")":""),(c.learned||"").trim(),(c.next||"").trim()?$t("Next: ")+c.next.trim():"",""));
  if(o.length<3)o.push($t("No notes yet."));return o.join("\r\n")+"\r\n";}
const FILE_KINDS={cal:[()=>"reinvention-kit-plan-"+GOAL+".csv",()=>calendarText()],backup:[()=>"reinvention-kit-backup-"+GOAL+"-"+isoToday()+".json",()=>backupText()],
  week:[()=>"reinvention-kit-week-"+localOf(focusWeek())+"-part-"+partOf(focusWeek())+".txt",()=>weekText(focusWeek())],
  pack:[()=>"evidence-pack-"+isoToday()+".md",()=>evidencePack()],packshort:[()=>"evidence-one-page-"+isoToday()+".md",()=>packShortText()],
  notes:[()=>"reinvention-kit-notes-"+isoToday()+".txt",()=>notesText()]};
async function fileSave(kind){const K=FILE_KINDS[kind]||FILE_KINDS.backup,name=K[0](),text=K[1](),dl=await dlGet();
  if(!dl){fileMsg={kind:kind,text:text,note:$t("This view cannot save files. Copy the text below and save it as ")+name+"."};return"text";}
  try{await dl.save({filename:name,data:text});fileMsg={kind:kind,text:kind==="cal"?text:"",note:kind==="cal"?$t("Saved. In Google Calendar, use Settings, then Import, and choose this file. Outlook imports it too. Dates are month/day/year. Apple Calendar does not import this file: copy the dates below instead."):(kind==="backup"?$t("Saved. Keep it somewhere safe. The kit cannot load this file. You can open it and copy your words from it."):$f("Saved as {n}.",{n:name}))};return"saved";}
  catch(e){const c=e&&e.code;if(c==="declined"){fileMsg=null;return"declined";}
    fileMsg={kind:kind,text:text,note:c==="rate_limited"?$t("A save is already waiting for your answer. Or copy the text below."):$t("The file could not be saved here. Copy the text below and save it as ")+name+"."};return"text";}}
