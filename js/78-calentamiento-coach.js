/* ═══ Reto Fit CCA: calentamiento del entrenador ═══
   Módulo cargado por index.html en orden (script clásico: comparte el ámbito global). Estilos en css/estilos.css (.cal-*).
   · El entrenador escribe en Mi filosofía (paso "Anatomía de tu sesión") cómo inicia su sesión: pasos con nombre,
     cantidad, nota y a qué días aplican (todos · pierna · torso · cardio). Se guarda en filosofia.calentamiento.
   · En el editor de rutinas (pestaña Rutina) cada día de entreno lo muestra arriba de los ejercicios; se puede
     ajustar solo para un socio (socio.calentamiento) o volver al de la filosofía.
   · El socio lo ve en "Calienta" (js/63-plan-intro.js). Sin calentamiento propio se usa el del sistema
     (lubricación articular + 3 pasos según el tipo de día).
   · No es un ejercicio: no suma series ni carga, pero sí minutos a la duración del día (minutosDia). ═══ */

const CAL_DIAS=[['todos','Todos los días'],['pierna','Pierna'],['torso','Torso'],['cardio','Cardio'],['general','Full body y otros']];
const CAL_SUGERIDOS=[
  {t:'Lubricación articular',v:'1 min',det:'Cabeza a pies: cuello, hombros, codos, muñecas, cadera, rodillas, tobillos. 5 círculos por lado.',dias:'todos'},
  {t:'Caminadora o bici',v:'3 min',det:'Ritmo suave, que puedas platicar.',dias:'todos'},
  {t:'Sentadilla sin peso',v:'2 × 10',det:'',dias:'pierna'},
  {t:'Zancadas alternas',v:'1 × 8 por pierna',det:'',dias:'pierna'},
  {t:'Círculos de hombro',v:'2 × 10',det:'',dias:'torso'},
  {t:'Lagartijas en pared',v:'1 × 10',det:'',dias:'torso'}
];
const CAL_CHIPS=[['Sentadilla sin peso','2 × 10'],['Zancadas alternas','1 × 8 por pierna'],['Círculos de hombro','2 × 10'],['Puente de glúteo con liga','2 × 12'],['Face pull con liga','2 × 15'],['Plancha','2 × 20 s'],['Saltos de tijera','1 min']];

/* ── Preparación fija antes de la rutina (Mi filosofía → "Cómo inicias tu sesión") ──
   prep = {lub:true, aer:{on,eq,min}, mov:{on,ids:[]}}   ·   aprox = {on, n:2|3, ids:[ids del catálogo]}
   Orden en la pantalla de Comenzar: lubricación → subida de frecuencia cardíaca → movilidad → lo que escribió el entrenador. */
