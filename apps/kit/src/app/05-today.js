/* ================= today ================= */
function loopHTML(n){
  const h=TRK().hours[n]||{},mv=!!TRK().mvw[n],LL=loopFor(M().commitment);let tot=0,tt=0;
  const rows=LL.map(L=>{const key=L[0],target=mv?L[3]:L[2],got=+h[key]||0;tot+=got;tt+=target;const pct=target?Math.min(100,Math.round(got/target*100)):0,nm=L[1].toLowerCase();
    return'<div class="loop-row" title="'+esc(L[4])+'"><span class="lab">'+L[1]+'</span><span class="bar'+(target&&got>target*1.25?" over":"")+'" style="--w:'+pct+'"><i></i></span><span class="num">'+fmtH(got)+" / "+(target?fmtH(target):"<span>skip</span>")+'</span><span class="adds" role="group" aria-label="'+esc($f($t("Log {b} time"),{b:nm}))+'"><button type="button" data-hr="'+n+":"+key+$t(':0.25" aria-label="Add 15 minutes of ')+nm+'">+15m</button><button type="button" data-hr="'+n+":"+key+$t(':0.5" aria-label="Add 30 minutes of ')+nm+'">+30m</button><button type="button" data-hr="'+n+":"+key+$t(':1" aria-label="Add an hour of ')+nm+'">+1h</button><button type="button" class="minus" data-hr="'+n+":"+key+$t(':-0.25" aria-label="Take 15 minutes off ')+nm+'">−15m</button></span></div>';}).join("");
  return'<div class="loop">'+rows+$t('</div><p class="small muted loop-tot">Logged this week: <strong>')+fmtH(tot)+$t("</strong> of about ")+fmtH(tt)+'. <button class="link-btn" type="button" data-loop-plan="'+n+'">'+$t("I did the plan: log it all")+'</button> '+$t('When time is short, cut the Consume block first. When there is extra time, add practice, never reading.</p><details class="more"><summary>What counts in each block</summary><dl class="counts">')+LL.map(L=>"<dt>"+L[1]+"</dt><dd>"+esc(L[4])+"</dd>").join("")+"</dl></details>";
}
function commitHTML(){
  const list=M().commit;
  return'<ul class="checks" id="commit-list">'+(list.length?list.map((c,i)=>'<li><label><input type="checkbox" id="cm-'+i+'" data-commit="'+i+'"'+(c.done?" checked":"")+"><span>"+esc(c.text)+(c.due?$t(" · by ")+esc(fDay(c.due)):"")+"</span></label></li>").join(""):$t('<li class="muted small">Nothing yet. Commitments you make with the advisory board appear here. You can also add one below.</li>'))+$t('</ul><div class="row" style="margin-top:8px"><span class="fld"><input type="text" id="commit-new" aria-label="New commitment" placeholder="One action with a date, under 45 minutes" maxlength="200"></span><button class="btn ghost sm" type="button" id="commit-add">Add</button>')+(list.some(c=>c.done)?$t('<button class="link-btn" type="button" id="commit-clear">Clear done</button>'):"")+"</div>";
}
function pauseCtl(cw){
  if(!cw.n||cw.after)return"";
  const left=2-pausesOf(cw.part).length;
  if(cw.paused)return $t('<div class="pause-row"><button class="btn ghost sm" type="button" id="pause-undo">Resume now</button> <span class="small muted">Undo this pause and continue week ')+cw.local+$t(" from today.</span></div>");
  return'<div class="pause-row">'+(left>0?$t('<button class="link-btn" type="button" id="pause-week">Pause this week</button> <span class="small muted">Moves this week and everything after it in Part ')+cw.part+$t(" one week later. You have ")+left+$t(" of 2 pauses left in this part.</span>"):$t('<span class="small muted">Both pauses in Part ')+cw.part+$t(" are used. You can still choose a minimum week.</span>"))+"</div>";
}
/* v188: as on Path, Week 0 on Today shows its core target, Build and core read; the other targets, Field, Publish and the other reads sit under See more this week */
function week0HTML(pre,wx){
  const w=wx||WEEK0,c=TRK().checks2[w.n]||{},st=weekStats(w),hasCore=w.c!=null&&w.target[w.c]!=null;
  const coreR=(hasCore&&w.cr&&w.learn.some(l=>l[0]===w.cr))?w.cr:null;
  const rl=l=>resLine(l[0],l[1],w.n,pre);
  const head='<div class="block"><h3>'+(w.n===39?$t("Closing week"):$t("Week 0"))+' · '+esc(w.t)+(w.n>0?$t(' <span class="stamp">Optional</span>'):"")+' <span class="wk-p" data-wp="'+w.n+'" style="margin-left:6px">'+st.done+"/"+st.total+'</span></h3><p class="small muted">'+esc(w.connect)+'</p>';
  const bld='<p class="h4">Build</p><ul class="checks">'+checkItem(w.n,"build",w.build,c,pre)+'</ul>';
  if(!hasCore)return head+'<ul class="checks">'+w.target.map((t,i)=>checkItem(w.n,"t"+i,t,c,pre)).join("")+'</ul>'+bld+'<p class="h4">Field</p><ul class="checks">'+checkItem(w.n,"field",w.field,c,pre)+'</ul><p class="h4">Publish</p><ul class="checks">'+checkItem(w.n,"publish",w.publish,c,pre)+'</ul><p class="h4">Learn</p><ul class="checks">'+w.learn.map(rl).join("")+'</ul></div>';
  const others=w.target.map((t,i)=>i===w.c?"":checkItem(w.n,"t"+i,t,c,pre)).join("");
  const hidL=w.learn.filter(l=>l[0]!==coreR).map(rl).join("");
  return head+'<ul class="checks">'+checkItem(w.n,"t"+w.c,w.target[w.c],c,pre,true)+'</ul>'+bld
   +(coreR?'<p class="h4">Learn</p><ul class="checks">'+rl(w.learn.find(l=>l[0]===coreR))+'</ul>':'')
   +'<details class="more today-see"><summary>'+$t("See more this week")+'</summary>'+(others?'<ul class="checks">'+others+'</ul>':'')+'<p class="h4">Field</p><ul class="checks">'+checkItem(w.n,"field",w.field,c,pre)+'</ul><p class="h4">Publish</p><ul class="checks">'+checkItem(w.n,"publish",w.publish,c,pre)+'</ul>'+(hidL?'<p class="h4">Learn</p><ul class="checks">'+hidL+'</ul>':'')+'</details></div>';
}
function runLine(p){
  if(p<2)return"";const T=teamsOf(p).filter(engaged);if(!T.length)return"";
  return $t('<p class="small muted">Teams in this part: ')+T.length+$t(", closed out ")+T.filter(t=>t.stage==="Closed out").length+$t(", still running a month after the close-out ")+T.filter(t=>t.run30==="Yes").length+$t('. Update them in <button class="link-btn" type="button" data-goto="field">Field</button>.</p>');
}
function noteNextHTML(p){
  if(!cohortCol||!meId||SOLO())return"";
  const mine=myCohort(),on=!!(mine&&mine.on),v=on?str(po(mine.notes)[p],400):"";
  return $t('<div class="block"><h3>A note for whoever starts Part ')+p+$t(" next</h3>")+(on?$t("<p>Write two or three lines: what you wish you had known in its first week. It appears at the start of Part ")+p+$t(' for everyone in the cohort, under your cohort name. Leave it empty to share nothing. It saves when you click somewhere else.</p><label class="fld" for="note-next-')+p+$t('">Your note<textarea id="note-next-')+p+'" data-note-next="'+p+'" rows="3" maxlength="400">'+esc(v)+"</textarea></label>":$t('<p class="muted">Switch yourself on in <button class="link-btn" type="button" data-goto="cohort">Cohort</button> to leave one. It is shared with everyone in the cohort, so nobody sees it unless you choose.</p>'))+"</div>";
}
function nextPartHTML(p){const nx=p<3?PARTS[p]:null;if(!nx)return"";let h="";
  const s=partStart(p+1);let body;
    if(s)body=$t("<p>Starts <strong>")+MF.format(parseD(s))+$t("</strong>. Change it on Path.</p>");
    else{const sg=suggestStart(p);body=$t("<p>Suggested start: <strong>")+MF.format(sg)+$t("</strong>, the Monday after the prep week.")+$t(' During the prep week, what you built has to run without you.</p><div class="row"><button class="btn sm" type="button" data-part-suggest="')+(p+1)+":"+iso(sg)+$t('">Start Part ')+(p+1)+" on "+MF.format(sg)+"</button></div>";}
    h+=$t('<div class="block"><h3>Next: Part ')+nx.n+" · "+esc(nx.name)+"</h3><p>"+esc(nx.say)+"</p>"+body+'<div class="row"><button class="btn ghost sm" type="button" data-view-part="'+nx.n+$t('">Open Part ')+nx.n+$t(" on Path</button></div></div>");return h;}
