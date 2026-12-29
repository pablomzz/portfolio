// v128: every card has eight skill journeys, one per competency C1 to C8, and each journey's next-level
// line reads that card's own skill (its level sentence), not card 1's. Checks: the count per card, unique
// competency per card, and for each journey, the open journey shows "Your next level is 2" and the card's
// own first level sentence.
const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 const ctx=await b.newContext({viewport:{width:1200,height:900}}),p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(url);
 for(const goal of ["ai","atl","fdpm","safety"]){
  await p.evaluate(g=>{localStorage.setItem("rs2.goal",g);localStorage.removeItem("rs2.demo");},goal);await p.reload();await p.waitForTimeout(1200);
  console.log("== card "+goal);
  const info=await p.evaluate(g=>{const sk=SIDE_QUESTS.filter(q=>q.kind==="skill"&&q.goals.includes(g));
    return {n:sk.length,comps:sk.map(q=>q.comp),ids:sk.map(q=>q.id),titles:sk.map(q=>q.n),lvl:COMPETENCIES.map(c=>c.l[0]),cids:COMPETENCIES.map(c=>c.id)};},goal);
  ok(info.n===8,goal+" has 8 skill journeys (got "+info.n+")");
  ok(new Set(info.comps).size===info.n&&info.comps.every(c=>info.cids.includes(c)),goal+" journeys use its own competencies once each");
  await p.evaluate(()=>document.querySelector('[data-tab="side"]').click());/* not in the public menu */await p.waitForTimeout(600);
  await p.evaluate(()=>document.querySelectorAll("details.sq-all").forEach(d=>d.open=true));
  for(let i=0;i<info.n;i++){
    const title=info.titles[i],own=info.lvl[info.cids.indexOf(info.comps[i])];
    const res=await p.evaluate(id=>{const d=document.getElementById("sq-c-"+id);
      if(!d)return{found:false};d.open=true;return{found:true,text:d.innerText};},info.ids[i]);
    ok(res.found&&res.text.includes("Your next level is 2")&&res.text.replace(/\s+/g," ").includes(String(own).replace(/\s+/g," ").slice(0,30)),goal+" · "+title+": next-level line names this card's skill");
    await p.evaluate(id=>{const d=document.getElementById("sq-c-"+id);if(d)d.open=false;},info.ids[i]);
  }
 }
 console.log(errs.length?"PAGEERROR "+errs.join(" | "):"no page errors");
 if(errs.length)fail++;
 console.log("DONE fail="+fail);await b.close();process.exit(fail?1:0);
})();
