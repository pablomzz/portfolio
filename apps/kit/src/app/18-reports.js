/* ================= reports (v24) ================= */
/* How a part is going over time, read from what is already logged. Experiments first, effort second.
   Nothing is typed here, and nothing leaves the page unless the coach copies the report. */
let repPart=0;
const REP_CHECK='<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 8.4l3 3 6-6.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function repParts(){const cw=curWeek(),out=[];[1,2,3].forEach(p=>{if(!placedPart(p)&&p<=(cw.part||1))out.push(p);});return out.length?out:[firstOpenPart()];}
function repP(){const ps=repParts();return ps.indexOf(repPart)>=0?repPart:ps[ps.length-1];}
function tgtFor(c,p){if(p===1)return c.target;const T=PART_TARGETS[p]||{};return T[c.id]!=null?T[c.id]:c.target;}
function isoD(d){return/^\d{4}-\d\d-\d\d/.test(String(d||""))?String(d).slice(0,10):"";}
/* which part a dated item belongs to: by the parts' own start dates; undated items belong to the part you are in */
function inPart(d,p){const x=isoD(d),s2=partStart(2),s3=partStart(3);if(!x)return p===curPart();
  if(p===1)return!s2||x<s2;if(p===2)return!!s2&&x>=s2&&(!s3||x<s3);return!!s3&&x>=s3;}
function repWeeks(p){const t=isoToday(),sched=p===1||!!partStart(p),LL=loopFor(M().commitment);
  return WEEKS.filter(w=>partOf(w.n)===p).map(w=>{const r=weekRange(w.n),a=iso(r[0]),b=iso(r[1]),st=weekStats(w),h=po(TRK().hours[w.n]),mv=!!TRK().mvw[w.n];let hrs=0,goal=0;
    LL.forEach(L=>{hrs+=+h[L[0]]||0;goal+=mv?L[3]:L[2];});
    return{n:w.n,k:localOf(w.n),r:r,a:a,b:b,st:st,hrs:Math.round(hrs*100)/100,prac:+h.practice||0,goal:Math.round(goal*100)/100,mv:mv,core:w.c!=null&&w.target[w.c]!=null,
      state:(!sched||t<a)?"future":(t>b?"past":"now")};});}
