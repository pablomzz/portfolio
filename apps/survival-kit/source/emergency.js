
{
/* Emergencia ahora. Va en su propio script, antes de los dibujos y de la biblioteca (casi 3 MB): así el botón anda apenas aparece,
   con poca señal, con datos guardados dañados o si otra parte de la página falla. No usa nada de los otros archivos. */
const $=s=>document.querySelector(s);
/* Lo primero que se ve: una persona en peligro. La ficha de primeros auxilios (app.js) muestra estos mismos textos. */
const PER=['Una persona está grave o se lastimó',[
 '<b>No responde y no respira normal:</b> llamá al 107. Dar bocanadas no es respirar. Si no hay nadie más, poné el teléfono en altavoz. Con la persona boca arriba sobre algo firme, comprimí fuerte en el centro del pecho, 5–6 cm, 100–120 veces por minuto, hasta que llegue ayuda. En un bebé o una criatura, seguí lo que te indica el 107. Si hay un desfibrilador (DEA) cerca, pedí que lo traigan, encendelo y seguí sus instrucciones. Que nadie toque a la persona durante la descarga.',
 '<b>No responde, pero respira normal:</b> llamá al 107. Acostá a la persona de costado, con la cabeza un poco hacia atrás, y mirá todo el tiempo que siga respirando. Si deja de respirar normal: boca arriba, y empezá las compresiones del pecho. Si puede tener una lesión en el cuello o la espalda (cayó de altura, chocó), no la muevas, salvo que vomite o le cueste respirar. No le des nada de comer ni de beber.',
 '<b>Sangra mucho:</b> llamá al 107. Apretá fuerte con gasa o tela limpia al menos 10 minutos, sin soltar. Si se empapa, agregá más tela encima.',
 '<b>Se atraganta y no puede hablar, toser ni respirar:</b> si todavía puede toser con fuerza, dejá que tosa. Si no puede, que alguien llame al 107, o llamá en altavoz. Alterná 5 golpes firmes entre los omóplatos y 5 compresiones por encima del ombligo, hacia adentro y arriba. En un embarazo, las compresiones van en el centro del pecho. <b>Si deja de responder:</b> acostá a la persona boca arriba sobre algo firme y empezá las compresiones del pecho.',
 '<b>Un bebé de menos de 1 año se atraganta y no puede llorar, toser ni respirar:</b> si llora o tose con fuerza, no des golpes: dejá que tosa. Si no puede, que alguien llame al 107, o llamá en altavoz. Boca abajo sobre tu antebrazo, con la cabeza más baja, 5 golpes entre los omóplatos. Boca arriba, 5 compresiones en el centro del pecho, nunca en la panza. Alterná hasta que respire o llore. <b>Si deja de responder:</b> boca arriba sobre algo firme, comprimí el centro del pecho, unos 4 cm, 100–120 veces por minuto, y seguí lo que te indica el 107.',
 '<b>Tiene convulsiones:</b> llamá al 107. Sacá de alrededor lo que la pueda golpear. No la sujetes ni le pongas nada en la boca. Cuando se pueda, ponela de costado.',
 '<b>Tiene la cara torcida, un brazo débil, habla raro o le duele el pecho:</b> llamá al 107 ya y no la dejes sin compañía.',
 '<b>Se quemó:</b> si fue la electricidad, cortá la luz antes de tocar a la persona. Poné la quemadura bajo agua fresca, no helada. Mientras corre el agua, llamá al 107 si es más grande que la palma de su mano, si está en la cara, si fue por electricidad o un producto químico, o si es un bebé o una criatura. Dejá correr el agua 20 minutos. No pongas manteca, pasta de dientes ni hielo.',
 '<b>Tragó un veneno o remedios de más:</b> llamá al 107 si tiene mucho sueño, convulsiones o le cuesta respirar. Si no, al <a href="tel:08003330160">0800 333 0160</a>, atiende las 24 horas. No provoques el vómito. No le des nada de comer ni de beber, salvo que te lo indiquen.',
 '<b>Habla de suicidio o de hacerse daño:</b> si el peligro es ahora, llamá al 107 o al 911. No dejes sola a la persona. Escuchala con respeto, sin juzgar. Si vive con vos, sacá de su alcance armas, remedios y venenos. A cualquier hora, para vos o para esa persona: <a href="tel:08009990091">0800 999 0091</a>, la línea nacional de salud mental.']];
/* Lo guardado en este dispositivo, para toda la página. Un dato dañado o de otro tipo cuenta como si no hubiera nada: devuelve d.
   El tercer valor dice de qué tipo tiene que ser cuando d es null. set avisa si se pudo guardar.
   on(k,f): otra pestaña guardó k. f recibe lo que había antes, para no pisar lo que se está escribiendo. Un borrado no llega: lo que se ve, queda. */
const kind=v=>v===null?'null':Array.isArray(v)?'list':typeof v;
const raw=k=>{try{return localStorage.getItem('prepCba_'+k)}catch(e){return null}},read=(s,d,like=d)=>{try{const v=s?JSON.parse(s):d;return kind(v)===kind(like)?v:d}catch(e){return d}},ears={};
/* cada parte que guarda marcas tiene su línea de aviso (#ns_…). El plan y el inventario tienen la suya en app.js */
const NOSAVED='Este navegador no guarda lo que marcás acá. Al cerrar la página, se pierde.',NSAT={ppDone:'pp',prac:'fav'};
window.prepStore={get:(k,d,like=d)=>read(raw(k),d,like),set(k,v){const s=JSON.stringify(v);let ok=true;try{localStorage.setItem('prepCba_'+k,s);if(ears[k])ears[k].s=s}catch(e){ok=false}const m=$('#ns_'+(NSAT[k]||k)),t=ok?'':NOSAVED;if(m&&m.textContent!==t)m.textContent=t;return ok},on(k,f){ears[k]={s:raw(k),f}}};
/* al volver a la pestaña también se mira: un celular puede congelarla y no avisar */
const look=()=>{for(const k in ears){const s=raw(k),was=ears[k].s;if(s===null||s===was)continue;ears[k].s=s;ears[k].f(read(was,{}))}};
addEventListener('storage',look);addEventListener('pageshow',look);document.addEventListener('visibilitychange',look);
/* Deshace el paso que agregó un capítulo o el buscador al abrirse. Dentro del portfolio, la página comparte el historial con toda la pestaña:
   el último paso puede ser de otro proyecto, así que ahí no se vuelve atrás, solo se borra la marca. */
window.prepBack=()=>parent===window?history.back():history.replaceState(null,'');
/* Cada situación: nombre, contexto, antes, durante, después y si puede ser un peligro ahora mismo */
const SC=[
 ['Apagón por calor','Ene–feb, picos de más de 40 °C. El 3/2/2025, un apagón masivo dejó sin luz a cientos de miles de personas en Córdoba.',
  ['Agua guardada (en edificios se corta con la luz)','Power banks y linternas cargados','Botellas congeladas en el freezer','Efectivo a mano'],
  ['Si una persona está confundida, se desmaya o tiene la piel muy caliente: llamá al 107 ya. Llevala a la sombra, mojale el cuerpo y abanicala','Heladera cerrada; abrila lo menos posible','Desenchufá equipos para evitar picos al volver','Hidratate, ropa clara, quedate en la parte más fresca','Nada de generadores ni braseros adentro'],
  ['Revisá los alimentos: tirá carne, leche y comida cocida si pasaron más de 4 h sin luz, o más de 2 h a más de 5 °C','Reclamá a EPEC con el número de la factura']],
 ['Tormenta, granizo, crecida','Dic–mar. En las Sierras, los ríos y arroyos crecen de golpe.',
  ['Activá alertas del SMN','Limpiá canaletas y desagües','Auto bajo techo','Papeles y cosas de valor lejos del piso'],
  ['Si el agua sube o entra a la casa, andá ya a un lugar alto','No cruces calles o vados anegados, a pie ni en auto: 15 cm de agua corriendo voltean a una persona y 30 cm arrastran un auto','Alejate de ventanas, cables caídos y árboles','Cortá la luz desde la llave general solo si no tenés que pisar agua para llegar'],
  ['Sacá fotos de los daños para el seguro','Llamá al 103 por árboles o cables caídos','Si hubo inundación, tomá agua guardada o envasada. Hervir mata gérmenes, pero no saca combustible ni productos químicos']],
 ['Corte de agua o alerta por algas','Cortes programados de ~12 h en decenas de barrios; el San Roque tiene floraciones en verano.',
  ['Agua guardada para 3 días como mínimo','Lavandina y filtro','Bolsas y aserrín para el inodoro'],
  ['Prioridad: beber y cocinar; higiene con toallitas','Si hay alerta de toxinas, ni el hervor ni el filtro alcanzan: usá agua guardada o envasada'],
  ['Dejá correr el agua unos minutos al volver','Rellená y fechá los bidones']],
 ['Brote de dengue o chikungunya','Mar–abr es el pico. 2023–24 fue récord (~100.000 casos en la provincia).',
  ['Descacharrado semanal en casa y vereda','Mosquiteros y repelente','Consultá por la vacuna'],
  ['Andá a la guardia ya si hay dolor fuerte de panza, vómitos que no paran, sangrado, mucho sueño o irritabilidad, o dificultad para respirar','Con fiebre: consultá, tomá paracetamol, mucho líquido. Nada de aspirina ni ibuprofeno','Repelente cada pocas horas, sobre todo al amanecer y atardecer'],
  ['Que baje la fiebre no quiere decir que terminó: las señales de alarma suelen aparecer en los dos días que siguen. Seguí con los controles']],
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
  ['Dolor de cabeza, mareo o náuseas: salir ya al aire libre y llamar al 107','Siempre una ventana entreabierta con estufa encendida','Nunca dormir con brasero o estufa sin salida al exterior'],
  ['Revisá que la llama sea azul; amarilla indica mala combustión']],
 ['Pérdida de trabajo o de ingresos','Gran Córdoba tiene 10,5% de desempleo y 45% de informalidad (INDEC, datos publicados en septiembre de 2026): le puede pasar a cualquiera, y la red es lo que más sostiene.',
  ['Una lista de lo que sabés hacer y podés ofrecer','Contactos del banco de tiempo, la feria de canje y la compra comunitaria','Lista de gastos que se pueden cortar ya'],
  ['Pedí la liquidación final por escrito y consultá tus derechos (indemnización, seguro de desempleo)','Primero cubrí comida, techo, servicios y medicación; renegociá deudas antes de atrasarte','Contalo en tu grupo: pedir ayuda a tiempo es parte de la organización'],
  ['Ofrecé tu tiempo en el banco de tiempo: lo que sabés hacer tiene valor aunque hoy nadie te lo pague en pesos','Cooperativas de trabajo, ferias y oficios útiles (reparaciones, cuidados, comida, energía) son una salida colectiva','Anotate en capacitaciones gratuitas de la provincia y la UNC']]
];
window.prepSC=SC;window.prepSOS=PER;
/* Los precios y la pérdida del trabajo están en Escenarios: no son un peligro de este minuto */
const NOW=[PER,...[4,1,0,6,3,2].map(i=>[SC[i][0],SC[i][3]])];
let sosI=0;
/* Lo que escribe en el buscador una persona en peligro, en castellano y en inglés, sin tildes ni apóstrofos (home.js lo deja así).
   Cada línea dice qué caso del panel se abre: el número de la situación en NOW y, en la primera, el paso. 'x' es el panel desde arriba:
   los teléfonos primero. Lo que el panel no tiene va a una ficha que ya existe: capítulo, ficha y el comienzo de la frase que se muestra.
   Gana la primera línea que coincide, así que lo más preciso va antes. Aquí no se escriben pasos nuevos. */
