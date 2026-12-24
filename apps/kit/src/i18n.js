/* v60: the kit is English only. The Spanish version (v43 to v59) was removed to keep each new version lean.
   $t, $f and $p stay as small helpers: $t returns the text as it is, $f fills {slots}, $p picks singular or plural.
   v139: the last switches of the Spanish version (the language flag, the profile hashes, $es, kitSetLang) are gone. */
function $t(s){return s;}
function $f(tpl,v){return String(tpl).replace(/\{(\w+)\}/g,(m,k)=>(v&&v[k]!=null)?String(v[k]):m);}
function $p(n,one,other,v){return $f(n===1?one:other,Object.assign({n:n},v||{}));}
try{localStorage.removeItem("rs2.lang");}catch(e){}
