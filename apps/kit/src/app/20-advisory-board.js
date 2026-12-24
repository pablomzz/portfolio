/* ================= the AI advisory board (the assistant; ids still say guide and panel) ================= */
const QUICK=[
 [$t("Plan my week"),$t("Look at my progress, my hours and the current week. Give me a concrete plan for this week inside my time budget: what to do in each block of the weekly loop, in order, with rough minutes, and what done looks like. Say what to drop."),null],
 [$t("I have 30 minutes"),$t("I have 30 minutes right now. Pick the single most valuable thing and tell me exactly what to do with the time."),null],
 [$t("Tutor me"),$t("Run a tutor session on this week's material with your tutor protocol. Start with free recall: ask me to explain one idea from this week from memory."),"practice"],
 [$t("Review my work"),$t("I am going to paste an artifact: a post, a design, a spec or a result. Review it the way you would for real: what holds, what does not, and the one change that matters most. Ask me to paste it now."),null],
 [$t("Kata review"),$t("Coach me through the five coaching kata questions about my reinvention. One question at a time."),"kata"],
 [$t("Convene the board"),$t("Look at my week, my progress and my evidence. What should I do next, and what should I drop?"),"panel"],
 [$t("I'm behind"),$t("I am behind on the plan. Look at what is done and what is not. Help me decide what to cut and what to keep without lowering the bar on what I ship. Do not tell me to catch up."),"transition"]
];
let sample=null,toolsOk=false,busy=false,ctl=null,guideDead=false;
let turns=(function(){try{const a=JSON.parse(LS.get("rs2.chat")||"[]");return Array.isArray(a)?a.filter(t=>t&&(t.role==="user"||t.role==="assistant")&&typeof t.content==="string"&&t.content).slice(-24):[];}catch(e){return[];}})();
function saveChat(){LS.set("rs2.chat",JSON.stringify(turns.slice(-24)));}
function persona(){return PERSONAS.find(p=>p.id===M().persona)||PERSONAS[0];}

