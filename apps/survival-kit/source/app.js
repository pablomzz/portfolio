
{
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('prepCba_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('prepCba_'+k,JSON.stringify(v))}catch(e){}}};
const fmt=n=>Math.round(n).toLocaleString('es-AR');

/* Calendario */
const meses=['Dic','Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov'];
const riesgos=[
 ['Tormentas, granizo, crecidas',[3,3,3,2,1,0,0,0,0,1,2,2]],
 ['Calor extremo y apagones',[3,3,3,1,0,0,1,1,0,0,1,2]],
 ['Dengue y chikungunya',[1,2,3,3,2,1,0,0,0,0,0,1]],
 ['Algas en el San Roque',[2,2,2,1,0,0,0,0,0,0,1,1]],
 ['Incendios en las Sierras',[0,0,0,0,0,1,2,3,3,3,2,1]],
 ['Frío, gas y monóxido',[0,0,0,0,1,2,3,3,1,0,0,0]],
 ['Precios, trabajo, abastecimiento',[2,2,2,2,2,2,2,2,2,2,2,2]]];
const mNow=(new Date().getMonth()+1)%12; /* Dic=0 */
const yNow=new Date().getFullYear();
const nowIdx=(yNow===2026&&new Date().getMonth()===11)||(yNow===2027&&new Date().getMonth()<11)?mNow:-1;
const ZO={
 cap:['Córdoba capital y Gran Córdoba',{3:1,4:0.34},'Prioridades: agua guardada (sobre todo en edificios), respaldo de luz para heladera y celulares, mosquitos y seguridad de la casa. El agua de la ciudad viene del San Roque: en una alerta por algas, usá agua guardada o envasada.'],
 sie:['Sierras (Punilla, Sierras Chicas, Calamuchita, Traslasierra)',{4:1,0:1,3:0.67},'Prioridades: perímetro limpio de 10 m y mochila de evacuación antes de julio, dos rutas de salida, más agua guardada (los sistemas de agua de los pueblos son chicos) y cuidado con las crecidas de arroyos en verano. En Villa Dolores hubo chikungunya local en 2026.'],
 lla:['Llanura sur y este (Río Cuarto, Villa María, Marcos Juárez)',{3:0,4:0.67},'Prioridades: el ingreso depende del campo (sequías e inundaciones alternadas), incendios de pastizales en invierno y tormentas fuertes con granizo en verano. Si tomás agua de pozo, hacela analizar: en la llanura hay arsénico en napas, y ni hervir ni filtrar lo saca.']};
let zona=store.get('zona','cap');if(!ZO[zona])zona='cap';
function drawCal(){
 const f=ZO[zona][1];
 $('#zona').innerHTML=Object.keys(ZO).map(k=>'<button role="radio" aria-checked="'+(k===zona)+'" data-z="'+k+'">'+ZO[k][0].split(' (')[0]+'</button>').join('');
 $('#zonaTxt').innerHTML='<b>'+ZO[zona][0]+'.</b> '+ZO[zona][2];
 $('#calT').innerHTML='<thead><tr><th class="rl">Riesgo</th>'+meses.map((m,i)=>'<th>'+m+(i===0?' 26':i===1?' 27':'')+'</th>').join('')+'</tr></thead><tbody>'+
 riesgos.map((r,ri)=>{const k=f[ri]??1;if(k===0)return '';return '<tr><td class="rl">'+r[0]+'</td>'+r[1].map((v0,i)=>{const v=Math.min(3,Math.round(v0*k));return '<td class="c lv'+v+(i===nowIdx?' now':'')+'" title="'+r[0]+' · '+meses[i]+': '+['sin riesgo relevante','bajo','medio','alto'][v]+'"></td>'}).join('')+'</tr>'}).join('')+'</tbody>';
}
$('#zona').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;zona=b.dataset.z;store.set('zona',zona);drawCal()});
drawCal();

/* Listas */
const L={
 'Agua':[
  ['Bidones o botellas aptas para alimentos llenos: 3–4 L por persona por día','Para 4 personas: 36 L para 3 días, 168 L para 14 días'],
  ['Rotar el agua guardada cada 6 meses','Anotá la fecha de llenado en cada bidón'],
  ['Lavandina común sin perfume para potabilizar','2 gotas por litro y esperar 30 minutos'],
  ['Filtro de agua (tipo Sawyer Mini u otro de 0,1 micras)','~$37.500 importado; no saca toxinas de algas'],
  ['Olla y combustible para hervir agua','Hervor fuerte 3 minutos'],
  ['Bolsas de consorcio y aserrín/arena para inodoro sin agua','Si no hay agua, no tires la cadena'],
  ['Saber cerrar la llave de paso de agua y gas','Probalo hoy, no el día del problema']],
 'Comida':[
  ['Despensa de 14 días con lo que ya comen','Arroz, fideos, polenta, lentejas, latas, aceite, yerba, leche larga vida'],
  ['Comida que no necesita cocción para 3 días','Atún, galletas, frutas secas, barritas, leche en caja'],
  ['Rotación: lo más viejo adelante (primero entra, primero sale)',''],
  ['Abrelatas manual',''],
  ['Comida para mascotas para 14 días',''],
  ['Anafe a garrafa o cartuchos de butano y repuestos','Usalo con ventilación, nunca en un ambiente cerrado'],
  ['Conservadora y botellas congeladas para salvar la heladera en un corte','Heladera cerrada: ~4 h; freezer lleno: ~48 h']],
 'Luz y energía':[
  ['Linternas o lámparas LED y frontales, una por persona','Evitá velas: causan incendios'],
  ['Pilas de repuesto del tamaño correcto',''],
  ['Power banks cargados (1 por persona)','Recargalos cada 3 meses'],
  ['Radio a pilas o a manivela','Las radios AM llegan cuando no hay internet'],
  ['Cargador de auto para el celular',''],
  ['Si hay generador: solo al aire libre, lejos de ventanas','El monóxido mata sin aviso'],
  ['Detector de monóxido de carbono','Clave en invierno con estufas y calefones'],
  ['Matafuego ABC cargado y vigente','']],
 'Salud':[
  ['Un mes de medicación crónica de reserva','Pedí la receta con anticipación'],
  ['Botiquín: gasas, vendas, cinta, antiséptico, guantes, tijera, termómetro',''],
  ['Sales de rehidratación oral','Contra diarrea y golpes de calor'],
  ['Paracetamol (ante sospecha de dengue, no aspirina ni ibuprofeno)',''],
  ['Repelente con DEET o icaridina y mosquiteros en ventanas',''],
  ['Descacharrado semanal: vaciar todo recipiente con agua','Floreros, tapitas, cubiertas, canaletas'],
  ['Barbijos N95 para humo de incendios',''],
  ['Vacunas al día (tétanos, sarampión) y consultar por la de dengue','Qdenga: dos dosis separadas por 3 meses, aprobada por ANMAT desde los 4 años. La Nación la aplica gratis a personas de 15 a 39 años de departamentos priorizados, y Córdoba suma grupos propios; para el resto se compra en farmacias. Preguntá a tu médica o médico'],
  ['Curso gratuito de RCP y primeros auxilios','La Municipalidad los dicta gratis en 2026 (21.774 personas capacitadas en 2025), en centros vecinales, escuelas y en Av. Pueyrredón 1154']],
 'Papeles y red':[
  ['Efectivo en billetes chicos para una semana','Si se cae el sistema, sin efectivo no comprás'],
  ['Lista de lo que podés ofrecer a la red (saberes, herramientas, tiempo)',''],
  ['Copias de DNI, escrituras, títulos, recetas y pólizas en bolsa hermética',''],
  ['Copias digitales en la nube y en un pendrive',''],
  ['Contactos de la feria de canje, el banco de tiempo o la compra comunitaria del barrio',''],
  ['Fondo solidario de la vecindad o ronda de ahorro para imprevistos',''],
  ['Trama de la vecindad revisada este mes','Ver sección Entramado'],
  ['Pasaportes vigentes','']],
 'Comunicación':[
  ['Lista de teléfonos en papel (familia, médico, trabajo, escuela)',''],
  ['Punto de encuentro acordado a 2–3 cuadras de casa',''],
  ['Contacto de otra ciudad a quien todos avisan','Si la red local se satura, a veces llamar afuera funciona'],
  ['Grupo de la vecindad (edificio, complejo, manzana o barrio)',''],
  ['Saber dónde está la radio y qué emisora escuchar','Cadena 3: AM 700'],
  ['Alertas del SMN activadas en el celular','']],
 'Casa':[
  ['Canaletas y desagües limpios antes del verano',''],
  ['Árboles y ramas cerca de cables o techo podados','Pedilo al municipio si está en la vereda'],
  ['Objetos de valor y papeles fuera del piso si hay riesgo de inundación',''],
  ['Lugar techado para el auto en días de granizo',''],
  ['Puertas y ventanas con buenas cerraduras','El riesgo real es el robo, no el saqueo'],
  ['Matafuego y salida de emergencia libre',''],
  ['En las Sierras: 10 m alrededor de la casa sin pasto seco ni leña','Antes de julio']],
 'Botiquín':[
  ['Gasas estériles, apósitos y vendas de distintos tamaños',''],
  ['Cinta adhesiva hipoalergénica y curitas',''],
  ['Antiséptico (iodopovidona o clorhexidina) y solución fisiológica','La solución fisiológica sirve para lavar heridas y ojos'],
  ['Guantes descartables, tijera, pinza de depilar, termómetro',''],
  ['Paracetamol, antialérgico, antiácido, antidiarreico, sales de rehidratación','Preguntá a tu médica o médico por dosis para niñas y niños'],
  ['Crema para quemaduras y para picaduras',''],
  ['Manta térmica (aluminizada) y venda elástica',''],
  ['Lista de medicación y alergias de cada integrante',''],
  ['Revisar vencimientos cada 6 meses','']],
 'Auto':[
  ['Tanque siempre por encima de la mitad','En crisis o cortes, las estaciones dejan de cargar'],
  ['Agua (2 L por persona) y algo para comer',''],
  ['Cargador de celular, linterna, manta',''],
  ['Botiquín chico, matafuego vigente, balizas',''],
  ['Cables para batería, cuarta o eslinga, rueda de auxilio inflada',''],
  ['Mapa en papel de la provincia','Sin señal, el GPS del celular puede fallar'],
  ['Barbijos N95 si vivís o viajás por las Sierras en invierno','']],
 'Mochila':[
  ['Mochila de evacuación por persona, lista junto a la puerta',''],
  ['Agua para 1 día y comida que no se cocina',''],
  ['Documentos, efectivo, llaves de repuesto',''],
  ['Medicamentos para una semana y recetas',''],
  ['Linterna, radio, power bank, cargador',''],
  ['Ropa de abrigo, impermeable, calzado cerrado',''],
  ['Barbijos, guantes, silbato, cinta, navaja',''],
  ['Cosas para niñas, niños, personas mayores y mascotas (pañales, juguete, correa)','']]
};
const areas=Object.keys(L);/* nuevas áreas: Botiquín, Auto */
let done=store.get('done',{});
let cur=store.get('tab',areas[0]);if(!L[cur])cur=areas[0];
const key=(a,i)=>a+'|'+i;
function drawTabs(){$('#tabs').innerHTML=areas.map(a=>{const n=L[a].filter((x,i)=>done[key(a,i)]).length;return '<button role="tab" aria-selected="'+(a===cur)+'" data-a="'+esc(a)+'">'+esc(a)+' · '+n+'/'+L[a].length+'</button>'}).join('')}
function drawList(){$('#lst').innerHTML=L[cur].map((x,i)=>'<li><label class="chk"><input type="checkbox" data-k="'+esc(key(cur,i))+'"'+(done[key(cur,i)]?' checked':'')+'><span>'+esc(x[0])+'</span></label>'+(x[1]?'<small>'+esc(x[1])+'</small>':'')+'</li>').join('')}
function drawMeter(){let t=0,d=0;$('#bars').innerHTML=areas.map(a=>{const n=L[a].filter((x,i)=>done[key(a,i)]).length;t+=L[a].length;d+=n;const p=Math.round(n/L[a].length*100);return '<div><span>'+esc(a)+'</span><span class="tr"><i style="width:'+p+'%"></i></span><span>'+p+'%</span></div>'}).join('');const p=t?Math.round(d/t*100):0;$('#ringPct').textContent=p+'%';$('#ringArc').setAttribute('stroke-dasharray',(p/100*106.8).toFixed(1)+' 107');$('#ringArc').style.opacity=p?1:0}
function allChk(){drawTabs();drawList();drawMeter()}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cur=b.dataset.a;store.set('tab',cur);allChk()});
$('#lst').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;if(e.target.checked)done[k]=1;else delete done[k];store.set('done',done);drawTabs();drawMeter()});
$('#btnReset').addEventListener('click',()=>{if(!$('#btnReset').dataset.c){$('#btnReset').dataset.c=1;$('#btnReset').textContent='Tocá otra vez para confirmar';return}delete $('#btnReset').dataset.c;$('#btnReset').textContent='Borrar todas las marcas';done={};store.set('done',done);allChk()});
$('#btnCopyList').addEventListener('click',async()=>{const t=areas.map(a=>{const f=L[a].filter((x,i)=>!done[key(a,i)]);return f.length?a.toUpperCase()+'\n'+f.map(x=>'[ ] '+x[0]).join('\n'):''}).filter(Boolean).join('\n\n');try{await navigator.clipboard.writeText(t);$('#copyMsg').textContent='Copiado.'}catch(e){$('#copyMsg').textContent='No se pudo copiar en este navegador.'}});
allChk();