/* 261224: a person who stopped early and comes back months later gets a new start date before anything else */
/* what a person can still do after the 39 weeks, also when the last part went by with few ticks */
function allPartsHTML(){return '<div class="block after-all"><h3>'+$t("After the 39 weeks")+'</h3><p class="small muted">'+$t("All optional. Pick what keeps the new work alive for you.")+'</p><ul class="ev"><li>'+$t("Once a month, ten minutes: one Recall session and one new Library item.")+' <button class="link-btn" type="button" data-goto="recall">'+$t("Recall")+'</button></li><li>'+$t("Tell one person what the plan changed for you, and send them your portfolio page.")+'</li><li>'+$t("When something changes, update your evidence and save a one-page version for whoever asks.")+' <button class="link-btn" type="button" data-goto="proof">'+$t("Experiments")+"</button></li></ul></div>";}
function againHTML(p){const d=nextMonday();
  return String(html`<div class="today-h"><div><p class="eyebrow">${$f($t("Part {p} of 3"),{p:p})}</p><h2>${$t("The twelve weeks are over")}</h2></div></div><div class="block"><p>${$f($t("Part {p} ended on {d}. Everything that you ticked and wrote is still here."),{p:p,d:dayY(partEnd(p))})}</p><p>${$t("You can start the twelve weeks again. Your ticks stay, and only the dates change.")}</p><div class="row"><button class="btn sm" type="button" data-again="${p}:${iso(d)}">${$f($t("Start again on {d}"),{d:MF.format(d)})}</button><button class="link-btn" type="button" data-goto="path">${$t("Pick another Monday on Path")}</button></div></div>`)+(p===3?allPartsHTML():"")+nextPartHTML(p);}