/* v28: "1 of the 1 thing" and "2 of the 2 things" read like a form; this says the same in words */
function repVerdict(p,W){
  const cw=curWeek(),past=W.filter(x=>x.state==="past"),ended=(cw.part>p)||(cw.part===p&&cw.after)||past.length===12;
  const core=past.filter(x=>x.core),hit=core.filter(x=>x.st.core).length,missed=core.filter(x=>!x.st.core).map(x=>x.k),allow=Math.max(1,Math.floor(core.length/4)),coreOk=missed.length<=allow;
  const X=expsInPart(p).length;
  const ev={from:4,ok:X>=1,txt:(X?$t("You logged ")+X+(X===1?$t(" experiment in this part."):$t(" experiments in this part.")):$t("No experiment is logged in this part yet.")),
    short:$p(X,"{n} experiment logged","{n} experiments logged"),bar:$t("at least one experiment is logged in this part")};
  const judged=past.length>=ev.from,evOk=!judged||ev.ok;
  /* v172: no verdict. The heading only says where the part is; the counts and notes say the rest. */
  const state="info",lab="",head=ended?$t("Part ")+p+$t(" is finished, so far."):$t("Part ")+p+$t(" so far.");
  const coreTxt=core.length?$p(core.length,"You hit the core target in {h} of {n} finished week","You hit the core target in {h} of {n} finished weeks",{h:hit})+(missed.length?" ("+$p(missed.length,"missed: week {w}","missed: weeks {w}",{w:missed.join(", ")})+").":"."):$t("No week has finished yet.");
  const evTxt=judged?ev.txt:$t("Experiments are counted from week ")+(ev.from+1)+$t(": by then, ")+ev.bar+".";
  return{state:state,lab:lab,head:head,coreTxt:coreTxt,evTxt:evTxt,coreOk:coreOk,evOk:evOk,judged:judged,ev:ev,hit:hit,n:core.length,ended:ended,allow:allow};
}
function repLine(){try{const p=curPart(),V=repVerdict(p,repWeeks(p));return $t("Part ")+p+". "+V.coreTxt+" "+V.evTxt;}catch(e){return $t("not available");}}
/* tiles, part by part: the experiments first, then what you shipped, then the rest */
function expsInPart(p){return (M().exps||[]).filter(x=>inPart(x.date,p));}
function repTiles(p){
  const G=S.growth.data,L=partRows(p),cv=G.convos.filter(c=>(c.who||"").trim()&&inPart(c.date,p)),out=[],X=expsInPart(p);
  const xTile={lab:$t("Experiments"),dates:X.map(x=>x.date),val:X.length,of:"",sub:$t("Small tries in this part, each with what you learned"),unit:$t("experiments")};
  const shipped={lab:$t("Shipped"),dates:L.map(r=>r.date),val:L.length,of:"",sub:$t("Things on the wall in Part ")+p,unit:$t("shipped")};
  if(p===1){const us=G.users.filter(x=>(x.who||"").trim()),back=us.filter(x=>(x.again||"").trim()).length;
    out.push(xTile,shipped,
      {lab:$t("First users"),dates:us.map(x=>x.date),val:us.length,of:$t("named"),sub:back+$t(" came back on their own"),unit:$t("first users")});}
  else if(p===2)out.push(xTile,shipped);
  else{const WO=woOf();
    out.push(xTile,{lab:$t("Done without you"),dates:WO.map(w=>w.date),val:WO.length,of:"",sub:woOf(WO_KINDS[0]).length+$t(" sessions someone else ran"),unit:$t("done without you")},shipped);}
  out.push({lab:$t("Conversations"),dates:cv.map(c=>c.date),val:cv.length,of:$t("of ")+CONVO_TARGET,sub:$t("With people already in the role"),unit:$t("conversations")});
  return out;
}
function cumul(dates,W){const t=isoToday(),D=dates.map(d=>isoD(d)||t),shown=W.filter(x=>x.state!=="future");
  return{base:D.filter(d=>d<W[0].a).length,pts:shown.map(x=>({k:x.k,now:x.state==="now",v:D.filter(d=>d<=x.b).length}))};}