/* Calculadora */
const cin=['cPer','cDias','cMas','cTorre','cHig'];
const cs=store.get('calc',null);if(cs)cin.forEach(id=>{const el=$('#'+id);if(cs[id]!==undefined){if(el.type==='checkbox')el.checked=cs[id];else el.value=cs[id]}});
/* Un número fuera de lugar no se usa en silencio: la cuenta toma el más cercano (o el último bueno, si no hay ninguno) y lo dice debajo. */
const cGood={cPer:4,cMas:1};let cSaid='';
function cNum(id,end){const el=$('#'+id),no=$('#'+id+'N'),lo=+el.min,hi=+el.max,v=el.value.trim(),n=v===''||isNaN(v)?cGood[id]:Math.min(hi,Math.max(lo,Math.round(+v))),ok=v!==''&&+v===n;
 cGood[id]=n;if(!ok)no.textContent='Va de '+lo+' a '+hi+'. Calculamos con '+n+'.';else if(!end)no.textContent='';
 if(end&&!ok)el.value=n;el.setAttribute('aria-invalid',String(!ok&&!end));return n}
function calc(end){
 const p=cNum('cPer',end),d=+$('#cDias').value,m=cNum('cMas',end),hig=$('#cHig').checked,torre=$('#cTorre').checked;
 const st={};cin.forEach(id=>{const el=$('#'+id);st[id]=el.type==='checkbox'?el.checked:id in cGood?String(cGood[id]):el.value});store.set('calc',st);
 const agua=p*d*(3+(hig?1:0))+m*d;
 const items=[
  ['Arroz',p*d*0.2,'kg',4500,1],['Fideos secos',p*d*0.15,'kg',6440,1],['Legumbres secas o en lata',p*d*0.1,'kg',3500,1],
  ['Verduras en lata / puré',p*d*0.3,'kg',3500,1],['Fruta en lata o seca',p*d*0.25,'kg',4000,0],['Leche larga vida',p*d*0.26,'L',1850,1],
  ['Atún, caballa, picadillo',p*d*0.15,'kg',19000,1],['Aceite',p*d*0.036,'L',5400,1],['Yerba (si toman mate)',p*d*0.033,'kg',7900,1]];
 let tot=0;
 $('#cTab').innerHTML='<thead><tr><th>Producto</th><th style="text-align:right">Cantidad</th><th style="text-align:right">Costo aprox.</th></tr></thead><tbody>'+items.map(x=>{const q=x[1];const c=x[3]?q*x[3]:null;if(c)tot+=c;return '<tr><td>'+x[0]+'</td><td class="n">'+(q<10?q.toFixed(1).replace('.',','):fmt(q))+' '+x[2]+'</td><td class="n">'+(c?(x[4]?'':'<span class="note" title="Estimado, sin relevamiento">≈ </span>')+'$'+fmt(c):'<span class="note">estimar</span>')+'</td></tr>'}).join('')+'<tr><td><b>Total aproximado</b></td><td></td><td class="n"><b>$'+fmt(tot)+'</b></td></tr></tbody>';
 const bid=Math.ceil(agua/20);
 const said='<div><small>Agua total</small><span class="big">'+fmt(agua)+' L</span><small>≈ '+bid+' bidones de 20 L</small></div><div><small>Comida total</small><span class="big">'+fmt(p*d*1.45)+' kg</span><small>≈ 1,45 kg por persona por día</small></div>'+(torre?'<div style="grid-column:1/-1"><small>Edificio con bomba</small>En un apagón el tanque se vacía en horas. Guardá el agua en tu departamento, no en la terraza, y tené un balde para el inodoro.</div>':'');
 if(said!==cSaid){cSaid=said;$('#cRes').innerHTML=said}
}
cin.forEach(id=>$('#'+id).addEventListener('input',()=>calc(false)));Object.keys(cGood).forEach(id=>$('#'+id).addEventListener('change',()=>calc(true)));calc(true);

