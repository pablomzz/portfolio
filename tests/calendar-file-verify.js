/* v150: My blocks is gone. Settings has no days or session controls. Since 261026 Settings has no "Your files" section,
   so the calendar file is no longer offered from Settings. Checks the page's own controls and that the section is gone. */
const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,300));}};
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1200,height:900},acceptDownloads:true});
  const p=await ctx.newPage(); const errs=[]; p.on("pageerror",e=>errs.push(String(e)));
  await p.goto("file://"+process.cwd()+"/reinvention-kit.html"); await p.waitForTimeout(1300);
  await p.locator("#set-tg").click(); await p.waitForTimeout(400);
  const pop=await p.locator("#set-pop").innerText();
  check("Settings shows no My blocks fieldset", !/My blocks/.test(pop), pop.slice(0,200));
  check("Settings has no day checkboxes or session-length select", (await p.locator("[data-blk-day]").count())===0 && (await p.locator("#blk-min").count())===0);
  check("Settings has no Your files section (removed 261026)", !/Your files/.test(pop) && (await p.locator('#set-pop [data-file="cal"]').count())===0, pop.slice(0,200));
  check("Settings still has its other rows (Weekly quest, Take the tour again)", /Weekly quest/.test(pop) && /Take the tour again/.test(pop), pop.slice(0,200));
  check("no page errors while in Settings", errs.length===0, errs);
  await b.close();
  console.log("=== V150-VERIFY SUMMARY: "+(bad===0?"ALL PASS":bad+" FAILURE(S)")+" ===");
  process.exit(bad===0?0:1);
})().catch(e=>{console.error("SCRIPT ERROR",e);process.exit(2);});