function sparkHTML(pts,unit){
  if(!pts.length)return'<div class="spark" aria-hidden="true"></div>';
  const max=Math.max(1,...pts.map(q=>q.v)),X=i=>(i+0.5)/12*100,Y=v=>90-v/max*80,last=pts[pts.length-1];
  return $t('<div class="spark viz" tabindex="0" role="group" aria-label="Running total of ')+esc(unit)+$t(', week by week. Use the arrow keys to read each week.">')
   +'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><line x1="0" y1="90" x2="100" y2="90" class="sp-base"/>'
   +(pts.length>1?'<polyline class="sp-line" points="'+pts.map((q,i)=>X(i).toFixed(2)+","+Y(q.v).toFixed(2)).join(" ")+'"/>':"")+"</svg>"
   +'<span class="spark-dot" style="--x:'+X(pts.length-1).toFixed(2)+";--y:"+Y(last.v).toFixed(2)+'"></span>'
   +'<div class="spark-hits">'+Array.from({length:12},(_,i)=>{const q=pts[i];return q?'<span class="vz-i" data-tip="'+esc(q.v+"|"+unit+(q.now?$t(", so far in week "):$t(" by the end of week "))+q.k)+'"></span>':"<span></span>";}).join("")+"</div></div>";
}
function tileHTML(T,W){
  const s=cumul(T.dates,W),pts=s.pts,cur=pts.length?pts[pts.length-1].v:T.val,back=pts.length>=5?pts[pts.length-5].v:s.base,d=cur-back,span=pts.length>=5?$t("in the last 4 weeks"):$t("since the part started");
  const delta=pts.length?(d>0?'<span class="t-delta up">+'+d+" "+span+"</span>":$t('<span class="t-delta">None ')+span+"</span>"):$t('<span class="t-delta">The part has not started</span>');
  return'<div class="tile rp-tile"><span class="t-lab">'+esc(T.lab)+'</span><span class="t-val"><b>'+T.val+"</b>"+(T.of?" "+esc(T.of):"")+"</span>"+sparkHTML(pts,T.unit)+delta+'<span class="t-foot">'+esc(T.sub)+"</span></div>";
}
function niceMax(v){const S=[2,4,6,8,10,12,16,20,24,32,40];for(const s of S)if(v<=s)return s;return Math.ceil(v/10)*10;}
function hNum(v){return(Math.round(v*10)/10)+" h";}
function weekChartHTML(W){
  const top=niceMax(Math.max(1,...W.map(x=>x.state==="future"?0:Math.max(x.hrs,x.goal)))),pct=v=>Math.min(100,v/top*100);
  const ticks=[0,top/2,top];
  const cols=W.map(x=>{const fut=x.state==="future",rg=fmtRange(x.r[0],x.r[1]);
    const tip=fut?$t("Not yet|Week ")+x.k+" · "+rg:fmtH(x.hrs)+$t(" of ")+fmtH(x.goal)+$t("|Week ")+x.k+" · "+rg+(x.state==="now"?$t(" (this week)"):"")+"|"+(x.core?(x.st.core?$t("Core target done"):(x.state==="now"?$t("Core target still open"):$t("Core target not done"))):$t("No core target"))+"|"+x.st.done+$t(" of ")+x.st.total+$t(" done")+(x.prac?"|"+fmtH(x.prac)+$t(" practising"):"")+(x.mv?$t("|Minimum week"):"");
    return'<div class="vz-i wkc-col'+(x.state==="now"?" now":"")+'" data-tip="'+esc(tip)+'">'+(fut?"":'<span class="wkc-bar" style="--h:'+pct(x.hrs).toFixed(1)+'"></span><span class="wkc-tgt" style="--t:'+pct(x.goal).toFixed(1)+'"></span>')+"</div>";}).join("");
  const core=W.map(x=>{if(x.state==="future")return'<span class="cd fut"></span>';if(!x.core)return'<span class="cd">–</span>';return x.st.core?'<span class="cd ok">'+REP_CHECK+"</span>":'<span class="cd '+(x.state==="now"?"open":"miss")+'"></span>';}).join("");
  return $t('<div class="wkc viz" tabindex="0" role="group" aria-label="Hours logged against the weekly target, with the core target underneath, week by week. Use the arrow keys to read each week.">')
   +'<div class="wkc-y" aria-hidden="true">'+ticks.map(v=>'<span style="--y:'+pct(v)+'">'+hNum(v)+"</span>").join("")+"</div>"
   +'<div class="wkc-plot">'+ticks.map((v,i)=>'<i class="wkc-gl'+(i?"":" base")+'" style="--y:'+pct(v)+'"></i>').join("")+cols+"</div>"
   +$t('<span class="wkc-rl r2" aria-hidden="true">Week</span><div class="wkc-x" aria-hidden="true">')+W.map(x=>"<span"+(x.state==="now"?' class="now"':"")+">"+x.k+"</span>").join("")+"</div>"
   +$t('<span class="wkc-rl r3" aria-hidden="true">Core</span><div class="wkc-core" aria-hidden="true">')+core+"</div></div>";
}
function tblHTML(head,rows){return $t('<details class="vz-tbl"><summary>Show as a table</summary><div class="tbl-wrap"><table><thead><tr>')+head.map(h=>"<th scope=\"col\">"+esc(h)+"</th>").join("")+"</tr></thead><tbody>"+rows.map(r=>"<tr>"+r.map(c=>"<td>"+esc(String(c))+"</td>").join("")+"</tr>").join("")+"</tbody></table></div></details>";}
function repBase(p){const S0=S.growth.data.snaps;if(!S0.length)return null;if(p===1)return S0[0];const s=partStart(p);if(!s)return S0[0];const lim=iso(addDays(parseD(s),7)),c=S0.filter(x=>x.d<=lim);return c.length?c[c.length-1]:S0[0];}
function skillsRepHTML(p){
  const G=S.growth.data,base=repBase(p);
  if(!base)return emptyHTML($t("No baseline yet."),$t("Save a snapshot in Skills. Then this section shows how far each skill has moved since that snapshot."))+$t('<div class="row" style="justify-content:center"><button class="btn ghost sm" type="button" data-goto="skills">Open Skills</button></div>');
  const X=v=>v/4*100;
  const rows=COMPETENCIES.map((c,i)=>{const b=+base.levels[c.id]||0,n=G.levels[c.id].l,t=tgtFor(c,p),lo=Math.min(b,n),hi=Math.max(b,n),noev=n>0&&!(G.levels[c.id].ev||"").trim();
    return'<div class="vz-i db-row" data-tip="'+esc($t("Level ")+(n+1)+$t(" now, ")+(b+1)+$t(" at the baseline|")+c.id+" "+c.n+$t("|Target for Part ")+p+": "+(t+1)+(noev?$t("|No link yet"):""))+'"><span class="db-lab"><b>'+c.id+"</b>"+esc(SHORT[i])+'</span><span class="db-track"><span class="db-line" style="--a:'+X(lo)+";--b:"+X(hi)+'"></span><span class="db-tgt" style="--x:'+X(t)+'"></span><span class="db-base" style="--x:'+X(b)+'"></span><span class="db-now" style="--x:'+X(n)+'"></span></span><span class="db-val">'+(b+1)+" → "+(n+1)+"</span></div>";}).join("");
  const up=COMPETENCIES.filter(c=>G.levels[c.id].l>(+base.levels[c.id]||0)).length,at=COMPETENCIES.filter(c=>G.levels[c.id].l>=tgtFor(c,p)).length;
  return'<p class="small muted">'+up+$t(" of 8 skills have moved up since the ")+esc(base.label.toLowerCase()==="baseline"?"baseline":"snapshot")+$t(" on ")+esc(MF.format(parseD(base.d)))+$t(", and ")+at+$t(" of 8 are at their target for Part ")+p+$t('.</p><div class="db viz" tabindex="0" role="group" aria-label="Each skill: level at the baseline, level now and the target. Use the arrow keys to read each skill.">')+rows
   +'<div class="db-axis" aria-hidden="true"><span></span><span class="db-ticks">'+[0,1,2,3,4].map(v=>'<i style="--x:'+v*25+'">'+(v+1)+"</i>").join("")+"</span><span></span></div></div>"
   +$t('<ul class="vz-leg"><li><i class="lg-base"></i>Baseline</li><li><i class="lg-now"></i>Now</li><li><i class="lg-skt"></i>Target for Part ')+p+"</li></ul>"
   +tblHTML([$t("Skill"),$t("Baseline"),$t("Now"),$t("Target"),$t("Link")],COMPETENCIES.map(c=>[c.id+" "+c.n,(+base.levels[c.id]||0)+1,G.levels[c.id].l+1,tgtFor(c,p)+1,(G.levels[c.id].ev||"").trim()?"yes":"no"]));
}
/* v173: each card's part, read from that card's own track (counts only; the open card's numbers above are unchanged) */
function cardsRepHTML(p){
  const rows=SIDE_CARDS.map(c=>{const S0=cardSumFor(c[0],p),F=cardFlagsFor(c[0]);return[c[1],S0.started?S0.hit+$t(" of ")+S0.core+$t(" core targets, in ")+S0.started+$t(" weeks logged"):$t("Not started"),S0.dn,fmtH(S0.hrs),F.length?F.map(x=>x==="consume"?$t("more consuming than practising"):$t("minimum weeks in a row")).join(", "):$t("none")];});
  return'<p class="small muted">'+$t("Each card on its own track. Only weeks you ticked or logged hours in count.")+'</p>'+tblHTML([$t("Card"),$t("Core targets"),$t("Ticks"),$t("Hours"),$t("Notes from the log")],rows);
}
/* v219: the cohort totals were removed (solo only). */
function repFact(lab,val,st,note){return'<li class="rp-fact'+(st?" is-"+st:"")+'"><span class="f-lab">'+esc(lab)+'</span><span class="f-val">'+esc(val)+'</span><span class="f-st">'+note+"</span></li>";}
function renderReport(){
  const p=repP(),ps=repParts(),W=repWeeks(p),V=repVerdict(p,W),P=PARTS[p-1],cw=curWeek(),lv=commitLevel();
  let h=pvSwitch("report")+'<div class="sec-h">'+crumbs("report")+$t('<div class="h-row"><h2>How it is going</h2><div class="hd-acts"><button class="btn" type="button" id="rep-copy">Copy the progress report</button></div></div>')
   +$t("<p>How your part is going, based on what you already logged. Experiments count first, effort second. You do not type anything here, and nothing is shared unless you copy it.</p>")
   +$t('<p class="small muted" id="rep-msg">The report is plain text that you can paste into a message or a document. It shows how far you are in the part, your experiments, a summary of each week, your skills since the start, and what is still open. Work you did with a team appears only if that team agreed to it in writing.</p></div>');
  if(ps.length>1)h+=$t('<div class="part-bar"><div class="lvl-row rep-parts" role="group" aria-label="Choose which part to report on">')+ps.map(q=>'<button type="button" data-report-part="'+q+'" aria-pressed="'+(q===p)+$t('">Part ')+q+" · "+esc(PARTS[q-1].name)+" <small>"+esc($t(partStatus(q,cw)))+"</small></button>").join("")+"</div></div>";
  
  h+=$t('<div class="block rp-verdict"><div class="rp-v-main"><p class="rp-kick">Part ')+p+$t(" of 3 · ")+esc(P.name)+(cw.part===p&&cw.n>0&&!cw.after?$t(" · week ")+cw.local+$t(" of 12"):"")+'</p><h3>'+esc(V.head)+"</h3><p>"+esc(V.coreTxt)+" "+esc(V.evTxt)+"</p>"
   +'<div class="row"><button class="btn ghost" type="button" data-ask="report">'+$t("Talk it through with the advisory board")+"</button></div>"
   +$t('<details class="more"><summary>How these numbers are counted</summary><p class="small">Core targets: a week counts as hit when its core target is done. A minimum week counts when its core target is done. A paused week does not count as a week. <strong>Experiments:</strong> counted from week ')+(V.ev.from+1)+$t(" of Part ")+p+", "+esc(V.ev.bar)+$t(". The notes in Experiments are gaps in what you logged. They do not change these numbers.</p></details></div>")
   +'<ul class="rp-facts">'
   +repFact($t("Experiments"),V.ev.short,"",V.judged?"":$t("Counted from week ")+(V.ev.from+1))
   +repFact($t("Core targets"),V.n?$p(V.n,"{h} of {n} finished week","{h} of {n} finished weeks",{h:V.hit}):$t("No week finished yet"),"",V.n?"":$t("Counted after the first week finishes"))
   +repFact($t("Experiments"),$p(expsTotal(),"{n} experiment logged","{n} experiments logged"),"",'<button class="link-btn" type="button" data-goto="proof">'+$t("Open Experiments")+"</button>")
   +"</ul></div>";
  h+=$t('<div class="rp-h"><h3>Experiments</h3><p class="small muted">Your small tries, as a running total at the end of each week of Part ')+p+".</p></div>";
  h+='<div class="sumstrip rp-tiles">'+repTiles(p).map(T=>tileHTML(T,W)).join("")+"</div>";
  const vis=W.filter(x=>x.state!=="future"),avg=vis.length?vis.reduce((a,x)=>a+x.hrs,0)/vis.length:0,avgP=vis.length?vis.reduce((a,x)=>a+x.prac,0)/vis.length:0,goal=loopFor(M().commitment).reduce((a,L)=>a+L[2],0);
  h+=$t('<div class="block"><h3>Week by week</h3><p class="small muted">')+(vis.length?$t("On average you logged ")+hNum(avg)+$t(" a week, against a target of ")+hNum(goal)+$t(" at ")+esc(lv[1])+$t(" commitment. You spent ")+hNum(avgP)+$t(" of it practising. "):$t("Nothing to show until week 1 starts. "))+$t("In a minimum week, the target is about 40 minutes.</p>")+weekChartHTML(W)
   +$t('<ul class="vz-leg"><li><i class="lg-bar"></i>Hours logged</li><li><i class="lg-tgt"></i>Weekly target</li><li><span class="cd ok">')+REP_CHECK+$t('</span>Core target done</li><li><span class="cd miss"></span>Core target not done</li></ul>')
   +tblHTML([$t("Week"),$t("Dates"),$t("Hours"),$t("Target"),$t("Practise"),$t("Core target"),$t("Done")],W.map(x=>x.state==="future"?[x.k,fmtRange(x.r[0],x.r[1]),$t("not yet"),"","","",""]:[x.k,fmtRange(x.r[0],x.r[1]),fmtH(x.hrs),fmtH(x.goal)+(x.mv?$t(" (minimum week)"):""),fmtH(x.prac),x.core?(x.st.core?$t("Done").toLowerCase():(x.state==="now"?$t("still open"):$t("not done"))):$t("none"),x.st.done+$t(" of ")+x.st.total]))+"</div>";
  h+=$t('<div class="block"><h3>Skills since your baseline</h3>')+skillsRepHTML(p)+"</div>";
  h+=$t('<div class="block"><h3>Each card</h3>')+cardsRepHTML(p)+"</div>";
  h+=$t('<p class="foot">Reports uses what you logged in other tabs: ticks and hours on Today and Path, the ledger, first users, teams and conversations in Field, and skill levels and snapshots in Skills. The running totals count each item in the week of its date. An item with no date counts in the current week.</p>');
  $("#sec-report").innerHTML=h;
}
function reportText(p){
  const W=repWeeks(p),V=repVerdict(p,W),P=PARTS[p-1],cw=curWeek(),lv=commitLevel(),G=S.growth.data,fl=proofFlags(),base=repBase(p);
  const o=[$t("# Progress report — Part ")+p+$t(" of 3 · ")+P.name+" — "+isoToday(),""];
  o.push((cw.part===p&&cw.n>0&&!cw.after?$t("Week ")+cw.local+$t(" of 12. "):"")+$t("Commitment: ")+lv[1]+", "+lv[3].toLowerCase()+".","");
  o.push($t("## Where it stands"),"",V.head+" "+V.coreTxt+" "+V.evTxt,"");
  o.push($t("## Experiments"),"");repTiles(p).forEach(T=>o.push("- "+T.lab+": "+T.val+(T.of?" "+T.of:"")+" ("+T.sub.charAt(0).toLowerCase()+T.sub.slice(1)+")"));
  o.push("",$t("## Week by week"),"",$t("| Week | Dates | Core target | Done | Hours (target) |"),"|---|---|---|---|---|");
  const vis=W.filter(x=>x.state!=="future");
  if(vis.length)vis.forEach(x=>o.push("| "+x.k+" | "+fmtRange(x.r[0],x.r[1])+" | "+(x.core?(x.st.core?$t("Done").toLowerCase():(x.state==="now"?$t("still open"):$t("not done"))):$t("none"))+" | "+x.st.done+"/"+x.st.total+" | "+fmtH(x.hrs)+" ("+fmtH(x.goal)+(x.mv?$t(", minimum week"):"")+") |"));
  else o.push($t("| – | Part ")+p+$t(" has not started | | | |"));
  o.push("");
  if(base){o.push($t("## Skills since the baseline (")+base.d+")","");COMPETENCIES.forEach(c=>o.push("- "+c.id+" "+c.n+": "+((+base.levels[c.id]||0)+1)+" → "+(G.levels[c.id].l+1)+$t(" (target ")+(tgtFor(c,p)+1)+")"+(G.levels[c.id].l>0&&!(G.levels[c.id].ev||"").trim()?$t(", no evidence link yet"):"")));o.push("");}
  else o.push($t("## Skills since the baseline"),"",$t("- no baseline snapshot yet"),"");
  const L=partRows(p),shown=L.filter(r=>!isTeam(r)||signed(r)),held=L.length-shown.length;
  o.push($t("## Shipped in Part ")+p+" ("+shown.length+")","");
  if(shown.length)shown.forEach(r=>o.push("- "+(r.title||"untitled")+(privateThree(r)?$t(" — shared privately with three people"):(hasLink(r)?" — "+r.url.trim():$t(" — no link")))+$t(" — used by ")+((r.used||"").trim()||$t("nobody yet"))+((r.date||"").trim()?" — "+r.date:"")+(isTeam(r)?$t(" — from a team's work, signed off"):"")));
  else o.push($t("- nothing yet"));
  if(held)o.push($t("- held back: ")+held+$t(" item")+(held===1?"":"s")+$t(" from a team's work with no written sign-off yet"));
  o.push("",$t("## Each card"),"");SIDE_CARDS.forEach(c=>{const S0=cardSumFor(c[0],p);o.push("- "+c[1]+": "+(S0.started?S0.hit+" of "+S0.core+" core targets, in "+S0.started+" weeks logged, "+S0.dn+" ticks, "+fmtH(S0.hrs):$t("not started")));});
  o.push("",$t("## Still open"),"");if(fl.length)fl.forEach(f=>o.push("- "+anonTeams(f[0])));else o.push($t("- no notes from the log"));
  o.push("",$t("_Generated from AI Coach Kit, version ")+KIT_LABEL+" (build "+KIT_PRINT.slice(0,12)+$t("). Your own work on your own accounts, public or seeded data, and from a team's work only what that team signed off in writing._"));
  return o.join("\n");
}
/* one tooltip for every chart; values lead, labels follow; text only, never markup */
let vzCur=null;
function vzShow(it){
  const tx=it.getAttribute("data-tip");if(!tx)return;vzCur=it;let t=document.getElementById("vz-tip");
  if(!t){t=document.createElement("div");t.id="vz-tip";t.className="vz-tip";t.setAttribute("role","status");t.setAttribute("aria-live","polite");document.body.appendChild(t);}
  t.textContent="";tx.split("|").forEach((line,i)=>{const e=document.createElement(i?"span":"b");e.textContent=line;t.appendChild(e);});t.hidden=false;
  $$(".vz-i.on").forEach(e=>{if(e!==it)e.classList.remove("on");});it.classList.add("on");
  const r=it.getBoundingClientRect(),w=t.offsetWidth,hh=t.offsetHeight;let x=r.left+r.width/2-w/2,y=r.top-hh-8;if(y<8)y=r.bottom+8;x=Math.max(8,Math.min(innerWidth-w-8,x));
  t.style.left=Math.round(x)+"px";t.style.top=Math.round(y)+"px";
}
function vzHide(){vzCur=null;const t=document.getElementById("vz-tip");if(t)t.hidden=true;$$(".vz-i.on").forEach(e=>e.classList.remove("on"));}
function vzStart(v){const its=Array.from(v.querySelectorAll(".vz-i")),n=v.querySelector(".vz-i.now");return n?its.indexOf(n):its.length-1;}
document.addEventListener("pointerover",e=>{const it=e.target.closest&&e.target.closest(".vz-i");if(it)vzShow(it);else vzHide();});
document.addEventListener("focusin",e=>{const v=e.target;if(!v.classList||!v.classList.contains("viz"))return;const its=Array.from(v.querySelectorAll(".vz-i"));if(!its.length)return;vzShow(its[vzStart(v)]);});
document.addEventListener("focusout",e=>{if(e.target.classList&&e.target.classList.contains("viz"))vzHide();});
document.addEventListener("keydown",e=>{const v=e.target;if(!v.classList||!v.classList.contains("viz"))return;
  const its=Array.from(v.querySelectorAll(".vz-i"));if(!its.length)return;let i=its.findIndex(x=>x.classList.contains("on"));if(i<0)i=vzStart(v);
  if(e.key==="ArrowRight"||e.key==="ArrowDown")i=Math.min(its.length-1,i+1);else if(e.key==="ArrowLeft"||e.key==="ArrowUp")i=Math.max(0,i-1);else if(e.key==="Home")i=0;else if(e.key==="End")i=its.length-1;
  else{if(e.key==="Escape")vzHide();return;}e.preventDefault();vzShow(its[i]);});
/* v219: the Cohort views' keyboard handler was removed (solo only). */
/* a keyboard reader keeps its tooltip while the page scrolls; a pointer tooltip goes away */
window.addEventListener("scroll",()=>{const a=document.activeElement;if(vzCur&&a&&a.classList&&a.classList.contains("viz")&&a.contains(vzCur)&&document.body.contains(vzCur))vzShow(vzCur);else vzHide();},{passive:true});

