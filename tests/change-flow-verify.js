/* v143 · Change in 15 minutes. Change opens on a three-question flow; the existing tools sit under "Tools".
   Each result is checked by what the page shows (learnings practice 28). Clock pinned to Friday 16 Oct 2026. */
const {chromium}=require("playwright");let ok=0,bad=0;
const check=(n,c,d)=>{if(c){ok++;console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const url="file://"+process.cwd()+"/reinvention-kit.html",T=new Date("2026-10-16T12:00:00");
(async()=>{const b=await chromium.launch();
async function page(width){const c=await b.newContext({viewport:{width:width||1200,height:900}});
  const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));await p.clock.install({time:T});
  await p.addInitScript(()=>{if(sessionStorage.getItem("v143init"))return;sessionStorage.setItem("v143init","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.solo","0");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.wl1","1");localStorage.setItem("rs2.welcome","1");localStorage.setItem("rs2.tour","1");});
  await p.goto(url);await p.waitForTimeout(1300);return p;}
const goChange=async p=>{await p.evaluate(()=>document.querySelector('[data-tab="change"]').click());await p.waitForTimeout(300);};
const click=async(p,sel)=>{await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.click();},sel);await p.waitForTimeout(300);};
const pick=(p,key,val)=>click(p,'#sec-change [data-chg-q="'+key+'"][data-chg-a="'+val+'"]');
const pressed=(p,key)=>p.evaluate(k=>[...document.querySelectorAll('#sec-change [data-chg-q="'+k+'"]')].filter(x=>x.getAttribute("aria-pressed")==="true").map(x=>x.dataset.chgA),key);

(async()=>{
  /* the default view is the flow */
  const p=await page(1200);await goChange(p);
  const d0=await p.evaluate(()=>({h2:(document.querySelector("#sec-change .sec-h h2")||{}).textContent||"",legends:[...document.querySelectorAll("#sec-change .chg-q legend")].map(x=>x.textContent),
    tabs:[...document.querySelectorAll("#sec-change .subtab")].map(x=>x.textContent+"|"+x.getAttribute("aria-selected")),
    adkarRows:document.querySelectorAll("#sec-change .ad-row").length,kata:document.querySelectorAll("#sec-change [data-kata]").length,
    results:document.querySelectorAll("#sec-change .chg-result").length,hint:(document.querySelector("#sec-change .chg-flow")||{}).innerText||""}));
  check("Change opens on Change in 15 minutes, with a first-use choice and three questions", d0.h2==="Change in 15 minutes"&&d0.legends.length===4, d0);
  check("one row: Change is selected, then Tools (v216: no Cohort)", d0.tabs.length===2&&d0.tabs[0]==="Change|true"&&d0.tabs[1]==="Tools|false", d0.tabs);
  check("the tools are not on the flow view (no ADKAR rows, no kata board)", d0.adkarRows===0&&d0.kata===0, d0);
  check("before an answer the page says so and shows no result", d0.results===0&&/Answer the first question/.test(d0.hint), d0.hint.slice(0,160));

  /* answers pick one tool and add advice */
  await pick(p,"q1","adkar");await pick(p,"q2","stuck");await pick(p,"q3","team");
  const d1=await p.evaluate(()=>({res:(document.querySelector("#sec-change .chg-result")||{}).innerText||""}));
  check("the first answer picks the ADKAR scan", /Start with: ADKAR scan/.test(d1.res), d1.res.slice(0,200));
  check("the second answer adds its advice", /Make the scope smaller/.test(d1.res), d1.res.slice(0,200));
  check("the third answer, with others involved, points to Stakeholders", /Stakeholders/.test(d1.res), d1.res.slice(0,240));
  check("each question keeps one pressed answer", (await pressed(p,"q1")).join()==="adkar"&&(await pressed(p,"q2")).join()==="stuck"&&(await pressed(p,"q3")).join()==="team", {q1:await pressed(p,"q1"),q2:await pressed(p,"q2"),q3:await pressed(p,"q3")});

  /* Open goes to the tool on Tools */
  await click(p,'#sec-change .chg-result [data-chg-open="adkar"]');
  const d2=await p.evaluate(()=>({sub:[...document.querySelectorAll("#sec-change .subtab")].map(x=>x.getAttribute("aria-selected")).join(),adkar:document.querySelectorAll("#sec-change .ad-row").length,tool:!!document.querySelector('#sec-change [data-tool="adkar"]')}));
  check("Open switches to Tools and shows the ADKAR scan with its five rows", d2.sub==="false,true"&&d2.adkar===5&&d2.tool, d2);

  /* back on the flow, the answers are still there */
  await click(p,'#sec-change [data-goto="change"]');
  check("going back to the flow keeps the answers", (await pressed(p,"q1")).join()==="adkar"&&/Start with: ADKAR scan/.test(await p.evaluate(()=>(document.querySelector("#sec-change .chg-result")||{}).innerText||"")));

  /* a details tool opens itself when Open is used */
  await pick(p,"q1","stress");await click(p,'#sec-change .chg-result [data-chg-open="stress"]');
  const d3=await p.evaluate(()=>{const e=document.querySelector('#sec-change [data-tool="stress"]');return{tag:e?e.tagName:"",open:e?e.open:null,sub:[...document.querySelectorAll("#sec-change .subtab")].map(x=>x.getAttribute("aria-selected")).join()};});
  check("Open on a disclosure tool opens it on Tools", d3.tag==="DETAILS"&&d3.open===true&&d3.sub==="false,true", d3);

  check("no page errors on the Change flow and tools", p.errs.length===0, p.errs);

  /* phone width: the flow and the tools wrap, and nothing scrolls sideways */
  const q=await page(320);await goChange(q);
  await pick(q,"q1","ikigai");await pick(q,"q2","slow");await pick(q,"q3","outside");
  const w1=await q.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,
    wide:[...document.querySelectorAll("#sec-change .chg-opt, #sec-change .chg-result, #sec-change .chg-result p")].filter(x=>x.getBoundingClientRect().right>innerWidth+1).length}));
  check("at 320 px the flow does not scroll sideways and its options fit", w1.sw<=w1.cw+1&&w1.wide===0, w1);
  await click(q,'#sec-change [data-goto="tools"]');
  const w2=await q.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));
  check("at 320 px Tools does not scroll sideways", w2.sw<=w2.cw+1, w2);
  check("no page errors at 320 px", q.errs.length===0, q.errs);

  console.log("v143 change flow: ok="+ok+" bad="+bad);
  await b.close();process.exit(bad?1:0);
})();
})();