function afterHTML(cw){if(lapsed(cw))return againHTML(cw.part);
  const p=cw.part,end=partEnd(p),A=po(po(M().after)[p]),nx=p<3?PARTS[p]:null,still=str(A.still,600);
  let h='<div class="today-h"><div><p class="eyebrow">'+(fewDone(cw)?$f($t("Part {p} of 3"),{p:p}):p===3?$t("All three parts done"):$t("Part ")+p+$t(" of 3 done"))+"</p><h2>"+(p===3?$t("What makes it last now"):$t("Between Part ")+p+$t(" and Part ")+(p+1))+"</h2></div></div>";
  if(fewDone(cw)){const d=nextMonday();h+=String(html`<div class="block"><h3>${$t("The twelve weeks are over")}</h3><p>${$f($t("You worked on {n} of the 12 weeks. You can start them again, and your ticks stay. Or go on with what is below."),{n:weeksDone(p)})}</p><div class="row"><button class="btn sm" type="button" data-again="${p}:${iso(d)}">${$f($t("Start again on {d}"),{d:MF.format(d)})}</button></div></div>`);}
  h+=$t('<p class="note-box">Part ')+p+$t(" ended on ")+dayY(end)+$t(". What happens in the next few months decides whether it lasts. The new work appears after the plan, not during it.</p>");
  h+=week0HTML("ty",p<3?PREP_WEEKS[p+1]:CLOSE_WEEK);
  h+=$t('<div class="block"><h3>What is still running without you?</h3><p>')+(nx?$t("Answer this before you start Part ")+(p+1)+". ":"")+$t("Name what from Part ")+p+$t(" someone still uses without you asking, and say who uses it. If the honest answer is nothing yet, write that down: ")+(nx?$t("the next part should start from something that is still running, not from zero."):$t("it is the next thing to fix."))+'</p><label class="fld" for="still-'+p+$t('">What from Part ')+p+$t(' is still used without you, and by whom<textarea id="still-')+p+'" data-still="'+p+$t('" maxlength="600" rows="3" placeholder="For example: the triage agent. Two people on the platform team still run it every week.">')+esc(still)+"</textarea></label>"+runLine(p)+"</div>";
  h+=$t('<div class="block"><h3>Check-ins</h3><p>There are three short check-ins. Each one is a kata cycle on the first real piece of work since the part ended. It covers what you shipped or ran since then, who returned to it on their own, what blocked you, and the next target condition.</p><ul class="checks">')+[30,60,90].map(d=>{const k=String(d),v=A[k];return'<li><label><input type="checkbox" id="ci-'+p+"-"+k+'" data-checkin="'+p+":"+k+'"'+(v?" checked":"")+"><span>"+$f("{d}-day check-in · ",{d:d})+MF.format(onWeekday(addDays(end,d)))+(v?$t(" · done ")+esc(fDay(v)):"")+"</span></label></li>";}).join("")+$t('</ul><div class="row"><button class="btn ghost sm" type="button" data-ask="checkin">Run the next check-in with the Kata Coach</button></div></div>');
  h+=nextPartHTML(p);
  h+=noteNextHTML(p);
  /* v138 (idea 82): after all three parts, three optional things, so Today does not just go quiet */
  if(p===3)h+=allPartsHTML();
  h+=$t('<div class="block"><h3>Make it last</h3><ul class="ev"><li>The reinforcement checklist on <button class="link-btn" type="button" data-goto="change">Change</button>: a standing reviewer, a monthly demo slot and a draft of the next challenge.</li><li>Once a month, record a five-minute demo of something new and send it to one person you trust. Explaining it keeps your skills strong.</li><li>Keep the evidence ledger up to date in <button class="link-btn" type="button" data-goto="field">Field</button>. Record who returns to what you built')+(p>1?$t(", and close out every team you worked with"):"")+".</li></ul></div>";
  return h;
}
function profileBlank(){return String(M().profile).indexOf("Fill this in")===0;}
const WL_ART='<svg viewBox="0 0 148 112" width="148" height="112" focusable="false"><rect x="4" y="100" width="140" height="3" rx="1.5" fill="var(--ds-border)"/><rect x="14" y="70" width="34" height="30" rx="5" fill="var(--ds-brand-subtle-hovered)"/><rect x="57" y="50" width="34" height="50" rx="5" fill="var(--ds-brand-border)"/><rect x="100" y="28" width="34" height="72" rx="5" fill="var(--ds-brand)"/><g font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="700" text-anchor="middle"><text x="31" y="90" fill="var(--ds-text-brand)">1</text><text x="74" y="90" fill="var(--ds-text)">2</text><text x="117" y="90" fill="var(--ds-text-inverse)">3</text></g><path d="M117 28V7" stroke="var(--ds-text-subtle)" stroke-width="2" stroke-linecap="round"/><path d="M118 7h16l-4 5 4 5h-16z" fill="var(--ds-discovery-bold)"/><circle cx="31" cy="58" r="6" fill="var(--ds-surface)" stroke="var(--ds-brand)" stroke-width="2.5"/></svg>';
function welcomeHTML(){
  const s1=!!LS.get("rs2.wl1"),s3=!profileBlank(),done=[s1,s3].filter(Boolean).length,r1=weekRange(1);
  const tick='<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M3.5 8.4l3 3 6-6.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const step=(k,d,title,body,ctl)=>'<li'+(d?' class="done"':"")+'><span class="wl-n">'+(d?tick+$t('<span class="sr">Done: </span>'):k)+'</span><div class="wl-s"><b>'+title+'</b><span class="small">'+body+"</span>"+(ctl?'<div class="wl-ctl">'+ctl+"</div>":"")+"</div></li>";
  return $t('<div class="welcome" role="region" aria-labelledby="wl-h"><div class="wl-main"><div class="wl-top"><div><p class="wl-kick">Get set up · about five minutes</p><h3 id="wl-h">Welcome to the AI Coach Kit</h3><p class="wl-lede">Two things make this page yours. Everything else can wait for week 1. You can do this alone. Evidence still needs a reviewer, and the ladder on Field says who to ask.</p></div><div class="wl-prog"><span>')+done+$t(' of 2 done</span><span class="meter ok" style="--w:')+Math.round(done/2*100)+'"><i></i></div></div><ol class="wl-steps">'
   +step(1,s1,$t("Pick the Monday week 1 starts"),$t("Every date on the page counts from it. Week 1 is set for ")+fmtRange(r1[0],r1[1])+".",'<input type="date" id="wl-start" value="'+esc(M().startDate)+$t('" aria-label="Week 1 starts">')+(s1?"":$t('<button class="link-btn" type="button" data-wl-keep="1">Keep ')+esc(MF.format(parseD(M().startDate)))+"</button>"))
   +step(2,s3,$t("Tell the advisory board who you are"),$t("It reads your profile before every answer. Until you write it, the advice stays general."),$t('<button class="btn sm" type="button" data-profile-open="1">Write your profile</button>')+(M().why?"":'<p class="small wl-why">'+$t("And in one click, why are you starting now?")+'</p><div class="row wl-why-row">'+WHY_NOW.map(x=>'<button class="btn sm ghost" type="button" data-why="'+x[0]+'">'+esc($t(x[1]))+"</button>").join("")+"</div>"))
   +$t('</ol><div class="wl-foot"><span>Optional: <button class="link-btn" type="button" data-goto="path">Week 0 setup on Path</button> · <button class="link-btn" type="button" data-goto="how">How it works: the first two sections take two minutes</button>')+(FEAT.demo?' · <button class="link-btn" type="button" data-demo-week1="1">'+$t("See a finished week 1")+"</button>":"")+$t('</span><button class="link-btn" type="button" data-welcome-hide="1">Hide this card</button></div></div><div class="wl-art" aria-hidden="true">')+WL_ART+"</div></div>";
}
function stripHTML(n,st,mv,got,goal,due,flg,hasCore){
  const tile=(lab,val,extra,foot)=>'<div class="tile">'+tileIn(lab,val,extra,foot)+"</div>";
  return $t('<div class="sumstrip" role="group" aria-label="This week at a glance">')
   +tile($t("Done this week"),'<b data-wp="'+n+'">'+st.done+"/"+st.total+"</b>",'<span class="meter" data-wpm="'+n+'" style="--w:'+st.pct+'"><i></i></span>',hasCore?'<span class="stamp flat'+(st.core?" ok":"")+'" data-wpc="'+n+'">'+(st.core?$t("Core done"):$t("Core to do"))+"</span>":$t("No core target this week"))
   +'<div class="tile" role="status" data-tl="'+n+'">'+timeTile(n)+"</div>"
   +tile($t("Recall"),"<b>"+due+$t("</b> due today"),"",due?$t('<button class="link-btn" type="button" data-goto="recall">Review now</button>'):$t('<span class="stamp flat ok">Nothing due</span>'))
   +tile($t("Experiments"),"<b>"+expsThisWeek()+"</b> "+$t("this week"),"",expsThisWeek()?$t('<span class="stamp flat ok">Logged</span>'):$t('<button class="link-btn" type="button" data-goto="proof">Log one</button>'))
   +"</div>";
}
function renderToday(){
  tickAdd=null;const cw=curWeek(),blank=profileBlank();if(blank&&!LS.get("rs2.welcome"))LS.set("rs2.wlSeen","1");
  /* v26: writing the profile first used to hide the card with the start date and the commitment never confirmed */
  const wl=!fewDone(cw)&&!LS.get("rs2.welcome")&&(blank||(!!LS.get("rs2.wlSeen")&&!LS.get("rs2.wl1")));let h="";
  h+=todayTopHTML(cw,blank,wl);
  if(cw.after){h+=afterHTML(cw);$("#sec-today").innerHTML=h;return;}
  const x=todayCtx(cw,wl);
  $("#sec-today").innerHTML=h+todayDayHTML(x)+todayTitleHTML(x)+todayHeadHTML(x)+todayNotesHTML(x)+todayWeekHTML(x)+todayMoreHTML(x);
}
/* v171 (WD C1b): the weekday card and the five-day strip. Each weekday is one card's day (Monday to Friday).
   A row fills when that card's core target is ticked this week, read from its own track (coreDoneFor). */
