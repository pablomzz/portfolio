/* ===== v118: Careers (under More) =====
   Real postings from data/90-careers.js. Everything under More is shared, so every posting is listed on every card;
   the card filter narrows the list (one or more cards; none or all three means every posting). Nothing here is
   saved, counted or scored, and nothing feeds evidence, flags, progress or the verdict. */
const CAREER_PACK={ai:AIPACK,atl:ATL,fdpm:FDPM,safety:SAFETY,aen:AENPACK};
let careerFlt=[];
/* 261221: the short address of each card. A link to this page that ends in #team-champion opens that card's Path
   (22-boot.js). The Job Funnel uses the same addresses for the matching roles (tools/check-projects.js compares them). */
const CARD_SLUG={ai:"engineering-enabler",atl:"atlassian-specialist",fdpm:"field-consultant",safety:"safety-assessor",aen:"team-champion"};
const FUNNEL_URL="https://claude.ai/artifact/SVMVBfwgqjdJdidkzrJXEm";
function careerMore(){const g=careerFlt.length===1?careerFlt[0]:"";
  return String(html`<p class="cr-more">${g?$f($t("More postings for {c} are in the"),{c:SIDE_CARD_NAME(g)}):$t("More postings like these are in the")} <a href="${FUNNEL_URL+(g?"#"+CARD_SLUG[g]:"")}" target="_blank" rel="noopener noreferrer">Job Funnel<span class="sr"> ${$t("(opens in a new tab)")}</span></a>. ${$t("They are checked for people who can work from Argentina.")}</p>`);}
/* v119: postings live in the artifact's `roles` collection, updated by the daily job with the news. Until that loads
   (or outside Claude), the list in data/90-careers.js is shown. Closed postings are hidden, never deleted. */
let rolesCol=null,roleDocs=null;
function toRole(d){const x=d.data()||{},u=String(x.url||"");
  if(!/^https:\/\//i.test(u)||!x.t||!SIDE_CARDS.some(c=>c[0]===x.goal))return null;
  return{id:d.id,goal:x.goal,t:String(x.t).slice(0,200),co:String(x.co||"").slice(0,100),where:String(x.where||"").slice(0,160),url:u.slice(0,500),
    read:/^\d{4}-\d\d-\d\d$/.test(x.read)?x.read:"",posted:/^\d{4}-\d\d-\d\d$/.test(x.posted)?x.posted:"",
    open:["open","unconfirmed","closed"].indexOf(x.open)>=0?x.open:"unconfirmed",
    asks:(Array.isArray(x.asks)?x.asks:[]).map(a=>String(a).slice(0,220)).filter(Boolean).slice(0,4),
    skills:(Array.isArray(x.skills)?x.skills:[]).map(s=>String(s)).filter(s=>/^C[1-8]$/.test(s)).slice(0,4)};}
const CAREER_ROWS=()=>(roleDocs||CAREER_ROLES).filter(r=>r.open!=="closed");
const CAREER_HERE=()=>CAREER_ROWS().filter(r=>!careerFlt.length||careerFlt.indexOf(r.goal)>=0);
function careerFilter(){return'<div class="tracks sq-filter" role="group" aria-label="'+esc($t("Filter by card"))+'"><button type="button" class="trk" data-cr-card="" aria-pressed="'+(careerFlt.length?"false":"true")+'">'+esc($t("All cards"))+'</button>'
  +SIDE_CARDS.map(([id])=>'<button type="button" class="trk" data-cr-card="'+id+'" aria-pressed="'+(careerFlt.indexOf(id)>=0?"true":"false")+'">'+esc($t(SIDE_CARD_NAME(id)))+'</button>').join("")+"</div>";}
function careerCard(r){const pk=CAREER_PACK[r.goal]||{comps:[]};
  const skills=r.skills.map(id=>{const c=pk.comps.find(x=>x.id===id);return c?'<span class="stamp flat">'+esc($t(c.n))+"</span>":"";}).join("");
  const status=r.open==="open"?$t("Open when we read it"):$t("Not confirmed: the page did not say it is open");
  return'<article class="block cr-card"><p class="small muted">'+esc($t(SIDE_CARD_NAME(r.goal)))+" · "+esc(r.co)+"</p>"
    +"<h3>"+esc($t(r.t))+'</h3><p class="small">'+esc($t(r.where))+'</p><ul class="cr-asks">'+r.asks.map(a=>"<li>"+esc($t(a))+"</li>").join("")+"</ul>"
    +'<p class="small muted">'+esc($t("Skills it asks for, in this kit"))+'</p><div class="cr-skills">'+skills+"</div>"
    +'<p class="small muted">'+(r.read?esc($t("Page opened"))+" "+esc(r.read)+(r.posted?" · "+esc($t("Posted"))+" "+esc(r.posted):"")+" · ":"")+esc(status)+"</p>"
    +'<p class="small"><a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc($t("Open the posting"))+"</a></p></article>";}
function renderCareers(){
  $("#sec-careers").innerHTML='<div class="sec-h">'+crumbs("careers")+"<h2>"+$t("Careers")+"</h2><p>"
    +$t("Real postings for each reinvention, with what they ask for and the skills in this kit that match. Postings close without notice, so check the page before you read more. The date on each card is the day we opened the page.")+"</p></div>"
    +careerFilter()+careerMore()+(CAREER_HERE().length?'<div class="cr-grid">'+CAREER_HERE().map(careerCard).join("")+"</div>":emptyHTML($t("No postings are listed for this card right now."),$t("Postings close without notice. Pick another card, or come back after the next daily check.")));}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-cr-card]");if(!b)return;
  const id=b.dataset.crCard;
  if(!id)careerFlt=[];else{const i=careerFlt.indexOf(id);if(i>=0)careerFlt.splice(i,1);else careerFlt.push(id);}
  if(careerFlt.length>=SIDE_CARDS.length)careerFlt=[];
  renderCareers();});