const GASCARD=['27','SEC5',/si sent[ií]s olor a gas|if you smell gas/i],SHOCKCARD=['11','SEC11',/si alguien se electrocuta/i];
const SAYS=[
 [/golpes? de calor|insolaci|ola de calor|heat ?(stroke|wave|exhaustion)|sun ?stroke/,[3]],
 [/monoxid|brasero/,[4]],
 [/(pozo|cisterna|septic|sewer|\b(the|a|in|into|down) (\w+ )?well\b).*(desmay|cayo|adentro|gas|fell|faint)|(desmay|cayo|fell|faint).*(pozo|cisterna|septic|sewer|\b(the|a|in|into|down) (\w+ )?well\b)/,['06','SEC6',/si alguien cae inconsciente/i]],
 [/^gas$|(olor|huel|fuga|escape|perdida|smell|leak).*\bgas\b|\bgas\b.*(leak|smell|huel|escap|pierd)|(pierde|sale|se escapa|(^|[^o] )hay) gas\b(?! natural)/,GASCARD],
 /* quien se lastimó puede estar sangrando: primero la sangre, después la compañía */
 [/cort\w* las venas|cut (my|his|her|their) wrists?/,[0,2],[0,9]],
 [/ahorco|hanged (him|her|them)sel/,[0,0],[0,9]],
 [/suicid|matarme|se quiere matar|me quiero matar|quitarme la vida|quiero morir|no quiero vivir|hacerme dano|lastimarme|cortarme|kill (my|him|her|them)|hurt myself|self.?harm|autolesi|ahorcar|killing (my|him|her|them)sel|dont want to live|want to die|end my life/,[0,9]],
 /* la corriente antes que las compresiones: nadie toca a la persona hasta cortar la luz */
 [/(electr[io]c|\bcables?\b|corriente|shock).*(desmay|inconscien|no (esta )?(respira|reacciona|responde|despierta)|dejo de respirar|faint|passed out|unconscious|unresponsive|not breathing|stopped breathing|isnt breathing)|(desmay|inconscien|no (esta )?(respira|reacciona|responde|despierta)|dejo de respirar|faint|passed out|unconscious|unresponsive|not breathing|stopped breathing|isnt breathing).*(electr[io]c|\bcables?\b|corriente|shock)/,[0,7],SHOCKCARD,[0,0]],
 /* quien se ahogó en el agua no tiene algo trabado en la garganta */
 [/ahog.*(pileta|piscina|\brio\b|\blago\b|dique|arroyo|\bmar\b|laguna|banadera|en (el )?agua\b)/,[0,0]],
 [/(atragant|ahog|asfixi|chok).*(beb[eai]|recien nacid|lactante|bab(y|ies)|infant|newborn)|(beb[eai]|recien nacid|lactante|bab(y|ies)|infant|newborn).*(atragant|ahog|asfixi|chok)/,[0,4]],
 [/drown|ahog\w* en (el|la|un|una) |no (esta )?respira|sin respirar|dejo de respirar|(no (tiene|hay)|sin|no le encuentro( el)?) pulso|\bno pulse\b|(not|isnt) breathing|stopped breathing|paro card|cardiac arrest|\brcp\b|\bcpr\b|d?es?fibril|\bdea\b|\baed\b|desmay|desvanec|inconscien|no (reacciona|responde|despierta)|faint|passed out|unconscious|unresponsive|collapsed|wont wake/,[0,0]],
 [/atragant|ahog|asfixi|chok|heimlich/,[0,3]],
 [/convuls|epilep|seizure/,[0,5]],
 [/infart|\bacv\b|derrame(?!.*(aceite|petroleo|nafta))|stroke(?! of luck)|paralisis|no (mueve|puede mover|siente) (un|el|la|una|medi[ao]) (brazo|pierna|cara|cuerpo)|(cara|boca) (torcida|caida)|brazo (dormido|debil)|habla raro|face droop|slurred|(ataque|attack).*(corazon|cardiac|heart)|heart attack|^(pecho|chest)$|(dolor|duele|opresion|aprieta|puntada).*pecho|chest (pain|hurts|tight)|tight(ness)? (in )?((my|the|his|her) )?chest|pain in ((my|the|his|her) )?chest/,[0,6]],
 [/electrocut|descarga electrica|shock electr|electric(al)? shock|(me|le) dio (la )?corriente|patada electrica/,[0,7],SHOCKCARD],
 [/(incendio|fuego|humo|fire|smoke|\bquema(n|ndo)?\b|\bquemo\b|\bburning\b).*(sierra|monte|campo|bosque|pasto|hill|forest|field|wood)|wildfire|(forest|bush|grass) ?fire/,[1]],
 /* el fuego en la casa no es una quemadura en la piel */
 [/olor a quemado|huele a quemado|(burning|burnt) smell|smells? (of |like )?(burn|smoke)|(^|[^o] )hay (fuego|humo)|humo en|(kitchen|grease|car|chimney) fire|smoke inhalation|\bquem\w* (la|el|mi|una?|toda la) (casa|cocina|auto|garaje|edificio|departamento|depto|habitacion|pieza|techo)|(casa|cocina|auto|garaje|edificio|departamento|depto|habitacion|pieza|techo) se (esta )?quem|(house|home|kitchen|car|building|roof|apartment) (is )?(burning|burned down)/,['x'],[1]],
 [/\bquem(e|o|ad[oa]s?\b|adura|arm|arse|an?do\b)|\bburn(s|t|ed|ing)?\b(?! (wood|trash|rubbish|garbage|leaves))|scald/,[0,7]],
 [/^(?!.*\b(dona|analisis|extraccion)).*sangr|hemorrag|bleed|\bblood(?! (pressure|test|type|donor|donation|sugar))|\bherid|\bwound|me corte|cort(o|e|ado|ada) .*(mano|dedo|brazo|pierna|\bpie\b|cara|cabeza|muneca|rodilla|cuchillo|vidrio)|corte (profundo|grande|feo)|(deep|bad) cut|\bcut (my|his|her|their|a) (finger|hand|arm|leg|foot|face|head|knee)|\btajo|apunal|balazo|dispar(o|aron)|stabb|gunshot|got shot/,[0,2]],
 [/vibora|serpiente|culebra|yarara|cascabel|snake|alacran|escorpion|scorpion/,['02','SEC11',/hospital|107/i]],
 [/sobredosis|overdos|(veneno|toxico)s?\b|envenen|intoxic(?!.*aliment)|^(?!food ).*poison(?!ous)|^(?!.*(clor|potab|agua|water|chlor)).*(pastilla|\bpills?\b)|(trago|tome|tomo|bebio|swallowed|drank) .*(lavandina|bleach|kerosen|remedios|medic)|(remedios|medic\w*) de mas|too (many|much) medic/,[0,8]],
 [/fractur|(hueso|brazo|pierna|tobillo|muneca|costilla|cadera)s? (rot|quebrad)|quebr(e|o) (el|la|un|una)|broken (bone|arm|leg|ankle|wrist|hip|rib)|(rompi|rompio|quebre|quebro|fracture|fracturo) (el|la|un|una) (hueso|brazo|pierna|tobillo|muneca|costilla|cadera|pie|dedo|mano|rodilla|clavicula|nariz)|broke (my|his|her|a)/,['02','SEC10',/107|guardia|hospital/i]],
 [/\bpartos?\b|dar a luz|contraccion|rompi\w* bolsa|childbirth|giving birth|in labou?r|contractions|baby is coming|water broke/,['02','SEC13',/107/]],
 [/diarrea|diarrh?oea|diarrhea|deshidrat|dehydrat/,['02','SEC17',/107|guardia|hospital/i]],
 [/violencia|me pega|me golpea|abuso|domestic (violence|abuse)|abused|hits me/,['02','SEC5',/144/]],
 [/inunda|crecida|anegad|entra (el )?agua|flood|tornado|huracan|hurricane|tormenta|granizo|\bstorm|\bhail\b|lightning|\brayos?\b/,[2]],
 [/incendi|^(fuego|humo|fire|smoke)$|(prend|agarr)\w* fuego (la|el|mi|un)|fuego en|house fire|on fire|fire in/,['x'],[1]],
 [/dengue|chikung/,[5]],
 [/algas|cianobact|algae/,[6]],
 [/emergenc|ambulanc|socorro|auxilio|^(ayuda|help)\b|\b(107|911|100|103)\b|accident|urgenc|urgent|(no (puedo|puede)|cuesta|dificultad para) respirar|falta (de|el) aire|cant breathe|breath|(hit|golpe).*(head|cabeza)|head injury|(hit|run over) by a (car|truck|bus)|atropell|anafila|alergi|allerg/,['x']]];