const DAY_ORDER=["aen","safety","atl","ai","fdpm"],DAY_NAMES=["Monday","Tuesday","Wednesday","Thursday","Friday"];
function todayDayHTML(x){
  const n=x.n;if(!(n>=1))return"";
  const i=parseD(isoToday()).getDay()-1,today=i>=0&&i<5?DAY_ORDER[i]:"";
  const nm=g=>(SIDE_CARDS.find(c=>c[0]===g)||[g,g])[1];
  const rows=DAY_ORDER.map((g,k)=>{const d=coreDoneFor(g,n);return'<li class="day-row'+(g===today?" now":"")+(d?" done":"")+'"><span class="day-name">'+esc($t(DAY_NAMES[k]))+'</span><span class="day-card">'+esc($t(nm(g)))+'</span><span class="stamp flat'+(d?" ok":"")+'">'+(d?$t("Done"):$t("To do"))+"</span></li>";}).join("");
  const wk=PACK_OF[today]&&PACK_OF[today].weeks[n-1],core=wk&&wk.c!=null?wk.target[wk.c]:"";
  const head=today?$t("Today is ")+esc($t(DAY_NAMES[i]))+$t(": ")+esc($t(nm(today)))+"."+(core?$t(" This week's core target: ")+esc(core):""):$t("Weekends have no card's day. Each weekday is one card.");
  return'<section class="block day-wrap" aria-label="This week by card"><p class="small muted">'+head+'</p><ol class="day-strip">'+rows+"</ol></section>";
}
/* v139: renderToday in parts, in the order they show. The values the parts share are worked out once, in todayCtx. */
function todayTopHTML(cw,blank,wl){let h="";
  if(wl)h+=welcomeHTML();
  else if(blank)h+=$t('<div class="cp tpl-note"><b>Your profile is still the template</b>The advisory board reads it before every answer. Until you write yours, the advice stays general. <button class="link-btn" type="button" data-profile-open="1">Write it now</button></div>');
  return h;}
function todayCtx(cw,wl){
  const n=focusWeek(),w=weekOf(n),r=weekRange(n),c=TRK().checks2[n]||{},st=weekStats(w),mv=!!TRK().mvw[n],rp=readPlan(w),lv=commitLevel(),P=PARTS[cw.part-1];
  const s0=partStart(cw.part),lead=cw.n===0?$t("Part ")+cw.part+$t(" of 3 · ")+(s0?$t("week 1 starts ")+MF.format(parseD(s0)):$t("not scheduled yet"))+$t(" · up next"):$t("Part ")+cw.part+$t(" of 3 · ")+(cw.paused?$t("Paused").toLowerCase():$t("this week"))+" · "+fmtRange(r[0],r[1]);
  const today=isoToday(),soon=iso(addDays(new Date(),16));
  const evs=EVENTS.filter(e=>e.e>=today&&e.d<=soon).concat(certEvents(today,soon)).sort((a,b)=>a.d<b.d?-1:1);
  const due=recallQueue(true).length;
  const G=S.growth.data,named=G.reviewers.filter(x=>x.name.trim()).length;
  const mvwTwice=n>1&&partOf(n-1)===partOf(n)&&TRK().mvw[n]&&TRK().mvw[n-1],flg=proofFlags().length;
  const c0=TRK().checks2[0]||{},w0open=WEEK0.target.some((_,i)=>!c0["t"+i]),hasCore=w.c!=null&&w.target[w.c]!=null;
  const minFold=M().commitment==="minimum"&&hasCore&&w.target.length>1;
  const hrs=TRK().hours[n]||{};let got=0,goal=0;loopFor(M().commitment).forEach(L=>{got+=+hrs[L[0]]||0;goal+=mv?L[3]:L[2];});
  return{cw,wl,n,w,c,st,mv,rp,lv,P,lead,evs,due,G,named,mvwTwice,flg,w0open,hasCore,minFold,got,goal};}
/* the week's heading */
function todayTitleHTML({n,w,lead}){return'<div class="today-h"><div><p class="eyebrow">'+lead+$t("</p><h2>Week ")+localOf(n)+": "+esc(w.t)+'</h2></div><div class="hd-acts">'+$t('<button class="btn" type="button" data-ask-week="')+n+$t('">Plan this week with the advisory board</button></div></div>');}
/* the three things and the counters */
function todayHeadHTML(x){const{cw,n,w,st,mv,due,flg,hasCore,got,goal}=x;let h="";
  if(cw.paused)h+=$t('<div class="cp"><b>Paused</b>This calendar week is a pause. Nothing is due and you are not behind. Week ')+cw.local+$t(" continues on ")+MF.format(parseD(cw.resume))+$t(". You can still use Recall if you want.</div>");
  h+=offlineHTML();
  /* v137 (idea 45): the three things come first, under the week; every block stays */
  if(!cw.paused&&n>0&&w.build)h+=focusHTML(n,w,hasCore,mv);
  h+=loadLineHTML(n,goal,mv)+stripHTML(n,st,mv,got,goal,due,flg,hasCore)+nudgeHTML(n,cw);
  return h;}
/* v144 (backlog idea 7): the week's planned hours next to the commitment level. Above the level, show a Core only button,
   which turns on this week's minimum week (the same tick as on the Minimum week line). */
function loadLineHTML(n,goal,mv){const cl=COMMIT_LEVELS.find(x=>x[0]===M().commitment),cap=cl?cl[2]:0;
  if(!goal)return"";
  const over=!mv&&goal>cap+0.01;
  return'<p class="small load-line">'+$f("This week asks for about {h}, against {c} at your level.",{h:fmtH(goal),c:fmtH(cap)})
    +(over?' <button class="link-btn" type="button" data-core-only="'+n+'">'+$t("Core only this week")+"</button>":"")+"</p>";}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-core-only]");if(!b)return;
  const n=+b.dataset.coreOnly;TRK().mvw[n]=true;S.main.save();renderToday();});
