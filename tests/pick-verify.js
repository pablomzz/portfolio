const { chromium } = require("playwright");
require("fs");
(async()=>{
 const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 const ctx=await b.newContext({viewport:{width:1200,height:800}});const p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(url);ok(await p.locator("#pick").isHidden(),"automation skips selector");
 await p.goto(url+"#pick");await p.reload();
 ok(await p.locator("#pick").isVisible(),"#pick forces selector");
 ok(await p.locator(".pick-card").count()===5,"five boxes");
 ok(await p.locator(".pick-off").count()===0&&await p.locator(".pick-go").count()===5,"five open boxes");
 await p.locator('.pick-go[data-goal="ai"]').click();
 ok(await p.locator("#pick").isHidden(),"box 1 opens kit");
 ok(await p.evaluate(()=>localStorage.getItem("rs2.goal"))==="ai","choice saved");
 await p.locator("#pick-back").click();ok(await p.locator("#jump-pop").isVisible(),"button opens the card, part and week tree");await p.locator("#jump-pop [data-jump-overview]").click();ok(await p.locator("#sec-overview").isVisible()&&await p.locator('#tab-overview[aria-selected="true"]').count()===1,"the tree's Overview item opens the Overview tab");
 await p.setViewportSize({width:380,height:700});
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"no horizontal scroll at 380px");
 ok(errs.length===0,"no page errors "+errs.join("|"));
 {const c2=await b.newContext({viewport:{width:1200,height:800}});const q=await c2.newPage();const e2=[];q.on("pageerror",e=>e2.push(e.message));
  await q.goto(url);await q.evaluate(()=>{localStorage.setItem("rs2.goal","atl");});await q.reload();await q.waitForTimeout(1500);
  await q.locator('[data-tab="path"]').first().click({force:true});await q.waitForTimeout(500);
  {const d=q.locator("input[type=date]:visible").first();if(await d.count()){await d.fill("2026-10-19");await d.dispatchEvent("change");await q.waitForTimeout(1200);}}
  const keys=await q.evaluate(()=>Object.keys(localStorage));
  ok(!keys.includes("rs2.main"),"another goal does not write the AI enablement save key");
  ok(keys.some(k=>/^rs2\.atl-/.test(k)),"another goal saves under its own prefix "+keys.filter(k=>/atl/.test(k)).join(","));
  ok(e2.length===0,"another goal boots with no page errors "+e2.join("|"));await c2.close();}
 await b.close();console.log(fail?"=== PICK-VERIFY FAIL":"=== PICK-VERIFY SUMMARY: ALL PASS ===");process.exit(fail?1:0);
})();
