/* Formulario para enviar podios. Los datos van al Sheet del meta chileno, donde una persona los revisa. */
'use strict';
const API='https://script.google.com/macros/s/AKfycbyC2yc6HfDsH1W7GVIkju84MEaPJCbXpU5JyMbKdAyPMkxMhXrwyZpQYFWqyFPz33TLSA/exec';
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sinT=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const IG=/^https?:\/\/(www\.)?instagram\.com\/([\w.]+\/)?(p|reel|reels|tv)\/[\w-]+/i;
const REG=['Arica y Parinacota','Tarapacá','Antofagasta','Atacama','Coquimbo','Valparaíso','Metropolitana',"O'Higgins",'Maule','Ñuble','Biobío','La Araucanía','Los Ríos','Los Lagos','Aysén','Magallanes'];
const FOR=[['Estándar 3G','3G normal',3],['3G, 1 combo de ataque obligatorio','3G con 1 combo de ataque obligatorio',3],['3G, 1 bit de ataque obligatorio','3G con 1 bit de ataque obligatorio',3],['3G Full Ataque','3G Full Ataque',3],['3G Limited','3G Limited',3],['3G Antimeta','3G Antimeta',3],['3G BX-UX-CX','3G BX, UX y CX',3],['3G Balance','3G Balance',3],['3G Kids','3G Kids',3],['4G','4G',4],['5G','5G',5],['OTRO','Otro formato o inventado',0]];
const TB=[['BX','BX'],['UX','UX'],['UI','UX Infinity'],['CX','CX'],['CE','CX Expand'],['OT','Otro']];
const AYT={BX:'Blade, ratchet y bit.',UX:'Blade, ratchet y bit.',UI:'El blade trae el ratchet incluido, así que solo se elige blade y bit. Ej: Glory Valkyrie.',CX:'Lock chip, blade, assist blade, ratchet y bit. Ej: Emperor Blast.',CE:'Como el CX, pero además lleva over blade. Ej: Bahamut Blitz.',OT:'Clásicos, colaboraciones y del anime. Ej: Dragoon Storm.'};
const CAMPOS={BX:['blade','ratchet','bit'],UX:['blade','ratchet','bit'],UI:['blade','bit'],CX:['chip','main','assist','ratchet','bit'],CE:['chip','over','metal','assist','ratchet','bit'],OT:['blade','ratchet','bit']};
const NOM={blade:'Blade',chip:'Lock chip',main:'Blade',metal:'Blade',over:'Over blade',assist:'Assist blade',ratchet:'Ratchet',bit:'Bit'};
const DIR={blade:'BL',main:'MB',metal:'ME',over:'OV',assist:'AB',chip:'LC',ratchet:'RC',bit:'BT'};
const BITR=['Operate','Turbo']; // estos bits traen el ratchet incluido
const METALICOS=['Emperor','Valkyrie']; // los chips de plástico sí se pueden repetir
const MAXF=4;
let C=null,M=null,BL=new Set(),F={fotos:[],reglas:[]},ocupado=false;
const LS=location.pathname+'podio';
const nuevo=()=>({p:0,tipo:'podio',tk:'',correo:'',t:{},d:[],cuarto:''});
let S=nuevo();try{S=Object.assign(S,JSON.parse(localStorage.getItem(LS)||'{}'))}catch(e){}
const guarda=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
const for_=()=>FOR.find(f=>f[0]===S.t.formato),beys=()=>{const f=for_();return f?f[2]||+S.t.nBeys||3:3};
const repite=()=>S.t.formato==='OTRO'&&S.t.repite==='Sí';

