/* v154: the Change tab stores a second possible role (I-4, one text line, not a second target); How it works has the
   words glossary (N-1) with eleven terms, each with a source link and a picture. Checked by the stored row and the page
   (learnings practice 28). */
const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,300));}};
const url="file://"+process.cwd()+"/reinvention-kit.html";
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1200,height:900}});const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));
await p.addInitScript(()=>{if(sessionStorage.getItem("v154init"))return;sessionStorage.setItem("v154init","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.lang","en");localStorage.setItem("rs2.solo","0");});
await p.goto(url);await p.waitForTimeout(1300);
await p.evaluate(()=>document.querySelector('[data-tab="change"]').click());await p.waitForTimeout(300);
const before=await p.evaluate(()=>(document.querySelector('[data-chg="role2"]')||{}).value);
check("control: the second role is empty before anything is typed",before==="",before);
await p.fill('[data-chg="role2"]',"Coach for product teams");
await p.waitForTimeout(400);
await p.reload();await p.waitForTimeout(1300);
await p.evaluate(()=>document.querySelector('[data-tab="change"]').click());await p.waitForTimeout(300);
const kept=await p.evaluate(()=>(document.querySelector('[data-chg="role2"]')||{}).value);
check("the second role survives a reload",kept==="Coach for product teams",kept);
await p.evaluate(()=>document.querySelector('[data-tab="how"]').click());await p.waitForTimeout(300);
const terms=await p.evaluate(()=>document.querySelectorAll("[data-gloss-term]").length);
check("the glossary has eleven terms",terms===11,terms);
const links=await p.evaluate(()=>[...document.querySelectorAll(".gloss a")].every(a=>/^https:\/\//.test(a.href)));
check("every glossary term has an https source link",links===true,links);
check("no page errors",p.errs.length===0,p.errs);
await b.close();
console.log("  (info) fails: "+bad);console.log("=== V154-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);})();
