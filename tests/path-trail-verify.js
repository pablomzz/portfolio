/* v157 (The Walk, step 2): each week on Path has one optional trail line. Checked by the stored value after a reload
   and the text on the page (learnings practice 58). */
const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,300));}};
const url="file://"+process.cwd()+"/reinvention-kit.html";
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1200,height:900}});const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));
await p.addInitScript(()=>{if(sessionStorage.getItem("v157init"))return;sessionStorage.setItem("v157init","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.lang","en");localStorage.setItem("rs2.solo","0");});
await p.goto(url);await p.waitForTimeout(1300);
await p.evaluate(()=>document.querySelector('[data-tab="path"]').click());await p.waitForTimeout(300);
await p.evaluate(()=>{const d=document.querySelector("#week-1");if(d)d.open=true;const m=d&&d.querySelector("details.wk-more");if(m)m.open=true;});await p.waitForTimeout(200);
const shown=await p.evaluate(()=>{const i=document.querySelector('[data-trail="1"]');return!!i&&/Trail this week/.test(i.closest(".wk-full")?i.closest(".wk-full").textContent:"");});
check("week 1 shows the trail line, labelled optional",shown,shown);
const before=await p.evaluate(()=>document.querySelector('[data-trail="1"]').value);
check("control: the trail line is empty before anything is written",before==="",before);
await p.fill('[data-trail="1"]',"Made the first change card. Read the kata note.");
await p.waitForTimeout(400);
await p.reload();await p.waitForTimeout(1300);
await p.evaluate(()=>document.querySelector('[data-tab="path"]').click());await p.waitForTimeout(300);
await p.evaluate(()=>{const d=document.querySelector("#week-1");if(d)d.open=true;const m=d&&d.querySelector("details.wk-more");if(m)m.open=true;});await p.waitForTimeout(200);
const kept=await p.evaluate(()=>document.querySelector('[data-trail="1"]').value);
check("the trail line survives a reload",kept==="Made the first change card. Read the kata note.",kept);
const other=await p.evaluate(()=>document.querySelector('[data-trail="2"]')?document.querySelector('[data-trail="2"]').value:"missing");
check("another week's line stays empty",other==="",other);
check("no page errors",p.errs.length===0,p.errs);
await b.close();
console.log("  (info) fails: "+bad);console.log("=== V157-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);})();