/* Escenarios */
const SC=[
 ['Apagón por calor','Ene–feb, picos de más de 40 °C. El 3/2/2025, un apagón masivo dejó sin luz a cientos de miles de personas en Córdoba.',
  ['Agua guardada (en edificios se corta con la luz)','Power banks y linternas cargados','Botellas congeladas en el freezer','Efectivo a mano'],
  ['Heladera cerrada; abrila lo menos posible','Desenchufá equipos para evitar picos al volver','Hidratate, ropa clara, quedate en la parte más fresca','Nada de generadores ni braseros adentro'],
  ['Revisá alimentos: si estuvieron más de 4 h a más de 5 °C, descartalos','Reclamá a EPEC con el número de la factura']],
 ['Tormenta, granizo, crecida','Dic–mar. El Niño 2026–27 trae tormentas más intensas que lo normal.',
  ['Activá alertas del SMN','Limpiá canaletas y desagües','Auto bajo techo','Papeles y cosas de valor lejos del piso'],
  ['Alejate de ventanas; desenchufá electrodomésticos','No cruces calles o vados anegados: 15 cm de agua corriendo voltean a una persona y 60 cm arrastran un auto','Lejos de cables caídos y árboles'],
  ['Sacá fotos de los daños para el seguro','Llamá al 103 por árboles o cables caídos','Hervir o potabilizar agua si hubo inundación']],
 ['Corte de agua o alerta por algas','Cortes programados de ~12 h en decenas de barrios; el San Roque tiene floraciones en verano.',
  ['Agua guardada para 3 días como mínimo','Lavandina y filtro','Bolsas y aserrín para el inodoro'],
  ['Prioridad: beber y cocinar; higiene con toallitas','Si hay alerta de toxinas, ni el hervor ni el filtro alcanzan: usá agua guardada o envasada'],
  ['Dejá correr el agua unos minutos al volver','Rellená y fechá los bidones']],
 ['Brote de dengue o chikungunya','Mar–abr es el pico. 2023–24 fue récord (~100.000 casos en la provincia).',
  ['Descacharrado semanal en casa y vereda','Mosquiteros y repelente','Consultá por la vacuna'],
  ['Repelente cada pocas horas, sobre todo al amanecer y atardecer','Con fiebre: consultá, tomá paracetamol, mucho líquido. Nada de aspirina ni ibuprofeno'],
  ['Atención a los signos de alarma: dolor abdominal fuerte, vómitos persistentes, sangrado, somnolencia. Ir a la guardia ya']],
 ['Incendio en las Sierras','Jul–oct, pico en septiembre. En 2024 se quemaron 103.000 ha.',
  ['Perímetro limpio de 10 m alrededor de la casa','Mochila de evacuación junto a la puerta','Dos rutas de salida conocidas','Barbijos N95'],
  ['Si te piden evacuar, salí temprano: no esperes a ver el fuego','Avisá al 100 apenas veas humo','Con humo: ventanas cerradas, trapo húmedo en rendijas'],
  ['No vuelvas hasta que lo autoricen','Cuidado con brasas y árboles debilitados']],
 ['Suba fuerte de precios o desabastecimiento','Puede pasar en cualquier momento: el colapso económico y ecológico ya está en curso.',
  ['Compra comunitaria armada y probada','Despensa de 14 días que se rota','Lista de lo que cada casa puede ofrecer a la red'],
  ['No acapares: comprá lo que ibas a usar y compartí lo que sobra','Activá la compra comunitaria y la feria de canje','Cocinen en conjunto: rinde más y gasta menos gas'],
  ['Priorizá alimentos, medicación y lo necesario para cuidar a quien depende de vos','Sumá a la red a quien no tiene con quién compartir']],
 ['Ola de frío y monóxido','Jun–ago. El monóxido de braseros, estufas y calefones mal ventilados mata cada invierno.',
  ['Service de estufas y calefones','Detector de monóxido','Leña o garrafa de reserva con ventilación'],
  ['Siempre una ventana entreabierta con estufa encendida','Nunca dormir con brasero o estufa sin salida al exterior','Dolor de cabeza, mareo o náuseas: salir ya al aire libre y llamar al 107'],
  ['Revisá que la llama sea azul; amarilla indica mala combustión']],
 ['Pérdida de trabajo o de ingresos','Gran Córdoba tiene 10,5% de desempleo y 45% de informalidad (INDEC, datos publicados en septiembre de 2026): le puede pasar a cualquiera, y la red es lo que más sostiene.',
  ['Una lista de lo que sabés hacer y podés ofrecer','Contactos del banco de tiempo, la feria de canje y la compra comunitaria','Lista de gastos que se pueden cortar ya'],
  ['Pedí la liquidación final por escrito y consultá tus derechos (indemnización, seguro de desempleo)','Primero cubrí comida, techo, servicios y medicación; renegociá deudas antes de atrasarte','Contalo en tu grupo: pedir ayuda a tiempo es parte de la organización'],
  ['Ofrecé tu tiempo en el banco de tiempo: lo que sabés hacer tiene valor aunque hoy nadie te lo pague en pesos','Cooperativas de trabajo, ferias y oficios útiles (reparaciones, cuidados, comida, energía) son una salida colectiva','Anotate en capacitaciones gratuitas de la provincia y la UNC']]
];
$('#scen').innerHTML=SC.map(s=>'<details class="panel fd"><summary><h3>'+s[0]+'</h3><p class="note">'+s[1]+'</p><span class="mas">Antes, durante y después</span></summary><span class="tag">Antes</span><ul>'+s[2].map(x=>'<li>'+x+'</li>').join('')+'</ul><span class="tag">Durante</span><ul>'+s[3].map(x=>'<li>'+x+'</li>').join('')+'</ul><span class="tag">Después</span><ul>'+s[4].map(x=>'<li>'+x+'</li>').join('')+'</ul></details>').join('');