const CAL_LUB_DET='Cuello, hombros, codos, muñecas, cadera, rodillas y tobillos: 5 círculos lentos por lado, de cabeza a pies.';
const CAL_AER={caminadora:['Caminadora','caminata-inclinada'],eliptica:['Elíptica','eliptica'],bici:['Bicicleta','bicicleta-estatica'],remo:['Remo','remo-ergometro'],libre:['Caminadora, elíptica o bici','caminata-inclinada']};
const CAL_MOV=[
  {id:'hombro',nm:'Círculos de hombro',v:'10 hacia atrás',dias:'torso',img:'circulos-de-hombro',como:'De pie, brazos sueltos; dibuja círculos amplios sin tensar el cuello.'},
  {id:'hombro_banda',nm:'Movilidad de hombro con banda',v:'10 reps',dias:'torso',img:'movilidad-de-hombro-con-banda',como:'Brazos rectos y agarre amplio; pasa la banda por encima de la cabeza hasta atrás y regresa.'},
  {id:'pared',nm:'Deslizamientos en pared',v:'10 reps',dias:'torso',img:'deslizamientos-en-pared',como:'Espalda y antebrazos pegados a la pared; sube y baja los brazos sin despegarlos.'},
  {id:'toracica',nm:'Movilidad de columna torácica',v:'8 por lado',dias:'torso',img:'movilidad-de-columna-toracica',como:'En cuatro apoyos, una mano en la nuca; gira abriendo el codo hacia el techo y regresa.'},
  {id:'gato',nm:'Gato-camello',v:'10 lentas',dias:'todos',img:'gato-camello',como:'En cuatro apoyos, redondea y arquea la espalda poco a poco, vértebra por vértebra.'},
  {id:'rot_columna',nm:'Rotación de columna acostado',v:'8 por lado',dias:'todos',img:'rotacion-de-columna-acostado',como:'Rodillas dobladas caen a un lado con los hombros pegados al piso; regresa lento.'},
  {id:'estocada',nm:'Estocada con rotación torácica',v:'6 por lado',dias:'todos',img:'estocada-con-rotacion-toracica',como:'Zancada profunda, mano interna al piso; gira el otro brazo hacia el techo siguiéndolo con la mirada.'},
  {id:'bird',nm:'Bird dog',v:'8 por lado',dias:'todos',img:'bird-dog',como:'En cuatro apoyos, estira brazo y pierna contrarios sin mover la cadera; regresa lento.'},
  {id:'cadera',nm:'Movilidad de cadera',v:'8 por lado',dias:'pierna',img:'movilidad-de-cadera',como:'Círculos amplios con la rodilla; la pelvis no gira y el abdomen se mantiene firme.'},
  {id:'sentadilla',nm:'Sentadilla profunda',v:'6 con pausa de 3 s',dias:'pierna',img:'sentadilla-profunda',como:'Pies un poco más abiertos que los hombros; baja hasta donde puedas con talones en el piso y empuja las rodillas hacia afuera.'},
  {id:'tobillo',nm:'Círculos de tobillo',v:'10 por lado',dias:'pierna',img:'circulos-de-tobillo',como:'Apoya la punta del pie y dibuja círculos amplios y lentos.'},
  {id:'tobillo_activo',nm:'Estiramiento activo de tobillo',v:'10 por lado',dias:'pierna',img:'estiramiento-activo-de-tobillo',como:'Pie cerca de la pared; lleva la rodilla al frente sin despegar el talón y regresa.'},
  {id:'puente',nm:'Puente de glúteo',v:'12 reps',dias:'pierna',img:'puente-de-gluteo',como:'Acostado, rodillas dobladas; sube la cadera apretando glúteo y baja lento.'},
  {id:'lateral_banda',nm:'Caminata lateral con banda',v:'10 por lado',dias:'pierna',img:'caminata-lateral-con-banda',como:'Banda arriba de las rodillas, media sentadilla; pasos cortos de lado sin juntar los pies.'}
];
const CAL_MOV_IDX=Object.fromEntries(CAL_MOV.map(m=>[m.id,m]));
const CAL_MOV_AUTO={torso:['hombro','toracica','hombro_banda'],pierna:['cadera','sentadilla','tobillo'],general:['gato','cadera','hombro'],cardio:['tobillo','cadera']};
const CAL_PREP_SIS={lub:true,aer:{on:true,eq:'libre',min:5},mov:{on:true,ids:[]}};   // sin calentamiento del entrenador
const CAL_PREP_BASE={lub:true,aer:{on:false,eq:'caminadora',min:5},mov:{on:false,ids:[]}};   // punto de partida en Mi filosofía
// Multiarticulares de peso libre o carga alta donde siempre va aproximación (además del primer ejercicio de fuerza)
const CAL_APROX_IDS=['sentadilla','peso_muerto','remo_barra','press_militar','jalon'];
const CAL_APROX_SIS={on:true,n:3,ids:CAL_APROX_IDS.slice()};

