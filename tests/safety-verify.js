// v123: AI Safety card (goal "safety"). Checks the card's own weeks, recall cards, library items, skills,
// advisors, demo coaches and tour, the fourth picker card, and that card 1 and card 3 are unchanged.
const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 const ctx=await b.newContext({viewport:{width:1200,height:800}}),p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(url);await p.evaluate(()=>localStorage.setItem("rs2.goal","safety"));await p.reload();await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>GOAL==="safety"&&PACK.id==="safety"),"card 4 loads its own pack");
 ok(await p.evaluate(()=>PACK.weeks.length===36&&PACK.weeks.every((w,i)=>w.n===i+1&&w.target.length===1&&w.c===0)),"card 4 has all 36 weeks, each with one core target (v184)");
 ok(await p.evaluate(()=>PACK.week0.n===0&&PACK.prep["2"].n===37&&PACK.prep["3"].n===38&&PACK.close.n===39),"card 4 has its set-up, prep and closing weeks");
 ok(await p.evaluate(()=>CARDS.length>=30&&CARDS.every(c=>c.length===5&&(c[4]===""||/^https:\/\//.test(c[4])))),"card 4 recall cards each have a skill and an https source or none");
 ok(await p.evaluate(()=>["SAF-01","SAF-06","SAF-14"].every(id=>RESOURCES.some(r=>r.id===id))),"card 4 library items are in the shared Library");
 ok(await p.evaluate(()=>RESOURCES.filter(r=>/^SAF-/.test(r.id)&&r.l==="es").map(r=>r.id).join()==="SAF-04"),"only the BAISH Córdoba course carries the Spanish flag");
 ok(await p.evaluate(()=>PACK.library.every(r=>/^https:\/\//.test(r.u)&&r.why&&r.a&&r.w)),"every card 4 library item has a link, a why, an action and a when");
 ok(await p.evaluate(()=>COMPETENCIES.length===8&&COMPETENCIES[0].n==="Evaluation design"&&COMPETENCIES[7].n==="Governance and influence"),"card 4 has its own eight skills");
 ok(await p.evaluate(()=>PERSONAS.find(x=>x.id==="engineer").n==="Evaluation Engineer"&&PERSONAS.find(x=>x.id==="atlassian").n==="Safety Lead"),"card 4 advisors carry its own names");
 ok(await p.evaluate(()=>FEAT.demo===true&&PACK.demo.coaches.length===3&&PACK.demo.coaches.map(c=>c.name).join()==="Noor,Felipe,Elena"),"card 4 demo has three cohort coaches");
 ok(await p.evaluate(()=>PACK.demo.tour.length===4&&PACK.demo.tour.map(x=>x[0]).join()==="proof,today,path,skills"),"card 4 demo tour has four stops (v216: no cohort)");
 const t=await p.evaluate(()=>document.body.innerText);
 ok(!/Alice|Charly|Sofia|Mateo|Marta/.test(t),"card 4 shows none of the other cards' sample names");
 await p.locator('[data-tab="path"]').first().click({force:true});await p.waitForTimeout(800);
 const path=await p.evaluate(()=>document.body.innerText);
 ok(/Baseline and words/.test(path)&&/Set up before week 1/.test(path),"card 4 path shows its own week 1 and week 0");
 await p.locator('[data-tab="skills"]').first().click({force:true});await p.waitForTimeout(800);
 ok(/Evaluation design/.test(await p.evaluate(()=>document.body.innerText)),"card 4 skills show Evaluation design");
 ok(errs.length===0,"card 4 boots with no page errors "+errs.join("|"));
 {const r=await (await b.newContext({viewport:{width:1200,height:800}})).newPage();await r.goto(url+"#pick");await r.reload();
  ok(await r.locator('.pick-go[data-goal="safety"]').count()===1,"the picker has a fourth card");
  await r.locator('.pick-go[data-goal="safety"]').click();await r.waitForTimeout(1500);
  ok(await r.evaluate(()=>localStorage.getItem("rs2.goal"))==="safety"&&await r.locator("#pick").isHidden(),"card 4 opens from the first screen");
  ok(/Safety Assessor/i.test(await r.locator("#kit-tagline").innerText()),"header line names the Safety Assessor card");
  await r.locator("#pick-back").click();await r.locator("#jump-pop [data-jump-overview]").click();await r.locator("#sec-overview .ov-more > summary").click();/* the public Overview keeps the other plans in one closed line */await r.locator('#sec-overview .pick-go[data-goal="fdpm"]').click();await r.waitForTimeout(1500);
  ok(await r.evaluate(()=>localStorage.getItem("rs2.goal"))==="fdpm","card 3 still opens from the first screen");}
 {const q=await (await b.newContext({viewport:{width:1200,height:800}})).newPage();await q.goto(url);await q.waitForTimeout(800);
  ok(await q.evaluate(()=>GOAL==="ai"&&PACK.id==="ai"),"card 1 is unchanged when no goal is saved");}
 await b.close();console.log(fail?"=== SAFETY-VERIFY FAIL":"=== SAFETY-VERIFY SUMMARY: ALL PASS ===");process.exit(fail?1:0);})();
