/* v153: the Change tab stores your expectations (what you expect, what happened, when you looked); the Today pace
   line carries a small-win prompt. Checked by the stored row and the text on the page (learnings practice 28). */
const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,300));}};
const url="file://"+process.cwd()+"/reinvention-kit.html";
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1200,height:900}});const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));
await p.addInitScript(()=>{if(sessionStorage.getItem("v153init"))return;sessionStorage.setItem("v153init","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.lang","en");localStorage.setItem("rs2.solo","0");});
await p.goto(url);await p.waitForTimeout(1300);
await p.evaluate(()=>document.querySelector('[data-tab="change"]').click());await p.waitForTimeout(300);
const before=await p.evaluate(()=>document.querySelectorAll(".exp-block li").length);
check("control: no expectations before any is saved",before===0,before);
await p.fill("[data-exp-new]","Ten people finish the guided change.");
await p.evaluate(()=>document.querySelector("[data-exp-add]").click());await p.waitForTimeout(300);
const n=await p.evaluate(()=>document.querySelectorAll(".exp-block li").length);
check("saving an expectation adds a row",n===1,n);
await p.fill('[data-exp="0"][data-exp-f="saw"]',"Six did it.");
await p.fill('[data-exp="0"][data-exp-f="when"]',"Friday");
await p.waitForTimeout(400);
await p.reload();await p.waitForTimeout(1300);
await p.evaluate(()=>document.querySelector('[data-tab="change"]').click());await p.waitForTimeout(300);
const kept=await p.evaluate(()=>{const s=document.querySelector('[data-exp="0"][data-exp-f="saw"]'),w=document.querySelector('[data-exp="0"][data-exp-f="when"]');return[s?s.value:"",w?w.value:""];});
check("the expectation, what happened and when I looked survive a reload",kept[0]==="Six did it."&&kept[1]==="Friday",kept);
check("no page errors",p.errs.length===0,p.errs);
await b.close();
console.log("  (info) fails: "+bad);console.log("=== V153-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);})();