/* notes that depend on where the coach is: coming back, the level, setup, minimum and checkpoint weeks, examples */
function todayNotesHTML(x){const{cw,wl,n,w,c,mv,mvwTwice,w0open,goal}=x;let h=paceHTML(x)+nextPersonHTML(x)+(backHTML(cw,n)||fireHTML(cw,n))+(wl&&!M().why?"":whyHTML())+cohTodayHTML()+p3AskHTML(cw,n)+dipCheckHTML(cw,n,mv);
  if(cw.n===0||(!cw.paused&&cw.local===1))h+=notesHTML(cw.part);
  /* v188: the reminders that do not change what the day asks sit under one closed block */
  const m=mondayLineHTML(x)+firstReviewHTML(x)+levelHintHTML(cw,n)+weekendHTML(cw,n);
  if(m.trim())h+='<details class="more today-notes"><summary>'+$t("More notes this week")+"</summary>"+m+"</details>";
  if(cw.n===0)h+=week0HTML("ty",cw.part===1?WEEK0:PREP_WEEKS[cw.part]);
  else if(!wl&&cw.part===1&&cw.local===1&&w0open)h+=$t('<p class="small muted">Setup not finished? The optional Week 0 checklist is at the top of <button class="link-btn" type="button" data-goto="path">Path</button>.</p>');
  else if(!wl&&cw.part>1&&cw.local===1&&!cw.paused&&PREP_WEEKS[cw.part].target.some((_,i)=>!(TRK().checks2[PREP_WEEKS[cw.part].n]||{})["t"+i]))h+=$t('<p class="small muted">Prep week not finished? The optional Week 0 checklist for Part ')+cw.part+$t(' is at the top of Part ')+cw.part+$t(' on <button class="link-btn" type="button" data-goto="path">Path</button>.</p>');
  if(mv)h+=$t('<p class="note-box">Minimum week: about 40 minutes and no new reading. Do one five-minute Recall session and one 30-minute build slice that makes a visible change to an artifact. Spend a few minutes on one feedback request or one post. Do not try to catch up next week: plan again from where you are now.')+(mvwTwice?$t(" <strong>This is the second minimum week in a row. Ask the advisory board to plan again with you and reduce the scope.</strong>"):"")+"</p>";
  /* v135: the low point of Part 1 (backlog idea 24): most people feel behind in weeks 5 to 8 */
  if(!mv&&partOf(n)===1&&localOf(n)===5)h+=$t('<p class="note-box dip-note"><strong>Weeks 5 to 8 feel slow for most people.</strong> That is normal here, not a sign you are behind. If this week is heavy, do the smallest version of each target. The three things at the top are enough for a good week.</p>');
  if(w.checkpoint)h+=$t('<div class="cp"><b>Checkpoint week</b>')+esc(cpText(w))+'<ul class="checks">'+checkItem(n,"demo",$t(SOLO()?DEMO_SOLO:DEMO_TEXT),c,"ty")+"</ul>"+(goal?'<p class="small cp-hours">'+$f("Your weekly loop plans {g}. The checkpoint takes about 40 minutes and is this week's build, so the hour still holds.",{g:fmtH(goal)})+"</p>":"")+asyncCpHTML()+"</div>";
  h+=part3AloneHTML(cw,n);
  if(connText(w))h+=$t('<div class="note-box"><strong>Before you start.</strong> ')+esc(connText(w))+'</div>';
  h+=changedHTML(w)+goodHTML(w);
  h+=ciDueHTML(cw);
  return h;}
/* Done means and Learn this week, side by side */
function todayWeekHTML(x){const{n,w,c,st,mv,rp,lv,hasCore,minFold}=x;let h="";
  h+=$t('<div class="cols"><div class="block"><h3>Done means <span class="wk-p" data-wp="')+n+'" style="margin-left:6px">'+st.done+"/"+st.total+"</span></h3>"
   +(hasCore?$t('<p class="small muted">If only the core target gets done, the week counts.</p><ul class="checks">')+checkItem(n,"t"+w.c,w.target[w.c],c,"ty",true)+$t('</ul>')+'<details class="more today-see"><summary>'+$t("See more this week")+'</summary><p class="h4">'+$t("Also this week")+"</p>":"")
   +(minFold?'<details class="more min-more"><summary>'+$f("The other {n} targets: optional at Minimum",{n:w.target.length-1})+"</summary>":"")+'<ul class="checks">'+w.target.map((t,i)=>(hasCore&&i===w.c)?"":checkItem(n,"t"+i,t,c,"ty")).join("")+"</ul>"+(minFold?"</details>":"")+(w.extra&&w.extra.length?'<details class="more"><summary>'+$t("If there is time")+'</summary><ul class="checks">'+w.extra.map((t,i)=>checkItem(n,"x"+i,t,c,"ty")).join("")+"</ul></details>":"")+'<p class="h4">Build</p><ul class="checks">'+buildItemHTML(n,w,c)+$t('</ul>')+ownBuildHTML(n)+$t('<p class="h4">Field</p><ul class="checks">')+checkItem(n,"field",w.field,c,"ty")+'</ul><p class="h4">'+pubLabel(n)+'</p><ul class="checks">'+checkItem(n,"publish",w.publish,c,"ty")+"</ul>"+$t('<p class="row draft-row"><button class="btn ghost sm" type="button" data-ask="post">Draft this week\'s post with the advisory board</button></p>')+(n>=5?$t('<p class="small muted">Add it to your portfolio page as well.</p>'):"")+(hasCore?"</details>":"")+"</div>";
  const reqL=w.learn.filter(l=>rp.req[l[0]]),extra=w.learn.filter(l=>!rp.req[l[0]]);
  /* v187: as on Path, the core read stays visible; the other reads and If there is time sit under See more this week */
  const coreR=(!mv&&w.cr&&reqL.some(l=>l[0]===w.cr))?w.cr:null;
  const vis=mv?[]:(coreR?reqL.filter(l=>l[0]===coreR):reqL), hid=coreR?reqL.filter(l=>l[0]!==coreR):[];
  const seeMore=!!coreR&&!mv&&(hid.length||extra.length);
  h+='<div class="block learn-block"><h3>'+(mv?$t("Reading is off this week"):$t("Learn this week"))+"</h3>"+(mv?"":rp.test?'<p class="small muted">'+$f("This week's core is a test of about {m} minutes. It is the whole session, so other reading waits.",{m:rp.test})+"</p>":$t('<p class="small muted">About ')+rp.used+$t(" minutes, inside your ")+rp.budget+$t("-minute reading budget at ")+esc(lv[1])+$t(" commitment.</p>"))+'<ul class="checks">'+vis.map(l=>resLine(l[0],l[1],n,"ty",rp.slice[l[0]],typeof rp.slice[l[0]]==="string")).join("")+"</ul>"
   +(seeMore?'<details class="more today-see"><summary>'+$t("See more this week")+'</summary><ul class="checks">'+hid.map(l=>resLine(l[0],l[1],n,"ty",rp.slice[l[0]],typeof rp.slice[l[0]]==="string")).join("")+"</ul>":"")
   +(!mv&&extra.length?$t('<details class="more"><summary>If there is time (')+extra.length+')</summary><ul class="checks">'+extra.map(l=>resLine(l[0],rp.over[l[0]]?$f("optional at {lv} commitment",{lv:lv[1],lvl:lv[1].toLowerCase()}):(l[1]||"optional"),n,"ty")).join("")+"</ul></details>":"")
   +(seeMore?"</details>":"")
   +(mv?$t('<p class="small muted">No new items in a minimum week. You can still use Recall.</p>'):$t('<p class="small muted">Finish each item with a five-minute summary from memory. An item is done when its Apply it task is done. Stuck on an idea? Ask Claude to give you a problem to try first, let you fail, and only then explain.</p>'))+"</div>";
  h+='</div>';
  return h;}
