
/* Reinvention Kit. Created and written by Pablo Augusto Mazzeo, 2026: the plan, the library and its curation, the advisors and the code.
   KIT_PRINT is a SHA-256 fingerprint of a phrase only the author holds; revealing the phrase shows who wrote this page. */
const KIT_VERSION=242,KIT_DATE="261222",KIT_LABEL=KIT_DATE+"."+KIT_VERSION,KIT_AUTHOR="Pablo Augusto Mazzeo",KIT_PRINT="e8ba9e408f5e14dd3f96b89ba3fa72c6a8a2a9d7c12490f63df9a2acc51766b3";
const TRACKS = [
  ["BLD","Build","Shipping software by directing coding agents"],
  ["AGT","Agents","How agents are designed and built"],
  ["CTX","Context","Context engineering, skills and MCP"],
  ["EVL","Evals and risk","Knowing whether it works: evals, security, governance"],
  ["MSR","Measure","Measuring AI's effect on engineering"],
  ["ENB","Enable","Making teams AI-native: programs and rollout"],
  ["ATL","Atlassian","Teamwork Collection and Rovo: your specialist area"],
  ["LRN","Learn","How skill is built: retrieval, practice, feedback"],
  ["IDN","Change","Transitions, identity, reinforcement"],
  ["PLR","Peer & Cohort","Why peer accountability works, and how to make it useful"],
  ["MKT","Market","What the role is called, positioning, stages"],
  ["SIG","Signal","Staying up to date and finding your community"],
  ["FND","Foundations","How the machine works. For you, it is now mostly teaching material"],
  ["OPS","Operator","Working AI-native every day"]
];
/* v198: who published a Library item, shown beside its format on Path. */
const SRC_LABEL = {vendor:"Vendor material",company:"Company post",research:"Company research",job:"Job listing",community:"Community post",preprint:"Preprint, not peer reviewed",press:"Press",event:"Event listing",summary:"Book summary"};
const FORMATS = {course:"Course",video:"Video",article:"Article",guide:"Guide",book:"Book",report:"Report",podcast:"Podcast",newsletter:"Newsletter",community:"Community",event:"Event",docs:"Docs",tool:"Tool",cert:"Certificate"};
const CODE = ["No code","AI-assisted","Coding"];
const COST = {free:"Free",paid:"Paid",mixed:"Free + paid"};
/* id, title, by, url, format, minutes (0 = ongoing), cost, code 0-2, why, extras {k tier 2|3, a apply-it, l language, s source type} */
const R = (id,t,by,u,f,m,c,code,why,x)=>Object.assign({id,t,by,u,f,m,c,code,why},x||{});
/* v99: which reinvention is open. "ai" is the original kit. Another goal keeps its own saved data (store names get a prefix),
   so nothing it saves touches the AI enablement kit. The selector sets rs2.goal; only "ai" is open for now. */
/* v105: the reinventions on the first screen. "ai" is card 1 (no pack); the others load a goal pack (06-pack.js). */
const GOAL_IDS=["ai","atl","fdpm","safety","aen"];
const GOAL=(function(){try{const g=localStorage.getItem("rs2.goal");return GOAL_IDS.indexOf(g)>0?g:"ai";}catch(e){return"ai";}})();