/* ---------- Pasos ---------- */
const pasos=()=>S.tipo==='correccion'?['inicio','correo','corregir']:['inicio','correo','torneo','pruebas','l1','l2','l3','l4','enviar'];
function ve(p){S.p=p;guarda();pinta();scrollTo(0,0);const h=$('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
function pinta(){
  const l=pasos(),n=l[S.p]||'inicio',m=$('#m');
  m.innerHTML=(S.p?`<div class="pasos">Paso ${S.p} de ${l.length-1}<div class="barra"><i style="width:${S.p/(l.length-1)*100}%"></i></div></div>`:'')+(n[0]==='l'?lugar(+n[1]):P[n]());
}
const pie=(t='Seguir')=>`<div class="pie"><button type="button" class="bt" data-a="atras">Atrás</button><button type="button" class="bt p" data-a="sigue">${t}</button></div>`;
const campo=(k,t,ay='',x='')=>`<label for="${k}">${t}${ay?`<span class="ay">${ay}</span>`:''}</label><input id="${k}" data-t="${k}" value="${esc(S.t[k])}" ${x}>`;
const area=(k,t,ay,max)=>`<label for="${k}">${t}<span class="ay">${ay}</span></label><textarea id="${k}" data-t="${k}" maxlength="${max}">${esc(S.t[k])}</textarea>`;
const sel=(k,t,ops,ay='')=>`<label for="${k}">${t}${ay?`<span class="ay">${ay}</span>`:''}</label><select id="${k}" data-t="${k}" data-r="1"><option value="">Elige</option>${ops.map(o=>{const[v,n]=Array.isArray(o)?o:[o,o];return`<option value="${esc(v)}"${S.t[k]===v?' selected':''}>${esc(n)}</option>`}).join('')}</select>`;
const bots=(k,t,ops,ay='')=>`<div class="et" id="${k}">${t}${ay?`<span class="ay">${ay}</span>`:''}</div><div class="ops" role="group" aria-label="${t}">${ops.map(o=>`<button type="button" data-o="${k}" data-v="${esc(o)}" aria-pressed="${S.t[k]===o}">${esc(o)}</button>`).join('')}</div>`;
const sube=(k,t,ac)=>`<div class="fts" id="v-${k}">${F[k].map((f,i)=>`<div>${f.tipo==='application/pdf'?`<span>${esc(f.nombre)}</span>`:`<img src="data:${f.tipo};base64,${f.b}" alt="Foto ${i+1}">`}<button type="button" data-q="${k}" data-i="${i}">Quitar</button></div>`).join('')}</div>${F[k].length<(k==='fotos'?MAXF:1)?`<label class="sube" id="${k}">${t}<input type="file" accept="${ac}" ${k==='fotos'?'multiple':''} data-f="${k}"></label>`:''}`;

const P={
inicio:()=>`<h2>Suma tu torneo al meta chileno</h2><p>Manda el podio con sus combos y una prueba. Toma unos 5 minutos.</p>
<div class="caja"><h3>Cuándo se revisa</h3><ul><li><b>Con publicación de Instagram:</b> es lo más seguro. Se revisa cada sábado.</li><li><b>Solo con fotos:</b> lo revisa una persona. Si no se nota quién ganó o qué beys usó, no se suma.</li><li>A veces lo revisamos antes del sábado, pero no es seguro.</li></ul></div>
<div class="caja"><h3>Qué necesitas</h3><ul><li>El 1°, 2° y 3° lugar con todos sus beys. El 4° también, si lo hubo.</li><li>El enlace de Instagram del podio, o fotos del torneo.</li><li>Si el formato es inventado, sus reglas.</li><li>Un correo, para confirmar que eres una persona. Puedes mandar 5 por semana.</li></ul></div>
<div class="caja ojo">Los torneos por equipos todavía no se pueden enviar. Los sumaremos más adelante.</div>
<button type="button" class="bt p" data-ini="podio">${S.tk&&S.d.length&&S.tipo==='podio'?'Seguir con mi podio':'Enviar un podio'}</button>
<button type="button" class="bt" data-ini="correccion">Corregir un podio de la página</button>
<div class="caja"><label for="cod" style="margin-top:0">¿Ya enviaste uno?<span class="ay">Escribe tu código para ver cómo va.</span></label><input id="cod" autocomplete="off" autocapitalize="characters" placeholder="BX-ABC234"><button type="button" class="bt" data-a="estado">Consultar</button><p id="est" role="status" style="margin-top:8px"></p></div>`,
correo:()=>S.tk?`<h2>Tu correo ya está confirmado</h2><p>${esc(S.correo)}</p><button type="button" class="bt" data-a="otro">Usar otro correo</button>${pie()}`:
`<h2>Confirma tu correo</h2><p>Te mandamos un código de 6 números. Así evitamos bots, y te avisamos cuando revisemos tu envío. No publicamos tu correo.</p>
<label for="correo">Tu correo</label><input id="correo" type="email" autocomplete="email" inputmode="email" value="${esc(S.correo)}"><button type="button" class="bt" data-a="pide">${S.pedido?'Enviar otro código':'Enviar código'}</button>
${S.pedido?`<label for="num">Código<span class="ay">Dura 10 minutos. Si no llega, mira en spam.</span></label><input id="num" inputmode="numeric" autocomplete="one-time-code" maxlength="6">`:''}
<div class="pie"><button type="button" class="bt" data-a="atras">Atrás</button>${S.pedido?'<button type="button" class="bt p" data-a="entra">Seguir</button>':''}</div>`,
torneo:()=>{const t=S.t,f=t.formato;return`<h2>El torneo</h2>${bots('clase','¿Qué fue?',['Fecha de liga','Torneo','Evento especial','Por equipos'])}
${t.clase==='Por equipos'?'<div class="caja ojo">Los torneos por equipos todavía no se pueden enviar.</div>':''}
${campo('nombre','Nombre','Ej: Liga Sakura fecha 12','maxlength="80"')}${campo('fecha','Fecha en que se jugó','','type="date" max="'+hoy()+'" min="2025-01-01"')}
${sel('comunidad','Comunidad que lo organizó',M.comunidades.map(c=>[c[0],c[1]+' (@'+c[0]+')']).sort((a,b)=>a[1].localeCompare(b[1])).concat([['NO','No aparece en la lista']]))}
${t.comunidad==='NO'?campo('cNombre','Nombre de la comunidad','','maxlength="60"')+campo('cCuenta','Instagram de la comunidad','Ej: beybladela','maxlength="60" autocapitalize="none"')+sel('cRegion','Región',REG):''}
${campo('liga','Liga o serie','Ej: GX, Liga Maipú. Si no es de una liga, repite el nombre de la comunidad.','maxlength="60"')}
${campo('gente','¿Cuántas personas jugaron?','','type="number" inputmode="numeric" min="4" max="999"')}
${sel('formato','Formato',FOR.map(x=>[x[0],x[1]]),'Tal como sale en el afiche.')}
${f==='OTRO'?campo('fNombre','Nombre del formato','Ej: Formato Pokémon','maxlength="60"')+sel('nBeys','¿Cuántos beys lleva cada blader?',['1','2','3','4','5','6'])+bots('repite','¿Se pueden repetir piezas?',['No','Sí']):''}
${bots('hayBan','¿Hubo piezas baneadas?',['No','Sí'])}${t.hayBan==='Sí'?campo('ban','¿Cuáles?','Ej: Wizard Rod, ratchet 1-70, bit Hexa','maxlength="200"'):''}${pie()}`},
pruebas:()=>`<h2>Las pruebas</h2><p>Necesitamos comprobar quién ganó y con qué beys. Manda el enlace, fotos, o las dos cosas.</p>
${campo('ig','Enlace del podio en Instagram','Es lo más seguro para que se suba. La cuenta tiene que ser pública.','type="url" inputmode="url" placeholder="https://www.instagram.com/p/…"')}
<div class="et">Fotos del torneo<span class="ay">Hasta ${MAXF}. ${IG.test(S.t.ig||'')?'Opcionales, porque ya pusiste el enlace.':'Sin enlace, manda al menos 2: una del podio con los ganadores, y otra de los beys o de la llave.'} Solo las ve quien revisa.</span></div>${sube('fotos','Agregar fotos','image/*')}
${S.t.formato==='OTRO'?`<h3 style="margin-top:28px">Las reglas del formato</h3><p class="ay">Este formato no está en la página, así que necesitamos entenderlo.</p>${area('reglas','Explícalas en pocas palabras','Ej: cada blader usa 3 beys, uno por cada tipo.',500)}${campo('rLink','Enlace a las reglas','Una publicación o un documento. Si no tienes, sube un archivo.','type="url" inputmode="url"')}${sube('reglas','Subir foto o PDF','image/*,application/pdf')}`:''}${pie()}`,
corregir:()=>`<h2>Corregir un podio</h2><p>Cuéntanos qué está mal y muéstranos una prueba.</p>${campo('nombre','Nombre del torneo','Como sale en la página','maxlength="80"')}${campo('fecha','Fecha del torneo','','type="date" max="'+hoy()+'" min="2025-01-01"')}
${area('mal','¿Qué está mal y cómo debería ser?','Ej: el bit del 2° lugar es Hexa, no Rush.',500)}${campo('ig','Enlace de Instagram que lo demuestra','Si no tienes, sube al menos una foto.','type="url" inputmode="url"')}
<div class="et">Fotos</div>${sube('fotos','Agregar fotos','image/*')}${quien()}${pie('Enviar')}`,
enviar:()=>{const t=S.t,c=com();return`<h2>Revisa y envía</h2><div class="caja res"><dl style="margin:0"><dt style="margin-top:0">Torneo</dt><dd>${esc(t.nombre)}</dd><dt>Cuándo y dónde</dt><dd>${esc(t.fecha.split('-').reverse().join('/'))}, ${esc(c.nombre)}, ${esc(t.gente)} personas</dd><dt>Formato</dt><dd>${esc(formato())}</dd><dt>Prueba</dt><dd>${[t.ig?'Enlace de Instagram':'',F.fotos.length?F.fotos.length+(F.fotos.length>1?' fotos':' foto'):''].filter(Boolean).join(' y ')}</dd>${lugares().map(p=>`<dt>${p}° lugar</dt><dd>${esc(S.d[p-1].n)}<br>${S.d[p-1].b.map(b=>esc(nombre(b))).join('<br>')}</dd>`).join('')}</dl></div>${quien()}${pie('Enviar')}`},
fin:()=>''
};
const quien=()=>campo('yo','Tu Instagram','Solo para preguntarte si hay una duda. No se publica.','maxlength="40" autocapitalize="none" autocomplete="off"')+sel('rol','¿Qué relación tienes con el torneo?',['Soy organizador','Estoy en el podio','Jugué o fui a mirar','Lo vi en Instagram'])+`<label class="ck" for="ok1"><input type="checkbox" id="ok1"><span>Los datos son reales y se pueden comprobar con lo que mando. Si salen personas en las fotos, tengo permiso para mandarlas.</span></label><label class="ck" for="ok2"><input type="checkbox" id="ok2"><span>Entiendo que se revisa y que, si no se puede comprobar, no se suma.</span></label><p class="err" id="mal" role="alert"></p>`;
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const com=()=>{const t=S.t,c=M.comunidades.find(x=>x[0]===t.comunidad);return c?{cuenta:c[0],nombre:c[1]}:{cuenta:cta(t.cCuenta),nombre:t.cNombre,region:t.cRegion}};
const cta=s=>{const m=String(s||'').match(/instagram\.com\/([\w.]+)/i);return(m?m[1]:String(s||'')).trim().replace(/^@/,'').toLowerCase()};
const formato=()=>{const t=S.t,n=+t.nBeys;let f=t.formato==='OTRO'?(n>3?n+'G, ':'')+'formato especial (reglas obligatorias): '+t.fNombre:t.formato;return t.hayBan==='Sí'?f.replace('Estándar 3G','3G')+', banlist: '+t.ban:f};
const lugares=()=>S.cuarto==='Sí'?[1,2,3,4]:[1,2,3];

/* ---------- Un lugar del podio ---------- */
function deck(p){while(S.d.length<p)S.d.push({n:'',b:[]});const d=S.d[p-1];while(d.b.length<beys())d.b.push({t:'',x:{},l:{}});d.b.length=beys();return d}
const usa=b=>(CAMPOS[b.t]||[]).filter(k=>!(k==='ratchet'&&BITR.includes(b.x.bit)));
const letra=(k,n)=>{const e=Object.entries(C[k]).find(([,v])=>v[0]===n);return e?e[0]:n};
const pieza=b=>{const x=b.x,cx=b.t==='CX'||b.t==='CE',g=b.t==='CX'?x.main:x.metal;return{blade:cx?(g==='Hurricane'?g+' '+x.chip:x.chip+' '+g):x.blade,assist:cx?[b.t==='CE'?letra('over',x.over):'',letra('assist',x.assist)].filter(Boolean).join(' '):'',ratchet:usa(b).includes('ratchet')?x.ratchet:'',bit:x.bit}};
const nombre=b=>{const x=b.x;return(b.t==='CX'||b.t==='CE'?[x.chip,b.t==='CE'?x.over:'',x.main&&b.t==='CX'?x.main:x.metal,x.assist]:[x.blade]).concat(usa(b).includes('ratchet')?x.ratchet:'',x.bit).filter(Boolean).join(' ')};
const vs=(k,n)=>{const v=C[k]?.[n];return!v?[]:Array.isArray(v[0])?v:v[1]};
function foto(k,n){let id;if(k==='assist'||k==='over'){n=letra(k,n)}const v=vs(k,n)[0];id=v&&v[0];return id?`<img src="../podio/fotos/m/${id[0]==='@'?id.slice(1):DIR[k]+'-'+id}.webp" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`:'<span class="nf"></span>'}
function lugar(p){
  if(p===4)return`<h2>4° lugar</h2><div class="et" id="cuarto" style="margin-top:12px">¿Hubo 4° lugar, y sabes sus beys?</div><div class="ops">${['Sí','No'].map(o=>`<button type="button" data-c4="${o}" aria-pressed="${S.cuarto===o}">${o}</button>`).join('')}</div>${S.cuarto==='Sí'?cuerpo(4):''}${pie()}`;
  return`<h2>${p}° lugar</h2>${cuerpo(p)}${pie()}`;
}
function cuerpo(p){const d=deck(p);return`<label for="bl">Blader<span class="ay">El apodo, no el nombre real.</span></label><input id="bl" data-bl="${p}" value="${esc(d.n)}" maxlength="40" autocomplete="off"><p class="ay" id="blh" style="margin-top:6px">${sabe(d.n)}</p>
${repite()?'':'<p class="ay" style="margin-top:12px">En este formato no se repiten piezas: las que ya usaste salen apagadas.</p>'}
${d.b.map((b,i)=>`<section class="caja bey" id="b${i}"><h3>Bey ${i+1}</h3><div class="ops" role="group" aria-label="Tipo del bey ${i+1}">${TB.map(([v,n])=>`<button type="button" data-tb="${v}" data-p="${p}" data-i="${i}" aria-pressed="${b.t===v}">${n}</button>`).join('')}</div>${b.t?`<p class="ay" style="margin-top:8px">${AYT[b.t]}</p>`+usa(b).map(k=>`<button type="button" class="pz" data-pz="${k}" data-p="${p}" data-i="${i}">${b.x[k]&&!b.l[k]?foto(k,b.x[k]):'<span class="nf"></span>'}<span><small>${NOM[k]}</small>${b.x[k]?`<b>${esc(b.x[k])}</b>`:'<span class="va">Elige</span>'}</span><span aria-hidden="true">›</span></button>`).join('')+(BITR.includes(b.x.bit)&&b.t!=='UI'?'<p class="ay" style="margin-top:8px">Este bit trae el ratchet incluido.</p>':''):'<p class="ay" style="margin-top:8px">Primero elige qué tipo de bey es.</p>'}</section>`).join('')}`}
const sabe=n=>!n.trim()?'':BL.has(n.trim().toUpperCase())?'Este blader ya aparece en el meta.':'Nombre nuevo en el meta. Revisa que esté bien escrito.';

/* ---------- Elegir una pieza ---------- */
let E=null;
function opciones(k,t){
  if(k==='blade'){const g=t==='OT'?['CO','CL','AN']:[t];return Object.keys(C.lin).filter(n=>g.includes(C.lin[n])).sort()}
  if(k==='assist'||k==='over')return Object.values(C[k]).map(v=>v[0]).sort();
  if(k==='metal')return[...Object.keys(C.metal),'Hurricane'].sort();
  if(k==='chip')return[...new Set([...Object.keys(C.chip),'Vegeta'])].sort();
  if(k==='bit'&&t==='UI')return Object.keys(C.bit).filter(b=>!BITR.includes(b)).sort();
  return Object.keys(C[k]).sort();
}
function usadas(p,i,k){const o=new Map();if(repite())return o;S.d[p-1].b.forEach((b,j)=>{if(j===i||!b.t||!usa(b).includes(k)||!b.x[k])return;if(k==='chip'&&!METALICOS.includes(b.x[k]))return;o.set(sinT(b.x[k]),j+1)});return o}
function abre(p,i,k){E={p,i,k,t:S.d[p-1].b[i].t};$('#dt').textContent=NOM[k]+' del bey '+(i+1);$('#dq').value='';lista();$('#d').showModal();$('#dg').scrollTop=0}
function lista(){
  const u=usadas(E.p,E.i,E.k),q=sinT($('#dq').value),sig=n=>E.k==='assist'||E.k==='over'?letra(E.k,n):E.k==='bit'?C.bit[n][0]:'';
  const l=opciones(E.k,E.t).filter(n=>!q||sinT(n+' '+(C.ali[n]||'')).includes(q)||sinT(sig(n))===q);
  $('#dg').innerHTML=l.map(n=>{const y=u.get(sinT(n)),s=sig(n);return`<button type="button" class="li" data-n="${esc(n)}" ${y?'disabled':''}>${foto(E.k,n)}<span>${esc(n)}${s?` <span class="ay">(${esc(s)})</span>`:''}${y?`<small>Ya está en el bey ${y}</small>`:''}</span></button>`}).join('')+
  `<div class="caja"><label for="li" style="margin-top:0">${l.length?'¿No aparece?':'No la encontramos.'}<span class="ay">Escribe el nombre completo.</span></label><input id="li" maxlength="40" autocomplete="off"><p class="err" id="lie" role="alert"></p><button type="button" class="bt" id="lib">Usar este nombre</button></div>`;
}
function pon(n,libre){const b=S.d[E.p-1].b[E.i];b.x[E.k]=n;libre?b.l[E.k]=1:delete b.l[E.k];guarda();const y=scrollY,s=`[data-pz="${E.k}"][data-i="${E.i}"]`;$('#d').close();pinta();scrollTo(0,y);const f=$(s);if(f)f.focus({preventScroll:true})}
$('#dx').onclick=()=>$('#d').close();$('#dq').oninput=lista;
$('#dg').onclick=e=>{const b=e.target.closest('.li');if(b)return pon(b.dataset.n);if(e.target.id==='lib'){const v=$('#li').value.replace(/[|\n]/g,' ').replace(/\s+/g,' ').trim();if(v.length<2&&E.k!=='bit')return $('#lie').textContent='Escribe el nombre completo.';if(!v)return;const ig=opciones(E.k,E.t).find(n=>sinT(n)===sinT(v));if(usadas(E.p,E.i,E.k).get(sinT(v)))return $('#lie').textContent='Esa pieza ya está en otro bey.';if(E.k==='ratchet'&&!/^[0-9M]-\d\d$/i.test(v))return $('#lie').textContent='El ratchet se escribe así: 1-60.';pon(ig||v,!ig)}};

/* ---------- Revisar cada paso ---------- */
function falla(id,t){$$('.err:not([role])').forEach(x=>x.remove());$$('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));const e=document.getElementById(id);if(!e)return false;e.setAttribute('aria-invalid','true');const q=document.createElement('p');q.className='err';q.textContent=t;const tras=e.matches('.et')?e.nextElementSibling:e.matches('.ck input')?e.parentElement:e;tras.after(q);e.scrollIntoView({block:'center'});if(e.matches('input,select,textarea'))e.focus({preventScroll:true});return false}
function pide(l){for(const[k,t]of l)if(!String(S.t[k]||'').trim())return falla(k,t);return true}
function fechaOk(){return S.t.fecha>='2025-01-01'&&S.t.fecha<=hoy()?true:falla('fecha','Revisa la fecha: no puede ser futura.')}
const V={
torneo(){const t=S.t;if(!t.clase)return falla('clase','Elige una opción.');if(t.clase==='Por equipos')return falla('clase','Los torneos por equipos todavía no se pueden enviar.');
  if(!pide([['nombre','Escribe el nombre.'],['fecha','Elige la fecha.']])||!fechaOk())return false;if(!pide([['comunidad','Elige la comunidad.']]))return false;
  if(t.comunidad==='NO'){if(!pide([['cNombre','Escribe el nombre.'],['cCuenta','Escribe su Instagram.'],['cRegion','Elige la región.']]))return false;if(!/^[\w.]{2,30}$/.test(cta(t.cCuenta)))return falla('cCuenta','Escribe solo la cuenta. Ej: beybladela')}
  if(!pide([['liga','Escribe la liga, o repite el nombre de la comunidad.'],['gente','Escribe cuántas personas jugaron.']]))return false;if(!/^\d+$/.test(t.gente)||+t.gente<4||+t.gente>999)return falla('gente','Escribe un número entre 4 y 999.');
  if(!pide([['formato','Elige el formato.']]))return false;if(t.formato==='OTRO'&&!pide([['fNombre','Escribe el nombre del formato.'],['nBeys','Elige cuántos beys.'],['repite','Elige una opción.']]))return false;
  return pide([['hayBan','Elige una opción.']])&&(t.hayBan!=='Sí'||pide([['ban','Escribe las piezas baneadas.']]))},
pruebas(){const t=S.t;if(t.ig&&!IG.test(t.ig.trim()))return falla('ig','Pega el enlace de una publicación o reel de Instagram.');if(!t.ig&&F.fotos.length<2)return falla('ig','Pon el enlace de Instagram, o sube al menos 2 fotos.');
  if(t.formato==='OTRO'){if(!pide([['reglas','Explica las reglas.']]))return false;if(t.rLink&&!/^https:\/\/\S+\.\S+/.test(t.rLink.trim()))return falla('rLink','El enlace tiene que empezar con https://');if(!t.rLink&&!F.reglas.length)return falla('rLink','Pon un enlace a las reglas o sube un archivo.')}return true},
lugar(p){if(p===4){if(!S.cuarto)return falla('cuarto','Elige una opción.');if(S.cuarto==='No')return true}
  const d=deck(p);if(!d.n.trim())return falla('bl','Escribe el blader.');const o=S.d.findIndex((x,j)=>j!==p-1&&(j<3||S.cuarto==='Sí')&&x.n.trim()&&x.n.trim().toUpperCase()===d.n.trim().toUpperCase());if(o>=0)return falla('bl','Ese blader ya está en el '+(o+1)+'° lugar.');
  for(let i=0;i<d.b.length;i++){const b=d.b[i];if(!b.t)return falla('b'+i,'Elige qué tipo de bey es.');const f=usa(b).find(k=>!b.x[k]);if(f)return falla('b'+i,'Falta el '+NOM[f].toLowerCase()+'.');const r=usa(b).find(k=>usadas(p,i,k).get(sinT(b.x[k])));if(r)return falla('b'+i,'Se repite '+b.x[r]+'. En este formato no se puede.')}return true},
quien(){if(!pide([['yo','Escribe tu Instagram.']]))return false;if(!/^[\w.]{2,30}$/.test(cta(S.t.yo)))return falla('yo','Escribe solo tu cuenta. Ej: mi_cuenta');if(!pide([['rol','Elige una opción.']]))return false;for(const k of['ok1','ok2'])if(!$('#'+k).checked)return falla(k,'Tienes que marcarlo para enviar.');return true},
corregir(){if(!pide([['nombre','Escribe el nombre.'],['fecha','Elige la fecha.']])||!fechaOk()||!pide([['mal','Cuéntanos qué está mal.']]))return false;if(S.t.ig&&!IG.test(S.t.ig.trim()))return falla('ig','Pega el enlace de una publicación o reel de Instagram.');return S.t.ig||F.fotos.length?true:falla('ig','Pon un enlace o sube una foto.')}
};
async function sigue(){
  const n=pasos()[S.p];
  if(n==='correo')return S.tk?ve(S.p+1):0;
  if(n==='torneo'||n==='pruebas'){if(V[n]())ve(S.p+1);return}
  if(n[0]==='l'){if(V.lugar(+n[1]))ve(S.p+1);return}
  if(n==='corregir'&&!V.corregir())return;
  if(n==='enviar'){ // por si volvió atrás, cambió el formato o recargó la página
    if(!S.t.ig&&F.fotos.length<2||S.t.formato==='OTRO'&&!S.t.rLink&&!F.reglas.length){ve(3);return V.pruebas()}
    for(const p of lugares()){const d=S.d[p-1];if(!d||d.b.length!==beys()||d.b.some(b=>!b.t||usa(b).some(k=>!b.x[k]))||d.b.some((b,i)=>usa(b).some(k=>usadas(p,i,k).get(sinT(b.x[k]))))){ve(3+p);return V.lugar(p)}}
  }
  if(V.quien())manda();
}
async function manda(){
  if(ocupado)return;ocupa('Enviando… no cierres la página');const t=S.t,c=S.tipo==='podio'?com():{};
  const x={tipo:S.tipo,nombre:t.nombre,fecha:t.fecha,ig:(t.ig||'').trim(),yo:cta(t.yo),rol:t.rol,corregir:t.mal||''};
  if(S.tipo==='podio')Object.assign(x,{clase:t.clase,liga:t.liga,gente:+t.gente,cuenta:c.cuenta,cNombre:c.nombre,cRegion:c.region||'',formato:formato(),especial:t.formato==='OTRO',repite:repite(),n:beys(),reglas:t.formato==='OTRO'?t.reglas:'',rLink:t.formato==='OTRO'?(t.rLink||'').trim():'',decks:lugares().map(p=>({p,n:S.d[p-1].n.trim(),b:S.d[p-1].b.map(b=>Object.assign(pieza(b),{libre:Object.keys(b.l).some(k=>usa(b).includes(k))}))}))});
  const r=await api({a:'enviar',tk:S.tk,x,fotos:F.fotos,archivos:t.formato==='OTRO'&&S.tipo==='podio'?F.reglas:[]});libre();
  if(!r.ok){if(r.entrar){S.tk='';S.pedido=0;ve(1);const e=document.createElement('p');e.className='err';e.setAttribute('role','alert');e.textContent=r.m;$('h2').after(e);return}$('#mal').textContent=r.m;return}
  const co=S.correo,tk=S.tk;S=nuevo();S.correo=co;S.tk=tk;F={fotos:[],reglas:[]};guarda();
  $('#m').innerHTML=`<h2>¡Recibido!</h2><p>Guarda este código para ver cómo va tu envío:</p><p class="cod">${esc(r.codigo)}</p><p>${r.ig?'Se revisa el sábado. A veces lo vemos antes, pero no es seguro.':'Como mandaste solo fotos, lo revisará una persona cuando pueda.'} Te avisaremos a ${esc(co)}.</p><p class="ay" style="margin-top:12px">Te quedan ${r.quedan} envíos esta semana.</p><button type="button" class="bt p" data-a="ini">Volver al inicio</button>`;scrollTo(0,0);
}
async function api(o){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),120000),r=await fetch(API,{method:'POST',body:JSON.stringify(o),signal:c.signal});clearTimeout(t);return await r.json()}catch(e){return{ok:false,m:'No se pudo conectar. Revisa tu internet y prueba de nuevo.'}}}
function ocupa(t){ocupado=true;const b=$('.pie .p')||$('[data-a=pide]');$$('#m button').forEach(x=>x.disabled=true);if(b){b.dataset.v=b.textContent;b.textContent=t}}
function libre(){ocupado=false;$$('#m button').forEach(x=>{x.disabled=false;if(x.dataset.v&&!x.dataset.o)x.textContent=x.dataset.v})}

/* ---------- Archivos ---------- */
const b64=b=>new Promise((s,n)=>{const r=new FileReader();r.onload=()=>s(r.result.split(',')[1]);r.onerror=n;r.readAsDataURL(b)});
async function achica(f){const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await i.decode();const k=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);const b=await new Promise(s=>c.toBlob(s,'image/jpeg',.8));return{nombre:'foto.jpg',tipo:'image/jpeg',b:await b64(b)}}finally{URL.revokeObjectURL(u)}} // al redibujarla también se borra la ubicación que guarda el celular
async function agrega(k,l){let m='';for(const f of l){if(F[k].length>=(k==='fotos'?MAXF:1))break;try{if(f.type==='application/pdf'&&k==='reglas'){if(f.size>3e6){m='El PDF pesa más de 3 MB. Sube uno más liviano o pon un enlace.';continue}F[k].push({nombre:f.name.slice(0,60),tipo:f.type,b:await b64(f)})}else F[k].push(await achica(f))}catch(e){m='No se pudo abrir una imagen. Prueba con otra o con una captura.'}}const y=scrollY;pinta();scrollTo(0,y);if(m)falla(document.getElementById(k)?k:'ig',m)}

