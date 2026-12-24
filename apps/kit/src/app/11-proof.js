/* ================= proof ================= */
function wallCard(r){
  const link=hasLink(r),held=isTeam(r)&&!signed(r),thin=!shownOk(r)||!(r.used||"").trim()||held;
  const dl=[["Used by",r.used],["Reviewed",r.rv],["Skill",r.comp],["Date",fDay(r.date)],["Team",r.team],["Signed off",signed(r)?r.so+((r.sod||"").trim()?", "+fDay(r.sod):""):""]].filter(x=>(x[1]||"").trim())
    .map(x=>html`<dt>${x[0]}</dt><dd>${x[1]}</dd>`);
  const title=link?html`<a href="${r.url}" target="_blank" rel="noopener">${r.title}</a>`:r.title;
  return html`<article${trusted(thin?' class="thin"':"")}><h4>${title}</h4>${dl.length?html`<dl>${dl}</dl>`:html`<p class="small muted">No link and no user yet.</p>`}${held&&html`<p class="small muted">Not shown yet.</p>`}${link&&html`<p class="small muted saved-copy">Saved copy: keep one of your own, because links can disappear.</p>`}</article>`;
}
/* v31: the close-out flag names the team ("Platform guild has no complete close-out yet"), and the pack and the
   progress report copied it out word for word. Team names stay private until the team agrees to be named. */
function anonTeams(t){let x=String(t);pa(S.growth.data.teams).map(m=>(m.name||"").trim()).filter(n=>n.length>1).sort((a,b)=>b.length-a.length).forEach(n=>{x=x.split(n).join("\u0001");});
  return x.replace(/^\u0001/,$t("A team you work with")).replace(/\u0001/g,$t("a team you work with"));}