/* the problem and language lines, then More this week: the loop, commitments, play, dates and the boundary */
/* v144 (backlog idea 19): run this week with colleagues. Core target only, one Friday session, and the week as one page
   (Save this week as a text file, then print that file: the artifact frame does not print). */
function runWithHTML(n,w,hasCore){
  return'<div class="block run-with"><h3>'+$t("Run it with colleagues")+'</h3><p>'+$t("Core target only, one Friday session, and one page for the week.")+'</p>'
    +(hasCore?'<p class="small"><strong>'+$t("Core target:")+'</strong> '+esc(w.target[w.c])+'</p>':'')
    +'<p class="small muted">'+$t("Save this week as a text file to print it.")+' <button class="link-btn" type="button" data-file="week">'+$t("Save this week as a text file")+'</button></p></div>';}
function todayMoreHTML(x){const{cw,n,G,named,evs,P,w,hasCore}=x;let h="";
  const loopB=$t('<div class="block"><h3>The weekly loop</h3>')+loopHTML(n)+pauseCtl(cw)+"</div>";
  let pr=$t('<p class="small muted problem-row">Something wrong or out of date in this week? ')+'<button class="link-btn" type="button" data-copy-week="'+n+'">'+$t("Copy a note about it")+"</button>"+$t(", add what is wrong, and send it to whoever shared the kit with you.")+'</p><p class="small muted explain-row">'+$t("Want this week in another language? ")+'<button class="link-btn" type="button" data-copy-explain="'+n+'">'+$t("Copy a prompt that explains it")+"</button>"+$t(", and paste it into any AI chat.")+' · <button class="link-btn" type="button" data-file="week">'+$t("Save this week as a text file")+'</button></p>';h+='<details class="more today-more" data-keep="tymore"'+(keepOpen.tymore?" open":"")+'><summary>'+$t("More this week: the weekly loop, commitments and dates")+"</summary>"+pr+loopB+runWithHTML(n,w,hasCore)+$t('<div class="block"><h3>Commitments</h3>')+commitHTML()+$t('<p class="h4">Standing</p><ul class="ev"><li>Reviewers named: <strong>')+named+$t(" of ")+G.reviewers.length+$t('</strong>. <button class="link-btn" type="button" data-goto="field">Field</button></li><li>Conversations logged: <strong>')+G.convos.length+$t(" of ")+(CONVO_TARGET*cw.part)+"</strong>.</li>"+convoDue().map(c=>'<li class="cv-due">'+(c.nextd<isoToday()?$t("Overdue: "):"")+$f("Talk again with {w} on {d}.",{w:esc(c.who),d:esc(fDay(c.nextd))})+' <button class="link-btn" type="button" data-goto="field">'+$t("Field")+"</button></li>").join("")+"</ul></div>";
  h+=playHTML(n);
  if(evs.length)h+=$t('<div class="block"><h3>Dates coming up</h3><ul class="ev">')+evs.map(e=>{const r2=findRes(e.id);return"<li><time>"+MF.format(parseD(e.d))+(e.e!==e.d?" – "+MF.format(parseD(e.e)):"")+"</time>"+esc(e.t)+(r2?' <a href="'+esc(r2.u)+'" target="_blank" rel="noopener">'+e.id+"</a>":"")+"</li>";}).join("")+"</ul></div>";
  h+='<p class="note-box">'+esc(P.drop)+" "+(cw.part===1?esc($t(BOUNDARY).split(". ").slice(1,3).join(". "))+".":esc($t(TEAM_BOUNDARY).split(". ").slice(0,2).join(". ")))+"</p></details>";
  return h;}


/* 261025 (coach panel T3): the card lists the same three things the week counts (the core target, Build and the core
   read), under one heading, so the heading, the note and "Done this week" agree.
   v64: the three things that matter most this week, at the top of Today. Graduates said a busy week
   needs one short list, not twelve boxes. Ticking here ticks the same boxes further down. */
function focusHTML(n,w,hasCore,mv){const c=TRK().checks2[n]||{},ti=hasCore?w.c:0,it=[["t"+ti,$t("Target"),w.target[ti]],["build",$t("Build"),w.build]],cr=!mv&&w.cr&&w.learn.find(l=>l[0]===w.cr);
  return'<div class="block focus3"><h3>'+$t("Your hour this week")+'</h3><ul class="checks">'+it.map(x=>x[0]==="build"?buildItemHTML(n,w,c,"fx",x[1]):checkItem(n,x[0],x[1]+": "+x[2],c,"fx")).join("")+(cr?(s=>resLine(cr[0],cr[1],n,"fx",s,typeof s==="string"))(readPlan(w).slice[cr[0]]):"")+'</ul><p class="small muted">'+$t("Everything else on this page is extra. A week with these done is a good week, and the core target alone still counts.")+"</p></div>";}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-loop-plan]");if(!b)return;const n=+b.dataset.loopPlan,mv=!!TRK().mvw[n],h={};
  loopFor(M().commitment).forEach(L=>{h[L[0]]=mv?L[3]:L[2];});TRK().hours[n]=h;S.main.save();recompute();renderToday();});

/* v68: why you started, asked once. The answer shapes the advisory board's advice. */
function whyHTML(){const y=M().why;
  if(y){const lab=(WHY_NOW.find(x=>x[0]===y)||[])[1]||"";return'<p class="small muted why-line"><strong>'+$t("Why you started:")+"</strong> "+esc($t(lab))+". "+esc($t(WHY_ADVICE[y]))+' <button class="link-btn" type="button" data-why="">'+$t("Change")+"</button>"+(ikigaiFilled()<4?' · <button class="link-btn" type="button" data-goto="change">'+$t("Check the fit with ikigai")+"</button>":"")+"</p>"+mgrHTML();}
/* v77: the manager question. With the reason they started, it fits the advice to the coach's situation. */
function mgrHTML(){const m=M().mgr;
  if(m){const lab=(MGR_NOW.find(x=>x[0]===m)||[])[1]||"";return'<p class="small muted why-line"><strong>'+$t("Your manager:")+"</strong> "+esc($t(lab)).toLowerCase().replace(/^my manager /,"")+". "+esc($t(MGR_ADVICE[m]))+' <button class="link-btn" type="button" data-mgr="">'+$t("Change")+"</button></p>";}
  return'<p class="small muted why-line"><strong>'+$t("One more question:")+"</strong> "+MGR_NOW.map(x=>'<button class="link-btn" type="button" data-mgr="'+x[0]+'">'+esc($t(x[1]))+"</button>").join(" · ")+"</p>";}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mgr]");if(!b)return;M().mgr=b.dataset.mgr;S.main.save();renderToday();});
  return'<div class="block why-now"><h3>'+$t("Why are you starting now?")+'</h3><p class="small muted">'+$t("One click. The advisory board uses your answer to fit its advice to your situation. You can change it any time.")+'</p><div class="row">'+WHY_NOW.map(x=>'<button class="btn sm ghost" type="button" data-why="'+x[0]+'">'+esc($t(x[1]))+"</button>").join("")+"</div></div>";}
