/* ================= list editor ================= */
function getPath(o,p){return p.split(".").reduce((a,k)=>a&&a[k],o);}
/* v108: built with html``, so every saved value is escaped by default. Returns markup (joins into strings as before). */
function listEditor(store,path,cols,noun,moreLab,rowExtra){
  const arr=pa(getPath(S[store].data,path));
  const fld=(row,i,c)=>{const id="le-"+store+"-"+path.replace(/\./g,"_")+"-"+i+"-"+c.f,key=store+"|"+path+"|"+i+"|"+c.f,v=row[c.f]||"";
    const inp=c.type==="area"?html`<textarea id="${id}" data-le="${key}" rows="2" maxlength="600" placeholder="${c.ph||""}">${v}</textarea>`
      :c.type==="select"?html`<select id="${id}" data-le="${key}">${[""].concat(c.opts).map(o=>html`<option value="${o}"${trusted(o===v?" selected":"")}>${$t(o)||"–"}</option>`)}</select>`
      :html`<input type="${c.type||"text"}" id="${id}" data-le="${key}" maxlength="600" value="${v}" placeholder="${c.ph||""}"${c.list&&html` list="${c.list}" autocomplete="off"`}>`;
    return html`<label class="fld ${c.w||""}" for="${id}">${c.label}${inp}</label>`;};
  const main=cols.filter(c=>!c.more),more=cols.filter(c=>c.more);
  const row=(r,i)=>html`<div class="le-row">${main.map(c=>fld(r,i,c))}${rowExtra&&trusted(rowExtra(r,i))}<button type="button" class="le-x" data-le-del="${store+"|"+path+"|"+i}">Remove</button>${more.length>0&&html`<details class="le-more"${trusted(more.some(c=>String(r[c.f]||"").trim())?" open":"")}><summary>${moreLab||"More"}</summary><div class="le-more-b">${more.map(c=>fld(r,i,c))}</div></details>`}</div>`;
  return html`<div class="le">${arr.map(row)}<div><button type="button" class="btn ghost sm" data-le-add="${store+"|"+path+"|"+cols.map(c=>c.f).join(",")}">Add ${noun}</button></div></div>`;
}