/* Emergencia ahora */
let sosI=0;
function sosDraw(){const had=$('#sosTabs').contains(document.activeElement);$('#sosTabs').innerHTML=SC.map((s,i)=>'<button type="button" role="tab" id="sosT'+i+'" aria-controls="sosP" tabindex="'+(i===sosI?0:-1)+'" aria-selected="'+(i===sosI)+'" data-i="'+i+'">'+s[0]+'</button>').join('');$('#sosP').setAttribute('aria-labelledby','sosT'+sosI);if(had)$('#sosT'+sosI).focus({preventScroll:true});$('#sosL').innerHTML=SC[sosI][3].map(x=>'<li>'+x+'</li>').join('')}
$('#sosTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sosI=+b.dataset.i;sosDraw()});
window.addEventListener('beforeprint',()=>document.querySelectorAll('details').forEach(d=>d.open=true));

/* Nuevas economías */
const NEC=['Comida','Agua','Energía y calor','Cuidado (niñas y niños, mayores, salud)','Arreglos y herramientas','Saberes y aprendizaje'];
const FU=[['casa','Lo produzco o lo hago en casa'],['red','Intercambio, trueque o banco de tiempo'],['comun','Compartido: huerta, depósito, compra comunitaria'],['local','Lo compro en comercios del barrio, ferias o a productoras y productores'],['merc','Lo compro en grandes cadenas o traído de lejos']];
let ef=store.get('eco',{});
$('#ecoF').innerHTML=NEC.map((n,i)=>'<fieldset class="ecof"><legend>'+n+'</legend>'+FU.map(f=>'<label class="chk"><input type="checkbox" data-n="'+i+'" data-f="'+f[0]+'"'+((ef[i]||[]).includes(f[0])?' checked':'')+'> '+f[1]+'</label>').join('')+'</fieldset>').join('');
const ETIP={casa:['Producir algo propio','Una huerta en macetas o en el patio, conservas de estación y reparar en vez de tirar.','#cap-25'],red:['Sumarte a una red de intercambio','Un banco de tiempo o una feria de canje en la vecindad convierten lo que sabés hacer en lo que necesitás.','#plata'],comun:['Compartir lo que no hace falta tener de a uno','Herramientas, compras al por mayor, una huerta o un depósito comunitario.','#cap-28'],local:['Comprar cerca','Productoras y productores del cinturón verde, ferias agroecológicas, paseos populares, almacenes y cooperativas del barrio.','#senales'],merc:['Bajar la dependencia de las cadenas largas','Las grandes cadenas y los productos traídos de lejos son lo primero que se encarece o falta cuando se corta el abastecimiento.','#plata']};
function eco(){ef={};document.querySelectorAll('#ecoF input:checked').forEach(c=>{(ef[c.dataset.n]=ef[c.dataset.n]||[]).push(c.dataset.f)});store.set('eco',ef);
 const cnt={};FU.forEach(f=>cnt[f[0]]=0);let tot=0,solo=[];NEC.forEach((n,i)=>{const a=ef[i]||[];a.forEach(x=>{cnt[x]++;tot++});if(a.length===1&&a[0]==='merc')solo.push(n)});
 $('#ecoBars').innerHTML=FU.map(f=>{const p=tot?Math.round(cnt[f[0]]*100/tot):0;return '<div><span>'+({casa:'En casa',red:'Intercambio',comun:'Compartido',local:'Comercio cercano',merc:'Cadenas y lejos'})[f[0]]+'</span><span class="tr"><i style="width:'+p+'%"></i></span><span>'+p+'%</span></div>'}).join('');
 const miss=FU.filter(f=>f[0]!=='merc'&&!cnt[f[0]]).map(f=>f[0]);
 let h='';if(!tot)h='<p class="note">Marcá al menos una fuente por necesidad.</p>';else{
  const div=NEC.filter((n,i)=>(ef[i]||[]).length>=2).length;h+='<p><b>'+div+' de '+NEC.length+'</b> necesidades tienen dos fuentes o más.</p>';
  if(solo.length)h+='<div class="callout">Dependés solo de grandes cadenas o de productos traídos de lejos para: <b>'+solo.join(', ')+'</b>. Es lo primero que conviene sumar a otra fuente.</div>';
  h+=miss.slice(0,3).map(k=>'<p><b>'+ETIP[k][0]+'.</b> '+ETIP[k][1]+' <a href="'+ETIP[k][2]+'">Ver más</a></p>').join('')}
 $('#ecoTips').innerHTML=h}
$('#ecoF').addEventListener('change',eco);eco();
const EL=[
 ['Contexto global','El punto de partida del recorrido: la crisis climática, de biodiversidad y de desigualdad no es un problema futuro sino el marco en el que ya vivimos. En PINE 2022 dio esta clase Flavia Broffoni.','Mirar los riesgos del año de tu zona y organizar la vecindad antes de que hagan falta. <a href="#colapso">Ver por qué</a>'],
 ['Economía de la dona','Propuesta por la economista Kate Raworth: un piso social (que a nadie le falte lo básico) y un techo ecológico (no pasarse de lo que el planeta sostiene). La economía sana vive entre los dos.','En la vecindad: asegurar primero agua, comida y abrigo para todas las personas, gastando la menor energía posible.'],
 ['Decrecimiento','Vivir bien con menos: bajar de forma planificada y justa el consumo de materiales y energía en los países y sectores que más consumen, y repartir mejor. Como resumió Gabriela Cabaña en Futuros Posibles, la energía barata nos hizo creer que el crecimiento no tenía límites, pero el planeta dice otra cosa. Mira el "metabolismo" de la economía: cuánta energía y materiales usa frente a los límites del planeta. No es lo mismo que una recesión, que es una caída no buscada.','Menos compras nuevas, más reparar, compartir y tiempo libre para la comunidad.'],
 ['Economía circular','Que los materiales vuelvan a usarse en lugar de ser basura: reparar, reusar, compostar, reciclar.','Taller de reparación mensual, compost barrial, biblioteca de herramientas.'],
 ['Economía local','Economías a escala humana, arraigadas en el lugar donde vivimos: producir primero para las necesidades básicas de la zona y después intercambiar el excedente, para que el trabajo y el dinero circulen en el territorio y dependamos menos de rutas largas.','Nodos de compra a productoras y productores del cinturón verde de Córdoba y ferias agroecológicas.'],
 ['Economía regenerativa','No alcanza con hacer menos daño: la actividad tiene que devolver vida al suelo, al agua y a las relaciones. También propone cambiar la forma de vincularnos: del miedo a la confianza, y del poder sobre otros al poder con otros.','Huerta agroecológica, árboles nativos, cosecha de agua de lluvia.'],
 ['Economía social, solidaria y popular','Cooperativas, mutuales, ferias, emprendimientos y el trabajo de la economía popular, centrados en el trabajo y no en el capital: el objetivo es sostener y mejorar la vida de las personas, no maximizar la ganancia, aunque se compre y se venda en mercados.','Cooperativa de consumo, olla compartida, emprendimientos asociados.'],
 ['Economía feminista','Pone en el centro la sostenibilidad de la vida: los cuidados, casi siempre sin paga y a cargo de mujeres, son la base invisible que sostiene la economía que sí se ve. Pregunta quién cuida, quién decide y cómo se reparte el trabajo de sostener la vida. En la diplomatura de PINE esta clase la dio Mariana Calcagni González.','Repartir los cuidados en la vecindad: rondas para acompañar a personas mayores, cuidado compartido de infancias, y reconocer ese trabajo como un aporte a la comunidad.'],
 ['Economía del bien común','Propuesta de Christian Felber: el dinero y la ganancia son medios, no fines. El éxito de una organización se mide por su aporte a cuatro valores: dignidad humana, solidaridad y justicia, sostenibilidad ambiental, y transparencia y participación democrática. Se evalúa con el Balance del Bien Común, que también pueden usar los municipios.','Que los comercios del barrio cuenten qué aportan a la comunidad, y mesas vecinales que propongan proyectos de bien común al municipio.'],
 ['Empresas B','Empresas que se comprometen a generar impacto social y ambiental además de ganancia, y lo verifican con una certificación y estándares públicos (en la región, a través de Sistema B). La idea es ser las mejores empresas para el mundo, no solo del mundo. Se suma la propiedad con propósito: que el control de una empresa quede en manos de quienes la cuidan a largo plazo y no de dueños ausentes.','Empresas que prestan su local, donan kits o compran a proveedores cercanos.'],
 ['Buen vivir y saberes ancestrales','Visiones de los pueblos originarios en las que la economía y la ecología dialogan: reciprocidad, gratitud, complementariedad entre generaciones y géneros, respeto a la naturaleza, trabajo comunitario y equilibrio personal y colectivo. El bienestar es compartido: si yo estoy bien, mi familia y mi comunidad tienen que estar bien. Invita a descolonizar la forma de pensar la economía.','Minga para una huerta o un techo, fiestas compartidas, y aprender de las comunidades originarias de Córdoba escuchándolas a ellas, sin apropiarse de sus saberes.'],
 ['Banca ética, dinero y conciencia','Entidades financieras que reciben ahorros y otorgan créditos con criterios sociales y ambientales, y publican a qué proyectos destinan el dinero. Detrás está una pregunta para cualquiera: ¿qué hace posible el dinero que pasa por nuestras manos? No alcanza con estar de acuerdo con la cabeza y el corazón: el cambio llega cuando se vuelve compromiso en la práctica.','Elegir dónde se guardan y se prestan los fondos de una cooperativa u organización; en el barrio, los fondos rotativos solidarios aplican la misma idea a pequeña escala.']];
$('#ecoL').innerHTML=EL.map(e=>'<details class="soft"><summary>'+e[0]+'</summary><p>'+e[1]+'</p><p class="note"><b>Cómo se practica:</b> '+e[2]+'</p></details>').join('');
const EP=[
 ['Banco de tiempo','La unidad de intercambio es la hora: una hora dada se compensa con una hora recibida, sea cortar el pasto, dar clases o cuidar a alguien. No usa pesos.',['Juntá 10 a 20 personas y una planilla o cuaderno compartido.','Cada persona anota qué ofrece y qué necesita.','Cada intercambio se registra: quién dio, quién recibió, cuántas horas.','Todas las personas empiezan en cero, los saldos no generan interés y conviene que nadie acumule muchas horas: el objetivo es que circulen.','Una reunión por mes para ajustar y conocerse.']],
 ['Feria de canje o trueque','El trueque es intercambio directo de cosas, alimentos o servicios, sin moneda. Si la feria usa vales o créditos propios, ya es un mercado solidario con moneda social.',['Fijen un día y lugar fijo (plaza, centro vecinal, escuela).','Reglas claras: cosas limpias y que funcionen, nada vencido.','Mesa de "lo que sobra" gratis para quien lo necesite.','Si usan vales o créditos (moneda social), emitan pocos, con registro y respaldo acordado en asamblea: en 2001–2002 la red de trueque se desbordó por la sobreemisión de créditos, las falsificaciones y la desconfianza.']],
 ['Compra comunitaria','Juntar pedidos para comprar al por mayor o directo a quien produce.',['Elegí 5 a 10 productos básicos (yerba, harina, aceite, legumbres, verdura).','Una planilla con pedidos y pago por adelantado.','Rotá quién retira y quién reparte.','Separen un pequeño fondo para cubrir a quien no puede pagar ese mes.']],
 ['Ronda de ahorro solidario','Ahorro y crédito rotativo entre personas de confianza: cada mes todas las personas aportan una suma fija y una persona recibe el total. No hay intereses: cada quien recibe lo mismo que aporta en el ciclo. Existe con muchos nombres en América Latina.',['Grupo chico de gente de confianza (5 a 12).','Monto bajo y fijo, y orden decidido por sorteo o necesidad.','Todo anotado y a la vista de todas las personas.','Sirve para comprar en conjunto una cosa grande: un filtro, un tanque, un panel.']],
 ['Biblioteca de herramientas y saberes','Lo que se usa poco no hace falta tenerlo de a uno.',['Inventario de herramientas que cada casa puede prestar (ver el inventario de la vecindad).','Un cuaderno de préstamos con fecha de devolución.','Talleres donde quien sabe enseña: costura, electricidad básica de 12 V, conservas.']],
 ['Cuidados en red','El trabajo de cuidar sostiene todo lo demás y casi siempre es trabajo no remunerado (sin pago) y poco reconocido.',['Turnos compartidos para cuidar niñas y niños, mayores o enfermos.','Contarlo en el banco de tiempo: cuidar también es trabajo.','Revisar que el cuidado no recaiga siempre en las mismas personas.']]];
$('#ecoP').innerHTML='<div class="scen">'+EP.map(e=>'<details class="panel fd"><summary><h3>'+e[0]+'</h3><p>'+e[1]+'</p><span class="mas">Cómo empezar</span></summary><ol>'+e[2].map(x=>'<li>'+x+'</li>').join('')+'</ol></details>').join('')+'</div>';

/* Trama de la vecindad */
const SE=[
 ['agua','Casas del grupo con agua para 3 días (%)',50,[70,40],'Meta: todas','agua para 3 días'],
 ['grupo','Personas activas en el grupo de la vecindad',8,[10,5],'Con 10 o más la red aguanta ausencias','personas activas'],
 ['vuln','Personas vulnerables con alguien asignado (%)',50,[90,50],'Personas mayores, quienes viven sin compañía, electrodependientes','acompañamiento a personas vulnerables'],
 ['inter','Intercambios este mes (trueque, banco de tiempo, préstamos)',5,[10,3],'Si no circula, se seca','intercambios'],
 ['comp','Compras comunitarias en los últimos 3 meses',1,[2,1],'Comprar en conjunto baja costos y arma confianza','compras comunitarias'],
 ['huerta','Huertas activas o en macetas en el grupo',2,[4,1],'Comida cerca y saberes vivos','huertas'],
 ['sim','Meses desde el último simulacro o charla de práctica',6,[6,12],'Idealmente uno por estación','práctica o simulacro']];
let sv=store.get('semR',{});
$('#sem').innerHTML=SE.map(x=>'<div class="panel"><label for="se_'+x[0]+'">'+x[1]+'</label><input type="number" step="any" min="0" id="se_'+x[0]+'" value="'+(sv[x[0]]??x[2])+'"><p class="note" id="sn_'+x[0]+'"></p></div>').join('')+'<div class="panel" id="semTot"></div>';
function sem(){let g=0,r=0;SE.forEach(x=>{const v=+$('#se_'+x[0]).value;sv[x[0]]=$('#se_'+x[0]).value;const inv=x[0]==='sim';const ok=inv?v<=x[3][0]:v>=x[3][0],bad=inv?v>x[3][1]:v<x[3][1];if(ok)g++;if(bad)r++;
  $('#sn_'+x[0]).innerHTML='<span class="dot" style="background:'+(ok?'var(--ok)':bad?'var(--bad)':'var(--warn)')+'"></span>'+x[4]});store.set('semR',sv);
 const L=r>=3?['Trama frágil','Todavía hay pocas conexiones. Elijan una sola cosa para este mes, por ejemplo una charla de vereda o una compra comunitaria.','var(--bad)']:g>=5?['Trama tejida','La red está viva. Sumen a una vecindad cercana y practiquen un simulacro.','var(--ok)']:['Trama en camino','Ya hay una base. Elijan un hilo para reforzar y trabájenlo este mes; el mes que viene, otro.','var(--warn)'];
 const fl=SE.filter(x=>{const v=+$('#se_'+x[0]).value,inv=x[0]==='sim';return inv?v>x[3][0]:v<x[3][0]}).map(x=>x[5]);
 $('#semTot').innerHTML='<h3>Resultado de tu vecindad</h3><p class="big" style="color:'+L[2]+'">'+L[0]+'</p><p class="note">Hilos: '+g+' fuertes · '+(SE.length-g-r)+' a medias · '+r+' flojos</p><p>'+L[1]+'</p>'+(fl.length?'<p><b>Para reforzar:</b> '+fl.join(', ')+'.</p>':'')}
SE.forEach(x=>$('#se_'+x[0]).addEventListener('input',sem));sem();

/* Saber hacer */
const SA=[
 ['Agua segura',['Prioridad: beber y cocinar. Una persona necesita 2,5–3 L por día solo para beber.','Hervir: hervor fuerte y sostenido durante 3 minutos (recomendación del Ministerio de Salud). Dejá enfriar tapado.','Clorar: 2 gotas de lavandina común (sin perfume, sin detergente) por litro de agua clara. Esperá 30 minutos; tiene que quedar un leve olor a cloro. Si el agua está turbia, primero dejala decantar y filtrala con tela.','Filtros: los de 0,1 micras sacan bacterias y parásitos, no virus ni químicos. Combiná filtro + cloro si dudás.','Ni hervir ni filtrar elimina toxinas de algas, pesticidas o arsénico: en esos casos, agua envasada o guardada.','Guardá agua en bidones limpios de uso alimentario, en lugar fresco y oscuro, y rotala cada 6 meses.']],
 ['Saneamiento sin agua corriente',['Si se corta el agua, no tires la cadena: tapa las cloacas.','Inodoro de emergencia: dos bolsas de consorcio en el inodoro o en un balde con tapa; cubrí cada uso con aserrín, tierra seca o piedritas sanitarias; cerrá y sacá la bolsa al llenarse un tercio.','Lavado de manos con jabón después del baño y antes de comer: es lo que más previene diarreas en emergencias.','Una letrina de largo plazo va a más de 30 m de pozos de agua y cursos de agua, y por debajo de ellos en la pendiente.']],
 ['Rehidratación y diarrea',['Usá sales de rehidratación de farmacia si tenés.','Receta casera (OMS): 1 litro de agua segura + 6 cucharaditas rasas de azúcar + ½ cucharadita rasa de sal. Tomar de a sorbos.','Signos de deshidratación grave: no orina, boca muy seca, somnolencia, en bebés la mollera hundida. Ir a la guardia.']],
 ['Primeros auxilios básicos',['Hemorragia: presión directa y firme con gasa o tela limpia, sin soltar, al menos 10 minutos. Si empapa, agregá encima sin sacar lo anterior.','RCP en personas adultas: si no responde y no respira normal, llamá al 107 y comprimí en el centro del pecho, 5–6 cm de profundidad, 100–120 por minuto, sin parar hasta que llegue ayuda.','Quemaduras: agua fresca (no helada) 20 minutos; no pongas manteca, pasta de dientes ni hielo.','Golpe de calor: piel caliente, confusión. Llamá al 107 ya. Mientras tanto, llevá a la persona a la sombra, mojale el cuerpo y abanicala.','Hacé el curso gratuito de RCP de la Municipalidad: la práctica con muñeco cambia todo.']],
 ['Comida sin heladera ni luz',['Heladera cerrada mantiene el frío ~4 horas; un freezer lleno ~48 horas, medio lleno ~24.','Comé primero lo de la heladera, después lo del freezer, y al final la despensa.','Cocinar con poco combustible: poné en remojo legumbres y arroz. Hervir el arroz 5 minutos, y las legumbres 10 minutos con hervor fuerte (los porotos poco cocidos dan vómitos), y terminar la cocción tapado en una caja aislada con mantas ("cocina de retención").','Conservar: secado al sol de tomates y frutas; salado de carne; escabeche con vinagre. Las conservas caseras en frasco mal hechas pueden causar botulismo: seguí recetas probadas con acidez y tiempos de baño María exactos.']],
 ['Huerta en Córdoba',['Primavera (septiembre a noviembre): tomate, zapallo, zapallito, maíz, poroto, pimiento, albahaca.','Otoño (marzo a mayo): acelga, lechuga, espinaca, habas, arvejas, ajo, cebolla, remolacha, zanahoria.','Lo que más rinde en poco espacio: acelga, zapallito, tomate cherry, aromáticas.','Guardá semillas de las plantas más sanas; el INTA tiene una guía gratuita de semillas para huertas familiares.','La Feria Agroecológica de Ciudad Universitaria (sábados a la mañana) es un buen lugar para conseguir plantines y aprender.']],
 ['Energía de respaldo',['Un celular necesita 10–15 Wh por día; un power bank de 20.000 mAh carga 3–4 veces un teléfono.','Una heladera consume ~1–1,5 kWh por día: hace falta una estación de energía grande o un generador.','Generador: siempre afuera, a más de 6 m de puertas y ventanas, nunca en garaje ni balcón cerrado. Combustible guardado en bidón aprobado, en poca cantidad.','Solar en el techo: Córdoba permite inyectar a la red (Ley 10.604). Ojo: un equipo conectado a red se apaga en un corte salvo que tenga baterías y modo isla; preguntalo a la persona instaladora.']],
 ['Calor y frío en casa sin energía',['Calor: cerrá persianas y cortinas de día y ventilá de noche; paños húmedos en nuca y muñecas; una sábana mojada frente a una ventana con corriente baja la temperatura del ambiente.','El cuarto más fresco es el de abajo y del lado sur. En departamentos altos, de día puede ser mejor salir a un lugar con sombra o climatizado.','Frío: juntá a la familia en un solo ambiente chico; tapá rendijas pero dejá una ventilación si hay cualquier llama; capas de ropa, gorro y bolsa de dormir; botellas con agua caliente envueltas en toalla.','Nunca uses el horno o las hornallas para calefaccionar: consumen oxígeno y generan monóxido.']],
 ['Cocinar sin gas ni electricidad',['Anafe de camping (cartucho o garrafa chica): siempre con ventilación y lejos de cortinas.','Fuego al aire libre: en un lugar despejado, rodeado de piedras, con un balde de agua al lado; nunca en días de alerta de incendio en las Sierras.','Para ahorrar combustible: remojo previo, olla con tapa, cortar en trozos chicos y terminar la cocción en una caja aislada.','Cocina solar casera: una caja con interior de papel aluminio, tapa de vidrio y olla negra llega a 90–120 °C al mediodía de verano; sirve para arroz, guisos y legumbres remojadas. Las legumbres, antes, tienen que hervir fuerte 10 minutos en el fuego.']],
 ['Herramientas y reparaciones básicas',['Caja mínima: martillo, destornilladores, pinza, llave francesa, cinta aisladora, cinta de embalar, precintos, alambre, sierra de mano, linterna frontal.','Aprendé a cortar la luz desde la térmica, el agua desde la llave de paso y el gas desde la llave de la garrafa o del medidor.','Para tapar un vidrio roto o una gotera: nylon grueso, cinta de embalar y listones.','"Córdoba Repara en tu Barrio" enseña a arreglar objetos en la Feria Agroecológica: aprender a reparar es preparación.']],
 ['Comunicación sin internet',['Las radios AM llegan lejos y funcionan con pilas. Cadena 3 transmite en AM 700 desde Córdoba; anotá también la radio de tu localidad.','En emergencias, mandá mensajes de texto cortos en vez de llamar: saturan menos la red.','Acordá un contacto de otra provincia al que todas las personas le avisan que están bien.','Radioaficionados: hay repetidoras en Córdoba y el Radio Club Córdoba da cursos para la licencia.']],
 ['Seguridad y comunidad',['En Córdoba el riesgo real es el robo y el hurto, no la violencia extrema: buenas cerraduras, discreción con lo que guardás.','No cuentes cuánta comida, efectivo o equipos tenés.','La gente mejor conectada con sus vecinas y vecinos es la que mejor sale de los desastres. Conocé a tus vecinas y vecinos, sobre todo a quienes viven sin compañía o dependen de equipos médicos.','En 2001 los clubes de trueque y las huertas comunitarias sostuvieron a muchas familias: participar hoy de una feria o un centro vecinal es preparación.']]
];
$('#saberL').innerHTML=SA.map((s,i)=>'<details><summary>'+s[0]+'</summary><ul>'+s[1].map(x=>'<li>'+x+'</li>').join('')+'</ul></details>').join('');

/* 12 meses */
const WK=[
 ['Agua para 3 días','Llenar y fechar bidones: 36 L para 4 personas. Comprar lavandina sin perfume. Anotar los teléfonos útiles en la heladera.',15000],
 ['Luz sin red','Linterna o lámpara LED por persona, pilas, power banks y una radio a pilas. Enero y febrero traen calor extremo y cortes.',90000],
 ['Mosquitos fuera','Mosquiteros en ventanas, descacharrado semanal y repelente para todas las personas, antes del pico de dengue de marzo y abril.',40000],
 ['Plan familiar','Con la vuelta a la rutina, completar el plan de esta página con toda la familia y pegarlo en la heladera.',0],
 ['Despensa de 7 días','Arroz, fideos, polenta, legumbres, latas, aceite, yerba, leche larga vida. Se arma de a poco, sumando algo en cada compra.',110000],
 ['Botiquín y medicación','Un mes de medicación crónica, sales de rehidratación, paracetamol, repelente. Antes del frío, revisar vacunas.',60000],
 ['Lo que sabés hacer','Anotar qué podés ofrecer a la red, copias de documentos en bolsa hermética y algo de efectivo chico por si se cae el sistema de pagos. En las Sierras, mochila de evacuación y perímetro limpio antes de julio.',0],
 ['Vecinas, vecinos y RCP','Una charla de vereda o un grupo del edificio o la vecindad; anotarse al curso gratuito de RCP de Defensa Civil.',0],
 ['Red de intercambio','Sumarte o armar un banco de tiempo, una feria de canje o una compra comunitaria en la vecindad.',0],
 ['Despensa a 14 días y agua a 7','Duplicar la despensa y llegar a ~84 L de agua, mejor si se compra en conjunto.',120000],
 ['Casa lista para tormentas','Antes de la temporada de lluvias: limpiar canaletas, podar ramas, revisar el techo y subir papeles y objetos de valor.',0],
 ['Filtro, anafe y simulacro','Filtro de agua, anafe con cartuchos y un "apagón de prueba" de una tarde para ver qué falta. Después, a celebrar el año.',90000]];
const MES=['Diciembre','Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre'];
/* migración: el plan de 12 semanas guardaba 'wk'; cada semana vieja pasa a su mes */
const WK_OLD=[0,3,7,5,2,4,1,10,9,8,6,11];
let wd=store.get('mes',null);
if(!wd){wd={};const ow=store.get('wk',{});WK_OLD.forEach((o,m)=>{if(ow[o])wd[m]=1});store.set('mes',wd)}
const nowM=(()=>{const d=new Date(),k=(d.getFullYear()-2026)*12+d.getMonth()-11;return k>=0&&k<12?k:-1})();
$('#wk').innerHTML=WK.map((w,i)=>'<label'+(i===nowM?' class="now"':'')+'><input type="checkbox" data-i="'+i+'"'+(wd[i]?' checked':'')+'><span class="w">'+MES[i]+(i===nowM?' · este mes':'')+(w[2]?' · ~$'+fmt(w[2]):' · gratis')+'</span><b>'+w[0]+'</b><small>'+w[1]+'</small></label>').join('');
function wkTot(){const t=WK.reduce((a,w)=>a+w[2],0),d=WK.reduce((a,w,i)=>a+(wd[i]?w[2]:0),0),n=Object.keys(wd).length;$('#wkTot').textContent='Hechos '+n+' de 12 pasos · Gasto total estimado en el año $'+fmt(t)+' (unos $'+fmt(Math.round(t/12/1000)*1000)+' por mes), ya cubierto $'+fmt(d)+' (se puede bajar mucho comprando en conjunto). Los montos de equipos son estimaciones: verificá precios.'}
$('#wk').addEventListener('change',e=>{const i=e.target.dataset.i;if(i===undefined)return;if(e.target.checked)wd[i]=1;else delete wd[i];store.set('mes',wd);wkTot()});wkTot();


/* Conversar y decidir */
const CV=[
 ['empezar','Empezar un grupo','Para el primer encuentro de una vecindad, o para volver a juntarse después de una tormenta.',[
  ['Primera reunión en 90 minutos','90 min · de 6 a 40 personas','Una receta probada: conocerse, elegir una primera acción y volver a encontrarse.',['Bienvenida (5 min): propósito, duración y dos acuerdos: hablar de a una persona y cuidar el tiempo.','Ronda de apertura (10 min): nombre, casa y "¿qué te trajo hoy?".','Conversaciones relámpago (15 min): de a pares, "¿qué te preocupa cuando hay un corte?" y "¿qué sabés hacer que podría servir?".','1-2-4-Todas (15 min): "¿qué podríamos hacer en el próximo mes para estar mejor si se corta la luz o el agua?".','Elegir (10 min): tres puntos por persona y cinco dedos para la idea con más puntos.','Primer paso (15 min): qué, quién y para cuándo.','Contactos (5 min) y ronda de cierre (10 min): "¿con qué te vas?" y fecha del próximo encuentro.','Dentro de las 48 horas: una página con lo decidido para todo el grupo.']],
  ['Conversaciones relámpago','15 a 20 min','Conocerse rápido y descubrir qué sabe y qué tiene cada persona.',['Todas las personas de pie, buscan a alguien que no conocen.','Dos o tres minutos por par con una pregunta; después cambian de par.','Dos o tres rondas, con una pregunta distinta cada vez.','Al final, alguna persona cuenta algo que la sorprendió.']]],'Antes de empezar, repartan los roles: quien facilita, quien cuida el tiempo y quien cosecha. Con eso, la reunión no depende de una sola persona.'],
 ['voz','Que hable todo el grupo','Cuando hablan siempre las mismas voces o la gente se va callando.',[
  ['Ronda con objeto de palabra','20 a 60 min · cualquier tamaño','Habla solo quien tiene el objeto; se puede pasar sin hablar.',['Sillas en ronda y un objeto (una piedra, el mate).','Tres acuerdos: hablar con intención, escuchar con atención, cuidar al grupo.','Vuelta corta de apertura: "¿cómo llegás hoy?".','Una o dos vueltas con la pregunta central y una de cierre.']],
  ['1-2-4-Todas','12 a 15 min · de 4 a 100 personas','Todas las personas piensan y aportan en poco tiempo.',['1 minuto en silencio, cada persona anota.','2 minutos de a pares.','4 minutos de a cuatro: elijan la idea que más resuena.','5 minutos: cada grupo comparte una sola idea.']]]],
 ['decidir','Decidir algo','Cuando hay que elegir un camino y nadie quiere quedar afuera.',[
  ['Medir el acuerdo con los cinco dedos','2 a 5 min','Saber cuánto apoyo hay antes de decidir.',['Leé la propuesta en una frase.','Todas las manos a la vez: de 5 dedos ("me encanta") a puño ("lo bloqueo").','Con 3 o más dedos, se avanza.','Con 1 o 2, se pregunta qué haría falta y se mejora la propuesta.']],
  ['Decidir por consentimiento','15 a 40 min','Consentir es no tener una objeción, no que te encante.',['Presentar la propuesta.','Ronda de preguntas para entender.','Ronda de reacciones breves, sin debate.','Ronda de consentimiento: "consiento" u "objeto", y se integran las objeciones.','Anotar la decisión con fecha de revisión.']]]],
 ['conflicto','Atravesar un conflicto','Cuando hay enojo, un reclamo o alguien hizo un daño.',[
  ['Comunicación no violenta','10 min para preparar','Decir algo difícil sin atacar.',['Observación: lo que pasó, sin juicios.','Sentimiento: qué sentís.','Necesidad: qué necesitás.','Pedido: algo concreto y posible.']],
  ['Círculo restaurativo','1 a 3 horas, con facilitación externa','Reparar la relación en lugar de castigar.',['Precírculo: hablar aparte con cada persona; nadie participa obligada.','Comprensión mutua: escuchar y repetir lo entendido.','Responsabilidad: qué buscaba cada persona.','Acuerdos para reparar, y un encuentro de seguimiento.']]],'No se usa ante violencias de género, abuso o riesgo para la vida: 144 y 911.'],
 ['aprender','Aprender de lo vivido','Después de un corte, una tormenta, una feria o un simulacro.',[
  ['Qué pasó, ¿y qué?, ¿y ahora qué?','30 a 45 min','Aprender sin buscar culpables.',['Qué pasó: solo hechos.','¿Y qué?: qué significa, qué nos sorprendió.','¿Y ahora qué?: acciones con persona y fecha.']],
  ['Indagación apreciativa','1 a 3 horas','Empezar por lo que ya funciona.',['Contar en parejas una vez en que el barrio se cuidó bien.','Soñar el barrio en cinco años.','Diseñar cómo queremos funcionar.','Elegir una acción para empezar.']]]],
 ['escuchar','Escuchar mejor','Cuando la gente siente que no la escuchan, o cuando alguien está enojado o angustiado.',[
  ['Escucha empática','10 a 30 min','Recibir sin defenderse ni dar consejos.',['Dejá que la persona hable sin interrumpir.','Adiviná en voz alta lo que siente y necesita: "¿Estás preocupada porque necesitás saber que tu mamá va a tener luz?".','Si no acertaste, la persona te corrige y se siente más escuchada.','Recién cuando notes alivio, preguntá si quiere ideas o ayuda.']],
  ['Escuchado, visto y respetado','35 min · tríos','Practicar escuchar sin aconsejar ni comparar.',['En tríos, una persona cuenta una vez en que no se sintió escuchada (5 min).','Las otras dos solo escuchan, sin consejos ni historias propias.','Rotan hasta que hablan las tres.','En ronda: ¿qué nos costó?, ¿qué cambiaría en el barrio si escucháramos así?']],
  ['Preguntas limpias','5 a 15 min','Ayudar a pensar usando solo las palabras de la otra persona.',['Escuchá las palabras exactas que usa.','Preguntá con ellas: "¿Y qué tipo de confianza es esa confianza?".','"¿Y hay algo más sobre eso?"','"¿Y qué te gustaría que pase?"']]]],
 ['destrabar','Destrabar y pasar al hacer','Cuando el grupo está cansado, estancado o paralizado por lo grande del problema.',[
  ['Troika de consulta','30 min · grupos de 3','Una persona trae un problema y otras dos la asesoran.',['Contar el problema (2 min).','Preguntas para entender (2 min).','Quien consulta se da vuelta y escucha cómo conversan sobre su problema (5 min).','Vuelve y cuenta qué le sirvió.']],
  ['TRIZ','35 min','Descubrir qué dejar de hacer, con humor.',['"¿Qué haríamos para que salga todo mal?"','"¿Qué de esto ya hacemos?"','"¿Qué vamos a dejar de hacer, y cuál es el primer paso?"']],
  ['Soluciones del 15 %','15 a 20 min','Lo que está en tus manos hoy, sin permiso ni dinero.',['Cada persona anota qué puede hacer ya.','En grupos chicos, preguntas para hacerlo más concreto.','Cada persona elige una acción con fecha.']]]],
 ['mensajeria','En el grupo de mensajería','Cuando el grupo de WhatsApp, Telegram o Signal se llena de mensajes, cadenas o peleas.',[
  ['Acuerdos del grupo','15 min para acordarlos','Que el grupo sirva para avisar y coordinar.',['Un propósito en una frase, fijado arriba.','Acuerdos básicos fijados: temas de la vecindad, sin ventas ni cadenas, datos de salud por privado, verificar antes de reenviar.','Dos personas que administran, y si son muchas personas, dos grupos: avisos y charla.','Si una discusión pasa de tres o cuatro mensajes cruzados, se sigue en persona.']],
  ['Decidir por mensaje','1 a 3 días','Decidir sin tomar el silencio como acuerdo.',['Un único mensaje con la propuesta, en pocas líneas.','Un plazo claro: "respondan hasta el jueves a las 20".','Cada persona responde "consiento" u "objeto, porque…", o con un número del 1 al 5.','Antes de cerrar, escribir por privado a quienes no suelen contestar.','Para elegir entre opciones (un día, un horario), usar la encuesta del grupo.']]],'En una emergencia, el grupo de avisos es para avisos útiles: dónde hay agua, quién necesita ayuda. Nada de audios largos ni rumores. Si es urgente, primero el 911.'],
 ['muchas','Juntar a mucha gente','Para lanzar una red, juntar organizaciones o planificar un año.',[
  ['Café de conversación (World Café)','1 a 2 horas · 20 a 200 personas','Las ideas viajan de mesa en mesa.',['Mesas de 4 o 5 con mantel de papel.','Tres rondas de 20 minutos; una persona anfitriona se queda y el resto cambia de mesa.','Cosecha general: un patrón por mesa.']],
  ['Espacio Abierto (Open Space)','medio día o un día','El grupo arma su propia agenda.',['Gran ronda y una pregunta convocante.','Quien quiere propone un tema y lo pega en la pared.','Ley de los dos pies: si no aprendés ni aportás, cambiás de grupo.','Cada grupo deja un registro.']]]],
 ['roles','Repartir roles y organizarse','Cuando el grupo crece o todo depende de pocas personas.',[
  ['Elegir roles sin candidaturas','30 a 45 min por rol','Se elige por lo que el rol necesita, no por popularidad.',['Describir el rol, sus cualidades y su plazo.','Nominación en papel: cada persona propone a alguien.','Ronda de razones y ronda para cambiar la nominación.','Propuesta y ronda de consentimiento; la persona propuesta habla al final.']],
  ['Cinco roles en cada encuentro','5 min al empezar','Repartir el poder y el cansancio, y rotar los roles cada vez.',['Facilitación: propone la forma, da la palabra y no impone su opinión.','Tiempo: avisa con una seña cuando faltan cinco minutos.','Cosecha: anota decisiones, tareas y temas abiertos.','Cuidado del grupo: mira quién no habló o quién se siente mal.','Bienvenida: recibe a quien llega tarde y le cuenta en qué están.']],
  ['Tablero de tareas y retrospectiva','15 min por semana · 30 min por mes','Ver qué se está haciendo y aprender de cómo trabajamos.',['Un afiche con tres columnas: por hacer, haciendo, hecho.','Cada tarea en un papel, con persona y fecha.','Pocas tareas en "haciendo" a la vez: terminar antes de empezar otra.','Cada mes, una retrospectiva: qué funcionó, qué no y qué mejora probamos.']],
  ['Círculos con doble vínculo','varias reuniones','Repartir el poder en grupos chicos conectados.',['Objetivo común en una frase.','Un círculo por tema, con su objetivo y su dominio.','Un círculo general para lo que afecta a todo el barrio.','Cada círculo se conecta por dos personas: quien coordina y quien representa.']]]]];
const cvT=$('#cvT'),cvP=$('#cvP');
if(cvT){let cvSel=store.get('cvSel','empezar');if(!CV.some(c=>c[0]===cvSel))cvSel='empezar';
 cvT.innerHTML=CV.map(c=>'<button role="tab" data-k="'+c[0]+'" aria-selected="false">'+c[1]+'</button>').join('');
 const cvShow=k=>{cvSel=k;store.set('cvSel',k);const c=CV.find(x=>x[0]===k);
  cvT.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k?'true':'false'));
  cvP.innerHTML='<p class="why">'+c[2]+'</p>'+c[3].map(m=>'<div class="panel"><h4>'+m[0]+'</h4><p class="meta">'+m[1]+'</p><p>'+m[2]+'</p><ol>'+m[3].map(x=>'<li>'+x+'</li>').join('')+'</ol></div>').join('')+(c[4]?'<p class="callout">'+c[4]+'</p>':'')+'<p class="note">Cada forma tiene su ficha completa, con errores comunes y qué hacer si algo sale mal, en el <a href="#cap-00">capítulo inicial</a>.</p>';};
 cvT.addEventListener('click',e=>{const b=e.target.closest('button');if(b)cvShow(b.dataset.k)});
 cvShow(cvSel);}
