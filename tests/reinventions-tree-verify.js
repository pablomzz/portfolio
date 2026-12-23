const { chromium } = require("playwright");
(async()=>{
 const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 const ctx=await b.newContext({viewport:{width:1200,height:800}});const p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(url);await p.evaluate(()=>{localStorage.setItem("rs2.goal","ai");});await p.reload();await p.waitForTimeout(1200);
 // the button opens the tree; it holds five cards, fifteen parts and forty entries per card
 await p.locator("#pick-back").click();
 ok(await p.locator("#jump-pop").isVisible(),"button opens the tree");
 ok(await p.locator("#pick-back").getAttribute("aria-expanded")==="true","button says it is expanded");
 ok(await p.locator("#jump-pop .jp-card").count()===5,"five cards in the tree");
 ok(await p.locator("#jump-pop .jp-part").count()===15,"three parts per card");
 const counts=await p.evaluate(()=>{const o={};document.querySelectorAll("#jump-pop [data-jump-week]").forEach(b=>{const g=b.dataset.jumpGoal;o[g]=(o[g]||0)+1;});return o;});
 ok(Object.keys(counts).length===5&&Object.values(counts).every(n=>n===40),"each card lists 40 entries: "+JSON.stringify(counts));
 ok(await p.locator('#jump-pop .jp-card summary small').count()===1,"the current card is labelled");
 // Escape closes it
 await p.keyboard.press("Escape");
 ok(await p.locator("#jump-pop").isHidden(),"Escape closes the tree");
 // same card: week 5 opens on Path with that week open
 await p.locator("#pick-back").click();
 await p.locator('#jump-pop details.jp-card:has([data-jump-goal="ai"]) > summary').click();await p.locator('#jump-pop details.jp-card:has([data-jump-goal="ai"]) details.jp-part:has([data-jump-week="5"]) > summary').click();
 await p.locator('#jump-pop [data-jump-goal="ai"][data-jump-week="5"]').click();
 await p.waitForTimeout(800);
 ok(await p.locator("#jump-pop").isHidden(),"choosing a week closes the tree");
 ok(await p.locator("#week-5").isVisible(),"week 5 is on screen on Path");
 ok(await p.evaluate(()=>document.getElementById("week-5").open)===true,"week 5 is open");
 // outside click closes it
 await p.locator("#pick-back").click();await p.locator("#kit-foot").click();
 ok(await p.locator("#jump-pop").isHidden(),"a click outside closes the tree");
 // another card: Week 14 of Atlassian switches the card, reloads, and opens that week
 await p.locator("#pick-back").click();
 await p.locator('#jump-pop details.jp-card:has([data-jump-goal="atl"]) > summary').click();await p.locator('#jump-pop details.jp-card:has([data-jump-goal="atl"]) details.jp-part:has([data-jump-week="14"]) > summary').click();
 await p.locator('#jump-pop [data-jump-goal="atl"][data-jump-week="14"]').click();
 await p.waitForTimeout(2000);
 ok(await p.evaluate(()=>localStorage.getItem("rs2.goal"))==="atl","card switched to Atlassian");
 ok(await p.evaluate(()=>localStorage.getItem("rs2.jump"))==="","jump target cleared after use");
 ok(await p.locator("#week-14").isVisible(),"week 14 is on screen after the reload");
 ok(await p.evaluate(()=>document.getElementById("week-14").open)===true,"week 14 is open after the reload");
 // a part on another card: Safety, Part 2
 await p.locator("#pick-back").click();
 await p.locator('#jump-pop details.jp-card:has([data-jump-goal="safety"]) > summary').click();
 await p.locator('#jump-pop details.jp-card:has([data-jump-goal="safety"]) details.jp-part:has([data-jump-part="2"]) > summary').click();
 await p.locator('#jump-pop [data-jump-goal="safety"][data-jump-part="2"]').click();
 await p.waitForTimeout(2000);
 ok(await p.evaluate(()=>localStorage.getItem("rs2.goal"))==="safety","card switched to AI Safety");
 ok(await p.locator('[data-view-part="2"][aria-pressed="true"]').count()>=1,"Part 2 is the part on view");
 // Week 0 on the same card
 await p.locator("#pick-back").click();
 await p.locator('#jump-pop details.jp-card:has([data-jump-goal="safety"]) > summary').click();await p.locator('#jump-pop details.jp-card:has([data-jump-goal="safety"]) details.jp-part:has([data-jump-week="0"]) > summary').click();
 await p.locator('#jump-pop [data-jump-goal="safety"][data-jump-week="0"]').click();
 await p.waitForTimeout(800);
 ok(await p.locator("#week-0").isVisible(),"Week 0 is on screen");
 // narrow screen: no horizontal scroll with the tree open
 await p.setViewportSize({width:320,height:700});
 await p.locator("#pick-back").click();
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"no horizontal scroll at 320px with the tree open");
 ok(errs.length===0,"no page errors "+errs.join("|"));
 console.log(fail?"FAILED "+fail:"ALL PASS");
 await b.close();process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
