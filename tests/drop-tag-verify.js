/* v143 · Two small changes. (1) Each Library card shows an evidence tag, Verified, Reported or Opinion, from its format
   (evOf in apps/kit/src/app/07-library.js; an item's ev field overrides it). (2) The owner's ideas board can drop an idea: Drop asks
   once inline, the card moves to a Dropped list under the stage columns, and Restore brings it back to the Idea column.
   Outside Claude there is no database, so the board is checked by rendering rows through hooks in a copy of the page.
   Hooks go into a copy, not the page. */
const fs=require("fs");const {chromium}=require("playwright");let ok=0,bad=0;
const check=(n,c,d)=>{if(c){ok++;console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const ANCHOR="initGuide();initDb();initUser();";
const HOOKS='window.__p={evOf:r=>evOf(r),chip:r=>evChip(r),res:id=>RESOURCES.find(x=>x.id===id),firstArticle:()=>RESOURCES.find(x=>x.f==="article"),toIdea:d=>toIdea(d),board:rows=>{bkRows=rows.map(x=>toIdea({id:x.id,data:()=>x}));const w=document.createElement("div");w.innerHTML=String(bkBoardHTML());return{cols:w.querySelectorAll(".bk-colhead").length,parkedShown:!!w.querySelector("details.bk-parked, details.bk-dropped"),drops:[...w.querySelectorAll("[data-bk-drop]")].map(b=>b.dataset.bkDrop),confirm:[...w.querySelectorAll("[data-bk-drop-yes]")].map(b=>b.dataset.bkDropYes)};},setDrop:id=>{bkDropping=id;}};';
const src=fs.readFileSync("reinvention-kit.html","utf8");
if(src.split(ANCHOR).length!==2)throw new Error("anchor");
fs.writeFileSync("reinvention-kit.v143dt.html",src.replace(ANCHOR,HOOKS+ANCHOR));
const hooked="file://"+process.cwd()+"/reinvention-kit.v143dt.html";
(async()=>{const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:1200,height:900}});const p=await c.newPage();
  p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));
  await p.addInitScript(()=>{if(sessionStorage.getItem("v143dt"))return;sessionStorage.setItem("v143dt","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.tour","1");});
  await p.goto(hooked);await p.waitForTimeout(1200);
  const tags=await p.evaluate(()=>({video:window.__p.evOf(window.__p.res("FND-01")),course:window.__p.evOf(window.__p.res("FND-03")),vendor:window.__p.evOf(window.__p.res("EVL-24")),article:window.__p.evOf(window.__p.firstArticle()),over:window.__p.evOf({f:"course",ev:"opinion"}),chip:window.__p.chip(window.__p.res("FND-01"))}));
  check("a video is Opinion", tags.video==="opinion", tags);
  check("a course is Verified", tags.course==="verified", tags);
  check("a vendor report is Reported", tags.vendor==="reported", tags);
  check("an article is Reported", tags.article==="reported", tags);
  check("an ev field overrides the rule", tags.over==="opinion", tags);
  check("the chip is a small span with the word and a hover title", /class="ev ev-opinion" title="[^"]+">Opinion</.test(tags.chip), tags.chip);
  const st=await p.evaluate(()=>window.__p.toIdea({id:"k1",data:()=>({title:"t",col:"dropped",order:3})}).col);
  check("a dropped idea keeps its dropped column", st==="dropped", st);
  const rows=[
    {id:"b1",title:"Active idea",from:"",size:"S",col:"inbox",note:"",version:"",order:1},
    {id:"b2",title:"Dropped idea",from:"",size:"",col:"dropped",note:"",version:"",order:2},
    {id:"b3",title:"Ready idea",from:"",size:"",col:"ready",note:"",version:"",order:3}];
  const bd=await p.evaluate(rs=>window.__p.board(rs),rows);
  check("the board has one column per latest active idea", bd.cols===2, bd);
  check("a dropped idea takes no column and no list", !bd.parkedShown, bd);
  check("every active card can be dropped, and only those", JSON.stringify([...bd.drops].sort())===JSON.stringify(["b1","b3"]), bd.drops);
  const cf=await p.evaluate(()=>{window.__p.setDrop("b1");return window.__p.board([{id:"b1",title:"Active idea",from:"",size:"S",col:"inbox",note:"",version:"",order:1}]);});
  check("Drop asks once inline before it moves anything", JSON.stringify(cf.confirm)===JSON.stringify(["b1"]), cf);
  check("no page errors", p.errs.length===0, p.errs);
  await b.close();
  console.log("\n"+ok+" ok, "+bad+" failed");
  process.exit(bad?1:0);
})().catch(e=>{console.log("ERROR "+e.stack);process.exit(1);});
