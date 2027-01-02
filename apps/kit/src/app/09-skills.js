/* ================= skills ================= */
/* 270101: one short name for each skill of each plan, in the order of its comps. C3 and C7 stand at the sides of the chart: 10 letters at most. */
const SHORT_OF={ai:[$t("Build"),$t("Judge"),$t("Context"),"Evals",$t("Measure"),$t("Enable"),"Rovo",$t("Position")],
 atl:["Collection",$t("Rovo agents"),$t("Services"),$t("Governance"),$t("Automation"),$t("Measurement"),$t("Teaching"),$t("Positioning")],
 fdpm:[$t("Discovery"),$t("Technical"),$t("Models"),"Evals",$t("Deployment"),$t("Adoption"),$t("Product"),$t("Positioning")],
 safety:[$t("Evaluation"),$t("Checking"),$t("Risk"),$t("Releases"),$t("Incidents"),$t("Documentation"),$t("Misuse"),$t("Governance")],
 aen:[$t("Screening"),$t("Measurement"),$t("Enablement"),$t("Governance"),$t("Change"),$t("AI fluency"),$t("Business"),$t("Positioning")]};
const SHORT=SHORT_OF[GOAL]||SHORT_OF.ai;
function tgtPart(){return curPart();}
function tgt(c){const p=tgtPart();if(p===1)return c.target;const T=PART_TARGETS[p]||{};return T[c.id]!=null?T[c.id]:c.target;}
function radarSVG(){
  const G=S.growth.data,cx=200,cy=178,R=118,N=COMPETENCIES.length;
  const pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/N,r=R*(v+1)/5;return[(cx+r*Math.cos(a)).toFixed(1),(cy+r*Math.sin(a)).toFixed(1)];};
  const poly=vals=>vals.map((v,i)=>pt(i,v).join(",")).join(" ");
  let g="";for(let l=0;l<=4;l++)g+='<polygon points="'+poly(COMPETENCIES.map(()=>l))+'" fill="none" stroke="var(--ds-border)" stroke-width="1"/>';
  COMPETENCIES.forEach((c,i)=>{const p=pt(i,4);g+='<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0]+'" y2="'+p[1]+'" stroke="var(--ds-border)" stroke-width="1"/>';
    const a=-Math.PI/2+i*2*Math.PI/N,lx=cx+(R+16)*Math.cos(a),ly=cy+(R+16)*Math.sin(a)+4,anchor=Math.abs(Math.cos(a))<0.3?"middle":(Math.cos(a)>0?"start":"end");
    g+='<text x="'+lx.toFixed(1)+'" y="'+ly.toFixed(1)+'" text-anchor="'+anchor+'" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="11" font-weight="500" fill="var(--ds-text-subtle)">'+c.id+" "+SHORT[i]+"</text>";});
  for(let l=0;l<=4;l++)g+='<text x="'+(cx+4)+'" y="'+(cy-R*(l+1)/5+3).toFixed(1)+'" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="9" fill="var(--ds-text-subtlest)">'+(l+1)+"</text>";
  g+='<polygon points="'+poly(COMPETENCIES.map(c=>tgt(c)))+'" fill="none" stroke="var(--ds-warning-bold)" stroke-width="1.5" stroke-dasharray="5 4"/>';
  const base=G.snaps[0];if(base)g+='<polygon points="'+poly(COMPETENCIES.map(c=>+base.levels[c.id]||0))+'" fill="none" stroke="var(--ds-border-bold)" stroke-width="1.5"/>';
  g+='<polygon points="'+poly(COMPETENCIES.map(c=>G.levels[c.id].l))+'" fill="var(--ds-brand)" fill-opacity="0.16" stroke="var(--ds-brand)" stroke-width="2"/>';
  COMPETENCIES.forEach((c,i)=>{const p=pt(i,G.levels[c.id].l);g+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.5" fill="var(--ds-brand)"/>';});
  return $t('<svg class="radar" viewBox="-20 0 440 356" role="img" aria-label="Skills profile: current levels against target">')+g+"</svg>";
}
function renderSkills(){
  const G=S.growth.data,tp=tgtPart();
  const snaps=G.snaps.length?G.snaps.map((s,i)=>html`<li><time datetime="${s.d}">${fDay(s.d)}</time> ${s.label}: ${COMPETENCIES.map(c=>c.id+" "+((+s.levels[c.id]||0)+1)).join(" · ")} <button class="link-btn" type="button" data-snap-del="${i}">Remove</button></li>`)
    :html`<li class="muted small">No snapshot yet. Save one as your baseline.</li>`;
  const comp=c=>{const v=G.levels[c.id],t=tgt(c);
    const lvl=(txt,i)=>html`<button type="button" class="lvl${i===0?" l0":""}${t===i?" tgt":""}" data-lvl="${c.id+":"+i}" aria-pressed="${String(v.l===i)}"><b>LEVEL ${i+1}</b>${txt}</button>`;
    return html`<div class="comp"><div class="comp-h"><h3>${c.id} · ${c.n}</h3><span>level ${v.l+1} · target ${t+1}</span></div><div class="levels">${[c.l0].concat(c.l).map(lvl)}</div><div class="row"><label class="fld" for="ev-${c.id}">Evidence link or note<input type="text" id="ev-${c.id}" data-lv="${c.id}:ev" maxlength="500" value="${v.ev}" placeholder="URL of the artifact that proves this level"></label><label class="fld" for="rv-${c.id}" style="flex:0 1 220px">Reviewer (level 4 and up)<input type="text" id="rv-${c.id}" data-lv="${c.id}:rv" maxlength="120" value="${v.rv}"></label></div></div>`;};
  $("#sec-skills").innerHTML=html`<div class="sec-h">${trusted(crumbs("skills"))}<h2>Eight skills other people can see</h2><p>A level is something you do that another person can check. It is not a feeling. To claim a level above 1, add a link to your work. From level 4, you also need the name of a person who reviewed it. Set your starting levels now, and update them at each checkpoint. ${PARTS[tp-1].tgt}</p></div><div class="panel radar-box">${trusted(radarSVG())}<div class="legend"><span><i></i>Now</span><span><i class="t"></i>${tp===1?"Target for week 12":"Target for the end of Part "+tp}</span><span><i class="b"></i>Baseline snapshot</span><div style="margin-top:8px"><button class="btn sm" type="button" id="snap-add">Save a snapshot</button></div><ul class="ev" style="margin-top:6px">${snaps}</ul></div></div>${COMPETENCIES.map(comp)}<div><button class="btn ghost" type="button" data-ask="skills">Ask the Practice Designer what to practise next</button></div>${trusted(certsHTML())}`.toString();
}


/* v49: certifications. A milestone that can motivate, tracked here; it supports the evidence and never replaces it. */
const CERT_STATUS=["Planned","Studying","Booked","Passed"],CERT_IDS=PACK.certIds; /* v114: per card (pack field certIds) */
function certsHTML(){const G=S.growth.data,C=pa(G.certs),have=C.map(c=>c.name);
  const quick=CERT_IDS.map(findRes).filter(r=>r&&have.indexOf(r.t)<0);
  return'<div class="block" id="certs"><h3>'+$t("Certifications")+'</h3><p class="muted">'+$t("A certification can be a good milestone. Track the ones you want here: planned, studying, booked or passed. It counts as support for a skill, never as proof on its own. Proof is still what you built, who used it and who reviewed it.")+"</p>"
   +(quick.length?'<p class="small">'+$t("Add from the Library:")+" "+quick.map(r=>'<button type="button" class="link-btn" data-cert-add="'+esc(r.id)+'">'+esc(r.t)+"</button>").join(" · ")+"</p>":"")
   +listEditor("growth","certs",[{f:"name",label:$t("Certification"),w:"w2"},{f:"status",label:$t("Status"),type:"select",opts:CERT_STATUS,w:"w0"},{f:"exam",label:$t("Exam date"),type:"date",w:"w0"},{f:"passed",label:$t("Passed on"),type:"date",w:"w0"},
     {f:"comp",label:$t("Skill it supports"),type:"select",opts:COMPETENCIES.map(c=>c.id),more:true},{f:"link",label:$t("Credential link"),type:"url",more:true},{f:"show",label:$t("Show a Passed badge on my cohort card"),type:"select",opts:["Yes","No"],more:true}],$t("a certification"),$t("More"))+"</div>";}