function evidencePack(){
  const G=S.growth.data,L=ledgerRows(),P=G.piece,sc=proofScore(),fl=proofFlags(),cw=curWeek();
  const users=G.users.filter(u=>(u.who||"").trim()),own=users.filter(u=>!(u.team||"").trim()),tu=users.length-own.length;
  const cv=G.convos.filter(c=>(c.who||"").trim()),posts=G.li.filter(p=>(p.post||"").trim());
  const shown=L.filter(r=>!isTeam(r)||signed(r)),held=L.length-shown.length,TE=[],WO=woOf();
  const o=[$t("# Evidence pack — ")+isoToday(),"",cw.n===0?$t("Part ")+cw.part+$t(" has not started."):(cw.after?$t("After Part ")+cw.part+$t(" of 3."):$t("Part ")+cw.part+$t(" of 3, week ")+cw.local+$t(" of 12.")),""];
  const pl=[1,2].filter(placedPart);
  if(pl.length)o.push($t("Placed past ")+pl.map(q=>$t("Part ")+q).join($t($t(" and ")))+$t(" on this evidence: ")+(str(po(po(M().bar)[pl[pl.length-1]+1]).link,300)||$t("no link given"))+".","");
  if((P.plain||"").trim())o.push($t("## In one line, without jargon"),"",P.plain,"");
  o.push($t("## The piece"),"",$t("- What: ")+(P.what||$t("not decided")),$t("- Judged by: ")+(P.judge||$t("nobody yet")),$t("- Passes when: ")+(P.pass||$t("not written")),"");
  o.push($t("## Scoreboard (Part ")+curPart()+")","");sc.forEach(s=>o.push("- "+s.lab+": "+s.v+$t(" of ")+s.d));
  o.push("",$t("## Artifacts (")+shown.length+")","");
  if(shown.length)shown.forEach(r=>o.push("- "+(r.title||"untitled")+(privateThree(r)?$t(" — shared privately with three people"):(hasLink(r)?" — "+r.url.trim():$t(" — no link")))+$t(" — used by ")+((r.used||"").trim()||$t("nobody yet"))+$t(" — reviewed by ")+((r.rv||"").trim()||"nobody")+((r.comp||"").trim()?" — "+r.comp:"")+((r.date||"").trim()?" — "+r.date:"")+(isTeam(r)?$t(" — from a team's work, signed off by ")+r.so.trim()+((r.sod||"").trim()?$t(" on ")+r.sod:"")+((r.sos||"").trim()?$t(" for: ")+r.sos.trim():"")+((r.sou||"").trim()?$t(" (until ")+r.sou+")":""):"")));
  else o.push($t("- none yet"));
  if(held)o.push($t("- held back: ")+held+$t(" item")+(held===1?"":"s")+$t(" from a team's work with no written sign-off yet"));
  o.push("",$t("## People who used it (")+own.length+(tu?$t(" named, plus ")+tu+$t(" on invited teams"):"")+")","");
  if(own.length)own.forEach(u=>o.push("- "+u.who+((u.build||"").trim()?$t(" ran ")+u.build:"")+((u.date||"").trim()?", "+u.date:"")+((u.did||"").trim()?": "+u.did:"")+((u.hit||"").trim()?$t(" — hit: ")+u.hit:"")+((u.again||"").trim()?$t(" — came back: ")+u.again:"")));
  else o.push($t("- nobody")+(tu?$t(" named"):$t(" yet")));
  if(tu)o.push("- "+tu+" "+$t(tu===1?"person":"people")+$t(" on invited teams: names and details stay private unless the team signs them off"));
  o.push("",$t("## Conversations (")+cv.length+$t(" of ")+(CONVO_TARGET*(cw.part||1))+")","");
  if(cv.length)cv.forEach(c=>o.push("- "+c.who+((c.role||"").trim()?" ("+c.role+")":"")+((c.date||"").trim()?", "+c.date:"")+((c.learned||"").trim()?": "+c.learned:"")));
  else o.push($t("- none yet"));
  if(posts.length){o.push("",$t("## Published"),"");posts.forEach(p=>o.push("- "+(p.date||"")+" "+(p.lang||"")+" "+p.post+$t(" — day-7 ")+(p.imp||"?")+$t(", target-role comments ")+(p.target||"?")+$t(", conversations booked ")+(p.convos||"?")));}
  if(TE.length)o.push("",$t("## Teams (")+TE.length+")","",$t("- worked with under a signed working agreement: ")+TE.filter(t=>(t.agreed||"").trim()).length,$t("- closed out with an owner inside the team: ")+TE.filter(closedOut).length,$t("- still running a month after the close-out: ")+TE.filter(t=>t.run30==="Yes").length,$t("- team names stay private until each team agrees to be named"));
  if(WO.length){o.push("",$t("## What others did without you (")+WO.length+")","");WO_KINDS.forEach(k=>{const c=woOf(k).length;if(c)o.push("- "+k.toLowerCase()+": "+c);});o.push($t("- the details stay private; the signed-off ones are logged as artifacts"));}
  o.push("",$t("## What is still missing"),"");
  if(fl.length)fl.forEach(f=>o.push("- "+anonTeams(f[0])));else o.push($t("- no notes from the log"));
  o.push("",$t("_Generated from Reinvention Kit, version ")+KIT_LABEL+" (build "+KIT_PRINT.slice(0,12)+$t("). Your own work on your own accounts, public or seeded data, and from a team's work only what that team signed off in writing._"));
  {const cp=certsPassed();if(cp.length){o.push("",$t("## Certifications (support, not proof)"),"");cp.forEach(c=>o.push("- "+c.name+(c.passed?" ("+c.passed+")":"")+((c.link||"").trim()?" — "+c.link.trim():"")));}}
  return o.join("\n");
}
function copyText(s){
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(s);
  return new Promise((res,rej)=>{try{const ta=document.createElement("textarea");ta.value=s;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();const ok=document.execCommand("copy");document.body.removeChild(ta);ok?res():rej(new Error("copy"));}catch(e){rej(e);}});
}
/* v139: copy the text, then say so on the button. On failure, run fail() if given, or say it could not copy. */
function copyFlash(b,text,ok,fail){return copyText(text).then(()=>{b.textContent=ok;},()=>{if(fail)fail();else b.textContent=$t("Could not copy here");});}
function renderProof(){
  const L=ledgerRows(),E=M().exps||[];
  const field=(id,lab,ph)=>html`<label class="fld" for="${id}">${lab}<textarea id="${id}" maxlength="300" rows="2" placeholder="${ph||""}"></textarea></label>`;
  const rows=E.map((x,i)=>({x,i})).reverse().map(o=>html`<li class="exp"><div class="exp-h"><time>${fDay(o.x.date)}</time><b>${o.x.tried}</b></div>${o.x.expected&&html`<p><span class="small muted">Expected:</span> ${o.x.expected}</p>`}${o.x.happened&&html`<p><span class="small muted">Happened:</span> ${o.x.happened}</p>`}${o.x.learned&&html`<p><span class="small muted">Learned:</span> ${o.x.learned}</p>`}<button class="link-btn" type="button" data-exp-del="${o.i}">Remove</button></li>`);
  $("#sec-proof").innerHTML=html`${trusted(pvSwitch("proof"))}<div class="sec-h">${trusted(crumbs("proof"))}<div class="h-row"><h2>Experiments</h2></div><p>Try one small thing. Write what you expected, what happened, and what you learned. Nothing here is graded, and a try that fails still counts.</p></div>`
   +html`<div class="block"><h3>Log an experiment</h3>${field("exp-tried","What did you try?","One small change, in your own work")}${field("exp-expected","What did you expect?","")}${field("exp-happened","What happened?","")}${field("exp-learned","What did you learn, and what will you try next?","")}<div class="row"><button class="btn" type="button" id="exp-add">Add experiment</button></div><p class="small muted" id="exp-msg" role="status"></p></div>`
   +html`<div class="block"><h3>Your experiments${E.length>0&&html` <span class="wk-p" style="margin-left:6px">${E.length}</span>`}</h3>${E.length?html`<ul class="exps">${rows}</ul>`:trusted(emptyHTML("No experiments yet.","The first one can be very small: one change to a meeting, a template or a question you ask."))}</div>`
   +html`<details class="more"><summary>Things you made (optional, for your own record)</summary><div class="block"><h3>Log something you made</h3><div class="row"><span class="fld"><input type="text" id="proof-new" aria-label="What you made" placeholder="What did you make? It goes on the list, dated today" maxlength="200"></span><button class="btn sm" type="button" id="proof-add">Add</button></div></div>${L.length?html`<div class="wall">${L.slice().reverse().map(wallCard)}</div>`:""}</details>`
   +html`<div class="row"><button class="btn ghost" type="button" data-ask="proof">Ask the advisory board to read them</button></div>`;
}

/* v69: Proof and Reports are one place. The score is one view, the trend over time the other. */
function pvSwitch(cur){const b=(id,lab)=>'<button class="subtab" type="button" role="tab" data-goto="'+id+'" aria-selected="'+(cur===id)+'">'+lab+"</button>";
  return'<div class="subtabs pv-switch" role="tablist" aria-label="'+$t("Proof views")+'">'+b("proof",$t("Experiments"))+b("report",$t("Over time"))+"</div>";}

/* v78: short labels for the scoreboard cards, so nine fit in one row. The full label stays as the tooltip. */
