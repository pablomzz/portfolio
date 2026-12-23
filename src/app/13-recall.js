/* ================= recall ================= */
let session=null;
function renderRecall(){
  const R=S.recall.data,cards=allCards(),t=isoToday();
  if(!session||!session.queue.length)session={queue:recallQueue(),show:false,again:{}};
  const c=session.queue[0],started=cards.filter(x=>R.prog[x.id]).length;
  const top=html`<div class="sec-h">${trusted(crumbs("recall"))}<h2>Ten minutes a day, from memory</h2><p>Reading something again feels like learning, but it does not help you remember. First answer from memory, then check. You get at most ${capRev()} reviews and ${capNew()} new cards a day. A card comes back after 1, 3, 7, 16, 35 and then 90 days. If you get it wrong, it goes back one step, not back to the start. Application cards have no saved answer. You answer them with the tutor.</p></div>`;
  const grade=(a,b,c3)=>html`<div class="grade">${a}${b}${c3}</div>`;
  const btn=(cls,attr,label)=>html`<button class="${cls}" type="button" ${trusted(attr)}>${label}</button>`;
  let card;
  if(c){const isNew=!R.prog[c.id],app=!c.a;
    const body=app?html`<div class="grade"><button class="btn" type="button" data-rc-tutor="${c.id}">Answer it with the tutor</button>${btn("btn ghost",'data-rc="got"',"I answered it")}${btn("btn ghost",'data-rc="miss"',"Not today")}</div>`
      :!session.show?html`<div class="grade"><button class="btn" type="button" id="rc-show">Show the answer</button></div>`
      :html`<p class="a">${c.a}</p>${c.src&&html`<p class="src">Source: <a href="${c.src}" target="_blank" rel="noopener">${c.src}</a></p>`}${grade(btn("btn ghost",'data-rc="miss"',"Missed it"),btn("btn ghost",'data-rc="hard"',"Partly"),btn("btn",'data-rc="got"',"Got it"))}`;
    card=html`<div class="rc"><p class="eyebrow">${c.tag} · ${isNew?"new card":"a review"} · ${session.queue.length} left today</p><p class="q">${c.q}</p>${body}</div>`;
  }else card=html`<div class="rc"><p class="q">Nothing due.</p><p class="muted">${started} of ${cards.length} cards started. Come back tomorrow, or write a card about something you finished this week.</p></div>`;
  const add=html`<details class="add" id="rc-add"><summary>Write a card</summary><form id="rc-form" class="add-grid" autocomplete="off"><label class="wide">Question: one idea, asked so that you must give the answer from memory<textarea id="rc-q" rows="2" maxlength="400" required></textarea></label><label class="wide">Answer, 40 words or fewer (leave empty for an application card)<textarea id="rc-a" rows="2" maxlength="600"></textarea></label><label>Skill or topic<select id="rc-tag">${COMPETENCIES.map(x=>html`<option value="${x.id}">${x.id} ${x.n}</option>`)}</select></label><label>Source link<input type="url" id="rc-src" maxlength="300" placeholder="https://"></label><div class="wide"><button class="btn" type="submit">Add card</button></div></form></details>`;
  const due=p=>!p?"new":(p.d<=t?"due":"due "+p.d.slice(5));
  const deck=html`<details class="add"><summary>The deck: ${cards.length} cards</summary><ul class="deck" style="margin-top:10px">${cards.map(x=>html`<li><span class="tg">${x.tag}</span><span>${x.q}</span><span class="du">${due(R.prog[x.id])}${String(x.id).charAt(0)==="U"&&html` <button class="link-btn" type="button" data-rc-del="${x.id}">Remove</button>`}</span></li>`)}</ul></details><div><button class="btn ghost" type="button" data-ask="tutor">Start a tutor session</button></div>`;
  $("#sec-recall").innerHTML=html`${top}${card}${add}${deck}`.toString();
}
function gradeCard(g){
  const R=S.recall.data,c=session.queue.shift();if(!c)return;const day=dayState(),p=R.prog[c.id],isNew=!p;
  let s=isNew?(g==="got"?2:(g==="hard"?1:0)):(g==="got"?Math.min(6,p.s+1):(g==="hard"?p.s:Math.max(0,p.s-1)));
  const days=g==="miss"?0:Math.max(1,LADDER[s]);
  R.prog[c.id]={s:s,d:iso(addDays(new Date(),days)),n:(p?p.n:0)+1};
  if(isNew)day.nw++;else day.rev++;
  if(g==="miss"&&!session.again[c.id]){session.again[c.id]=1;session.queue.push(c);}
  else if(g==="miss")R.prog[c.id].d=iso(addDays(new Date(),1));
  session.show=false;S.recall.save();renderRecall();renderTop();
}

