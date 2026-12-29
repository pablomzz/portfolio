/* v175 (nav): More is collapsed by default, its header opens it, Experiments sits in The plan, Trying is gone,
   and Talk on Path is plain text (no tick). Reads the sidebar and the Path week as the coach sees them.
   The More group is only in the page of the root build.js, so its checks read that page (tests/pages.js). The menu of the
   public page and Talk are read on the public page. */
const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,300));}};
const url="file://"+process.cwd()+"/reinvention-kit.html",full="file://"+process.cwd()+"/reinvention-kit-full.html";
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1200,height:900}});let p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));
await p.addInitScript(()=>{if(localStorage.getItem("v175init"))return;localStorage.setItem("v175init","1");localStorage.setItem("rs2.more","open");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.lang","en");localStorage.setItem("rs2.solo","0");
  localStorage.setItem("rs2.main",JSON.stringify({v:2,startDate:"2026-10-05",startPicked:true}));localStorage.setItem("rs2.welcome","1");});
await p.goto(full);await p.waitForTimeout(1300);
const nav=()=>p.evaluate(()=>Array.from(document.querySelectorAll("#sidenav .navgroup")).map(g=>({h:(g.querySelector(".navhead")||g.querySelector("span")).textContent.trim(),t:Array.from(g.querySelectorAll("[data-tab]")).map(b=>b.dataset.tab),btn:!!g.querySelector(".navhead")})));
// Wait until the sidebar stops changing, so a read is not taken while it is still drawing.
const settled=async()=>{let prev=null;for(let i=0;i<15;i++){const cur=JSON.stringify(await nav());if(cur===prev)return;prev=cur;await p.waitForTimeout(200);}};
let g=await nav();
const plan=g.find(x=>x.h==="The plan"),more=g.find(x=>/More/.test(x.h));
check("The plan group holds Path, Skills and Experiments",plan&&plan.t.join(",")==="path,skills,proof",g);
check("no Trying group is left",!g.some(x=>/Trying/.test(x.h)),g);
check("More is a header button with its subsections shown in the suite's default (open)",more&&more.btn&&more.t.indexOf("field")>=0,more);
// A fresh page starts closed: no reload, so no storage write can race the start script (flake, v231).
const old=p;p=await (await b.newContext({viewport:{width:1200,height:900}})).newPage();p.errs=old.errs;p.on("pageerror",e=>p.errs.push(String(e)));
await p.addInitScript(()=>{localStorage.setItem("rs2.more","closed");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.lang","en");localStorage.setItem("rs2.solo","0");
  localStorage.setItem("rs2.main",JSON.stringify({v:2,startDate:"2026-10-05",startPicked:true}));localStorage.setItem("rs2.welcome","1");});
await p.goto(full);await p.waitForTimeout(1300);await settled();
g=await nav();const more2=g.find(x=>/More/.test(x.h));
check("More collapses by default when the coach has not opened it (no subsections in the sidebar)",more2&&more2.t.length===0&&more2.btn,more2);
await p.evaluate(()=>document.querySelector("#sidenav .navhead").click());await p.waitForTimeout(400);
g=await nav();const more3=g.find(x=>/More/.test(x.h));
check("the More header opens its subsections",more3&&more3.t.indexOf("field")>=0,more3);
// The public page: three groups, all open, and no More.
p=await (await b.newContext({viewport:{width:1200,height:900}})).newPage();p.errs=old.errs;p.on("pageerror",e=>p.errs.push(String(e)));
await p.addInitScript(()=>{localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");
  localStorage.setItem("rs2.main",JSON.stringify({v:2,startDate:"2026-10-05",startPicked:true}));localStorage.setItem("rs2.welcome","1");});
await p.goto(url);await p.waitForTimeout(1300);await settled();
g=await nav();
check("the public menu has three open groups with eight views, and no More",JSON.stringify(g)===JSON.stringify([{h:"Daily",t:["overview","today"],btn:false},{h:"Prepare",t:["path","skills","library"],btn:false},{h:"Make the move",t:["proof","field","first90"],btn:false}]),g);
await p.evaluate(()=>document.querySelector('[data-tab="path"]').click());await p.waitForTimeout(500);
const talk=await p.evaluate(()=>{const w=document.querySelector("#sec-path details.week");if(w)w.open=true;const h=Array.from(document.querySelectorAll("#sec-path h4")).find(x=>x.textContent==="Talk");if(!h)return null;const n=h.nextElementSibling;return {tag:n.tagName,boxes:n.querySelectorAll("input,[data-check]").length,text:n.textContent.trim().length};});
check("Talk on Path is plain text, with no tick box",talk&&talk.tag==="P"&&talk.boxes===0&&talk.text>0,talk);
check("no page errors",p.errs.length===0,p.errs);
await b.close();
console.log("  (info) fails: "+bad);console.log("=== V175-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);})();