/* ── De dónde sale el calentamiento ── */
function calLimpia(l){ return comoArray(l).filter(p=>p&&String(p.t||'').trim()); }
function calDeCoach(ent){
  const c=ent&&ent.filosofia&&ent.filosofia.calentamiento;
  return c&&c.activo!==false?calLimpia(c.pasos):[];
}
function calPrepActiva(prep){ return !!(prep&&(prep.lub!==false||(prep.aer&&prep.aer.on)||(prep.mov&&prep.mov.on))); }
function calTienePropio(filo){ const c=filo&&filo.calentamiento; return !!(c&&c.activo!==false&&(calLimpia(c.pasos).length||calPrepActiva(c.prep))); }
function calFuente(s){
  const ent=s&&s.entrenadorId?getEntrenador(s.entrenadorId):null;
  const c=ent&&ent.filosofia&&ent.filosofia.calentamiento, act=!!(c&&c.activo!==false);
  const prepC=act&&c.prep?c.prep:null, pasosC=act?calLimpia(c.pasos):[];
  const aprox=(c&&c.aprox)||CAL_APROX_SIS, deCoach=!!(prepC||pasosC.length);
  const prep=deCoach?prepC:CAL_PREP_SIS;
  const aj=s&&s.calentamiento&&calLimpia(s.calentamiento.pasos);
  if(aj&&aj.length) return {pasos:aj,fuente:'socio',ent,prep,aprox};
  if(deCoach) return {pasos:pasosC,fuente:'coach',ent,prep,aprox};
  return {pasos:[],fuente:'sistema',ent,prep,aprox};
}
function calMovToca(m,cat){ return m.dias==='todos'||cat==='general'||m.dias===cat; }
// Pasos escritos que repiten un bloque fijo ya activo (ej. "Lubricación articular" escrito a mano)
function calDuplica(p,prep){
  if(!prep) return false; const t=String(p.t||'');
  return (prep.lub!==false && /lubricaci/i.test(t))
    || (prep.aer&&prep.aer.on && /caminadora|el[ií]ptica|\bbici|remo|cardio suave|camina suave/i.test(t))
    || (prep.mov&&prep.mov.on && /^movilidad/i.test(t));
}
// Pasos que tocan en un día según su tipo (pierna / torso / cardio / general)
function calPasosDia(s,d){
  const cat=introTipoCal(d&&d.tipo), f=calFuente(s), prep=f.prep, out=[];
  if(prep){
    if(prep.lub!==false) out.push({t:'Lubricación articular',v:'2 min',det:CAL_LUB_DET,bloque:'lub',img:'movilidad-articular-dinamica'});
    const a=prep.aer||{};
    if(a.on){
      const [nm,img]=CAL_AER[a.eq]||CAL_AER.libre, m=Math.min(10,Math.max(5,parseInt(a.min)||5));
      out.push({t:nm,v:m+' min',det:'Sube tu frecuencia cardíaca poco a poco: ritmo en el que todavía puedas platicar.',bloque:'aer',img});
    }
    const mv=prep.mov||{};
    if(mv.on){
      let ids=comoArray(mv.ids).filter(id=>CAL_MOV_IDX[id]&&calMovToca(CAL_MOV_IDX[id],cat));
      if(!ids.length) ids=CAL_MOV_AUTO[cat]||CAL_MOV_AUTO.general;
      ids.forEach(id=>{ const m=CAL_MOV_IDX[id]; out.push({t:m.nm,v:m.v,det:m.como,bloque:'mov',img:m.img}); });
    }
  }
  const libres=(f.pasos||[]).filter(p=>!p.dias||p.dias==='todos'||p.dias===cat).filter(p=>!calDuplica(p,prep))
    .map(p=>Object.assign({},p,{bloque:'libre'}));
  return {pasos:[...out,...libres],fuente:f.fuente,ent:f.ent,prep,aprox:f.aprox,cat};
}
// Minutos aproximados: "3 min" cuenta 3; "2 × 10" ≈ 45 s por serie; "30 s" en segundos
function calMinPaso(v){
  v=String(v||'');
  let m=v.match(/(\d+(?:[.,]\d+)?)\s*min/i); if(m) return parseFloat(m[1].replace(',','.'));
  m=v.match(/(\d+)\s*[×x]\s*(\d+)\s*s\b/i); if(m) return (+m[1])*(+m[2]+15)/60;
  m=v.match(/(\d+)\s*[×x]/i); if(m) return (+m[1])*0.75;
  m=v.match(/(\d+)\s*s\b/i); if(m) return (+m[1])/60;
  return 1;
}
function calMinutos(pasos){ return Math.max(1,Math.round(pasos.reduce((a,p)=>a+calMinPaso(p.v),0))); }

// La duración del día incluye el calentamiento
if(typeof minutosDia==='function'){
  const _mdOrig=minutosDia;
  window.minutosDia=minutosDia=function(d,s){
    const m=_mdOrig(d,s); if(!m) return m;
    try{
      const so=s||(typeof cdSocio==='function'?cdSocio():null);
      return Math.round((m+calMinutos(calPasosDia(so,d).pasos))/5)*5;
    }catch(_){ return m; }
  };
}

/* ── Editor de pasos (sirve para la filosofía y para el ajuste de un socio) ──
   ref 'f' = filoDraft.calentamiento · ref 's:CODE' = socio.calentamiento */