/* Cuidados especiales */
const ES=[
 ['Personas electrodependientes',['Inscribite en el Registro de Electrodependientes (RECS) por Trámites a Distancia: "Inscribite en el RECS". La Ley 27.351 da servicio eléctrico gratuito y derecho a una fuente alternativa de energía: pedila a EPEC o a tu cooperativa.','Tené batería de respaldo para el equipo (concentrador de oxígeno, respirador, bomba) y un plan con la médica o el médico sobre qué hacer si el corte dura más que la batería.','Consultas: Ministerio de Salud 0800 222 1002 opción 5; Secretaría de Energía 0800 222 0676.','Avisale a tus vecinas y vecinos: en Japón 2011, las vecinas y los vecinos consiguieron un generador para un hombre con respirador antes de que llegara ayuda.']],
 ['Bebés, niñas y niños',['Leche de fórmula, pañales y toallitas para 14 días; agua segura para preparar mamaderas (hervida, nunca solo filtrada).','Un juguete o libro conocido en la mochila: baja el estrés.','Explicales el punto de encuentro y hacé un simulacro como juego.','Pulsera o papel en la mochila con nombre y teléfono de una persona adulta.']],
 ['Personas mayores',['Lista escrita de medicamentos, dosis y alergias, guardada con los documentos.','Anteojos, audífonos y pilas de repuesto; bastón o andador a mano.','En olas de calor: llamalos o visitalos dos veces por día; son los primeros en sufrir golpe de calor.','Si viven sin compañía, que una persona del barrio tenga una llave y tu teléfono.']],
 ['Personas con discapacidad',['Pensá cómo evacuar si no funciona el ascensor; acordalo con vecinas y vecinos del edificio.','Baterías de repuesto para sillas eléctricas y equipos de comunicación.','Indicaciones escritas para quien tenga que ayudar.']],
 ['Mascotas',['Alimento y agua para 14 días (1 L por día para un perro mediano).','Correa, transportadora, chapita con teléfono y vacunas al día (libreta en la bolsa de documentos).','Durante tormentas y pirotecnia, un lugar cerrado y tranquilo: muchas se escapan.','Si evacuás, llevalas: no las dejes atadas.']],
 ['Embarazadas',['Llevá la libreta de control prenatal en la mochila.','Repelente apto y mosquiteros: el dengue en el embarazo es de riesgo.','Ante sangrado, contracciones o pérdida de líquido en una emergencia, llamá al 107.']]];
