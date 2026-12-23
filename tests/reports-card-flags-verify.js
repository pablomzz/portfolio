/* v174 (C2, per track): the Reports card table shows each card's own flags. A card whose own log shows more hours
   consuming than practising says so on its row, and a card with no log does not (learnings practice 28: checked on the page). */
const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,300));}};
const url="file://"+process.cwd()+"/reinvention-kit.html";
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1200,height:900}});const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));
await p.addInitScript(()=>{if(sessionStorage.getItem("v174init"))return;sessionStorage.setItem("v174init","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.lang","en");localStorage.setItem("rs2.solo","0");
  localStorage.setItem("rs2.main",JSON.stringify({v:2,startDate:"2026-10-05",startPicked:true,tracks:{ai:{hours:{"1":{consume:3,practice:1}}},atl:{hours:{"1":{consume:0.5,practice:2}}}}}));localStorage.setItem("rs2.welcome","1");});
await p.goto(url);await p.waitForTimeout(1300);
await p.evaluate(()=>document.querySelector('[data-tab="report"]').click());await p.waitForTimeout(500);
const rows=await p.evaluate(()=>Array.from(document.querySelectorAll("#sec-report details.vz-tbl tbody tr")).map(r=>Array.from(r.cells).map(c=>c.textContent)));
const ai=rows.find(r=>/Engineering Enabler/.test(r[0])),atl=rows.find(r=>/Atlassian/.test(r[0]));
check("the AI row exists in the Each card table",!!ai,rows.map(r=>r[0]));
check("the AI row says more consuming than practising (its own log)",!!ai&&/more consuming than practising/.test(ai[ai.length-1]),ai);
check("the Atlassian row does not (its practice is higher)",!!atl&&!/more consuming/.test(atl[atl.length-1]),atl);
check("no page errors",p.errs.length===0,p.errs);
await b.close();
console.log("  (info) fails: "+bad);console.log("=== V174-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);})();