function calRefLista(ref){
  if(ref==='f'){
    if(!filoDraft.calentamiento||typeof filoDraft.calentamiento!=='object') filoDraft.calentamiento={activo:true,pasos:[]};
    filoDraft.calentamiento.pasos=comoArray(filoDraft.calentamiento.pasos);
    return filoDraft.calentamiento.pasos;
  }
  const s=getSocio(ref.slice(2)); if(!s) return [];
  if(!s.calentamiento) s.calentamiento={pasos:[]};
  s.calentamiento.pasos=comoArray(s.calentamiento.pasos);
  return s.calentamiento.pasos;
}
function calTocado(ref){ if(ref!=='f'&&typeof staffDirty!=='undefined') staffDirty.add(ref.slice(2)); }
function calRepintar(ref){
  if(ref==='f'){ const el=document.getElementById('cal-ed-f'); if(el) el.outerHTML=calEdHTML('f'); return; }
  rtRefrescar(ref.slice(2));
}
function calEdHTML(ref){
  const l=calRefLista(ref), q=`'${esc(ref)}'`;
  const fila=(p,i)=>`<div class="cal-row">
      <div class="cal-row-a">
        <input class="cal-in cal-t" value="${esc(p.t||'')}" placeholder="Paso, ej. Lubricación articular" aria-label="Nombre del paso ${i+1}" onchange="calSet(${q},${i},'t',this.value)">
        <input class="cal-in cal-v" value="${esc(p.v||'')}" placeholder="1 min" aria-label="Cantidad del paso ${i+1}" onchange="calSet(${q},${i},'v',this.value)">
      </div>
      <input class="cal-in cal-d" value="${esc(p.det||'')}" placeholder="Nota corta (opcional)" aria-label="Nota del paso ${i+1}" onchange="calSet(${q},${i},'det',this.value)">
      <div class="cal-row-b">
        <select class="cal-in cal-s" aria-label="Días del paso ${i+1}" onchange="calSet(${q},${i},'dias',this.value)">${CAL_DIAS.map(([v,t])=>`<option value="${v}"${(p.dias||'todos')===v?' selected':''}>${t}</option>`).join('')}</select>
        <button type="button" class="cal-ib" aria-label="Subir" ${i?'':'disabled'} onclick="calMover(${q},${i},-1)">${ico('up')}</button>
        <button type="button" class="cal-ib dn" aria-label="Bajar" ${i<l.length-1?'':'disabled'} onclick="calMover(${q},${i},1)">${ico('up')}</button>
        <button type="button" class="cal-ib" aria-label="Quitar paso" onclick="calQuitar(${q},${i})">${ico('trash')}</button>
      </div>
    </div>`;
  const usados=new Set(l.map(p=>String(p.t||'').toLowerCase()));
  const chips=CAL_CHIPS.filter(([t])=>!usados.has(t.toLowerCase()));
  return `<div class="cal-ed" id="cal-ed-${ref==='f'?'f':'s'}">
    ${l.length?l.map(fila).join(''):`<div class="cal-vacio"><p>Aún no escribes tu calentamiento. Puedes partir del sugerido y cambiarlo a tu manera.</p>
      <button type="button" class="sd-b p" onclick="calSugerido(${q})">${ico('spark')}Empezar con el sugerido</button></div>`}
    <button type="button" class="cal-add" onclick="calAgregar(${q})">${ico('plus')}Agregar paso</button>
    ${chips.length?`<div class="cal-chips">${chips.map(([t,v])=>`<button type="button" onclick="calAgregar(${q},'${esc(t)}','${esc(v)}')">${ico('plus')}${esc(t)}</button>`).join('')}</div>`:''}
  </div>`;
}
function calSet(ref,i,campo,val){ const l=calRefLista(ref); if(!l[i]) return; l[i][campo]=String(val||'').trim(); calTocado(ref); }
function calMover(ref,i,dir){ const l=calRefLista(ref), j=i+dir; if(!l[i]||!l[j]) return; [l[i],l[j]]=[l[j],l[i]]; calTocado(ref); calRepintar(ref); }
function calQuitar(ref,i){ const l=calRefLista(ref); l.splice(i,1); calTocado(ref); calRepintar(ref); }
function calAgregar(ref,t,v){
  calRefLista(ref).push({t:t||'',v:v||'',det:'',dias:'todos'}); calTocado(ref); calRepintar(ref);
  if(!t) setTimeout(()=>{ const ins=document.querySelectorAll('.cal-ed .cal-t'); ins[ins.length-1]?.focus(); },30);
}
function calSugerido(ref){ const l=calRefLista(ref); l.splice(0,l.length,...JSON.parse(JSON.stringify(CAL_SUGERIDOS))); calTocado(ref); calRepintar(ref); }

