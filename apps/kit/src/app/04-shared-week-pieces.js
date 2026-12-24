/* ================= shared week pieces ================= */
function checkItem(n,key,text,c,pre,core){return'<li><label><input type="checkbox" id="'+pre+"-"+n+"-"+key+'" data-check="'+n+":"+key+'"'+(c[key]?" checked":"")+"><span>"+(core?$t('<b class="core-tag">Core</b>'):"")+esc(text)+"</span></label></li>";}
function resLine(id,note,n,pre,slice,part){
  const r=findRes(id);if(!r)return"";const d=!!M().done[id];
  return'<li class="rl'+(d?" is-done":"")+'"><input class="done-box" type="checkbox" id="'+pre+"-d"+n+"-"+id+'" data-done="'+id+'"'+(d?" checked":"")+' aria-label="'+esc($f($t("Mark {t} done"),{t:r.t}))+'"><span class="cn">'+id+'</span><span><a href="'+esc(r.u)+'" target="_blank" rel="noopener">'+esc(r.t)+"</a><small>"+esc(r.by)+" · "+(FORMATS[r.f]||$t("Link"))+(r.src&&SRC_LABEL[r.src]?" · "+SRC_LABEL[r.src]:"")+(part?"":" · "+fmtMin(r.m))+(typeof slice==="string"?" · "+esc(slice):slice?$f(" · about {m} of it this week; it spans several weeks",{m:fmtMin(slice)}):(r.m>180?$t(" · a long item: spread it over several weeks"):""))+(note?" · "+esc(note==="optional"?$t("Optional").toLowerCase():note):"")+ckNote(r)+"</small>"+(r.a&&!isOpt(note)?$t('<span class="ap">Apply it: ')+esc(r.a)+"</span>":"")+"</span></li>";
}

function ckNote(r){const c=changedRes(r);return c?$t(" · changed since it was added: ")+esc(c):(staleRes(r)?$t(" · due a check"):"");}