/* q llega sin tildes ni mayúsculas. Devuelve los casos y las fichas que corresponden, o nada. */
window.prepSays=q=>{const r=q.length>2&&SAYS.find(([w])=>w.test(q.replace(/['’´`]/g,'')));return r?r.slice(1).map(a=>typeof a[1]==='string'?{n:a[0],id:a[1],at:a[2]}:a[0]==='x'?{i:0,t:''}:{i:a[0],j:a[1],t:a[1]===undefined?NOW[a[0]][0]:(/<b>(.*?):?<\/b>/.exec(PER[1][a[1]])||[])[1]}):[]};
function sosDraw(){const had=$('#sosTabs').contains(document.activeElement);$('#sosTabs').innerHTML=NOW.map((s,i)=>'<button type="button" role="tab" id="sosT'+i+'" aria-controls="sosP" tabindex="'+(i===sosI?0:-1)+'" aria-selected="'+(i===sosI)+'" data-i="'+i+'">'+s[0]+'</button>').join('');$('#sosP').setAttribute('aria-labelledby','sosT'+sosI);if(had)$('#sosT'+sosI).focus({preventScroll:true});$('#sosL').classList.toggle('alt',!sosI);$('#sosL').innerHTML=NOW[sosI][1].map(x=>'<li>'+x+'</li>').join('')}
/* al elegir otra situación, sus pasos tienen que verse: si quedaron muy abajo, el panel sube hasta ahí */
$('#sosTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sosI=+b.dataset.i;sosDraw();const y=$('#sosP').getBoundingClientRect().top;if(y>innerHeight*.72||y<0)sos.scrollTop+=y-innerHeight*.4});

/* todas las pestañas de la página: flechas, Inicio y Fin */
document.addEventListener('keydown',e=>{const tab=e.target.closest&&e.target.closest('[role=tab]');if(!tab)return;const list=tab.closest('[role=tablist]');if(!list)return;
 const ts=[...list.querySelectorAll('[role=tab]')];let i=ts.indexOf(tab),j=null;
 if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%ts.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i-1+ts.length)%ts.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=ts.length-1;
 if(j===null)return;e.preventDefault();e.stopPropagation();ts[j].click();setTimeout(()=>{const n=[...list.querySelectorAll('[role=tab]')][j];n&&n.focus()},0)},true);

/* capa sobre toda la página */
const sos=$('#sos');let sosRet=null,sosOff=[];sos.setAttribute('role','dialog');sos.setAttribute('aria-modal','true');sos.setAttribute('aria-label','Emergencia');
const x=document.createElement('button');x.id='sosX';x.textContent='Cerrar';(sos.querySelector('.sosTop')||sos.querySelector('.wrap')).prepend(x);
/* con el panel abierto, el resto queda fuera de alcance, también lo que todavía se está cargando */
function sosShut(){for(const e of document.body.children)if(e!==sos&&!e.inert){e.inert=true;sosOff.push(e)}}
let sosSee,sosMine=false;
/* se abre desde cualquier pantalla: el botón fijo, el inicio, el menú, una ficha abierta y el buscador (con la situación i y el paso j ya elegidos);
   al cerrar, el foco vuelve adonde estaba. Agrega un paso al historial, así "Atrás" cierra el panel; el paso del buscador se reemplaza. */
function sosOpen(from,i,j){if(!sos.hidden)return;if(i!==undefined)sosI=i;const menu=$('#menu'),inMenu=menu.contains(from);if(!menu.hidden){menu.hidden=true;$('#treeB').setAttribute('aria-expanded','false')}sosRet=inMenu?$('#treeB'):from;sosDraw();sos.hidden=false;sos.scrollTop=0;document.documentElement.classList.add('sosOn');
 sosOff=[];sosShut();sosSee=new MutationObserver(sosShut);sosSee.observe(document.body,{childList:true});$('#sosR').focus({preventScroll:true});
 try{history[history.state&&history.state.srch?'replaceState':'pushState']({sos:1},'')}catch(e){}
 const li=j>=0&&$('#sosL').children[j];if(li){li.classList.add('on');sos.scrollTop=li.getBoundingClientRect().top-$('.sosTop').getBoundingClientRect().height-8}}
window.prepSos=sosOpen;
function sosClose(fromPop){if(sos.hidden)return;sos.hidden=true;sosSee.disconnect();document.documentElement.classList.remove('sosOn');sosOff.forEach(e=>{e.inert=false});(sosRet||$('#treeB')).focus({preventScroll:true});
 if(!fromPop)try{if(history.state&&history.state.sos){sosMine=parent===window;window.prepBack()}}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sos]');if(b)sosOpen(b)});x.addEventListener('click',()=>sosClose());
/* el paso atrás del panel es solo del panel: el capítulo que está abajo sigue abierto */
addEventListener('popstate',e=>{if(sosMine)sosMine=false;else if(!sos.hidden)sosClose(true);else return;e.stopImmediatePropagation()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sos.hidden)sosClose()});
/* con poca señal, el buscador, el índice y la biblioteca llegan después: el último toque se guarda, y home.js avisa cuando puede cumplirlo */
let tap=null,ready=false;
document.addEventListener('click',e=>{const b=ready?null:e.target.closest('#srchB,#treeB,#libA');if(!b)return;e.preventDefault();if(tap&&tap!==b)tap.removeAttribute('aria-busy');tap=b;b.setAttribute('aria-busy','true')});
window.prepReady=()=>{ready=true;const b=tap;tap=null;if(!b)return;b.removeAttribute('aria-busy');if(sos.hidden)b.click()};
/* imprimir desde el inicio: una hoja con los teléfonos y qué hacer por una persona en peligro */
function sheet(){if(sos.hidden){sosI=0;sosDraw()}}
addEventListener('beforeprint',sheet);
}