$('#espL').innerHTML=ES.map(s=>'<div class="panel"><h3>'+s[0]+'</h3><ul>'+s[1].map(x=>'<li>'+x+'</li>').join('')+'</ul></div>').join('');

/* Inventario de la vecindad */
let inv=store.get('inv',[{n:'',s:'',t:'',x:''},{n:'',s:'',t:'',x:''},{n:'',s:'',t:'',x:''}]);
const IC=[['n','Persona / depto'],['s','Sabe (oficio, salud, idioma…)'],['t','Tiene (herramientas, generador, auto…)'],['x','Necesita (vive sin compañía, medicación…)']];
function invDraw(){$('#invT').innerHTML='<thead><tr>'+IC.map(c=>'<th>'+c[1]+'</th>').join('')+'<th></th></tr></thead><tbody>'+inv.map((r,i)=>'<tr>'+IC.map(c=>'<td><input type="text" aria-label="'+c[1]+'" data-r="'+i+'" data-c="'+c[0]+'" value="'+esc(r[c[0]]||'')+'"></td>').join('')+'<td><button data-del="'+i+'" aria-label="Quitar fila">Quitar</button></td></tr>').join('')+'</tbody>'}
$('#invT').addEventListener('input',e=>{const t=e.target;if(t.dataset.r===undefined)return;inv[+t.dataset.r][t.dataset.c]=t.value;store.set('inv',inv)});
$('#invT').addEventListener('click',e=>{const d=e.target.dataset.del;if(d===undefined)return;inv.splice(+d,1);if(!inv.length)inv.push({n:'',s:'',t:'',x:''});store.set('inv',inv);invDraw()});
$('#invAdd').addEventListener('click',()=>{inv.push({n:'',s:'',t:'',x:''});store.set('inv',inv);invDraw()});
$('#invCopy').addEventListener('click',async()=>{const t='INVENTARIO DE LA VECINDAD\n\n'+inv.filter(r=>r.n||r.s||r.t||r.x).map(r=>'• '+(r.n||'(sin nombre)')+'\n  Sabe: '+(r.s||'-')+'\n  Tiene: '+(r.t||'-')+'\n  Necesita: '+(r.x||'-')).join('\n\n');try{await navigator.clipboard.writeText(t);$('#invMsg').textContent='Copiado.'}catch(e){$('#invMsg').textContent='No se pudo copiar en este navegador.'}});
invDraw();

