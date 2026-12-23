/* v140: a plan with no start picked keeps its date once the coach has ticked, noted or logged something (backlog Inbox item).
   An untouched plan on 21 or 28 September still moves to the default. Clock pinned to Friday 16 Oct 2026.
   Each result is checked by its text (learnings practice 28). */
const {chromium}=require("playwright");let ok=0,bad=0;
const check=(n,c,d)=>{if(c){ok++;console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const url="file://"+process.cwd()+"/reinvention-kit.html",T=new Date("2026-10-16T12:00:00");
(async()=>{const b=await chromium.launch();
async function page(init){const c=await b.newContext({viewport:{width:1200,height:900}});
  const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));await p.clock.install({time:T});
  await p.addInitScript((i)=>{if(sessionStorage.getItem("v140init"))return;sessionStorage.setItem("v140init","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.wl1","1");localStorage.setItem("rs2.welcome","1");Object.keys(i).forEach(k=>localStorage.setItem(k,i[k]));},init);
  await p.goto(url);await p.waitForTimeout(1300);return p;}
const txt=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText:"";},sel);
const main=(o)=>JSON.stringify(Object.assign({v:2},o));
const eyebrow=p=>txt(p,"#sec-today .eyebrow");
const moved=p=>p.locator("#sec-today #moved-note").count();

/* the reference: a coach who picked the date, so the kit keeps it as it is */
const ticks={"1":{"t0":true}};
const ref21=await page({"rs2.main":main({startPicked:true,startDate:"2026-09-21",checks2:ticks})});
const E21=await eyebrow(ref21);
check("the picked reference shows a week of its own (control)",/Part 1 of 3/.test(E21),E21);
const ref28=await page({"rs2.main":main({startPicked:true,startDate:"2026-09-28",checks2:ticks})});
const E28=await eyebrow(ref28);

/* 1. unpicked, ticked, start 21 September: the date stays and no move note shows */
let a=await page({"rs2.main":main({startPicked:false,startDate:"2026-09-21",checks2:ticks})});
check("an unpicked plan with a tick keeps 21 September (no move)",await eyebrow(a)===E21,{got:await eyebrow(a),want:E21});
check("no start-date note for it",await moved(a)===0);

/* 2. unpicked, ticked, start 28 September: the same */
let b2=await page({"rs2.main":main({startPicked:false,startDate:"2026-09-28",checks2:ticks})});
check("an unpicked plan with a tick keeps 28 September (no move)",await eyebrow(b2)===E28,{got:await eyebrow(b2),want:E28});
check("no start-date note for it either",await moved(b2)===0);

/* 3. unpicked, with notes but no tick: notes count as work, so the date stays */
let c=await page({"rs2.main":main({startPicked:false,startDate:"2026-09-21",notes:{"2":"a note"}})});
check("an unpicked plan with a note keeps 21 September",await eyebrow(c)===E21,{got:await eyebrow(c),want:E21});

/* 4. unpicked and untouched: still moves to the default, with the note and the way back (unchanged) */
let d=await page({"rs2.main":main({startPicked:false,startDate:"2026-09-21"})});
check("an untouched unpicked plan on 21 September still moves to the default",await eyebrow(d)!==E21,await eyebrow(d));
check("and it shows no start-date note (v141 removed the note and its way back)",await moved(d)===0);

check("no page errors",!a.errs.length&&!b2.errs.length&&!c.errs.length&&!d.errs.length&&!ref21.errs.length,[a.errs,b2.errs,c.errs,d.errs,ref21.errs]);
console.log("v140 start date: ok="+ok+" bad="+bad);
await b.close();process.exit(bad?1:0);
})();