/* ---------- Toques ---------- */
const m=$('#m');
m.oninput=e=>{const q=e.target;if(q.dataset.t)S.t[q.dataset.t]=q.value;if(q.dataset.bl){S.d[q.dataset.bl-1].n=q.value;$('#blh').textContent=sabe(q.value)}guarda()};
m.onchange=e=>{const q=e.target;if(q.dataset.f)return agrega(q.dataset.f,[...q.files]);if(q.dataset.r||q.dataset.t==='ig'){const y=scrollY,id=q.id;if(q.dataset.r&&(id==='rol'||id==='cRegion'||id==='nBeys'))return;const mar=$$('.ck input').map(x=>x.checked);pinta();$$('.ck input').forEach((x,i)=>x.checked=mar[i]);scrollTo(0,y);if(q.dataset.r)document.getElementById(id)?.focus({preventScroll:true})}};
m.onclick=async e=>{
  const b=e.target.closest('button');if(!b||ocupado)return;const D=b.dataset,y=scrollY,re=()=>{guarda();pinta();scrollTo(0,y)};
  if(D.ini){if(S.tipo!==D.ini){S.tipo=D.ini;if(D.ini==='correccion')S.t=Object.assign({},S.t,{nombre:'',fecha:'',ig:''});F={fotos:[],reglas:[]}}return ve(S.tk?2:1)}
  if(D.o){S.t[D.o]=D.v;re();$(`[data-o="${D.o}"][data-v="${CSS.escape(D.v)}"]`)?.focus({preventScroll:true});return}
  if(D.c4){S.cuarto=D.c4;return re()}
  if(D.tb){const x=S.d[D.p-1].b[D.i];if(x.t!==D.tb){const o=x.x,l=x.l,q=D.tb==='UI'&&BITR.includes(o.bit);x.t=D.tb;x.x=q?{}:{bit:o.bit};if(CAMPOS[D.tb].includes('ratchet'))x.x.ratchet=o.ratchet;x.l={};['bit','ratchet'].forEach(k=>{if(l[k]&&x.x[k])x.l[k]=1})}return re()}
  if(D.pz)return abre(+D.p,+D.i,D.pz);
  if(D.q){F[D.q].splice(+D.i,1);return re()}
  switch(D.a){
    case'atras':return ve(S.p-1);case'sigue':return sigue();case'ini':return ve(0);case'otro':S.tk='';S.pedido=0;return ve(1);
    case'pide':{const c=$('#correo').value.trim();if(!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/i.test(c))return falla('correo','Escribe un correo válido.');S.correo=c;ocupa('Enviando…');b.textContent='Enviando…';const r=await api({a:'codigo',correo:c});libre();if(!r.ok){b.textContent='Enviar código';return falla('correo',r.m)}S.pedido=1;ve(1);$('#num').focus();return}
    case'entra':{const c=$('#num').value.replace(/\D/g,'');if(c.length!==6)return falla('num','Son 6 números.');ocupa('Revisando…');const r=await api({a:'entrar',correo:S.correo,codigo:c});libre();if(!r.ok)return falla('num',r.m);S.tk=r.tk;S.pedido=0;return ve(2)}
    case'estado':{const c=$('#cod').value.trim().toUpperCase(),o=$('#est');if(!/^BX-[A-Z0-9]{6}$/.test(c)){o.textContent='El código se ve así: BX-ABC234.';return}o.textContent='Buscando…';o.textContent=(await api({a:'estado',codigo:c})).m;return}
  }
};
(async()=>{try{const g=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()});[C,M]=await Promise.all([g('../podio/catalogo.json'),g('../datos.json')]);M.decks.forEach(d=>BL.add(d[2].toUpperCase()));if(S.p>=pasos().length||(!S.tk&&S.p>1))S.p=S.tk?0:Math.min(S.p,1);pinta()}catch(e){$('#m').innerHTML='<p>No se pudo cargar el formulario. Revisa tu internet y recarga la página.</p>'}})();