/* Biblioteca */
const CH={{library}};
let libC=store.get('libC',null),libF='';
const LFN={es:['esencial','esenciales'],ut:['útil','útiles'],lp:['de largo plazo','de largo plazo']};
function libCount(c,f){return(c.h.match(new RegExp('data-p="[^"]*\\b'+f+'\\b','g'))||[]).length}
function libGrid(){$('#libG').innerHTML=CH.map(c=>{const k=libF?libCount(c,libF):0;if(libF&&!k)return'';return'<button data-c="'+c.n+'" aria-current="'+(c.n===libC)+'"><span class="nn">'+(c.n==='00'?'Capítulo inicial':'Capítulo '+c.n)+(libF?' · '+k+(k===1?' ficha '+LFN[libF][0]:' fichas '+LFN[libF][1]):(c.es?' · '+c.es+' esenciales':''))+'</span><b>'+esc(c.t)+'</b><span title="'+esc(c.d)+'">'+esc(c.d)+'</span></button>'}).join('')}
/* lleva el foco (y la vista) a una ficha del lector, así la tecla Tab sigue desde ahí */
function libGo(s){const b=$('#libMbody'),h=s.querySelector('h3,h4')||s;s.hidden=false;b.scrollTop=s.getBoundingClientRect().top-b.getBoundingClientRect().top+b.scrollTop-12;h.tabIndex=-1;h.focus({preventScroll:true})}
/* en la página en inglés, un capítulo que sigue en castellano lleva su idioma (build.js); lo que agrega la página ahí adentro, no */
function libLang(){const own=$('#libR>div[lang]'),page=document.documentElement.lang;if(!own)return;own.querySelectorAll('.fan').forEach(x=>{x.lang=page});document.querySelectorAll('#libR .toc a').forEach(a=>{a.lang=own.lang})}
function libOpen(n,sec,scroll){const c=CH.find(x=>x.n===n);if(!c)return;libC=n;store.set('libC',n);libGrid();
 $('#libR').innerHTML='<div class="rhead"><h3>'+(c.n==='00'?'Capítulo inicial':c.n)+' · '+esc(c.t)+'</h3><div style="display:flex;gap:6px;flex-wrap:wrap"><button id="rPrev">Anterior</button><button id="rNext">Siguiente</button></div></div>'+c.h;
 const fis=[...document.querySelectorAll('#libR h3.fi')];
 if(fis.length){const toc=document.createElement('nav');toc.className='toc';toc.setAttribute('aria-label','Fichas del capítulo');toc.innerHTML='<b>'+fis.length+' fichas en este capítulo</b><ol>'+fis.map(f=>'<li><a href="#'+f.parentElement.id+'">'+f.innerHTML+'</a></li>').join('')+'</ol>';$('#libR .rhead').after(toc);
  toc.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const s=$('#libR #'+a.getAttribute('href').slice(1));if(s)libGo(s)})}
 if(window.prepFicPaint)window.prepFicPaint($('#libR'),c.n);libFilter();libLang();
 $('#rPrev').onclick=()=>{const i=CH.findIndex(x=>x.n===n);if(i>0){libOpen(CH[i-1].n,null,true);$('#rPrev').focus()}};
 $('#rNext').onclick=()=>{const i=CH.findIndex(x=>x.n===n);if(i<CH.length-1){libOpen(CH[i+1].n,null,true);$('#rNext').focus()}};
 const open=scroll||sec;if(open)libMopen(c,sec&&$('#libR #'+sec));
 const body=$('#libMbody');if(sec){const el=$('#libR #'+sec);if(el){el.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>libGo(el)))}}else if(open)body.scrollTop=0;}
