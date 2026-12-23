// v115: everything under More is shared. Side Quests lists every journey on every card, and a card filter
// (one or more cards; none or all three means every journey) narrows the list. How it works and the News
// category label read the same on every card. Certificate suggestions (Skills, not under More) stay per card.
const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 const CARDS=[
  {goal:"ai",certIn:["Claude Certified","Rovo Fundamentals certificate"],certOut:[],loopIn:"While the ecosystem is the main focus"},
  {goal:"atl",certIn:["Rovo Fundamentals certificate"],certOut:["Claude Certified","GitHub Copilot"],loopIn:"Teamwork Collection work is the main focus"},
  {goal:"fdpm",certIn:["Claude Certified"],certOut:["Rovo Fundamentals certificate","Jira Essentials"],loopIn:"field work is the main focus"}];
 const ctx=await b.newContext({viewport:{width:1200,height:800}}),p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(url);
 const nav=async t=>{await p.evaluate(t=>document.querySelector('[data-tab="'+t+'"]').click(),t);await p.waitForTimeout(500);};
 const shown=()=>p.evaluate(()=>document.querySelectorAll("#sec-side details.sq").length);
 const pressed=()=>p.evaluate(()=>[...document.querySelectorAll("#sec-side [data-sq-card]")].filter(b=>b.dataset.sqCard!==""&&b.getAttribute("aria-pressed")==="true").map(b=>b.dataset.sqCard));
 const clickCard=async id=>{await p.locator('#sec-side [data-sq-card="'+id+'"]').click();await p.waitForTimeout(300);};
 const total=await p.evaluate(()=>SIDE_QUESTS.length);
 const count=g=>p.evaluate(g=>SIDE_QUESTS.filter(q=>q.goals.indexOf(g)>=0).length,g);
 const howText=async()=>{await nav("how");return p.evaluate(()=>document.querySelector("#sec-how").innerText);};
 const newsLabel=async()=>{await nav("news");return p.evaluate(()=>{const b=document.querySelector('[data-newscat="trend"]');return b?b.textContent.trim():"";});};
 for(const c of CARDS){
  await p.evaluate(g=>localStorage.setItem("rs2.goal",g),c.goal);await p.reload();await p.waitForTimeout(1400);
  console.log("== card "+c.goal);
  await nav("side");
  ok(await shown()===total,"Side Quests lists all "+total+" journeys on this card (shows "+(await shown())+")");
  ok((await pressed()).length===0,"no card picked: the filter reads All cards");
  const nl=await newsLabel();ok(nl==="Trend","News category reads \"Trend\" on this card (reads \""+nl+"\")");
  const how=await howText();ok(how.includes("Atlassian ecosystem"),"How it works focus line is the shared one on this card");
  const sk=await (async()=>{await nav("skills");return p.evaluate(()=>document.body.innerText);})();
  c.certIn.forEach(t=>ok(sk.includes(t),"certificate suggestions show: "+t));
  c.certOut.forEach(t=>ok(!sk.includes(t),"certificate suggestions hide: "+t));
  const loop=await p.evaluate(()=>LOOP.map(L=>L[4]).join(" "));ok(loop.includes(c.loopIn),"practise and consume lines fit this card");
  await nav("side");
 }
 // the filter, on the last card opened
 const _na=await count("ai"),na2=await count("atl"),nf=await count("fdpm");
 await clickCard("atl");
 ok((await pressed()).join()==="atl","picking Atlassian Specialist marks only that card");
 ok(await shown()===na2,"filter atl shows its "+na2+" journeys (shows "+(await shown())+")");
 await clickCard("fdpm");
 ok((await pressed()).sort().join()==="atl,fdpm","two cards can be picked together");
 const union=await p.evaluate(()=>SIDE_QUESTS.filter(q=>q.goals.indexOf("atl")>=0||q.goals.indexOf("fdpm")>=0).length);
 ok(await shown()===union,"atl and fdpm together show their "+union+" journeys (shows "+(await shown())+")");
 await clickCard("atl");
 ok(await shown()===nf&&(await pressed()).join()==="fdpm","untick atl: fdpm alone shows its "+nf+" journeys");
 await clickCard("ai");await clickCard("atl");await clickCard("safety");await clickCard("aen");
 ok(await shown()===total&&(await pressed()).length===0,"picking all five is the same as no filter (shows "+(await shown())+")");
 await clickCard("ai");await p.locator('#sec-side [data-sq-card=""]').click();await p.waitForTimeout(300);
 ok(await shown()===total&&(await pressed()).length===0,"All cards clears the filter");
 await clickCard("ai");
 const tags=await p.evaluate(()=>{const d=[...document.querySelectorAll("#sec-side details.sq")].find(x=>x.id==="sq-c-as1");return d?[...d.querySelectorAll(".sq-top .stamp")].map(s=>s.textContent.trim()):null;});
 ok(!!tags&&tags.includes("Engineering Enabler")&&tags.includes("Atlassian Specialist"),"a journey shows the cards it belongs to ("+JSON.stringify(tags)+")");
 ok(errs.length===0,"no page errors"+(errs.length?": "+errs.slice(0,2).join(" | "):""));
 await b.close();console.log(fail?"FAILED "+fail:"all ok");process.exit(fail?1:0);
})().catch(e=>{console.log("SCRIPT ERROR "+e.message);process.exit(1);});