/* v138 (idea 76): when this week asks for an artifact with an invented example on How it works, say so here.
   v139: the examples and the words that link to them are in data/92-good-examples.js */
function goodHTML(w){const t=(w.target||[]).concat([w.build||"",w.field||"",w.publish||""]).join(" ").toLowerCase(),k=GOOD_EXAMPLES.slice().sort((x,y)=>x[3]-y[3]).find(x=>t.indexOf(x[2])>=0);if(!k)return"";
  return'<p class="small muted good-row">'+$t("Not sure what good looks like? ")+'<button class="link-btn" type="button" data-good="'+esc(k[0])+'">'+$f("See an invented example: {name}",{name:esc($t(k[0]))})+"</button></p>";}
/* v137 (idea 42): before the first log there is nothing honest to check */
/* v137 (ideas 47, 69): outside Claude the board, the cohort and shared saving are off. Say so once, with a backup. */
function offlineHTML(){if(!dbOff)return"";return'<p class="note-box offline-note">'+(keepBad?$t("This page is open outside Claude, so the advisory board is off. "):$t("This page is open outside Claude, so the advisory board is off, and your progress is kept in this browser only. Clearing the browser clears it. "))+'<button class="link-btn" type="button" data-file="backup">'+$t("Save a backup")+"</button></p>";}
/* v137 (idea 54): logged time far under the chosen level for three weeks: suggest the level below, once a week */
function weekHours(k){return Object.values(po(TRK().hours[k])).reduce((a,v)=>a+(+v||0),0);}
function levelHintHTML(cw,n){if(cw.paused||n<4)return"";const i=COMMIT_LEVELS.findIndex(l=>l[0]===M().commitment);if(i<1)return"";
  const ws=[n-1,n-2,n-3].filter(k=>k>=1&&partOf(k)===partOf(n)),hs=ws.map(weekHours);if(ws.length<3||hs.filter(x=>x>0).length<2)return"";
  const avg=hs.reduce((a,b)=>a+b,0)/3,cur=COMMIT_LEVELS[i],low=COMMIT_LEVELS[i-1];if(avg>=cur[2]*0.6)return"";
  return'<p class="note-box level-hint">'+$f("For three weeks you logged about {a} a week. {cur} asks {ch} and {low} asks {lh}. Switching changes the hours and the reading, not the targets.",{a:fmtH(avg),cur:esc($t(cur[1])),ch:fmtH(cur[2]),low:esc($t(low[1])),lh:fmtH(low[2])})+' <button class="link-btn" type="button" data-level-set="'+low[0]+'">'+$f("Switch to {low}",{low:esc($t(low[1]))})+"</button></p>";}
/* v137 (idea 60): week 6 of Part 1, the middle of the dip: three ways to keep going */
function dipCheckHTML(cw,n,mv){if(cw.paused||mv||partOf(n)!==1||localOf(n)!==6)return"";
  return'<div class="note-box dip-check"><strong>'+$t("Behind? Three ways to keep going.")+"</strong> "+$t("Do only the three things at the top. Make it a minimum week in The weekly loop, under More this week. Or pause this week; a pause moves the rest of the part one week later.")+"</div>";}
/* v137 (idea 67): Part 3 needs an invited team; ask in the first week of Part 2, months ahead */
function p3AskHTML(cw,n){return"";}/* v219: solo only, removed */
/* v136: coming back after three quiet weeks or more (backlog idea 22). Pauses stop at two a part, so a longer
   break had no path. It shows only while this week is still quiet, so it goes away once the coach starts again. */
function lastActiveBefore(n){for(let k=n-1;k>=1;k--)if(!quietWeek(k))return k;return 0;}
function backHTML(cw,n){if(cw.paused||cw.after||n<4||n>36||!quietWeek(n)||!quietWeek(n-1)||!quietWeek(n-2)||!quietWeek(n-3))return"";
  const k=lastActiveBefore(n-3);if(!k)return"";const gap=n-k-1,m=COPY_MSGS.find(x=>x[0]==="b1");
  return'<div class="block back-q"><h3>'+$t("Welcome back")+'</h3><p>'+$f("Your last active week was week {w} of Part {p}, {g} weeks ago. Nothing is lost. Pick one way back:",{w:localOf(k),p:partOf(k),g:gap})+'</p><ul class="ev">'
   +"<li>"+$t("Do only the three things at the top of this week. That is a good week.")+"</li>"
   +"<li>"+$t("Re-plan the rest of this part with the advisory board.")+' <button class="btn ghost sm" type="button" data-ask="back">'+$t("Re-plan with the board")+"</button></li>"
   +"<li>"+$t("Tell your partner you are back. Saying the next step out loud makes it easier to start.")+"</li></ul>"
   +'<div class="fmsg"><p class="fmsg-t">'+esc($t(m[3]))+'</p><button type="button" class="btn ghost sm" data-copy-msg="'+m[0]+'">'+$t("Copy")+"</button></div></div>";}
/* v136: a live review is not the only way (backlog idea 15). The reviewer still scores the same rubric. */
function asyncCpHTML(){return'<details class="more cp-async"><summary>'+$t("No reviewer free to watch live?")+"</summary><p class=\"small\">"+$t("Send the recording of the checkpoint with your written answers, and ask for a reply within 7 days. The reviewer scores the same rubric. Write \"reviewed from a recording\" next to it in your evidence ledger.")+"</p></details>";}
/* v136: what changed in this week's reading since it was added (backlog idea 36), from the daily re-checks */
function changedHTML(w){const ch=(w.learn||[]).map(l=>findRes(l[0])).filter(r=>r&&changedRes(r));if(!ch.length)return"";
  return'<div class="note-box changed-week"><strong>'+$t("Changed since it was added:")+"</strong> "+ch.map(r=>'<a href="'+esc(r.u)+'" target="_blank" rel="noopener">'+esc(r.id)+"</a> "+esc(changedRes(r))).join(" · ")+"</div>";}