/* ── Mi filosofía: bloque "Cómo inicias tu sesión" ── */
function calFiloC(){
  calRefLista('f'); const C=filoDraft.calentamiento;
  if(!C.prep||typeof C.prep!=='object') C.prep=JSON.parse(JSON.stringify(CAL_PREP_BASE));
  C.prep.aer=Object.assign({on:false,eq:'caminadora',min:5},C.prep.aer||{});
  C.prep.mov=Object.assign({on:false,ids:[]},C.prep.mov||{}); C.prep.mov.ids=comoArray(C.prep.mov.ids);
  if(!C.aprox||typeof C.aprox!=='object') C.aprox=JSON.parse(JSON.stringify(CAL_APROX_SIS));
  C.aprox.ids=aproxIds(C.aprox); delete C.aprox.a;
  return C;
}
function calSw(on,fn,tit,sub){
  return `<label class="cal-sw cal-blq-h"><span><b>${tit}</b><small>${sub}</small></span><input type="checkbox" ${on?'checked':''} onchange="${fn}"></label>`;
}
function calFiloHTML(){
  const C=calFiloC(), P=C.prep, A=C.aprox, on=C.activo!==false;
  const aerOps=[['caminadora','Caminadora'],['eliptica','Elíptica'],['bici','Bicicleta'],['remo','Remo'],['libre','Que elija']];
  const zona={torso:'Torso',pierna:'Pierna',todos:'Todos los días'};
  return `<div class="cal-filo" id="cal-filo">
    <div class="q-sub" style="margin:4px 0 4px">Cómo inicias tu sesión</div>
    <p class="cal-ayuda">Lo que eliges aquí le aparece a cada socio al presionar Comenzar, antes de su primer ejercicio, en este orden y con fotos.</p>
    <label class="cal-sw"><span><b>Usarlo en todas mis rutinas</b><small>Si lo apagas, se usa el calentamiento del sistema</small></span>
      <input type="checkbox" ${on?'checked':''} onchange="filoDraft.calentamiento.activo=this.checked"></label>

    <section class="cal-blq${P.lub!==false?' on':''}">
      ${calSw(P.lub!==false,'calPrep(\'lub\',this.checked)','1 · Lubricación articular','Cuello a tobillos, 5 círculos por lado · 2 min')}
    </section>

    <section class="cal-blq${P.aer.on?' on':''}">
      ${calSw(P.aer.on,'calPrep(\'aer.on\',this.checked)','2 · Subida de frecuencia cardíaca','Aeróbico suave de 5 a 10 min para entrar en calor')}
      ${P.aer.on?`<div class="cal-blq-b">
        <div class="cal-seg" role="radiogroup" aria-label="Equipo">${aerOps.map(([v,t])=>{ const img=(CAL_AER[v]||CAL_AER.libre)[1];
          return `<button type="button" role="radio" aria-checked="${P.aer.eq===v}" class="cal-eq${P.aer.eq===v?' sel':''}" onclick="calPrep('aer.eq','${v}')">${v==='libre'?`<span class="cal-eq-i">${ico('shuffle')}</span>`:pic(['ejercicios/mini-'+img,'ejercicios/'+img],'dumbbell','thumb')}<span>${t}</span></button>`; }).join('')}</div>
        <label class="cal-min"><span>Duración</span><select onchange="calPrep('aer.min',+this.value)">${[5,6,7,8,9,10].map(m=>`<option value="${m}"${(+P.aer.min||5)===m?' selected':''}>${m} min</option>`).join('')}</select></label>
      </div>`:''}
    </section>

    <section class="cal-blq${P.mov.on?' on':''}">
      ${calSw(P.mov.on,'calPrep(\'mov.on\',this.checked)','3 · Movilidad articular','Ejercicios del catálogo, con su foto')}
      ${P.mov.on?`<div class="cal-blq-b">
        <p class="cal-ayuda">Elige los que usas. Cada día se ponen los que tocan: torso, pierna o todos. Si no eliges ninguno para un día, la app pone 3 según el día.</p>
        <div class="cal-movs">${CAL_MOV.map(m=>{ const sel=P.mov.ids.includes(m.id);
          return `<button type="button" class="cal-mov${sel?' sel':''}" aria-pressed="${sel}" onclick="calMovSel('${m.id}')">${pic(['ejercicios/mini-'+m.img,'ejercicios/'+m.img],'dumbbell','thumb')}<span><b>${esc(m.nm)}</b><small>${esc(m.v)} · ${zona[m.dias]}</small></span><i aria-hidden="true">${ico('check')}</i></button>`; }).join('')}</div>
      </div>`:''}
    </section>

    <section class="cal-blq on">
      <div class="cal-blq-h"><span><b>4 · Tu calentamiento escrito</b><small>Opcional: lo que haces a tu manera, después de lo anterior</small></span></div>
      <div class="cal-blq-b">${calEdHTML('f')}</div>
    </section>

    <section class="cal-blq${A.on?' on':''}">
      ${calSw(A.on,'calAprox(\'on\',this.checked)','Aproximación de carga','Series ligeras antes de la serie 1 de los ejercicios pesados')}
      ${A.on?`<div class="cal-blq-b">
        <div class="cal-opts">
          <button type="button" class="${+A.n===2?'sel':''}" aria-pressed="${+A.n===2}" onclick="calAprox('n',2)"><b>2 series</b><small>8 reps al 50% · 3 al 70%</small></button>
          <button type="button" class="${+A.n!==2?'sel':''}" aria-pressed="${+A.n!==2}" onclick="calAprox('n',3)"><b>3 series</b><small>8 reps al 50% · 5 al 60% · 3 al 70%</small></button>
        </div>
        ${calAproxEjHTML(A)}
        <p class="cal-ayuda">El socio las ve en su sesión con el peso ya calculado sobre su peso de trabajo. No cuentan como series.</p>
      </div>`:''}
    </section>
  </div>`;
}
function calFiloRepintar(){ const el=document.getElementById('cal-filo'); if(el) el.outerHTML=calFiloHTML(); }
function calPrep(path,val){
  const P=calFiloC().prep, [a,b]=path.split('.');
  if(b) P[a][b]=val; else P[a]=val;
  calFiloRepintar();
}
function calMovSel(id){
  const l=calFiloC().prep.mov.ids, i=l.indexOf(id);
  if(i>=0) l.splice(i,1); else l.push(id);
  calFiloRepintar();
}
function calAprox(k,val){ calFiloC().aprox[k]=val; calFiloRepintar(); }
// Dónde va la aproximación: el primero de fuerza (siempre) + los ejercicios que elige el entrenador
function calAproxCands(){
  return KB_EJERCICIOS.filter(x=>x.z!=='corporal' && !x.rondas && x.enf!=='cardio' && !x.cont).slice()
    .sort((a,b)=>(b.t==='c')-(a.t==='c') || a.nm.localeCompare(b.nm,'es'));
}
function calAproxEjHTML(A){
  const ids=aproxIds(A), sel=ids.map(id=>KB_IDX[id]).filter(Boolean);
  const resto=calAproxCands().filter(x=>!ids.includes(x.id));
  const grp=(t,l)=>l.length?`<optgroup label="${t}">${l.map(x=>`<option value="${x.id}">${esc(x.nm)}</option>`).join('')}</optgroup>`:'';
  const igualBase=ids.length===CAL_APROX_IDS.length && CAL_APROX_IDS.every(id=>ids.includes(id));
  return `<div class="cal-apx-donde">
    <p class="cal-apx-fijo">${ico('check')}<span><b>Siempre en el primer ejercicio de fuerza del día</b><small>Entra al peso después del calentamiento, sea el ejercicio que sea.</small></span></p>
    <p class="cal-ayuda" style="margin:10px 0 6px"><b>Y en estos ejercicios, estén donde estén en la rutina:</b></p>
    ${sel.length?`<div class="cal-movs">${sel.map(x=>`<button type="button" class="cal-mov sel" aria-label="Quitar ${esc(x.nm)}" onclick="calAproxQuitar('${x.id}')">${pic(basesEjercicioMini({nm:x.nm,ms:x.ms}),'dumbbell','thumb')}<span><b>${esc(x.nm)}</b><small>Toca para quitarlo</small></span><i aria-hidden="true">${ico('check')}</i></button>`).join('')}</div>`
      :'<p class="cal-ayuda">Ninguno: solo el primer ejercicio de fuerza lleva aproximación.</p>'}
    <label class="cal-min cal-apx-add"><span>Agregar ejercicio</span><select onchange="if(this.value)calAproxAgregar(this.value)"><option value="">Elige uno…</option>${grp('Multiarticulares',resto.filter(x=>x.t==='c'))}${grp('Aislamiento',resto.filter(x=>x.t!=='c'))}</select></label>
    ${igualBase?'':`<button type="button" class="cal-apx-base" onclick="calAproxBase()">Volver a los 5 principales (sentadilla libre, peso muerto, remo con barra, press militar y jalón al pecho)</button>`}
  </div>`;
}
function calAproxQuitar(id){ const A=calFiloC().aprox; A.ids=aproxIds(A).filter(x=>x!==id); calFiloRepintar(); }
function calAproxAgregar(id){ const A=calFiloC().aprox, l=aproxIds(A); if(!l.includes(id)) l.push(id); A.ids=l; calFiloRepintar(); }
function calAproxBase(){ calFiloC().aprox.ids=CAL_APROX_IDS.slice(); calFiloRepintar(); }