function libMopen(c,at){const m=$('#libM');$('#libMt').textContent=(c.n==='00'?'Capítulo inicial':'Capítulo '+c.n)+' · '+c.t;if(m.hidden){libMy=scrollY;m.hidden=false;document.documentElement.classList.add('libMon');try{history.pushState({libM:1},'')}catch(e){}libMret=document.activeElement;if(!at)setTimeout(()=>$('#libMx').focus({preventScroll:true}),30)}}
let libMret=null,libMy=0;
function libMclose(fromPop){const m=$('#libM');if(m.hidden)return;m.hidden=true;document.documentElement.classList.remove('libMon');const y=libMy,rs=()=>scrollTo({top:y,behavior:'instant'});rs();requestAnimationFrame(rs);setTimeout(rs,60);setTimeout(rs,220);if(!fromPop){try{if(history.state&&history.state.libM)history.back()}catch(e){}}const g=$('#libG button[data-c="'+libC+'"]');(g||libMret)&&(g||libMret).focus({preventScroll:true})}
$('#libMx').addEventListener('click',()=>libMclose());$('#libMc').addEventListener('click',()=>libMclose());$('#libMscrim').addEventListener('click',()=>libMclose());
addEventListener('popstate',()=>{if(!$('#libM').hidden)libMclose(true)});
addEventListener('hashchange',()=>{if(!$('#libM').hidden)libMclose(true)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#libM').hidden&&$('#sos').hidden){e.stopPropagation();libMclose()}},true);
function libFilter(){document.querySelectorAll('#libR .sec').forEach((s,i)=>{s.hidden=!!libF&&!(s.dataset.p||'').split(' ').includes(libF)});document.querySelectorAll('#libR .toc li').forEach(li=>{const a=li.querySelector('a'),t=a&&document.getElementById(a.getAttribute('href').slice(1));li.hidden=!!(t&&t.hidden)});const tb=document.querySelector('#libR .toc b');if(tb){const n=document.querySelectorAll('#libR .toc li:not([hidden])').length;tb.textContent=n+(n===1?' ficha ':' fichas ')+(libF?LFN[libF][n===1?0:1]+' ':'')+'en este capítulo'}}
$('#libG').addEventListener('click',e=>{const b=e.target.closest('button');if(b)libOpen(b.dataset.c,null,true)});
$('#libF').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;libF=b.dataset.f;document.querySelectorAll('#libF button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));libGrid();libFilter()});
const libIdx=[];CH.forEach(c=>{const d=document.createElement('div');d.innerHTML=c.h;d.querySelectorAll('.sec').forEach(s=>{const h=s.querySelector('h3,h4');const own=s.closest('div[lang]');libIdx.push({n:c.n,t:c.t,l:own?own.lang:'',id:s.id,h:h?[...h.childNodes].filter(n=>!(n.classList&&n.classList.contains('pr'))).map(n=>n.textContent).join('').trim():c.t,x:s.textContent})})});
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
libIdx.forEach(r=>r.k=norm(r.x));
let libT;$('#libQ').addEventListener('input',()=>{clearTimeout(libT);libT=setTimeout(()=>{const q=norm($('#libQ').value.trim());const box=$('#libRes'),say=$('#libN');if(q.length<3){box.hidden=true;say.textContent='';return}
 const all=libIdx.filter(r=>r.k.includes(q)),hits=all.slice(0,40);box.hidden=!all.length;
 say.textContent=!all.length?'Sin resultados para esa búsqueda.':all.length===1?'1 ficha encontrada':all.length>40?'Las primeras 40 de '+all.length+' fichas encontradas':all.length+' fichas encontradas';if(all.length&&libIdx.some(r=>r.l))say.append(document.createElement('br'),'Los capítulos que siguen en castellano se buscan en castellano.');
 box.innerHTML=hits.map(r=>{const i=r.k.indexOf(q);const sn=r.x.slice(Math.max(0,i-60),i+q.length+80);return '<button data-n="'+r.n+'" data-s="'+r.id+'"><b>'+esc(r.t)+' · <span'+(r.l?' lang="'+r.l+'"':'')+'>'+esc(r.h)+'</span></b><small'+(r.l?' lang="'+r.l+'"':'')+'>…'+esc(sn)+'…</small></button>'}).join('')},200)});
$('#libRes').addEventListener('click',e=>{const b=e.target.closest('button');if(b)libOpen(b.dataset.n,b.dataset.s)});
libGrid();if(libC)libOpen(libC,null,false);window.prepLibOpen=libOpen;window.prepLibIdx=libIdx;

/* Plan familiar */
const PF=[
 ['nombres','Integrantes del hogar (y quién necesita ayuda especial)','textarea'],
 ['encuentro','Punto de encuentro cerca (a 2–3 cuadras)','text'],
 ['lejos','Punto de encuentro fuera del barrio','text'],
 ['contacto','Contacto de otra ciudad que centraliza avisos','text'],
 ['riesgos','Riesgos de nuestra zona (inundación, incendio, edificio con bomba…)','textarea'],
 ['llaves','Dónde están las llaves de paso de agua, gas y la térmica','text'],
 ['mochila','Dónde están las mochilas y el botiquín','text'],
 ['roles','Quién hace qué (niñas y niños, mayores, mascotas, documentos)','textarea'],
 ['medicos','Profesionales de salud, obra social y medicación de cada persona','textarea'],
 ['cuidados','Cuidados: quién cuida a quién y cómo repartimos esas tareas para que no recaigan siempre en la misma persona','textarea'],
 ['servicios','Teléfonos de reclamo de EPEC, Aguas y gas (de la factura)','text'],
 ['coop','Cooperativa de luz, agua o internet de tu localidad y su teléfono de reclamos','text']];
let pv=store.get('plan',{});
$('#planF').innerHTML=PF.map(f=>'<label for="pf_'+f[0]+'">'+f[1]+'</label>'+(f[2]==='textarea'?'<textarea id="pf_'+f[0]+'"></textarea>':'<input type="text" id="pf_'+f[0]+'">')).join('');
PF.forEach(f=>{$('#pf_'+f[0]).value=pv[f[0]]||''});
function plan(){PF.forEach(f=>pv[f[0]]=$('#pf_'+f[0]).value);store.set('plan',pv);
 $('#planOut').textContent='PLAN FAMILIAR DE EMERGENCIA\n\n'+PF.map(f=>f[1]+':\n'+(pv[f[0]]||'______________________')).join('\n\n')+'\n\nEmergencias: 911 Policía · 107 Médica · 100 Bomberos · 103 Defensa Civil'}
PF.forEach(f=>$('#pf_'+f[0]).addEventListener('input',plan));plan();
$('#planCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#planOut').textContent);$('#planMsg').textContent='Copiado. Pegalo e imprimilo.'}catch(e){$('#planMsg').textContent='No se pudo copiar: seleccioná el texto a mano.'}});
}