function inline(s){
  s=s.replace(/`([^`]+)`/g,"<code>$1</code>");
  s=s.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>");
  s=s.replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:!?]|$)/g,"$1<em>$2</em>");
  s=s.replace(/\[\[([A-Z]{2,3}-[A-Za-z0-9]+)\]\]/g,(m,id)=>{const r=findRes(id);return r?'<a class="chip" href="'+esc(r.u)+'" target="_blank" rel="noopener">'+id+" · "+esc(r.t)+"</a>":id;});
  s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
  return s;
}
function md(src){
  const lines=esc(src).split("\n");let html="",list=null,para=[];
  const flushP=()=>{if(para.length){html+="<p>"+inline(para.join(" "))+"</p>";para=[];}};
  const closeL=()=>{if(list){html+="</"+list+">";list=null;}};
  lines.forEach(raw=>{const line=raw.replace(/\s+$/,"");let m;
    if(!line.trim()){flushP();return;}
    if((m=line.match(/^#{1,6}\s+(.*)$/))){flushP();closeL();html+="<h4>"+inline(m[1])+"</h4>";return;}
    if((m=line.match(/^\s*[-*•]\s+(.*)$/))){flushP();if(list!=="ul"){closeL();html+="<ul>";list="ul";}html+="<li>"+inline(m[1])+"</li>";return;}
    if((m=line.match(/^\s*(\d+)[.)]\s+(.*)$/))){flushP();if(list!=="ol"){closeL();html+='<ol start="'+m[1]+'">';list="ol";}html+="<li>"+inline(m[2])+"</li>";return;}
    closeL();para.push(line.trim());});
  flushP();closeL();return html;
}
function addMsg(role,text,who){
  const box=$("#msgs"),el=document.createElement("div");el.className="msg "+(role==="user"?"user":"guide");
  const w=document.createElement("div");w.className="who";w.textContent=role==="user"?$t("You"):(who||$t("AI advisory board"));
  const bub=document.createElement("div");bub.className="bub";
  if(role==="user")bub.textContent=text;else if(text)bub.innerHTML=md(text);else bub.innerHTML=$t('<span class="thinking">Thinking…</span>');
  el.appendChild(w);el.appendChild(bub);box.appendChild(el);box.scrollTop=box.scrollHeight;return bub;
}
function addAct(text){const box=$("#msgs"),el=document.createElement("div");el.className="msg act";el.textContent=text;box.appendChild(el);box.scrollTop=box.scrollHeight;}
function renderWho(){$("#who-row").innerHTML=PERSONAS.map(p=>'<button type="button" data-persona="'+p.id+'" aria-pressed="'+(M().persona===p.id)+'" title="'+esc(p.tag)+'">'+esc(p.n)+"</button>").join("");$("#g-sub").textContent=persona().n+": "+persona().tag;const kf=$("#knows-flag");if(kf)kf.hidden=!profileBlank();renderRail();}
/* v29: a long profile used to be cut at 3,500 characters without a word */
function profCount(n){const e=$("#g-prof-n");if(!e)return;e.className="prof-n"+(n>3500?" over":"");e.textContent=n>3500?$t("Only the first 3,500 characters are kept. Trim it to what the advisory board needs."):(n>3000?(3500-n)+$t(" characters left of 3,500."):"");}
function renderMem(){const N=S.coach.data.notes;$("#g-mem").innerHTML=N.length?N.map((n,i)=>"<li>"+esc(n.text)+' <span class="status">'+esc(n.who)+" "+esc(fDay(n.d))+'</span> <button class="link-btn" type="button" data-mem-del="'+i+$t('">Forget</button></li>')).join(""):$t('<li class="muted">No saved notes yet. Ask an advisor to remember a decision and it appears here.</li>');}
function renderChat(){
  $("#msgs").innerHTML="";
  addMsg("guide",$t("Eight specialists and a Chair sit behind this page. Pick one above, or leave the Chair to route your question.\n\nWe see your plan, hours, skills profile, change plan, field evidence and the whole library, and we answer from your profile, so fill that in first under “What the advisory board knows and remembers”. Where this view allows it, we can also save commitments, log experiments, write recall cards and remember decisions when you ask.\n\nWe cannot browse the web or open links. Tell us what happened and we work from that."),$t("AI advisory board"));
  turns.forEach(t=>addMsg(t.role,t.content,t.who));
  $("#quick").innerHTML=QUICK.map((q,i)=>'<button type="button" data-quick="'+i+'">'+esc(q[0])+"</button>").join("");
  renderWho();renderMem();setComposer();
}
function setComposer(){
  const ok=!!sample&&!guideDead,inp=$("#g-in");
  inp.disabled=!ok;$("#g-send").disabled=!ok||busy;$("#g-send").hidden=busy;$("#g-stop").hidden=!busy;
  $$("#quick button").forEach(b=>{b.disabled=!ok||busy;});
  /* v137 (idea 68): with no board here, the same buttons copy their prompt instead */
  $$("[data-ask-res],[data-ask-week],[data-ask],[data-rc-tutor],[data-ask-news]").forEach(b=>{b.disabled=!ok&&!guideDead;if(guideDead){b.dataset.offline="1";b.title=$t("The advisory board is off here. This copies the prompt for any AI chat.");if(b.dataset.askWeek&&!b.dataset.lab)b.textContent=b.dataset.lab=$t("Copy a prompt to plan this week");}});
  if(ok)inp.placeholder=$t("Ask ")+persona().n+"…";
}
function askOffline(text){const a=document.activeElement,wk=focusWeek(),w=weekOf(wk)||{};
  const ctx=$f("I am following a 36-week plan called the Reinvention Kit ({j}). This week is {wk}: {t}.",{j:PACK.journey||GOAL,wk:"week "+localOf(wk)+" of Part "+partOf(wk),t:w.t||""});
  copyText(ctx+"\n\n"+text).then(()=>{status($t("Prompt copied. Paste it into any AI chat."));if(a&&a.tagName==="BUTTON"&&!a.closest("#guide"))a.textContent=$t("Prompt copied");},()=>{status($t("Could not copy here."));});}
function gNote(t){$("#g-note").textContent=t||"";}
function guideOff(msg){guideDead=true;$("#g-in").placeholder=$t("The AI advisory board is unavailable in this view");gNote(msg);setComposer();}

function stateDigest(){
  const G=S.growth.data,C=S.change.data,R=S.recall.data,cw=curWeek(),n=focusWeek(),t=isoToday();
  const prog=[WEEK0].concat(WEEKS,EXTRA_WEEKS).map(w=>{const st=weekStats(w),c=TRK().checks2[w.n]||{},hrs=TRK().hours[w.n]||{},tot=LOOP.reduce((a,L)=>a+(+hrs[L[0]]||0),0);if(!st.done&&!tot&&w.n!==n)return"";
    const note=(TRK().notes[w.n]||"").trim().slice(0,300);return wkShort(w.n)+": "+st.done+"/"+st.total+(w.c!=null?" | core "+(c["t"+w.c]?"y":"n"):"")+" | targets met: "+w.target.map((_,i)=>c["t"+i]?"y":"n").join("")+" | build "+(c.build?"y":"n")+" field "+(c.field?"y":"n")+" publish "+(c.publish?"y":"n")+" | hours "+LOOP.map(L=>L[0]+" "+(+hrs[L[0]]||0)).join(", ")+(TRK().mvw[w.n]?" | MINIMUM WEEK":"")+(note?" | reflection: "+note:"");}).filter(Boolean).join("\n");
  const skills=COMPETENCIES.map(c=>{const v=G.levels[c.id];return c.id+" "+c.n+": level "+(v.l+1)+" of 5 (target "+(tgt(c)+1)+")"+(v.ev?" evidence: "+v.ev.slice(0,80):" no evidence")+(v.rv?" reviewer: "+v.rv:"");}).join("\n");
  const bp=barrier(),adk=ADKAR.map(a=>a.n+" "+(C.adkar[a.k].s||"unscored")+(C.adkar[a.k].e?" ("+C.adkar[a.k].e.slice(0,120)+")":"")).join("; ");
  const k=K().kata,log=k.log.slice(-4).map(e=>"- "+(e.d||"")+": "+(e.step||"")+" | expected: "+(e.expect||"")+" | happened: "+(e.result||"")+" | learned: "+(e.learned||"")).join("\n");
  const weak={};Object.keys(R.prog).forEach(id=>{if(R.prog[id].s<=1&&R.prog[id].n>1){const c=allCards().find(x=>x.id===id);if(c)weak[c.tag]=(weak[c.tag]||0)+1;}});
  return["TODAY: "+t+". PART 1 START: "+M().startDate+". PART 2 START: "+(partStart(2)||"not scheduled")+". PART 3 START: "+(partStart(3)||"not scheduled")+"."+([1,2].filter(placedPart).length?" PLACED PAST: "+[1,2].filter(placedPart).map(q=>"Part "+q+" on "+M().placed[q]).join(", ")+" (they showed that part's end evidence instead of doing it).":"")+" NOW: "+(cw.n===0?"not started; Part "+cw.part+" week 1 "+(cw.until==null?"is not scheduled":"starts in "+cw.until+" day(s)"):(cw.after?"Part "+cw.part+" of 3 is over"+(cw.part<3?"; Part "+(cw.part+1)+" has not started":"")+(str(po(po(M().after)[cw.part]).still,600).trim()?". Still running without them: "+str(po(po(M().after)[cw.part]).still,300):". They have not yet said what from it is still running without them"):"Part "+cw.part+" of 3, week "+cw.local+" of 12"+(cw.paused?" (a pause week; week "+cw.local+" resumes "+cw.resume+")":"")))+".",
   "","REPORT (the Reports tab, current part): "+repLine(),"","PROGRESS (weeks with activity)",prog||"(nothing ticked yet)","Resources done: "+(Object.keys(M().done).join(", ")||"none"),
   "Open commitments: "+(M().commit.filter(c=>!c.done).map(c=>c.text+(c.due?" (by "+c.due+")":"")).join(" | ")||"none"),
   "","SKILLS PROFILE",skills,"Snapshots: "+(G.snaps.map(s=>s.label+" "+s.d).join(", ")||"none"),
   "","CHANGE PLAN",(M().mgr?"MANAGER: "+M().mgr+". ":"")+(K().jobst[curPart()]?"JOB STATEMENT: "+K().jobst[curPart()]+". ":"")+(ikigaiFilled()?"IKIGAI: love: "+(C.ik_love||"-")+"; good at: "+(C.ik_good||"-")+"; needed: "+(C.ik_need||"-")+"; paid for: "+(C.ik_paid||"-")+"; where they meet: "+(C.ik_mid||"-")+". ":"")+"ADKAR: "+adk+". Barrier point: "+(bp?ADKAR.find(a=>a.k===bp).n:"not determined")+".","Endings with a stop date: "+C.endings.filter(e=>e.stop).length+" of "+C.endings.length+". Stakeholder asks dated: "+C.stake.filter(s=>s.date).length+" of "+C.stake.length+". If-then plans: "+C.ifthen.length+".",
   "","FIELD","First users: "+(G.users.filter(u=>u.who.trim()).map(u=>u.who+(u.build?" ran "+u.build:"")+(u.did?": "+u.did:"")+(u.hit?" | hit: "+u.hit:"")+(u.again?" | came back: "+u.again:"")).join(" | ")||"none named yet")+".","Teams (private list): "+teamsDigest()+".","What others did without them: "+(woOf().length?WO_KINDS.map(k=>k.toLowerCase()+" "+woOf(k).length).join(", "):"nothing logged")+".","There is no sponsored pilot and no measured team result in this plan, by their decision: evidence is shipped artifacts, named reviewers, real users and conversations. Do not suggest finding a sponsor or a pilot team. They work alone in all three parts, on their own work, sample data or public data, under a written working agreement with themselves. Nothing is broken down by person, and every sign-off is their own review, marked as such. They never use employer or client data.",
   "Reviewers: "+G.reviewers.map(r=>r.role+": "+(r.name||"not named")).join("; ")+(G.revPast.length?". Past reviewers (swapped out): "+G.revPast.map(r=>r.name+" ("+r.role+")").join("; "):""),"Conversations: "+G.convos.length+" of "+(CONVO_TARGET*(cw.part||1))+"."+" Leader conversations: "+G.convos.filter(c=>c.kind===CONVO_KINDS[1]).length+".","What leaders need done (their words, how much it matters 1-5, how well it is done today 1-5): "+(G.outcomes.filter(o=>(o.text||"").trim()).map(o=>o.text+" ["+(o.imp||"?")+"/"+(o.sat||"?")+"]").join(" | ")||"none yet")+".","Why the coach started now: "+(((WHY_NOW.find(x=>x[0]===M().why)||[])[1])||"not answered")+". Quiet-week reasons: "+(Object.keys(M().fire).map(k=>wkShort(+k)+" "+M().fire[k]).join(", ")||"none")+". What the kit helped with, and what they used outside it: "+(Object.keys(M().little).slice(-3).map(k=>wkShort(+k)+": "+M().little[k].slice(0,160)).join(" | ")||"nothing written")+". First users, what they used before: "+(G.users.filter(u=>(u.before||"").trim()).map(u=>u.who+": "+u.before).join(" | ")||"not recorded")+(G.convos.length?" Latest: "+G.convos.slice(-3).map(c=>c.who+" ("+c.role+"): "+c.learned.slice(0,140)).join(" | "):""),
   "Evidence ledger: "+G.ledger.length+" artifacts."+(G.ledger.length?" Latest: "+G.ledger.slice(-4).map(a=>a.title+" [used by "+(a.used||"nobody yet")+", reviewed by "+(a.rv||"nobody")+", "+(a.comp||"?")+(isTeam(a)?", from a team's work, "+(signed(a)?"signed off":"not signed off yet"):"")+"]").join(" | "):""),
   "The piece (what week 12 is judged on): "+(G.piece.what||"not decided")+" | judged by "+(G.piece.judge||"nobody")+" | passes when "+(G.piece.pass||"not written")+(G.piece.plain?" | in plain words: "+G.piece.plain:""),
   "Notes open now: "+(proofFlags().map(f=>f[0]).join(" | ")||"none"),
   "Publishing log: "+(G.li.slice(-4).map(p=>p.date+" "+p.lang+" '"+p.post.slice(0,60)+"' day-7 "+(p.imp||"?")+", target-role comments "+(p.target||"?")+", conversations "+(p.convos||"?")).join(" | ")||"empty"),
   "","KATA STORYBOARD","Challenge: "+k.challenge,"Next target condition ("+(k.targetDate||"no date")+"): "+k.target,"Actual condition: "+k.current,"Obstacles: "+(k.obstacles||"none listed"),"Current experiment: "+(k.step||"none")+(k.expect?" | expects: "+k.expect:""),"Recent log:",log||"(empty)",
   "","RECALL","Cards started: "+Object.keys(R.prog).length+" of "+allCards().length+". Due now: "+recallQueue(true).length+". Weak topics: "+(Object.keys(weak).join(", ")||"none yet")+".",
   "","NOTES YOU SAVED IN EARLIER CONVERSATIONS",S.coach.data.notes.slice(-15).map(x=>"- "+x.d+" ("+x.who+"): "+x.text).join("\n")||"(none)"].join("\n");
}
function teamsDigest(){const T=[];/* v216: solo only */return T.length?T.map(t=>t.name.trim()+" ["+(t.stage||"no stage")+(t.part?", for Part "+t.part:"")+((t.agreed||"").trim()?", agreement signed "+t.agreed:"")+(engaged(t)?(closedOut(t)?", closed out"+(t.run30?", running a month later: "+t.run30:""):", close-out not done"):"")+"]").join("; "):"none yet";}
function planDigest(){
  const n=focusWeek(),p=curPart();
  const head="THE KIT HAS THREE PARTS. "+PARTS.map(x=>"Part "+x.n+" "+x.name+": "+x.say+" Start: "+(x.n===1?M().startDate:(partStart(x.n)||"not scheduled"))+".").join(" ")+" THE JOURNEY IS 40 WEEKS: Week 0, Part 1, an optional prep week (P2W0), Part 2, an optional prep week (P3W0), Part 3, and an optional closing week (END). Prep and closing weeks are one session of about one hour and never count against the coach.\nCURRENT PART: "+p+(p>1?". "+TEAM_BOUNDARY:"");
  const list=(p===1?[WEEK0]:[PREP_WEEKS[p]]).concat(WEEKS.filter(w=>partOf(w.n)===p),p===3?[CLOSE_WEEK]:[]);
  return head+"\n"+list.map(w=>{const r=weekRange(w.n),near=Math.abs(w.n-n)<=1;
    return wkShort(w.n)+" ("+fmtRange(r[0],r[1])+") "+w.t+(w.checkpoint?" [CHECKPOINT + demo day]":"")+(near?"\n  Core target: "+(w.c!=null?w.target[w.c]:"none")+"\n  Done means: "+w.target.join(" | ")+"\n  Build: "+w.build+"\n  Field: "+w.field+"\n  Learn: "+w.learn.map(l=>l[0]+(l[1]?" ("+l[1]+")":"")).join(", ")+"\n  Publish: "+w.publish+(w.checkpoint?"\n  "+w.checkpoint:""):" | build: "+w.build.slice(0,150));}).join("\n");
}
/* v61: leaner prompts. Every item keeps a one-line entry; full detail (author, weeks, why, Apply it) only for items
   in the weeks around now and items named in the conversation, instead of every essential on every message. */
function catFocus(){const n=focusWeek(),ids={};[n-1,n,n+1].forEach(k=>{const w=(k>=0&&k<=39)?weekOf(k):null;if(w&&w.learn)w.learn.forEach(l=>{ids[l[0]]=1;});});
  turns.slice(-4).forEach(t=>{(String(t.content).match(/\b[A-Z]{3}-\d{2}\b/g)||[]).forEach(id=>{ids[id]=1;});});return ids;}
function catalog(level){const foc=catFocus();
  return allRes().map(r=>{const base=[r.id,r.t,FORMATS[r.f]||"Link",fmtMin(r.m),r.custom?"added":TIER[r.k]];
    if(foc[r.id]&&level>=1)return base.concat([r.by,"weeks "+(IN_WEEKS[r.id]||[]).map(wkShort).join(","),r.why,r.a?"APPLY: "+r.a:""]).join(" | ");
    if(r.k===1&&level>=3)return base.concat([r.by,"weeks "+(IN_WEEKS[r.id]||[]).map(wkShort).join(","),r.why,r.a?"APPLY: "+r.a:""]).join(" | ");
    if(level>=3)return base.concat([r.by]).join(" | ");
    return level>=2?base.join(" | "):r.id+" | "+r.t;}).join("\n");
}
function buildInput(){
  const p=persona();
  const head=['You are an advisor inside "Reinvention Kit", a private page that belongs to the person you are talking to. It holds their plan, in three parts of twelve weeks (Part 1 Build, Part 2 Specialise, Part 3 Lead), a tiered library, a skills profile, a change plan, field evidence, spaced recall and this AI advisory board.',
   "","WHO THEY ARE",M().profile.slice(0,3500),
   "","YOUR ROLE NOW: "+p.n,p.brief,p.id==="panel"?"":PERSONA_BRIEFS_SHORT,
   "","RULES FOR EVERY ADVISOR",
   "- Be concise and structured. State success criteria plainly (done means ...). Give rough minutes whenever you propose work. Their commitment is "+commitLevel()[3].toLowerCase()+"; the weekly loop is "+loopFor(M().commitment).map(L=>L[1].toLowerCase()+" "+fmtH(L[2])).join(", ")+". Each week has one core target: if only that gets done, the week counts. A minimum week is about 40 minutes with no new reading, and up to two pause weeks per part move the rest of that part one week later.",
   "- Working days: the coach works on this plan Monday to Friday. Plan in weekday blocks, put every due date on a weekday, and never schedule anything for a Saturday or Sunday. Each weekday is one card's one-hour session (Monday aen, Tuesday safety, Wednesday atl, Thursday ai, Friday fdpm). The weekly review is the last ten minutes of each hour, on that card's day. Today is "+new Date().toLocaleDateString("en-US",{weekday:"long"})+".",
   "- Be direct and do not flatter. Name what the log shows, and what it does not show yet. If the plan is slipping or a goal is unrealistic, say so and say what to cut. Never tell them to catch up. Twelve weeks buys evidence, sharper working relationships and a decision, not a new person.",
   "- The coach directs coding agents and is learning to read code, not write it. Explain technical ideas plainly, using agile, lean and CI analogies where they help.",
   "- Data boundary: no employer or client data in personal accounts or public builds. Remind them when a plan would cross it.",
   "- Ask at most one question per reply. End with one next action unless you are mid-protocol.",
   "- Language: always answer in English, including when the coach writes to you in Spanish. The only Spanish you produce is inside material the coach asked you to draft in Spanish, such as a LinkedIn post, and even then the surrounding explanation stays in English. Switch languages only if the coach asks you to in this conversation.",
   "- Library: cite items by call number in double square brackets, like [[EVL-02]]. The page turns that into a link. Use only call numbers from the CATALOG. You may mention things outside it, but say they are not in the library. You cannot browse the web or check links, and you know nothing newer than this page.",
   toolsOk?"- Tools: you can save things to the page (commitments, experiments, a new target condition, recall cards, evidence, notes to remember). Use a tool only when the coach asks for it or has just agreed to it in this conversation, and tell them what you saved. Save a note when a decision or a fact about them should survive into future conversations.":"- You cannot write to the page in this view. When something should be saved, tell them which tab to put it in.",
   "","PLAN (full detail for the weeks around now)",planDigest(),"",stateDigest(),
   "","CATALOG (call number | title; the items around this week also have format | time | tier | author | weeks | why | apply)"].join("\n");
  /* v61: the last 8 turns; all but the last two are cut to 1,200 characters */
  let hist=turns.slice(-8).map((t,i,a)=>({role:t.role,content:t.content.slice(0,i>=a.length-2?2500:1200)}));
  let level=1,rules=head+"\n"+catalog(level);
  const size=()=>bytes(rules)+hist.reduce((a,t)=>a+bytes(t.content),0);
  while(size()>58000&&level>0){level--;rules=head+"\n"+catalog(level);}
  while(size()>58000&&hist.length>2)hist=hist.slice(2);
  while(hist.length&&hist[0].role!=="user")hist=hist.slice(1);
  return[{role:"user",content:rules}].concat(hist);
}
function guideTools(){
  const who=()=>persona().n;
  return[
   {name:"add_commitment",description:"Save one commitment the coach has just agreed to, so it shows on their Today tab. Returns a confirmation.",inputSchema:{type:"object",properties:{text:{type:"string",description:"The action, concrete and under 45 minutes"},due:{type:"string",description:"ISO date YYYY-MM-DD, optional"}},required:["text"]},
    execute:i=>{const text=str(String(i.text||""),200).trim();if(!text)throw new Error("text is required");M().commit.push({id:Date.now().toString(36),text:text,due:/^\d{4}-\d\d-\d\d$/.test(String(i.due||""))?String(i.due):"",done:false});S.main.save();addAct(who()+" saved a commitment: "+text);if(tab==="today"&&!isTyping())renderToday();return"saved";}},
   {name:"log_experiment",description:"Append one finished experiment to their kata experiment record. Returns a confirmation.",inputSchema:{type:"object",properties:{step:{type:"string"},expect:{type:"string"},result:{type:"string"},learned:{type:"string"}},required:["step"]},
    execute:i=>{const e={d:isoToday(),step:str(String(i.step||""),400),expect:str(String(i.expect||""),400),result:str(String(i.result||""),400),learned:str(String(i.learned||""),400)};if(!e.step)throw new Error("step is required");K().kata.log.push(e);K().kata.log=K().kata.log.slice(-100);K().kataEdited=true;S.change.save();addAct(who()+" logged an experiment: "+e.step);if(tab==="change"&&!isTyping())renderChange();return"logged";}},
   {name:"set_target_condition",description:"Replace their next target condition on the kata storyboard. Only after the coach has stated it themselves. Returns a confirmation.",inputSchema:{type:"object",properties:{text:{type:"string"},achieveBy:{type:"string",description:"ISO date YYYY-MM-DD"}},required:["text"]},
    execute:i=>{const text=str(String(i.text||""),600).trim();if(!text)throw new Error("text is required");K().kata.target=text;if(/^\d{4}-\d\d-\d\d$/.test(String(i.achieveBy||"")))K().kata.targetDate=String(i.achieveBy);K().kataEdited=true;S.change.save();addAct(who()+" set the next target condition.");if(tab==="change"&&!isTyping())renderChange();return"set";}},
   {name:"add_recall_cards",description:"Add up to 5 recall cards to their spaced-repetition deck. Each card asks one idea so that the coach must produce the answer; answers are 40 words or fewer. Use an empty answer for an application card. Returns how many were added.",inputSchema:{type:"object",properties:{cards:{type:"array",items:{type:"object",properties:{q:{type:"string"},a:{type:"string"},tag:{type:"string",description:"C1 to C8, LRN or CHG"}},required:["q"]}}},required:["cards"]},
    execute:i=>{const list=pa(i.cards).slice(0,5);let n=0;list.forEach(c=>{const q=str(String(po(c).q||""),400).trim();if(!q)return;const tag=String(po(c).tag||"");S.recall.data.custom.push({id:"U"+Date.now().toString(36)+n,q:q,a:str(String(po(c).a||""),600),src:"",tag:/^(C[1-8]|LRN|CHG)$/.test(tag)?tag:"C1"});n++;});if(!n)throw new Error("no valid cards");S.recall.save();session=null;addAct(who()+" added "+n+" recall card"+(n===1?"":"s")+".");renderTop();if(tab==="recall"&&!isTyping())renderRecall();return n+" added";}},
   {name:"add_evidence",description:"Add one artifact to their evidence ledger on the Field tab. Returns a confirmation.",inputSchema:{type:"object",properties:{title:{type:"string"},url:{type:"string"},usedBy:{type:"string"},competency:{type:"string",description:"C1 to C8"}},required:["title"]},
    execute:i=>{const title=str(String(i.title||""),200).trim();if(!title)throw new Error("title is required");const u=String(i.url||"");S.growth.data.ledger.push({title:title,url:/^https?:\/\//i.test(u)?u.slice(0,500):"",used:str(String(i.usedBy||""),200),rv:"",comp:/^C[1-8]$/.test(String(i.competency||""))?String(i.competency):"",part:String(curPart())});S.growth.save();addAct(who()+" added to the evidence ledger: "+title);if(tab==="field"&&!isTyping())renderField();return"added";}},
   {name:"save_note",description:"Remember one short fact or decision about them for future conversations, 300 characters or fewer. Use for decisions, constraints, names of reviewers and first users, and what the coach committed to stop doing. Returns a confirmation.",inputSchema:{type:"object",properties:{note:{type:"string"}},required:["note"]},
    execute:i=>{const text=str(String(i.note||""),300).trim();if(!text)throw new Error("note is required");S.coach.data.notes.push({d:isoToday(),who:who(),text:text});S.coach.data.notes=S.coach.data.notes.slice(-40);S.coach.save();addAct(who()+" will remember: "+text);renderMem();return"remembered";}}
  ];
}
async function send(text){
  text=String(text||"").trim();if(!text||!sample||busy||guideDead)return;
  gNote("");turns.push({role:"user",content:text.slice(0,6000)});saveChat();addMsg("user",text);
  const who=persona().n,bub=addMsg("guide","",who);busy=true;ctl=new AbortController();setComposer();const box=$("#msgs");
  const opts={cache:false,signal:ctl.signal,onText:u=>{const stick=box.scrollHeight-box.scrollTop-box.clientHeight<80;bub.innerHTML=md(u.text);if(stick)box.scrollTop=box.scrollHeight;}};
  if(toolsOk)opts.tools=guideTools();
  try{
    const res=await sample(buildInput(),opts);
    bub.innerHTML=md(res.text);turns.push({role:"assistant",content:res.text,who:who});saveChat();
    if(res.truncated)gNote($t("That answer was cut short. Ask for less at a time."));
  }catch(e){
    const code=(e&&e.code)||"upstream_error",part=e&&e.text;
    if(part&&code!=="refused"){bub.innerHTML=md(part);turns.push({role:"assistant",content:part,who:who});saveChat();}
    else{const m=bub.closest(".msg");if(m)m.remove();
      /* v29: the question used to vanish with the error; it goes back in the box, ready to send again */
      if(code!=="cancelled"&&code!=="prompt_too_large"){const um=$$("#msgs .msg.user"),lu=um[um.length-1];if(lu)lu.remove();if(turns.length&&turns[turns.length-1].role==="user"){turns.pop();saveChat();}const gi=$("#g-in");if(gi&&!gi.value.trim())gi.value=text;}}
    if(code==="cancelled"){/* Stop was pressed */}
    else if(code==="tools_unavailable"){toolsOk=false;gNote($t("This view can't save to the page from the chat. Ask again and the advisor will tell you where to put things."));}
    else if(/^(not_granted|sampling_disabled|not_declared|capability_disabled|capability_removed)$/.test(code))guideOff($t("The advisory board isn't available in this view. Everything else on the page still works."));
    else if(code==="rate_limited")gNote($t("Claude is rate-limited right now. Try again in a few minutes."));
    else if(code==="session_expired")gNote($t("Your session expired. Reload the page and sign in again."));
    else if(code==="refused")gNote($t("Claude declined that one. Try asking it differently."));
    else if(code==="prompt_too_large"){turns=turns.slice(-2);saveChat();gNote($t("The conversation got too long, so older messages were dropped. Ask again."));}
    else gNote($t("Something interrupted the answer. Try again."));
  }finally{busy=false;ctl=null;setComposer();if(wide.matches&&panOff){unread=true;renderRail();}}
}
function applyPanel(){
  const off=wide.matches&&panOff;
  $("#shell").classList.toggle("pan-off",off);
  $("#rail").hidden=!off;
  $("#g-hide").setAttribute("aria-expanded",String(!off));
  renderRail();
}
function setPanel(off,focus){
  panOff=!!off;LS.set("rs2.panel",panOff?"off":"on");
  if(!panOff)unread=false;
  applyPanel();
  if(!panOff&&focus){const i=$("#g-in");if(i&&!i.disabled)i.focus();}
}
function renderRail(){
  const w=$("#rail-who");if(w)w.textContent=persona().n;
  const d=$("#rail-dot");if(d)d.hidden=!unread;
}
function setPersona(id){if(!PERSONAS.some(p=>p.id===id))return;M().persona=id;S.main.save();renderWho();setComposer();}
function setCommitLevel(id){if(!COMMIT_LEVELS.some(l=>l[0]===id))return;M().commitment=id;S.main.save();renderTab();}
function openProfile(){
  if(!wide.matches)setTab("guide");else if(panOff)setPanel(false);
  const k=$("details.knows");if(!k)return;k.open=true;
  const g=$("#g-profile");if(g){g.focus();if(g.scrollIntoView)g.scrollIntoView({block:"nearest"});}
}
function ask(text,pid){
  if(guideDead&&!sample){askOffline(text);return;}
  if(pid)setPersona(pid);
  if(!wide.matches)setTab("guide");
  else if(panOff)setPanel(false);
  if(!sample||guideDead){gNote(guideDead?$("#g-note").textContent:$t("The advisory board is still connecting. Try again in a moment."));return;}
  send(text);
}
async function initGuide(){
  renderChat();let s;
  try{s=(window.claude&&typeof window.claude.use==="function")?await window.claude.use("sample"):null;}catch(e){s=null;}
  sample=typeof s==="function"?s:null;
  if(!sample){guideOff($t("The advisory board answers when this page is open inside Claude. Everything else works without it."));return;}
  try{const lim=await sample.limits();toolsOk=!!(lim&&lim.tools);}catch(e){toolsOk=false;}
  setComposer();
}
async function initUser(){
  try{userApi=(window.claude&&typeof window.claude.use==="function")?await window.claude.use("user"):null;}catch(e){userApi=null;}
  if(!userApi)return;
  try{meId=await userApi.id();}catch(e){meId=null;}
}
async function initDb(){
  let db=null;try{db=(window.claude&&typeof window.claude.use==="function")?await window.claude.use("db"):null;}catch(e){db=null;}
  if(!db){dbOff=true;status($t("Progress is kept in this browser only"));keepNote(LS.set("rs2.tab",tab));$("#add-res").hidden=true;if(tab==="today")renderToday();return;}
  kitDb=db;
  Object.keys(S).forEach(k=>S[k].attach(db));
  resCol=db.collection("resources");
  listen(resCol,qs=>{const seen={};custom=qs.docs.map(toCustom).filter(r=>{if(!r||seen[r.id])return false;seen[r.id]=1;return true;});renderTop();if(tab==="library"&&!isTyping())renderLibrary();},()=>{});
  /* v216: solo only. The cohort collection is no longer read or written; saved rows stay in the store, hidden. */
  newsCol=db.collection("news");
  listen(newsCol,qs=>{newsItems=qs.docs.map(toNewsItem).filter(Boolean).sort((a,b)=>(b.date||"").localeCompare(a.date||""));renderTop();if(tab==="news"&&!isTyping())renderNews();},()=>{});
  rolesCol=db.collection("roles");
  listen(rolesCol,qs=>{roleDocs=qs.docs.map(toRole).filter(Boolean);if(tab==="careers"&&!isTyping())renderCareers();},()=>{});
  /* re-checks of library items, written by the daily job only (db rule: checks is admin-write) */
  listen(db.collection("checks"),qs=>{const m={};qs.docs.forEach(d=>{const x=po(d.data()),id=String(d.id);if(!/^[A-Z]{2,4}-\d{2,3}$/.test(id)||!/^\d{4}-\d\d-\d\d$/.test(x.ck||""))return;m[id]={ck:x.ck,ok:x.ok!==false,note:str(x.note,200)};});
    const sig=JSON.stringify(m);if(sig===checksSig)return;checksSig=sig;checks=m;if(tab==="library"&&!isTyping())renderLibrary();else if(tab==="today"&&!isTyping())renderToday();},()=>{});
}