/* ── Aproximación de carga en la sesión (js/38-entreno.js) ──
   Antes de la serie 1: 50 % × 8, 60 % × 5, 70 % × 3 del peso de trabajo. Va en:
   · el PRIMER ejercicio de fuerza de la sesión, siempre: es la entrada al peso después de la lubricación,
     la subida de temperatura y la movilidad;
   · y en los ejercicios que eligió el entrenador (por omisión los multiarticulares pesados de CAL_APROX_IDS),
     estén donde estén en la rutina. Los demás ya llegan calientes y no la repiten. */
const APROX_REPS={50:8,60:5,70:3};
function aproxPcts(cfg){ return parseInt(cfg&&cfg.n)===2?[50,70]:[50,60,70]; }
// Lista de ejercicios del entrenador; las filosofías guardadas antes de existir la lista usan los 5 principales
function aproxIds(cfg){ return cfg&&Array.isArray(cfg.ids)?cfg.ids.filter(Boolean):CAL_APROX_IDS.slice(); }
// ¿Es un ejercicio de fuerza con peso donde cabe una aproximación?
function aproxAplica(e,cfg){
  if(!cfg||!cfg.on||!e||e.fase||e.potencia) return false;
  if(typeof enEspecial==='function'&&enEspecial(e)) return false;
  if(typeof metEsCore==='function'&&metEsCore(e)) return false;
  const kb=kbBuscar(e.nm||e.nombre);
  if(/corporal|sin carga|banda|liga/i.test(String(e.peso||'')) || (kb&&kb.z==='corporal')) return false;
  return true;
}
// Índice del primer ejercicio de fuerza de la sesión (-1 si ninguno)
function aproxIndice(ejs,cfg){ return (ejs||[]).findIndex(e=>aproxAplica(e,cfg)); }
// Índices de la sesión que llevan aproximación: el primero de fuerza + los elegidos por el entrenador
function aproxIndices(ejs,cfg){
  const l=ejs||[], ids=aproxIds(cfg), out=[], p=aproxIndice(l,cfg);
  l.forEach((e,i)=>{ if(i===p){ out.push(i); return; } if(!aproxAplica(e,cfg)) return; const kb=kbBuscar(e.nm||e.nombre); if(kb&&ids.includes(kb.id)) out.push(i); });
  return out;
}
function aproxPintar(){
  const s=activeSocio, cont=document.getElementById('en-ses'); if(!s||!cont||!sesionTemp) return;
  const ejs=sesEjs(), i=Math.min(sesUI.cur,ejs.length-1), e0=ejs[i]; if(!e0) return;
  const cfg=calFuente(s).aprox;
  if(!aproxIndices(ejs,cfg).includes(i) || sesHechas(i)>0) return;
  const ref=cont.querySelector('.en-sets'); if(!ref) return;
  const B=sesUI.borr&&sesUI.borr[i], kgT=(B&&B[0]&&+B[0].kg)||0;
  const hechas=(sesUI.apx&&sesUI.apx[i])||[];
  const u=typeof unidadPeso!=='undefined'?unidadPeso:'kg';
  const pcts=aproxPcts(cfg);
  ref.insertAdjacentHTML('beforebegin',`<section class="en-aprox" aria-label="Aproximación de carga">
    <div class="en-aprox-h"><b>${ico('up')}Aproximación de carga</b><small>Antes de tu serie 1 · no cuentan como series</small></div>
    <div class="en-aprox-l">${pcts.map((p,j)=>{ const ok=hechas.includes(j), kg=kgT?pqRedondear(kgT*p/100):0;
      return `<button type="button" class="${ok?'ok':''}" aria-pressed="${ok}" onclick="aproxMarcar(${i},${j})"><em>${p}%</em><b>${kg?kgToDisplay(kg)+' '+u:'—'}</b><small>× ${APROX_REPS[p]} reps</small></button>`; }).join('')}</div>
    <p>${kgT?'Calculado sobre '+kgToDisplay(kgT)+' '+u+' de tu serie 1. Descansa 30 a 60 s entre cada una.':'Pon el peso de tu serie 1 y aquí verás cuánto usar en cada una. Descansa 30 a 60 s entre cada una.'}</p>
  </section>`);
}
function aproxMarcar(i,j){
  if(!sesUI.apx) sesUI.apx={};
  const l=sesUI.apx[i]||(sesUI.apx[i]=[]), k=l.indexOf(j);
  if(k>=0) l.splice(k,1); else l.push(j);
  try{ vibrarToque&&vibrarToque(15); }catch(_){}
  renderSes();
}
if(typeof renderSes==='function'){
  const _rsOrig=renderSes;
  window.renderSes=renderSes=function(){ const r=_rsOrig.apply(this,arguments); try{ aproxPintar(); }catch(err){ console.warn('Aproximación',err); } return r; };
}
// Al cambiar el peso de la serie 1 se recalcula la aproximación
if(typeof sesValor==='function'){
  const _svOrig=sesValor;
  window.sesValor=sesValor=function(i,j,k){
    const r=_svOrig.apply(this,arguments);
    if(j===0&&k==='kg'){ const box=document.querySelector('#en-ses .en-aprox'); if(box){ box.remove(); try{ aproxPintar(); }catch(_){} } }
    return r;
  };
}