/* v136: Part 3 with no team that can invite you (backlog idea 20). Same evidence bar, an honest label. */
function part3AloneHTML(cw,n){return"";}/* v216: Part 3 is solo by design now */
/* v68: two quiet weeks in a row. One question, so the plan can change instead of the coach giving up. */
function quietWeek(k){const c=TRK().checks2[k],h=TRK().hours[k];return!(c&&Object.values(c).some(Boolean))&&!(h&&Object.values(h).some(v=>+v>0))&&!TRK().mvw[k];}
function fireHTML(cw,n){if(cw.paused||cw.n<1||cw.after||cw.local<3||partOf(n-2)!==partOf(n))return"";
  if(!quietWeek(n-1)||!quietWeek(n-2))return"";const f=M().fire[n];
  if(f)return'<p class="note-box">'+esc($t(FIRE_ADVICE[f]))+"</p>";
  return'<div class="block fire-q"><h3>'+$t("The last two weeks were quiet. What got in the way?")+'</h3><p class="small muted">'+$t("No judgment. This happens to almost everyone, and your answer changes the advice you get.")+'</p><div class="row">'+FIRE_WHY.map(x=>'<button class="btn sm ghost" type="button" data-fire="'+n+":"+x[0]+'">'+esc($t(x[1]))+"</button>").join("")+"</div></div>";}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-why],[data-fire]");if(!b)return;const d=b.dataset;
  if(d.why!=null){M().why=d.why;S.main.save();renderToday();return;}
  const p=d.fire.split(":");M().fire[p[0]]=p[1];S.main.save();
  /* v144 (backlog idea 84): when sharing is on, the reason is saved in the cohort row as one of eight words */
  const mine=myCohort();if(mine&&mine.on&&!demoOn())saveMine({why:p[1]});
  renderToday();});
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||t.dataset.little==null)return;M().little[t.dataset.little]=t.value.slice(0,1000);S.main.save();});
/* v157 (The Walk, step 2): the weekly trail line, one optional line for each week */
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||t.dataset.trail==null)return;TRK().trail=TRK().trail||{};TRK().trail[t.dataset.trail]=t.value.slice(0,200);S.main.save();});
/* v138 (backlog 33): bring your own build. The Build line shows the tool named here. Its checkbox is locked until the
   evidence bar holds: a ledger row in this part that someone outside can open, or that three people replied to. */
/* v144 (backlog idea 55): a tick on Build or Talk puts that block's planned time into Time logged, if the block has
   no time yet this week. Unticking takes the same time back, only if it was not changed since. The coach corrects
   the total with the +15m and -15m buttons. Build counts as Practise, Talk as Feedback. */
const TICK_BLOCK={build:"practice",field:"feedback"};
function tickTime(n,key,on){tickAdd=null;const blk=TICK_BLOCK[key];if(!blk||isNaN(n))return;
  const L=loopFor(M().commitment).find(x=>x[0]===blk);if(!L)return;
  const planned=(TRK().mvw[n]?L[3]:L[2]);const h=po(TRK().hours[n]),ts=po(TRK().tickTime),k=n+":"+key;
  if(on){if(!(+h[blk]>0)&&planned>0){h[blk]=planned;ts[k]=planned;tickAdd=[n,planned];}}
  else if(ts[k]!==undefined){if(+h[blk]===ts[k])h[blk]=0;delete ts[k];}
  TRK().hours[n]=h;TRK().tickTime=ts;}
function buildItemHTML(n,w,c,pre,lab){const t=ownBuildOf(n),txt=t?$f("Your own build: {t}",{t:t}):(lab?lab+": "+w.build:w.build),h=checkItem(n,"build",txt,c,pre||"ty");return t&&!ownBarHolds()?h.replace('data-check="'+n+':build"','data-check="'+n+':build" disabled'):h;}
function ownBuildHTML(n){const t=ownBuildOf(n),ok=ownBarHolds();
  return'<details class="more own-build"'+(t?" open":"")+'><summary>'+$t("Build with your own tool instead?")+'</summary><p class="small">'+$t("For coders and ex-engineers. Name the tool you built this week. The Build line counts it only when the evidence bar holds.")+" "+$t("The bar holds when the Field ledger has an artifact that someone outside you can open, or that three people have replied to.")+'</p><label class="fld" for="own-build-'+n+'">'+$t("The tool you built instead")+'<input type="text" id="own-build-'+n+'" data-own-build="'+n+'" value="'+esc(t)+'" maxlength="300" placeholder="'+esc($t("For example: a release-notes checker for our team"))+'"></label><p class="small muted">'+(ok?$t("The evidence bar holds in this part."):$t("The evidence bar does not hold yet. Log the artifact in Field with a link, or with three replies."))+"</p></details>";}
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.dataset||t.dataset.ownBuild==null)return;const b=po(M().ownBuild);b[t.dataset.ownBuild]=str(t.value,300).trim();M().ownBuild=b;S.main.save();renderToday();});
/* v139 (backlog 93): the progress line compares the coach with their own plan only, in this week's hours. */
/* v189: the pace line is dropped (Pablin, 2026-10-20). The small-win sentence (I-7) stays. */
function paceHTML(x){const{cw,n,goal}=x;if(cw.paused||n<1||!(goal>0))return"";
  return'<p class="small muted">'+$t("Small win: one sentence about something that moved this week, in your notes.")+"</p>";}
/* v139 (backlog 92): on Monday, Today shows the line written in last week's reflection box, above the week's tasks. */
function mondayLineHTML(x){const{cw,n}=x;if(new Date().getDay()!==1||cw.paused||n<2||!String(M().little[n-1]||"").trim())return"";
  return'<div class="note-box monday-line"><strong>'+$t("Your line from last week")+"</strong> "+esc(String(M().little[n-1]).trim().slice(0,300))+"</div>";}
/* v139 (backlog 88): weeks 1 to 3 of a part name three places to ask for a first review, before the dry run. */
function firstReviewHTML(x){const{cw,n}=x;if(cw.paused||n<1||n>36||localOf(n)>3)return"";
  return'<div class="note-box first-review"><strong>'+$t("A first review, from three places.")+"</strong> "+$t("Ask a technical peer first, then someone on a friend\'s team, then an open-source maintainer. If no engineer has said yes by week 3, your next step is one of these asks, not the dry run. The messages are under No reviewer yet on Field.")+"</div>";}
/* v139 (backlog 89): the week before a week that needs a person says who to ask. */
function weekNeedsPerson(w){return!!w&&/reviewer|first user|peer/i.test((w.target||[]).join(" ")+" "+(w.extra||[]).join(" ")+" "+(w.build||"")+" "+(w.field||""));}
function nextPersonHTML(x){const{cw,n}=x;if(cw.paused||n<1||n>=36)return"";const nx=weekOf(n+1);if(!nx||partOf(n+1)!==partOf(n)||!weekNeedsPerson(nx))return"";
  return'<div class="note-box next-person"><strong>'+$t("Next week needs a person.")+"</strong> "+$t("Decide who to ask now: a reviewer, a first user or a peer. The 20-minute ask is in the messages under Field.")+"</div>";}

/* v158 (The Walk, step 3): the weekly walk answers, one object per week, saved as the viewer types */
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||t.dataset.walk==null||!t.dataset.walkQ)return;TRK().walk=TRK().walk||{};const r=po(TRK().walk[t.dataset.walk]);TRK().walk[t.dataset.walk]=Object.assign({},r,{[t.dataset.walkQ]:t.value.slice(0,300)});S.main.save();});
