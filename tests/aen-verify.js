// Card 5 (AI enablement for non-technical teams): its own 36 weeks, 30 recall cards, skills and opening screen.
const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 const ctx=await b.newContext({viewport:{width:1200,height:800}});
 const p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(url);await p.evaluate(()=>localStorage.setItem("rs2.goal","aen"));await p.reload();await p.waitForTimeout(1500);
 await p.locator('[data-tab="path"]').first().click({force:true});await p.waitForTimeout(800);
 const t=await p.evaluate(()=>document.body.innerText);
 ok(/Set up before week 1/.test(t),"card 5 has its own week 0");
 ok(/Baseline and reviewers/.test(t),"card 5 path shows its week 1");
 ok(await p.evaluate(()=>PACK.weeks.length===36&&PACK.weeks.every(w=>w.target.length===1&&w.c===0)),"card 5 has all 36 weeks written, one core target each (v184)");
 ok(await p.evaluate(()=>CARDS.length===30&&CARDS.every(c=>c.length===5&&/^https:/.test(c[4])&&COMPETENCIES.some(k=>k.id===c[1]))),"card 5 has 30 recall cards, each with a skill and a source");
 await p.locator('[data-tab="skills"]').first().click({force:true});await p.waitForTimeout(800);
 const s=await p.evaluate(()=>document.body.innerText);
 ok(/Use-case screening/.test(s)&&/Business case and decision/.test(s),"card 5 skills are its own eight");
 ok(errs.length===0,"card 5 boots with no page errors "+errs.join("|"));
 {const r=await (await b.newContext({viewport:{width:1200,height:800}})).newPage();await r.goto(url+"#pick");await r.reload();
  await r.locator('.pick-go[data-goal="aen"]').click();await r.waitForTimeout(1500);
  ok(await r.evaluate(()=>localStorage.getItem("rs2.goal"))==="aen"&&await r.locator("#pick").isHidden(),"card 5 opens from the first screen");}
 await b.close();console.log(fail?"=== AEN-VERIFY FAIL":"=== AEN-VERIFY SUMMARY: ALL PASS ===");process.exit(fail?1:0);})();