/* ── Editor de rutinas (staff): bloque arriba de los ejercicios ── */
const calAjAbierto={};
function calPuedeEditarCoach(s){
  return !!(s&&s.entrenadorId&&((typeof staffActivoEntId!=='undefined'&&staffActivoEntId===s.entrenadorId)||staffRol==='coordinador'));
}
function calStaffHTML(s,k){
  const d=s.rutina[k], c=s.code, q=`'${esc(c)}'`;
  const {pasos,fuente,ent}=calPasosDia(s,d), cat=introTipoCal(d.tipo);
  const nom=ent?tc(ent.nombre).split(' ')[0]:'';
  const etiqueta=fuente==='socio'?'Ajustado para '+esc(tc(s.nombre).split(' ')[0]):fuente==='coach'?(calPuedeEditarCoach(s)&&staffActivoEntId===s.entrenadorId?'De tu filosofía':'De la filosofía de '+esc(nom)):'Del sistema';
  const diaTxt={pierna:'Solo días de pierna',torso:'Solo días de torso',cardio:'Solo días de cardio',general:'Solo días full body'};
  if(calAjAbierto[c]&&fuente==='socio'){
    return `<section class="cal-st edit" aria-label="Calentamiento de este socio">
      <div class="cal-st-h"><b>Calentamiento</b><small>Ajustado para ${esc(tc(s.nombre).split(' ')[0])}</small></div>
      <p class="cal-ayuda">Solo cambia en la rutina de este socio. Cada paso aplica a los días que elijas. Presiona Guardar cambios para que lo vea.</p>
      ${calEdHTML('s:'+c)}
      <div class="cal-st-f"><button type="button" onclick="calVolverFilo(${q})">Volver al de la filosofía</button><button type="button" class="p" onclick="calAjCerrar(${q})">Listo</button></div>
    </section>`;
  }
  return `<section class="cal-st" aria-label="Calentamiento del día">
    <div class="cal-st-h"><b>Calentamiento</b><small>${etiqueta} · ${calMinutos(pasos)} min</small></div>
    ${pasos.length?pasos.map(p=>`<div class="cal-mini"><span>${esc(p.t)}${p.det||(p.dias&&p.dias!=='todos')?`<em>${esc(p.dias&&p.dias!=='todos'?diaTxt[p.dias]||'':p.det)}</em>`:''}</span><small>${esc(p.v||'')}</small></div>`).join('')
      :`<p class="cal-ayuda">Ningún paso aplica a este día (${esc(cat)}).</p>`}
    <div class="cal-st-f">
      <button type="button" onclick="calAjustar(${q})">${fuente==='socio'?'Editar ajuste':'Ajustar para '+esc(tc(s.nombre).split(' ')[0])}</button>
      ${calPuedeEditarCoach(s)?`<button type="button" onclick="calEditarCoach(${q})">${fuente==='sistema'?'Escribir mi calentamiento':'Editar mi calentamiento'}</button>`:''}
    </div>
  </section>`;
}
function calAjustar(code){
  const s=getSocio(code); if(!s) return;
  if(!(s.calentamiento&&calLimpia(s.calentamiento.pasos).length)){
    const f=calFuente(s);
    // copia completa (todos los días) del calentamiento vigente para editarlo a la medida
    const base=f.pasos&&f.pasos.length?f.pasos:[{t:INTRO_LUB[0],v:INTRO_LUB[1],det:INTRO_LUB[2],dias:'todos'},
      ...Object.entries(INTRO_CAL).flatMap(([k,l])=>l.map(([t,v])=>({t,v,det:'',dias:k})))];
    s.calentamiento={pasos:JSON.parse(JSON.stringify(base))};
    staffDirty.add(code);
  }
  calAjAbierto[code]=true; rtRefrescar(code);
}
function calAjCerrar(code){
  const s=getSocio(code);
  if(s&&s.calentamiento&&!calLimpia(s.calentamiento.pasos).length){ delete s.calentamiento; staffDirty.add(code); }
  calAjAbierto[code]=false; rtRefrescar(code);
}
function calVolverFilo(code){
  const s=getSocio(code); if(!s) return;
  delete s.calentamiento; staffDirty.add(code); calAjAbierto[code]=false; rtRefrescar(code);
  showToast('Vuelve al calentamiento de la filosofía. Presiona Guardar cambios para confirmarlo');
}
function calEditarCoach(code){
  const s=getSocio(code); if(!s||!s.entrenadorId) return;
  abrirMiFilosofia(s.entrenadorId===staffActivoEntId?undefined:s.entrenadorId);
  const i=FILO_PASOS.indexOf('anatomia'); if(i>=0){ filoStep=i+1; renderFiloStep(); }
}
