/* 261025 (one hour each weekday, review findings): Today in a test week and in a minimum week.
   atl week 2's core is the Loom test (45 minutes). A test is the session, so Today must not say it fits an 18-minute
   reading budget. In a minimum week reading is off, so the focus card lists no core read. Checked by what the page shows. */
const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,300));}};
const url="file://"+process.cwd()+"/reinvention-kit.html";
/* the Monday of last week, so this calendar week is week 2 */
const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7)-7);
const start=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
async function today(mvw){const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:1200,height:900}});const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));
  await p.addInitScript(([s,m])=>{if(sessionStorage.getItem("oh-init"))return;sessionStorage.setItem("oh-init","1");
    localStorage.setItem("rs2.lang","en");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.goal","atl");localStorage.setItem("rs2.tab","today");
    localStorage.setItem("rs2.atl-main",JSON.stringify({v:2,startDate:s,startPicked:true,done:{},saved:{},tracks:{atl:{checks2:{},hours:{},mvw:m,notes:{},trail:{},walk:{}}}}));},[start,mvw]);
  await p.goto(url);await p.waitForTimeout(1300);
  const r=await p.evaluate(()=>{const l=document.querySelector("#sec-today .learn-block"),f=document.querySelector("#sec-today .focus3");
    return{head:(document.querySelector("#sec-today .today-h h2")||{}).textContent||"",learn:l?l.textContent:""/* textContent: where the week has See more this week, the public page hides this line (apps/kit/page.css) */,focusReads:f?[...f.querySelectorAll(".rl .cn")].map(x=>x.textContent):null};});
  r.errs=p.errs;await b.close();return r;}
(async()=>{
  const a=await today({});
  check("this calendar week is atl week 2",/^Week 2:/.test(a.head),a.head);
  check("a test week says the test is the session, with its length",/core is a test of about 45 minutes/.test(a.learn),a.learn.slice(0,200));
  check("a test week does not claim to fit the 18-minute reading budget",!/inside your 18-minute reading budget/.test(a.learn),a.learn.slice(0,200));
  check("the focus card lists the core read (the test) in a normal week",JSON.stringify(a.focusReads)==='["ATL-29"]',a.focusReads);
  const m=await today({"2":true});
  check("in a minimum week the focus card lists no core read",Array.isArray(m.focusReads)&&m.focusReads.length===0,m.focusReads);
  check("no page errors",a.errs.length===0&&m.errs.length===0,a.errs.concat(m.errs));
  console.log("=== ONE-HOUR-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
