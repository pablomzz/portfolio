/* v140 · Ideas board (Settings, owner only). Outside Claude there is no database, so the suite checks what the page
   shows without it: the owner-only button is hidden, the dialog says the board is not available, and the board
   renders the right cards in the right columns with every text escaped. Owner reads and writes are checked
   by hand on the live page (the current page says so). Hooks go into a copy of the page, not the page. */
const fs=require("fs");const {chromium}=require("playwright");let ok=0,bad=0;
const check=(n,c,d)=>{if(c){ok++;console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const ANCHOR="initGuide();initDb();initUser();";
const HOOKS='window.__p={toIdea:d=>toIdea(d),board:rows=>{bkRows=rows.map(x=>toIdea({id:x.id,data:()=>x}));return bkBoardHTML();},open:()=>bkOpen()};';
const src=fs.readFileSync("reinvention-kit.html","utf8");
if(src.split(ANCHOR).length!==2)throw new Error("anchor");
fs.writeFileSync("reinvention-kit.v140bk.html",src.replace(ANCHOR,HOOKS+ANCHOR));
const plain="file://"+process.cwd()+"/reinvention-kit.html",hooked="file://"+process.cwd()+"/reinvention-kit.v140bk.html";
(async()=>{const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:1200,height:900}});const p=await c.newPage();
  p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));
  await p.addInitScript(()=>{if(sessionStorage.getItem("v140bk"))return;sessionStorage.setItem("v140bk","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.tour","1");});
  await p.goto(plain);await p.waitForTimeout(1200);
  await p.evaluate(()=>document.querySelector("#set-tg").click());await p.waitForTimeout(300);
  const st=await p.evaluate(()=>{const bt=document.querySelector('[data-backlog="open"]'),es=document.querySelector('[data-sources="open"]');
    return{exists:!!bt,hidden:bt?bt.hidden:null,sources:!!es,label:bt?bt.textContent:""};});
  check("the Ideas board button is in Settings but hidden outside Claude", st.exists&&st.hidden===true, st);
  check("Event sources is still shown beside it", st.sources, st);
  await p.evaluate(()=>document.querySelector("#set-tg").click());await p.waitForTimeout(150);
  await p.close();

  const h=await b.newContext({viewport:{width:1200,height:900}});const q=await h.newPage();
  q.errs=[];q.on("pageerror",e=>q.errs.push(String(e)));
  await q.addInitScript(()=>{if(sessionStorage.getItem("v140bkh"))return;sessionStorage.setItem("v140bkh","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.tour","1");});
  await q.goto(hooked);await q.waitForTimeout(1200);
  const t=await q.evaluate(()=>{const i=window.__p.toIdea({id:"b1",data:()=>({title:"x".repeat(200),size:"Q",col:"nope",from:"f",version:"v"})});
    const j=window.__p.toIdea({id:"b2",data:()=>({title:"t",size:"M",col:"done",order:5})});return{i,j};});
  check("a stored size outside S, M, L becomes not set", t.i.size==="", t.i);
  check("a stored column outside the known ones becomes Idea", t.i.col==="idea", t.i);
  check("a title is cut to 160 characters", t.i.title.length===160, t.i.title.length);
  check("a stored Done card becomes Maintain and keeps its size", t.j.col==="maintain"&&t.j.size==="M", t.j);

  const board=await q.evaluate(()=>{const rows=[
      {id:"b1",title:"Idea idea",from:"coach",size:"S",col:"idea",note:"",version:"",order:1},
      {id:"b2",title:"Build idea",from:"",size:"L",col:"build",note:"",version:"",order:2},
      {id:"b3",title:"Plan idea",from:"",size:"",col:"plan",note:"",version:"",ref:"261026-ideas-board-pipeline",order:5,stages:{plan:"<b>bold</b> story"}},
      {id:"b4",title:"Maintain idea",from:"",size:"",col:"maintain",note:"",version:"261016.139",order:3},
      {id:"b5",title:"Test idea",from:"",size:"",col:"test",note:"",version:"",order:4},
      {id:"b9",title:"Parked idea",from:"",size:"M",col:"parked",note:"<i>n</i>",version:"",order:6}];
    const html=String(window.__p.board(rows));const d=document.createElement("div");d.innerHTML=html;
    return{html,cols:d.querySelectorAll(".bk-colhead").length,
      heads:[...d.querySelectorAll(".bk-colhead .bk-title")].map(h=>h.textContent.trim()),
      rows:[...d.querySelectorAll(".bk-rowhead h3")].map(h=>h.textContent.replace(/\s+/g," ").trim()),
      nowCells:d.querySelectorAll(".bk-cell-now").length,
      moveOpts:d.querySelector("[data-bk-move]")?d.querySelector("[data-bk-move]").options.length:0,
      addForm:!!d.querySelector("details.bk-add"),
      planLink:(()=>{const a=d.querySelector('[data-bk-cell="plan"] a.bk-art-on');return a?a.getAttribute("href"):"";})(),
      notReached:/not reached/.test(html),
      rel:(()=>{const a=d.querySelector("a.bk-art-on");return a?a.getAttribute("rel"):"";})()};});
  const want=["Idea","Plan","Design","Build","Test","Deploy","Maintain"];
  check("the board has seven stage rows in the article's order", board.rows.length===7&&want.every((w,i)=>new RegExp("^"+w).test(board.rows[i])), board.rows);
  check("the board shows the four latest ideas, newest on the left", board.cols===4&&JSON.stringify(board.heads)===JSON.stringify(["Test idea","Maintain idea","Plan idea","Build idea"]), board.heads);
  check("the oldest idea and the Parked idea take no column", !board.html.includes("Idea idea")&&!board.html.includes("Parked idea"), board.heads);
  check("each column marks one stage as its current stage", board.nowCells===4, board.nowCells);
  check("every card can be moved to any stage, Parked or Dropped (nine options)", board.moveOpts===9, board.moveOpts);
  check("the add-an-idea form is on the board", board.addForm, board);
  check("markup in a stage narrative is shown as text, not built", !board.html.includes("<b>bold</b>")&&board.html.includes("&lt;b&gt;bold&lt;/b&gt;"), board.html.slice(0,80));
  check("the Maintain card shows its version", /261016\.139/.test(board.html));
  check("a card with a ref links its intent file on GitHub", board.planLink==="https://github.com/pablomzz/portfolio/blob/main/docs/intent/261026-ideas-board-pipeline.md", board.planLink);
  check("an artifact that is not there reads as not reached", board.notReached, board.html.slice(0,80));
  check("each artifact link opens in a new tab without a referrer", board.rel==="noopener", board.rel);
  await q.evaluate(()=>window.__p.open());await q.waitForTimeout(300);
  const dlg=await q.evaluate(()=>{const d=document.querySelector("#bk-dlg");return{shown:!!d&&!d.hidden,text:d?d.innerText:""};});
  check("with no database the dialog says the board needs the kit inside Claude", dlg.shown&&/available when the kit is open inside Claude/.test(dlg.text), dlg.text.slice(0,160));
  check("no page errors", q.errs.length===0&&p.errs.length===0, q.errs.concat(p.errs));
  console.log("\n"+ok+" ok, "+bad+" failed");
  await b.close();process.exit(bad?1:0);
})().catch(e=>{console.log("ERROR "+e.stack);process.exit(1);});
