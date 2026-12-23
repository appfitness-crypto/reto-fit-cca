/* ═══ motor rutinas ═══
   Fitness System Pro · módulo cargado por index.html en orden (script clásico: comparte el ámbito global).
   No cambia la lógica: es el mismo código que antes vivía dentro de index.html. ═══ */
// ═════════════════════════════════════════
// MOTOR DE RUTINAS ELABORADAS — métodos de intensidad + opciones por área ocupada
// Consulta la base de conocimiento (conocimiento.js) y la filosofía del entrenador.
// Funciona igual para rutinas de IA y de plantilla: solo rellena lo que falte.
// ═════════════════════════════════════════
function nivelNum(n){ return /AVAN/i.test(n||'')?3:/INTER/i.test(n||'')?2:1; }
function lesionKeys(lims){
  const t=(lims||[]).join(' ').toLowerCase(), k=[];
  if(/rodilla|menisco/.test(t)) k.push('rodilla');
  if(/lumbar|espalda/.test(t)) k.push('lumbar');
  if(/hombro|manguito/.test(t)) k.push('hombro');
  if(/cadera/.test(t)) k.push('cadera');
  if(/cuello|cervical/.test(t)) k.push('cuello');
  if(/card[ií]a/.test(t)) k.push('cardiaca');
  return k;
}
function objLetra(o){ return o==='FUERZA PURA'||o==='RENDIMIENTO DEPORTIVO'?'F': (o==='PERDER PESO'||o==='RESISTENCIA')?'R':'H'; }
const ZONA_LESION_ENF={rodilla:['cuadriceps'],lumbar:['femoral','espalda_media','gluteo'],hombro:['pecho','pecho_sup','deltoide','deltoide_lat','triceps'],cadera:['gluteo','femoral'],cuello:['trapecio']};
const EMPUJE=['pecho','pecho_sup','deltoide','deltoide_lat','triceps','cuadriceps'];
const JALON=['dorsal','espalda_media','deltoide_post','biceps','braquial','femoral','gluteo'];
const ANTAG={pecho:'dorsal',pecho_sup:'espalda_media',deltoide:'dorsal',deltoide_lat:'deltoide_post',triceps:'biceps',biceps:'triceps',braquial:'triceps',dorsal:'pecho',espalda_media:'pecho',deltoide_post:'deltoide_lat',cuadriceps:'femoral',femoral:'cuadriceps'};

function prng(seedStr){ let h=2166136261; for(const c of String(seedStr)) h=Math.imul(h^c.charCodeAt(0),16777619); return ()=>{ h=Math.imul(h^(h>>>15),2246822507); h=Math.imul(h^(h>>>13),3266489909); return ((h^=h>>>16)>>>0)/4294967296; }; }

// Halterofilia y pliometría según el cuestionario del entrenador → nombres que no se programan
const HALTERO_COMPLETO=['cargada','arranque','envion','clean','snatch','jerk'], HALTERO_VARIANTE=['swing','jalon alto','high pull','tiron alto'];
const PLIO_NM=['salto','saltos','pliometr','jump','brinco'];
function evitaSeleccion(se,nivel,objetivo){
  se=se||{}; const out=[];
  if(se.halterofilia==='no') out.push(...HALTERO_COMPLETO,...HALTERO_VARIANTE);
  else if(se.halterofilia==='variantes' || (se.halterofilia==='avanzados' && nivel<3)) out.push(...HALTERO_COMPLETO);
  if(se.pliometria==='no' || (se.pliometria==='deportistas' && objetivo!=='RENDIMIENTO DEPORTIVO') || (se.pliometria==='intermedio' && nivel<2)) out.push(...PLIO_NM);
  return out;
}
// Ejercicios de trabajo por sesión: lo que el entrenador eligió, o lo que cabe en la duración de su sesión
function maxEjSesion(ses){
  ses=ses||{};
  const porNum={'4-5':5,'6-7':7,'8+':9}[ses.ejercicios];
  const porDur={45:5,60:7,75:8,90:9}[parseInt(ses.duracion)];
  return porNum&&porDur?Math.min(porNum,porDur):(porNum||porDur||0);
}
function ctxDesdePerfil(p, filo){
  const f=filo||{};
  const m=f.metodos||{};
  const est=(parseFloat(p.estatura)||0)/100, imc=(est>0&&parseFloat(p.peso))?parseFloat(p.peso)/(est*est):0;
  const ctx={
    edad:parseInt(p.edad)||0, imc:Math.round(imc*10)/10,
    dosisH:(f.dosis&&f.dosis.hipertrofia)||'', metodoInt:(f.structure&&f.structure.method)||'',
    evitaNm:[...String((f.seleccion&&f.seleccion.nunca)||'').split(/[,;\n]+/).map(kbNorm).filter(x=>x.length>2), ...evitaSeleccion(f.seleccion,nivelNum(p.nivel),p.objetivo)],   // lo que el entrenador nunca programa
    dosisR:(f.dosis&&f.dosis.resistencia)||'', descT:(f.dosis&&f.dosis.desc)||{}, pctT:(f.dosis&&f.dosis.pct)||{},
    patrones:f.seleccion&&f.seleccion.patrones||[], volT:f.volumen||{}, serT:(f.dosis&&f.dosis.series)||{}, maxEj:maxEjSesion(f.sesion), durMax:parseInt(f.sesion&&f.sesion.duracion)||0, core:(f.sesion&&f.sesion.core)||'', seguidos:(f.sesion&&f.sesion.seguidos)||'', rirT:(f.progresion&&f.progresion.rir)||{},
    nivel:nivelNum(p.nivel), obj:objLetra(p.objetivo), objetivo:p.objetivo||'',
    les:lesionKeys(p.limitaciones), evita:m.evita||[],
    fav:[...new Set([...(m.favoritos||[]), ...((typeof filoModeloPara==='function'&&filoModeloPara(f,p.objetivo)&&filoAprenderRutina(filoModeloPara(f,p.objetivo).texto).metodos)||[])])].filter(id=>!(m.evita||[]).includes(id)),   // + los métodos que usa en su rutina modelo
    frec:m.frecuencia||3, principiantes:m.principiantes||'basicos',
    equipo:(f.seleccion&&f.seleccion.libreVsMaquina)||3, sustit:(f.horaPico&&f.horaPico.sustitucion)||'maquina',
    restStyle:(f.exerciseStyle&&f.exerciseStyle.restStyle)||'fijo',
    sinMetodos: p.objetivo==='FLEXIBILIDAD',
    soloSuaves: p.objetivo==='REHABILITACIÓN',
  };
  // Tiempo que el socio tiene por sesión: manda si es menos que lo que propone el entrenador
  const tpo=parseInt(p.tiempoSesion)||0;
  if(tpo>0 && tpo<75){ const n=maxEjSesion({duracion:tpo}); ctx.maxEj=ctx.maxEj?Math.min(ctx.maxEj,n):n; ctx.durMax=ctx.durMax?Math.min(ctx.durMax,tpo):tpo; }
  // Zonas que el socio quiere priorizar (hasta 2; con más, todo pesa igual)
  const zs=[...new Set((p.zonas||[]).map(kbNorm))]; ctx.zonaVol=zs.length&&zs.length<=2?zs.flatMap(z=>VOL_ZONA[z]||[]):[];
  // Poblaciones especiales y lesiones del entrenador (js/41-evaluacion-cuidado.js)
  if(typeof ctxCuidado==='function' && f.tagline){
    Object.assign(ctx, ctxCuidado(f,ctx.nivel,ctx.edad,ctx.imc,ctx.objetivo));
    ctx.evitaNm=[...new Set([...ctx.evitaNm, ...ctx.evitaPob])];
    // Fase de adaptación: sin métodos de intensidad y con 3-4 reps en reserva
    if(ctx.adaptacion){ ctx.principiantes='no'; ctx.rirT=Object.assign({},ctx.rirT,{1:'3-4'}); }
  }
  return ctx;
}
function metodosPermitidos(ctx){
  if(ctx.sinMetodos) return [];
  let tope=ctx.nivel;
  if(ctx.nivel===1){ if(ctx.principiantes==='no') return []; tope = ctx.principiantes==='si'?2:1; }
  return Object.keys(KB_METODOS).filter(id=>{
    const M=KB_METODOS[id];
    if(M.nivel>tope) return false;
    if(ctx.evita.includes(id)) return false;
    if(ctx.les.includes('cardiaca') && KB_METODO_EVITAR.cardiaca.includes(id)) return false;
    if(ctx.soloSuaves && !['tempo','pausa'].includes(id)) return false;
    return true;
  });
}
function cuantosMetodos(ctx,nEj){
  if(ctx.sinMetodos||nEj<2) return 0;
  const base={1:1,2:2,3:3}[ctx.nivel];
  return Math.max(ctx.nivel===1?0:1, Math.min(Math.ceil(nEj/2), base+Math.round((ctx.frec-3)/2)));
}
function datosEj(e){
  const kb=kbBuscar(e.nm||e.nombre);
  const enf=e.enf || (kb&&kb.enf) || '';
  const tipo=(kb&&kb.t) || (/press|sentadilla|remo|jal[oó]n|peso muerto|dominad|prensa|desplante|zancad|hip thrust/i.test(e.nm||e.nombre||'')?'c':'a');
  return {kb,enf,tipo};
}
// ═════════════════════════════════════════
// CARDIO — dos formas de prescribirlo
//  · CONTINUO (caminadora, bici, elíptica, remo ergómetro…): minutos FIJOS del plan + FC objetivo.
//    El socio solo registra su frecuencia cardíaca; el tiempo ya viene en el plan.
//  · POR RONDAS (burpees, saltos, escaladores, cuerdas, trineo…): rondas × repeticiones (o segundos),
//    con la FC al terminar cada ronda en lugar del peso. Si la FC queda bajo la meta se sube el volumen.
// La FC objetivo sale de la edad (FC máx = 208 − 0.7 × edad) y del objetivo del socio.
// ═════════════════════════════════════════
function esEjRondas(e){ const kb=kbBuscar(e.nm||e.nombre); return !!(kb&&kb.rondas); }
function esEjCardio(e){
  if(esEjRondas(e)) return false;
  const nm=e.nm||e.nombre||'';
  const d=datosEj(e);
  return d.enf==='cardio' || /cardio|caminad|bici|el[ií]ptica|trote|correr|remo erg[oó]?metro/i.test(nm);
}
function esEjMovilidad(e){
  const nm=e.nm||e.nombre||'';
  return /movilidad|estiramient|calentamiento|c[ií]rculos de/i.test(nm) || /^movilidad/i.test(String(e.ms||e.musculo||''));
}

// ═════════════════════════════════════════
// MOVILIDAD — se le explica al socio qué es, para qué está en su plan, qué músculo o
// articulación se suelta, qué movimientos o posturas incluye y cuánto dura.
// Rutinas conocidas salen de KB_MOVILIDAD; el resto (estiramientos sueltos, rehabilitación,
// plan de flexibilidad) se explica según su nombre. El coordinador puede escribir su propia
// explicación en el campo "Para qué es" (e.porque) y esa manda.
// ═════════════════════════════════════════
const MOV_ZONAS=[
  [/cuadriceps/,'frente del muslo (cuádriceps)','Reduce la tensión que el cuádriceps le pone a la rodilla y mantiene el rango para sentadillas y zancadas.'],
  [/isquio|femoral/,'parte trasera del muslo (isquiotibiales)','Un femoral corto jala la pelvis y carga la espalda baja; soltarlo mejora la bisagra de cadera y el peso muerto.'],
  [/flexor.*cadera|psoas/,'frente de la cadera (psoas)','Estar sentado acorta el psoas y tira de la espalda baja; abrirlo le da espacio a la cadera y descarga la zona lumbar.'],
  [/aductor/,'cara interna del muslo (aductores)','Da rango a la sentadilla profunda y a las aperturas de piernas, y protege la ingle.'],
  [/gemelo|soleo|pantorrilla|tobillo|plantar/,'pantorrilla y tobillo','Un tobillo con poco rango hace que rodilla y cadera compensen en la sentadilla y al caminar.'],
  [/hombro/,'hombro y escápula','Más rango y control del hombro facilita press, jalones y trabajo sobre la cabeza sin pinzar.'],
  [/cuello|trapecio|elevador|inclinacion lateral/,'cuello y trapecio','El trapecio se tensa por postura, estrés o compensación cuando algo más duele; soltarlo baja la tensión de cuello y cabeza.'],
  [/toracic/,'espalda alta (columna torácica)','Si la espalda alta no rota, la espalda baja compensa; recuperar el giro protege la lumbar.'],
  [/columna|gato/,'columna, vértebra por vértebra','Reparte el movimiento a lo largo de toda la columna y reduce la rigidez.'],
  [/cadera/,'articulación de la cadera','Más rango activo de cadera mejora sentadilla, bisagra y zancada, y reduce molestias de rodilla y lumbar.'],
  [/muneca|antebrazo|dedos/,'muñeca y antebrazo','Mantiene el rango de muñeca y antebrazo y reduce la carga en agarres y apoyos.'],
];
function movInfo(e,dia){
  const nm=e.nm||e.nombre||'', n=kbNorm(nm);
  const kb=KB_MOVILIDAD.find(m=>m.claves.some(c=>n.includes(c)))||null;
  let info;
  if(kb){
    info={kb, tipo:kb.tipo, forma:kb.forma, que:kb.que, porque:kb.porque, suelta:kb.suelta, cuando:kb.cuando, pasos:kb.pasos};
    const t=kbNorm((dia&&dia.tipo)||'');
    if(kb.id==='mov_dinamica'){
      if(/pierna|gluteo|full|cuerpo/.test(t)) info.hoy='Hoy toca pierna o cuerpo completo: dale más atención a cadera y tobillo.';
      else if(/torso|pecho|espalda|hombro|brazo/.test(t)) info.hoy='Hoy toca tren superior: dale más atención a hombro y espalda alta.';
    }
  } else {
    const estatico=/estiramiento/.test(n);
    const z=MOV_ZONAS.find(x=>x[0].test(n));
    info={kb:null, tipo:estatico?'estatico':'dinamica', forma:'rondas',
      que: estatico?'Postura sostenida: llevas el músculo a una tensión moderada (nunca dolor) y respiras lento hasta sentirlo ceder. Sin rebotes.'
                   :'Movimiento suave, continuo y controlado que lleva la articulación por todo su rango. No se sostiene la posición: se mueve.',
      porque: z?z[2]:'Prepara el cuerpo y mantiene el rango de movimiento para que el entrenamiento se sienta mejor.',
      suelta: z?z[1]:'articulaciones y músculos de la zona',
      cuando: estatico?'Al final del entrenamiento o en día de descanso; no antes de series pesadas.':'Al inicio, antes de cargar peso, o en día de recuperación activa.',
      pasos:null};
  }
  if(e.porque && String(e.porque).trim()) info.porque=String(e.porque).trim();
  info.tipoTxt={dinamica:'Movilidad dinámica · se mueve',estatico:'Estiramiento · postura sostenida',mixto:'Movilidad + posturas'}[info.tipo];
  return info;
}
// Prescripción de movilidad: rondas o tiempo, según la rutina
function movRx(e,dia){
  const i=movInfo(e,dia), kb=i.kb;
  const m=String(e.reps||'').match(/(\d+)\s*min/i);
  const min=m?+m[1]:(kb&&kb.forma==='tiempo'?parseInt(kb.reps):0);
  const ser=Math.max(1,Math.min(5,parseInt(e.series)||(kb?kb.series:2)));
  const np=i.pasos?i.pasos.length:0;
  if(kb && kb.forma==='tiempo') return {forma:'tiempo',min,series:1,np,sr:min+' min'+(np?' · '+np+' movimientos':'')};
  if(kb) return {forma:'rondas',min:0,series:ser,np,sr:ser+' rondas'+(np?' · '+np+' movimientos':'')};
  return {forma:'rondas',min:0,series:ser,np:0,sr:ser+' × '+limpiarReps(e.reps||'30 seg')};
}
function movBloqueHTML(e,dia){
  const i=movInfo(e,dia), r=movRx(e,dia), E=esc;
  const sec=(t,c)=>`<div class="mv-t">${t}</div><div class="mv-p">${c}</div>`;
  let h=`<div class="mv-tipo">${E(i.tipoTxt)}</div>`;
  h+=sec('¿Qué es?',E(i.que));
  h+=sec('¿Por qué está en tu plan?',E(i.porque)+(i.hoy?'<br><b>'+E(i.hoy)+'</b>':''));
  h+=sec('Qué trabajas',E(i.suelta.charAt(0).toUpperCase()+i.suelta.slice(1)));
  h+=sec('Cuándo',E(i.cuando));
  if(i.pasos){
    h+=`<div class="mv-t">${r.forma==='tiempo'?'Posturas y movimientos · ~'+r.min+' min en total':'Movimientos de cada ronda'}</div><ol class="mv-ol">`+
       i.pasos.map(p=>`<li>${typeof pic==='function'?`<span class="mv-th">${pic(basesEjercicioMini({nm:p.nm,ms:''}),'stretch','thumb')}</span>`:''}<p><b>${E(p.nm)}</b> <span>${E(p.dosis)}</span></p><div>${E(p.como)}</div></li>`).join('')+'</ol>';
  }
  return h;
}
const FC_ZONA_CONT ={PERDER:[65,75],RESIST:[70,82],MASA:[60,70],DEF:[60,70]};
const FC_ZONA_RONDA={PERDER:[75,88],RESIST:[78,90],MASA:[70,85],DEF:[65,80]};
const MIN_CONT={PERDER:[15,20,25],RESIST:[15,20,25],MASA:[10,12,15],DEF:[10,12,15]};
function claveObjFc(o){ o=String(o||'').toUpperCase();
  if(/PERDER|COMPOSICI/.test(o)) return 'PERDER'; if(/RESISTENCIA|RENDIMIENTO/.test(o)) return 'RESIST';
  if(/GANAR|FUERZA/.test(o)) return 'MASA'; return 'DEF'; }
function fcMaxSocio(sx){ const ed=parseInt(sx&&sx.edad)||35; return Math.round(208-0.7*ed); }
function zonaFc(e,sx,tipo){
  const k=claveObjFc(sx&&sx.objetivo), fcmax=fcMaxSocio(sx);
  let [a,b]=(tipo==='ronda'?FC_ZONA_RONDA:FC_ZONA_CONT)[k];
  const cardiaca=typeof lesionKeys==='function' && lesionKeys((sx&&sx.limitaciones)||[]).includes('cardiaca');
  if(cardiaca){ a=50; b=65; }   // condición cardíaca: intensidad suave en cualquier objetivo
  const m=!cardiaca && String(e.peso||'').match(/(\d{2,3})\s*[–-]\s*(\d{2,3})\s*%/);   // el coordinador puede fijar su propio rango
  if(m && /FC/i.test(e.peso) && +m[2]>+m[1] && +m[2]<=100){ a=+m[1]; b=+m[2]; }
  return {loPct:a,hiPct:b,lo:Math.round(fcmax*a/100),hi:Math.round(fcmax*b/100),fcmax};
}
function cardioRx(e,sx){
  const nv=nivelNum(sx&&sx.nivel), k=claveObjFc(sx&&sx.objetivo);
  const m=String(e.reps||'').match(/(\d+)\s*min/i);
  const per=m?+m[1]:MIN_CONT[k][Math.max(0,Math.min(2,nv-1))];
  const bloques=m?Math.max(1,parseInt(e.series)||1):1;
  return Object.assign({per,bloques,total:per*bloques,minTxt:bloques>1?bloques+' × '+per+' min':per+' min'}, zonaFc(e,sx,'cont'));
}
function rondasRx(e,sx){
  const kb=kbBuscar(e.nm||e.nombre)||{}, rx=kb.rx||{u:'reps',v:[8,10,12]}, nv=nivelNum(sx&&sx.nivel);
  const ser=Math.max(2,Math.min(6,parseInt(e.series)||[3,4,4][nv-1]));
  const m=String(e.reps||'').match(/(\d+)\s*(reps?|seg|m)\b/i);
  const u1=m?(/^rep/i.test(m[2])?'reps':m[2].toLowerCase()):'';
  const base=(m&&u1===rx.u)?+m[1]:rx.v[Math.max(0,Math.min(2,nv-1))];
  return Object.assign({series:ser,u:rx.u,base,paso:rx.u==='reps'?2:5}, zonaFc(e,sx,'ronda'));
}
function txtUnidad(n,u){ return n+' '+(u==='reps'?'reps':u==='seg'?'seg':'m'); }
function limpiarReps(r){ return String(r||'').replace(/\s*·\s*tempo[^—]*/i,'').replace(/\s*—\s*(potencia|fuerza|hipertrofia|resistencia|control)/i,'').trim(); }
// Resultado de la última vez que el socio hizo este ejercicio (FC promedio vs meta)
function ultimoFc(sx,nm){
  const ses=(sx&&sx.logs&&sx.logs.sesiones)||[];
  for(let i=ses.length-1;i>=0;i--){ const d=(ses[i].detalle||[]).find(x=>(x.alt||x.n)===nm||x.n===nm); if(d&&d.fc) return d; }
  return null;
}
// Texto corto de la prescripción (lista del día, vista previa, PDF)
function rxTexto(e,sx){
  const base=sx||((typeof activeSocio!=='undefined'&&activeSocio)?activeSocio:qAnswers);
  if(e.metodo&&e.metodo.id==='emom'){ normalizarEmom(e); return {sr:'EMOM '+e.series+' min · '+e.reps, carga:esEjRondas(e)?(e.peso||''):(pct1RM(e.peso)?'Peso que puedas mover rápido y con técnica':(e.peso||''))}; }
  if(esEjCardio(e)){ const r=cardioRx(e,base); return {sr:r.minTxt, carga:'FC objetivo '+r.lo+'–'+r.hi+' lpm'}; }
  if(esEjRondas(e)){ const r=rondasRx(e,base); return {sr:r.series+' rondas × '+txtUnidad(r.base,r.u), carga:'FC objetivo '+r.lo+'–'+r.hi+' lpm'}; }
  if(esEjMovilidad(e)) return {sr:movRx(e).sr, carga:'Sin carga'};
  return {sr:e.series+' × '+e.reps, carga:e.esfuerzo||(pct1RM(e.peso)?'Esfuerzo moderado — deja 2 reps en reserva':(e.peso||''))};
}
// Al generar una rutina: deja escrito en el plan el tiempo fijo / rondas y la FC objetivo
function ajustarCardioRondas(semana,sx){
  (semana||[]).forEach(d=>{ if(!d||!Array.isArray(d.ejercicios)) return;
    d.ejercicios.forEach(e=>{
      if(!e.nm&&e.nombre) e.nm=e.nombre;
      if(esEjCardio(e)){ const r=cardioRx(e,sx); e.series=r.bloques; e.reps=r.per+' min'; e.peso='FC objetivo '+r.lo+'–'+r.hi+' lpm'; delete e.metodo; delete e.grupo; }
      else if(esEjRondas(e)){ const r=rondasRx(e,sx); e.series=r.series; e.reps=txtUnidad(r.base,r.u); e.peso='FC objetivo '+r.lo+'–'+r.hi+' lpm'; delete e.metodo; delete e.grupo; }
      else if(esEjMovilidad(e)){
        const mi=movInfo(e,d), mm=String(e.reps||'').match(/(\d+)\s*min/i);
        e.peso='Sin carga'; delete e.metodo; delete e.grupo;
        if(mi.kb){ e.series=mi.kb.series; e.reps=mm?mm[0]:mi.kb.reps; } else e.reps=limpiarReps(e.reps)||'30 seg';
      }
    });
  });
  return semana;
}
// ═════════════════════════════════════════
// ISOMÉTRICOS — se miden por TIEMPO (rondas × segundos), nunca por repeticiones.
// Un ejercicio es isométrico si el catálogo lo marca (iso:true), si dice "isométrico"
// o si su prescripción es solo de segundos ("30 seg", "6 seg × 8") sin repeticiones.
// ═════════════════════════════════════════
function esEjIsometrico(e){
  const reps=String(e.reps||''), nm=e.nm||e.nombre||'';
  if(/isom[eé]tric/i.test(reps) || /isom[eé]tric/i.test(nm)) return true;
  if(esEjCardio(e)||esEjRondas(e)) return false;
  const kb=kbBuscar(nm); if(kb && kb.iso) return true;
  return /\d\s*seg\b/i.test(reps) && !/rep/i.test(reps);
}
// ¿se hace por lado? (plancha lateral, pallof, rotaciones...) → el tiempo bajo tensión cuenta por los dos lados
function ladoIso(e){
  if(/por lado|por pierna|por brazo|cada lado|c\/lado/i.test(String(e.reps||''))) return true;
  const kb=kbBuscar(e.nm||e.nombre); return !!(kb && kb.lado);
}
// Segundos objetivo de UNA ronda (un lado). "30 seg"→30 · "6 seg × 8"→48 · "1 min"→60
function segMetaIso(e,nivel){
  const r=String(e.reps||'');
  let m=r.match(/(\d+)\s*seg\s*[×x]\s*(\d+)/i); if(m) return (+m[1])*(+m[2]);
  m=r.match(/(\d+)\s*min/i); if(m) return (+m[1])*60;
  m=r.match(/(\d+)\s*seg/i); if(m) return +m[1];
  const kb=kbBuscar(e.nm||e.nombre);
  const nv=nivel||((typeof activeSocio!=='undefined'&&activeSocio)?nivelNum(activeSocio.nivel):2);
  return (kb&&kb.tt?kb.tt[Math.max(0,Math.min(2,nv-1))]:30)||30;
}
// Tiempo bajo tensión isométrico PRESCRITO de una lista de ejercicios (segundos)
function tutIsoPrescrito(ejs,nivel){
  return (ejs||[]).reduce((a,e)=>esEjIsometrico(e)?a+(parseInt(e.series)||0)*segMetaIso(e,nivel)*(ladoIso(e)?2:1):a,0);
}
function fmtTut(seg){ seg=Math.round(seg||0); return seg>=90 ? (Math.round(seg/6)/10)+' min' : seg+' s'; }
// Dosis por nivel: principiante 3 rondas cortas · intermedio 3 · avanzado 4 rondas largas
function dosisIsometrico(kb,nivel){
  const tt=kb.tt||[20,30,45];
  return {series: nivel>=3?4:3, reps: tt[Math.max(0,Math.min(2,nivel-1))]+' seg'+(kb.lado?' por lado':'')+' — isométrico'};
}
function ajustarIsometricos(semana,ctx){
  if(ctx.sinMetodos||ctx.soloSuaves) return semana; // flexibilidad / rehabilitación traen su propio protocolo
  (semana||[]).forEach(d=>{ if(!d||!Array.isArray(d.ejercicios)) return;
    d.ejercicios.forEach(e=>{
      const nm=e.nm||e.nombre; if(!nm||esEjCardio(e)) return;
      const kb=kbBuscar(nm); if(!kb||!kb.iso) return;
      const ds=dosisIsometrico(kb,ctx.nivel);
      e.series=ds.series; e.reps=ds.reps;
      if(!e.peso||/1RM|moderado|progresiva|ligero/i.test(e.peso)) e.peso=(kb.z==='corporal'||kb.z==='trx')?'Corporal':'Corporal o carga extra ligera';
      if(!e.descanso) e.descanso='45 seg entre rondas';
    });
  });
  return semana;
}

// ═════════════════════════════════════════
// VARIEDAD — la plantilla local ahora reparte ejercicios del catálogo completo
// (máquinas, peso libre, mancuernas, ligas, TRX, discos) respetando lesiones, nivel
// y la filosofía del entrenador elegido: equipo preferido, trabajo unilateral,
// variedad, ejercicios firma y los que NUNCA programa.
// ═════════════════════════════════════════
function aplicarEjCatalogo(e,x){
  e.nombre=x.nm; e.nm=x.nm; e.musculo=x.ms; e.ms=x.ms; e.enf=x.enf;
  e.tip=x.tip||('Siente el músculo objetivo ('+x.ms+') durante todo el recorrido y controla la bajada.');
  delete e.alternativas; delete e.metodo; delete e.grupo;
  if(x.z==='corporal'||x.z==='trx') e.peso='Corporal';
  else if(x.z==='liga') e.peso='Banda — resistencia media';
  else if(!e.peso||/^(corporal|banda|sin carga)/i.test(e.peso)) e.peso='Moderado — 50% 1RM';
}
// ═════════════════════════════════════════
// EJERCICIO PRINCIPAL Y RANGOS DE FUERZA
// Fuerza máxima (pocas repeticiones, carga alta) solo tiene sentido en los ejercicios principales del día
// con carga real: barra, mancuernas, máquina o polea. Bandas, peso corporal, TRX y discos van en hipertrofia
// o resistencia; los accesorios también, aunque sean compuestos.
// ═════════════════════════════════════════
const ZONAS_LIGERAS=['liga','corporal','trx','disco'];
const RX_LIGERO=/banda|liga|trx|peso corporal|corporal|lagartija|invertido|flexi[oó]n|con disco|squeeze/i;
function ejLigero(kb,e){
  if(kb) return ZONAS_LIGERAS.includes(kb.z) || /invertido|lagartija|flexi[oó]n/i.test(kb.nm);
  return RX_LIGERO.test(((e&&(e.nm||e.nombre))||'')+' '+((e&&e.peso)||''));   // ejercicios de la plantilla que no están en el catálogo
}
// Músculo del ejercicio aunque no esté en el catálogo (se deduce del texto "músculo" de la plantilla)
function enfEj(e,kb){
  if(kb&&kb.enf) return kb.enf; if(e.enf) return e.enf;
  const t=kbNorm((e.ms||e.musculo||'')+' '+(e.nm||e.nombre||''));
  return /pecho|pectoral/.test(t)?'pecho': /dorsal|jalon|remo|espalda|romboides/.test(t)?'dorsal': /cuadriceps|sentadilla|prensa/.test(t)?'cuadriceps'
    : /gluteo|hip thrust/.test(t)?'gluteo': /femoral|isquio|peso muerto/.test(t)?'femoral': /deltoide|hombro|militar/.test(t)?'deltoide':'';
}
const PATRON_ENF={pecho:'empuje',pecho_sup:'empuje',deltoide:'empuje',dorsal:'jalon',espalda_media:'jalon',cuadriceps:'rodilla',gluteo:'cadera',femoral:'cadera'};
function ejCargable(kb,ctx,e){
  if(!kb){ const nm=(e&&(e.nm||e.nombre))||''; return !!e && !ejLigero(null,e) && /press|sentadilla|remo|jal[oó]n|peso muerto|prensa|hip thrust|zancada|desplante|dominada/i.test(nm); }
  return kb.t==='c' && !kb.iso && !kb.rondas && kb.enf!=='core' && kb.enf!=='cardio' && !ejLigero(kb)
    && !(kb.z==='funcional' && (ctx.nivel||1)<3);   // dominadas y fondos con lastre: solo avanzados
}
// Principales del día: el primer ejercicio con carga real de cada patrón (empuje, jalón, rodilla, cadera), hasta 2 (3 en full body)
function principalesDia(d,ctx){
  const max=/full body|cuerpo completo/i.test(d.tipo||'')?3:2, out=new Set(), vistos=new Set();
  (d.ejercicios||[]).forEach((e,i)=>{
    if(out.size>=max || e.fase || e.potencia || esEjCardio(e) || esEjRondas(e) || esEjMovilidad(e)) return;
    const kb=kbBuscar(e.nm||e.nombre); if(!ejCargable(kb,ctx,e)) return;
    const pat=PATRON_ENF[enfEj(e,kb)]; if(!pat || vistos.has(pat)) return;
    vistos.add(pat); out.add(i);
  });
  return out;
}
function ajustarRangosFuerza(semana,ctx){
  let cambios=0;
  const rH=(String(ctx.dosisH||'').match(/\d{1,2}/g)||[]), txtH=rH.length?(rH[0]+(rH[1]?'-'+rH[1]:'')):'10-12';
  const rR=(String(ctx.dosisR||'').match(/\d{1,2}/g)||[]), txtR=rR.length?(rR[0]+(rR[1]?'-'+rR[1]:'')):'12-15';
  (semana||[]).forEach(d=>{
    if(!d||!Array.isArray(d.ejercicios)) return;
    const pr=principalesDia(d,ctx);
    d.ejercicios.forEach((e,i)=>{
      if(pr.has(i) || !/—\s*fuerza/i.test(String(e.reps||''))) return;
      const kb=kbBuscar(e.nm||e.nombre), ligero=ejLigero(kb,e), letra=ligero?'R':'H';
      e.reps=String(e.reps).replace(/^[^—·]*/,(ligero?txtR:txtH)+' reps ').replace(/—\s*fuerza/i,'— '+(ligero?'resistencia':'hipertrofia'));
      if(e.esfuerzo && ctx.metodoInt && typeof metEsfuerzo==='function'){ const x=metEsfuerzo(ctx.metodoInt,letra,ctx.nivel,ctx.pctT,ctx.rirT); if(x){ e.esfuerzo=x.txt; e.rir=x.rir; } }
      const pc=ctx.metodoInt==='porcentajes' && typeof metPct==='function' && metPct((ctx.pctT||{})[letra]);
      if(pc && !/^(corporal|banda|sin carga)/i.test(e.peso||'')) e.peso=(ligero?'Ligero':'Moderado')+' — '+pc.split('-')[0]+'% 1RM';
      else if(/1\s*RM/i.test(e.peso||'')) e.peso=ligero?'Ligero — 40% 1RM':'Moderado — 55% 1RM';
      cambios++;
    });
  });
  return cambios;
}
function diversificarSemana(semana,ctx,filo,semilla){
  if(ctx.sinMetodos||ctx.soloSuaves) return semana;
  const f=filo||{}, se=f.seleccion||{};
  const variedad=(f.exerciseStyle&&f.exerciseStyle.variety)||3;
  const pCambio=({1:.2,2:.4,3:.6,4:.8,5:.9})[variedad]||.6;
  const lista=s=>String(s||'').split(/[,;\n]+/).map(kbNorm).filter(x=>x.length>2);
  const nunca=lista(se.nunca), firma=lista(se.firma);
  if(typeof filoModeloFirmas==='function') filoModeloFirmas(f,ctx.objetivo).forEach(n=>firma.push(n));   // ejercicios de su rutina modelo para este objetivo
  const rnd=prng('div|'+semilla);
  const usados=new Set();
  const libres=['mancuernas','rack','banco','funcional','disco'], guiadas=['maquina','polea'];
  (semana||[]).forEach(d=>{
    if(!d||!Array.isArray(d.ejercicios)||/descanso|complemento/i.test(d.tipo||'')) return;
    const princ=principalesDia(d,ctx);
    d.ejercicios.forEach((e,iE)=>{
      const nm=e.nm||e.nombre; if(!nm||esEjCardio(e)||esEjRondas(e)||esEjMovilidad(e)) return;
      const kb=kbBuscar(nm); if(!kb||!kb.enf||kb.enf==='cardio') return;
      if(e.potencia){ usados.add(kb.id); return; }   // los explosivos del día de potencia no se cambian por uno lento del mismo músculo
      const prohibido=nunca.some(n=>kbNorm(nm).includes(n));
      const esFirma=firma.some(n=>kbNorm(nm).includes(n)) || princ.has(iE);   // el ejercicio principal del día no se cambia por variedad
      const cargado=!ejLigero(kb);   // un ejercicio con carga real no se cambia por uno con banda, peso corporal o TRX
      const cands=KB_EJERCICIOS.filter(x=>x.enf===kb.enf && x.id!==kb.id && x.t===kb.t && !!x.iso===!!kb.iso && !x.rondas && !usados.has(x.id) && !(cargado && ejLigero(x))
        && !ctx.les.some(l=>(x.ev||[]).includes(l)) && (x.nv||1)<=ctx.nivel
        && !nunca.some(n=>kbNorm(x.nm).includes(n)) && !esEjMetabolico(x));   // un swing o un salto no entra como accesorio de fuerza
      if(!cands.length || (!prohibido && (esFirma || rnd()>pCambio))){ usados.add(kb.id); return; }
      const w=cands.map(x=>{ let v=1;
        if(ctx.equipo>=4 && libres.includes(x.z)) v+=2; else if(ctx.equipo<=2 && guiadas.includes(x.z)) v+=2;
        if(firma.some(n=>kbNorm(x.nm).includes(n))) v+=6;
        const uni=!!x.lado || /unilateral|una pierna|a una|alterno|b[uú]lgara|zancada|desplante|step/i.test(x.nm);
        if(se.unilateral>=4 && uni) v+=2; else if(se.unilateral<=2 && uni) v=Math.max(.3,v-.7);
        return v; });
      let r=rnd()*w.reduce((a,b)=>a+b,0), pick=cands[cands.length-1];
      for(let i=0;i<cands.length;i++){ r-=w[i]; if(r<=0){ pick=cands[i]; break; } }
      usados.add(pick.id);
      aplicarEjCatalogo(e,pick);
    });
  });
  return semana;
}
function cargaLesion(ctx,d){
  return ctx.les.some(l=>(d.kb&&(d.kb.ev||[]).includes(l)) || (ZONA_LESION_ENF[l]||[]).includes(d.enf));
}
function elegirPonderado(rnd, ids, ctx){
  if(!ids.length) return null;
  const w=ids.map(id=>{ const M=KB_METODOS[id]; let x=1; if(M.obj.includes(ctx.obj)) x+=2; if(ctx.fav.includes(id)) x+=4; return x; });
  let r=rnd()*w.reduce((a,b)=>a+b,0);
  for(let i=0;i<ids.length;i++){ r-=w[i]; if(r<=0) return ids[i]; }
  return ids[ids.length-1];
}
function aplicarMetodo(e,id,extra){
  const M=KB_METODOS[id];
  const repsOrig=e.reps||'';
  e.metodo={id, nm:M.nm, detalle:extra||''};
  if(id==='emom'){ normalizarEmom(e); return; }
  if(M.series) e.series=M.series;
  if(M.reps){
    if(id==='drop_set'||id==='rest_pause') e.metodo.detalle=(extra||'Solo en la última serie');
    else if((id==='tempo'||id==='pausa') && e.rir!=null){   // dosis del entrenador: se respeta su rango y solo se agrega el tempo o la pausa
      const p=repsOrig.split('—'), extra=M.reps.replace(/^[^·]*·\s*/,'');
      if(!repsOrig.includes(extra)) e.reps=p[0].trim()+' · '+extra+(p[1]?' — '+p[1].trim():'');
    }
    else if((id==='piramide_asc'||id==='piramide_desc') && e.rir!=null && (repsOrig.split('—')[0].match(/\d{1,2}/g)||[]).length>=2){   // pirámide dentro del rango del entrenador
      const p=repsOrig.split('—'), n=(p[0].match(/\d{1,2}/g)||[]).map(Number), a=Math.min(...n), b=Math.max(...n);
      const esc=[0,1,2,3].map(i=>Math.round(b-(b-a)*i/3));
      e.reps=(id==='piramide_asc'?esc:esc.reverse()).join('-')+(p[1]?' — '+p[1].trim():'');
    }
    else { const prop=(repsOrig.split('—')[1]||'').trim(); e.reps=M.reps+(prop?' — '+prop:''); }
  }
}
// EMOM: cada minuto es una ronda, así que las series SON los minutos (10 min = 10 rondas × N reps).
// También corrige rutinas guardadas antes (que decían "3 × EMOM 10 min · 8 reps").
const EMOM_MIN=10;
function normalizarEmom(e){
  if(!e||!e.metodo||e.metodo.id!=='emom') return e;
  const txt=String(e.reps||''), mMin=txt.match(/EMOM\s*(\d+)\s*min/i);
  const min=Math.max(4,Math.min(20, mMin?+mMin[1]:(/cada minuto/i.test(txt)?parseInt(e.series)||EMOM_MIN:EMOM_MIN)));
  const mRep=txt.replace(/EMOM\s*\d+\s*min/i,'').match(/(\d+)\s*reps?/i)||txt.match(/^\s*(\d+)/);
  const reps=mRep?Math.max(3,Math.min(20,+mRep[1])):8;
  e.series=min; e.reps=reps+' reps cada minuto';
  e.descanso='El resto del minuto';
  e.metodo.detalle='EMOM '+min+' min · '+min+' rondas';
  return e;
}
function normalizarEmomRutina(rutina){ Object.values(rutina||{}).forEach(d=>(d&&d.ejercicios||[]).forEach(normalizarEmom)); }
// Ejercicio metabólico (donde sí va un EMOM): rondas por repeticiones (burpees, swings, saltos…) o zona funcional
// Solo lo que de verdad es metabólico: burpees, swings, saltos, thrusters… (no dominadas, fondos ni step-ups
// solo por estar en la zona funcional: 10 min × 15 dominadas no es un EMOM, es una lesión)
function esEjMetabolico(e){
  const kb=kbBuscar(e.nm||e.nombre);
  if(kb && kb.rondas) return !(kb.rx && kb.rx.u && kb.rx.u!=='reps');
  return /burpee|swing|thruster|wall ?ball|kettlebell|salto|box jump|clean|snatch/i.test(e.nm||e.nombre||'');
}
// Tope de un EMOM según el ejercicio, el nivel, la edad y el IMC: el total de repeticiones queda en un rango sensato
function emomTope(e,ctx){
  const nm=e.nm||e.nombre||'';
  let porMin=/burpee|salto|box jump/i.test(nm)?6:10;
  if(ctx.nivel>=3) porMin+=2;
  if((ctx.edad||0)>=45 || (ctx.imc||0)>=30) porMin=Math.max(4,porMin-2);
  const min=ctx.nivel>=3?10:8;
  const m=String(e.reps||'').match(/(\d+)/);
  const r=Math.max(3,Math.min(m?+m[1]:porMin,porMin));
  e.series=min; e.reps=r+' reps cada minuto'; e.descanso='El resto del minuto';
  if(e.metodo) e.metodo.detalle='EMOM '+min+' min · '+min+' rondas';
  return e;
}
// ═════════════════════════════════════════
// SEGURIDAD — ninguna rutina sale con un ejercicio contraindicado para la lesión del socio.
// Se revisa al final (después de plantilla, variedad, filosofía del entrenador e IA): lo que el catálogo marca
// como "evitar" para esa lesión se SUSTITUYE por un ejercicio seguro del mismo músculo; nunca se elimina el grupo
// muscular salvo que no exista ninguna opción segura.
// ═════════════════════════════════════════
// Perfil delicado: principiante con IMC ≥ 35 o 60+ años. Ahí la barra libre y los ejercicios de mucha técnica
// o equilibrio se cambian por versiones guiadas (máquina, polea, mancuernas estables) hasta que domine el patrón.
const EJ_TECNICOS=['bulgara','kb_swing','good_morning','pm_sumo','desplante_lateral'];
function perfilDelicado(ctx){ return ctx && ctx.nivel===1 && ((ctx.imc||0)>=35 || (ctx.edad||0)>=60); }
function ejTecnico(kb){ return !!kb && (kb.z==='rack' || EJ_TECNICOS.includes(kb.id) || (kb.nv||1)>=2); }
// Ejercicios que no están en el catálogo (IA, ediciones del staff): con lesión, el nombre decide si es de riesgo para esa zona
const LES_RIESGO_NM={
  rodilla:/sentadilla|zancada|desplante|salto|brinco|pliometr|prensa|extension de (rodilla|cuadriceps)|step|sissy|pistol|burpee|correr|trote|sprint/,
  lumbar:/peso muerto|buenos dias|remo con barra|hiperextension|good morning|swing|clean|arranque|snatch|sentadilla con barra|rumano/,
  hombro:/press|militar|arnold|elevacion|fondos|dips|dominada|jalon|pull ?over|lagartija|push ?up|snatch|arranque|landmine/,
  cadera:/sentadilla profunda|zancada|desplante|sumo|patada|abduccion|aduccion|split|salto/,
  cuello:/encogimiento|shrug|press militar|press tras nuca|nuca|puente de luchador|parado de cabeza/,
  cardiaca:/sprint|hiit|tabata|maximo|al fallo|burpee/
};
const _ejSinCat=new Set();
function ejSinCatalogo(nm,riesgo){ if(!_ejSinCat.has(nm)){ _ejSinCat.add(nm); console.warn('Ejercicio fuera del catálogo'+(riesgo?' (se sustituye por la lesión)':'')+':',nm); } return riesgo; }
function ejContraindicado(e,ctx){
  const nm=e&&(e.nm||e.nombre); if(!nm) return false;
  if((ctx.evitaPob||[]).some(n=>kbNorm(nm).includes(n))) return true;   // bajo impacto / sin saltos (poblaciones)
  const kb=kbBuscar(nm);
  if(!kb) return (ctx.les||[]).some(l=>LES_RIESGO_NM[l] && LES_RIESGO_NM[l].test(kbNorm(nm))) ? ejSinCatalogo(nm,true) : ejSinCatalogo(nm,false);
  if((ctx.evitaPob||[]).some(n=>kbNorm(kb.nm).includes(n))) return true;
  if((perfilDelicado(ctx)||ctx.guiado) && ejTecnico(kb)) return true;
  return !!(ctx.les.length && ctx.les.some(l=>(kb.ev||[]).includes(l)));
}
// Regla única para todo ejercicio que el motor ofrece o cambia: lesión, perfil, nivel y lista "nunca" del entrenador
function ejPermitido(x,ctx){
  return !!x && !ejContraindicado({nm:x.nm},ctx) && !(x.ev||[]).some(l=>ctx.les.includes(l)) && (x.nv||1)<=ctx.nivel
    && !(ctx.evitaNm||[]).some(n=>kbNorm(x.nm).includes(n));
}
function sustitutoSeguro(e,ctx,usados){
  const kb=kbBuscar(e.nm||e.nombre); const enf=(kb&&kb.enf)||e.enf; if(!enf) return null;
  const cands=KB_EJERCICIOS.filter(x=>x.enf===enf && !x.rondas && !usados.has(x.id) && (x.nv||1)<=ctx.nivel
    && !ctx.les.some(l=>(x.ev||[]).includes(l)) && !(ctx.evitaNm||[]).some(n=>kbNorm(x.nm).includes(n))
    && !((perfilDelicado(ctx)||ctx.guiado) && ejTecnico(x)));
  if(!cands.length) return null;
  const pts=x=>(kb&&x.t===kb.t?3:0)+(kb&&!!x.iso===!!kb.iso?2:0)+(['maquina','polea'].includes(x.z)?1:0);   // estable y guiado primero
  return cands.slice().sort((a,b)=>pts(b)-pts(a))[0];
}
function filtrarLesiones(semana,ctx){
  let cambios=0;
  if(!ctx || (!ctx.les.length && !perfilDelicado(ctx) && !ctx.guiado && !(ctx.evitaPob||[]).length) || ctx.soloSuaves || ctx.sinMetodos) return cambios;
  const LES={rodilla:'rodilla',lumbar:'espalda baja',hombro:'hombro',cadera:'cadera',cuello:'cuello',cardiaca:'condición cardiaca'};
  (semana||[]).forEach(d=>{
    if(!d||!Array.isArray(d.ejercicios)) return;
    const usados=new Set(d.ejercicios.map(e=>{ const k=kbBuscar(e.nm||e.nombre); return k&&k.id; }).filter(Boolean));
    d.ejercicios=d.ejercicios.filter(e=>{
      if(Array.isArray(e.alternativas)) e.alternativas=e.alternativas.filter(a=>!ejContraindicado(a,ctx));
      if(!ejContraindicado(e,ctx)) return true;
      const antes=e.nm||e.nombre, x=sustitutoSeguro(e,ctx,usados);
      cambios++;
      if(!x) return false;
      usados.add(x.id);
      const esf=e.esfuerzo, rir=e.rir;
      aplicarEjCatalogo(e,x);
      if(esf){ e.esfuerzo=esf; e.rir=rir; }
      const kbA=kbBuscar(antes), zona=ctx.les.filter(l=>((kbA&&kbA.ev)||[]).includes(l)).map(l=>LES[l]||l).join(' y ');
      const bajoImp=!zona && (ctx.evitaPob||[]).some(n=>kbNorm(antes).includes(n));
      e.tip=(zona?'Sustituye a '+antes+' para cuidar tu '+zona+'. ':bajoImp?'Sustituye a '+antes+': opción de bajo impacto. ':'Versión guiada de '+antes+': más estable mientras dominas el movimiento. ')+(e.tip||'');
      return true;
    });
    limpiarParejas(d,ctx);
  });
  return cambios;
}
// Parejas que quedaron sin compañero (superserie, biserie, pre-agotamiento…): se deshacen
function limpiarParejas(d,ctx){
  const cuenta={}; d.ejercicios.forEach(e=>{ if(e.grupo) cuenta[e.grupo.charAt(0)]=(cuenta[e.grupo.charAt(0)]||0)+1; });
  d.ejercicios.forEach(e=>{
    if(e.grupo && cuenta[e.grupo.charAt(0)]<2){ delete e.grupo; if(e.metodo && KB_METODOS[e.metodo.id] && KB_METODOS[e.metodo.id].pareja) delete e.metodo; }
    if(!e.grupo && /^Sin descanso/i.test(e.descanso||'')){ e.descanso=''; e.descanso=ctx?descansoPara(e,ctx,datosEj(e)):'90 s'; }   // ya no tiene con quién ir seguido
  });
}
// ═════════════════════════════════════════
// VOLUMEN — tope de series por músculo en una sesión y en la semana, según nivel (más bajo con 60+ años o IMC ≥ 35).
// Se recortan primero las series de los accesorios (nunca del ejercicio principal ni de un método con series fijas,
// como pirámide o escalera); si no basta, se quita el último ejercicio de aislamiento de ese músculo.
// ═════════════════════════════════════════
const GRUPO_VOL={cuadriceps:'cuádriceps',gluteo:'glúteo',femoral:'femoral',pecho:'pecho',pecho_sup:'pecho',dorsal:'espalda',espalda_media:'espalda',
  deltoide:'hombro',deltoide_lat:'hombro',deltoide_post:'hombro',biceps:'bíceps',braquial:'bíceps',triceps:'tríceps',pantorrilla:'pantorrilla'};
function topesVolumen(ctx){
  let ses={1:8,2:10,3:12}[ctx.nivel]||10, sem={1:10,2:16,3:20}[ctx.nivel]||16;
  const v=String((ctx.volT||{})[ctx.nivel]||'').match(/\d{1,2}/g);   // el entrenador define sus series semanales por nivel
  if(v){ sem=Math.max(6,Math.min(24,+v[v.length-1])); ses=Math.min(ses,sem); }
  if((ctx.edad||0)>=60 || (ctx.imc||0)>=35){ ses-=2; sem-=2; }
  return {ses,sem};
}
function grupoVol(e){
  if(e.fase||e.potencia||esEjCardio(e)||esEjRondas(e)||esEjMovilidad(e)||(e.metodo&&e.metodo.id==='emom')) return null;
  return GRUPO_VOL[enfEj(e,kbBuscar(e.nm||e.nombre))]||null;
}
// Series por ejercicio que definió el entrenador para ese rango de repeticiones: [mín, máx]
function rangoSeries(ctx,e){
  const r=String(e.reps||''), L=/fuerza/i.test(r)?'F':/hipertrofia/i.test(r)?'H':/resistencia/i.test(r)?'R':'', t=L&&String((ctx.serT||{})[L]||'');
  return t&&/\d/.test(t)?metRango(t,[2,4]).map(x=>Math.max(1,Math.min(6,x))):[2,4];
}
// Ejercicios que cuentan para el máximo de la sesión
function ejTrabajo(d,ctx){
  const coreFijo=e=>(ctx.core==='diario'||ctx.core==='semanal') && metEsCore(e);   // el core que pide el entrenador es un bloque aparte
  return d.ejercicios.filter(e=>!e.fase && !esEjMovilidad(e) && !esEjCardio(e) && !esEjRondas(e) && !coreFijo(e));
}
// ¿Es lo único de la semana que cubre un movimiento obligatorio del entrenador?
function patronUnico(semana,e,ctx){
  const ids=Array.isArray(ctx.patrones)?ctx.patrones:Object.values(ctx.patrones||{}); if(!ids.length) return false;
  const nm=kbNorm(e.nm||e.nombre), todos=(semana||[]).flatMap(d=>(d&&d.ejercicios)||[]).filter(x=>!x._borrar);
  return ids.some(id=>{ const P=MET_PATRONES[id]; return P&&P.rx.test(nm)&&todos.filter(x=>P.rx.test(kbNorm(x.nm||x.nombre))).length<2; });
}
function limitarVolumen(semana,ctx){
  if(!ctx || ctx.sinMetodos || ctx.soloSuaves) return 0;
  const T=topesVolumen(ctx); let cambios=0;
  const dias=(semana||[]).filter(d=>d&&Array.isArray(d.ejercicios)&&d.ejercicios.length);
  const items=d=>{ const pr=principalesDia(d,ctx); return d.ejercicios.map((e,i)=>({d,e,g:grupoVol(e),princ:pr.has(i)})).filter(x=>x.g); };
  // Recorte escalonado: 1) accesorios a 2 series · 2) accesorios con método de series fijas (pirámide, escalera…):
  // se quita el método y se dejan en 2 · 3) principales a 3 series · 4) se quitan accesorios de ese músculo
  // (aislamiento primero), sin dejar nunca al músculo sin trabajo en su día.
  const recortar=(lista,exceso)=>{
    const bajar=(x,min,forzar)=>{ if(!forzar) min=Math.max(min,rangoSeries(ctx,x.e)[0]); const s=parseInt(x.e.series)||0; if(s<=min) return; const q=Math.min(s-min,exceso); x.e.series=s-q; exceso-=q; cambios++; };
    for(let k=lista.length-1;k>=0&&exceso>0;k--){ const x=lista[k], M=x.e.metodo&&KB_METODOS[x.e.metodo.id]; if(!x.princ&&!x.borrar&&!(M&&M.series)) bajar(x,2); }
    for(let k=lista.length-1;k>=0&&exceso>0;k--){ const x=lista[k], M=x.e.metodo&&KB_METODOS[x.e.metodo.id];
      if(x.princ||x.borrar||!(M&&M.series)) continue;
      delete x.e.metodo; if(x.e.grupo){ delete x.e.grupo; }
      x.e.reps=String(x.e.reps||'').replace(/^[\d+\-\s]+(?=—)/,'10-12 reps ');
      bajar(x,2); }
    for(let k=lista.length-1;k>=0&&exceso>0;k--){ const x=lista[k]; if(x.princ&&!x.borrar) bajar(x,3); }
    for(const tipo of ['a','c']) for(let k=lista.length-1;k>=0&&exceso>0;k--){
      const x=lista[k]; if(x.princ||x.borrar||patronUnico(semana,x.e,ctx)) continue;
      const kb=kbBuscar(x.e.nm||x.e.nombre); if((kb?kb.t:'c')!==tipo) continue;
      if(x.d.ejercicios.filter(e=>!e._borrar&&grupoVol(e)===x.g).length<2) continue;
      x.borrar=true; x.e._borrar=true; exceso-=parseInt(x.e.series)||0; cambios++;
    }
    for(let k=lista.length-1;k>=0&&exceso>0;k--){ const x=lista[k]; if(!x.borrar&&!x.princ) bajar(x,2,true); }   // el tope manda sobre las series del entrenador
    return exceso;
  };
  const suma=l=>l.reduce((a,x)=>a+(x.borrar?0:(parseInt(x.e.series)||0)),0);
  dias.forEach(d=>{   // por sesión
    const it=items(d), grupos=[...new Set(it.map(x=>x.g))];
    grupos.forEach(g=>{ const l=it.filter(x=>x.g===g), s=suma(l); if(s>T.ses) recortar(l,s-T.ses); });
  });
  dias.forEach(d=>{ d.ejercicios=d.ejercicios.filter(e=>!e._borrar); limpiarParejas(d,ctx); });
  const todo=dias.flatMap(items), gruposS=[...new Set(todo.map(x=>x.g))];   // por semana
  gruposS.forEach(g=>{ const l=todo.filter(x=>x.g===g), s=suma(l); if(s>T.sem) recortar(l,s-T.sem); });
  dias.forEach(d=>{ d.ejercicios=d.ejercicios.filter(e=>!e._borrar); limpiarParejas(d,ctx); });
  return cambios;
}
// EJERCICIOS POR SESIÓN — tope del entrenador (duración o número de ejercicios). No cuentan calentamiento,
// movilidad ni cardio. Se quitan primero los aislamientos y luego los compuestos accesorios, sin tocar
// los principales, la potencia ni los patrones que el entrenador exige, y sin dejar un músculo sin trabajo en su día.
function limitarEjercicios(semana,ctx){
  if(!ctx || !ctx.maxEj || ctx.sinMetodos || ctx.soloSuaves) return 0;
  let quitados=0;
  (semana||[]).forEach(d=>{
    if(!d || !Array.isArray(d.ejercicios)) return;
    // El core que el entrenador pide (diario o 2-3 por semana) es un bloque aparte: no cuenta ni se quita
    const coreFijo=e=>(ctx.core==='diario'||ctx.core==='semanal') && metEsCore(e), trabajo=()=>ejTrabajo(d,ctx);
    let sobra=trabajo().length-ctx.maxEj;
    if(sobra<=0) return;   // un patrón obligatorio solo se protege si es el único ejercicio de la semana que lo cubre
    const pr=principalesDia(d,ctx), prot=new Set([...pr].map(i=>d.ejercicios[i]));
    for(let k=d.ejercicios.length-1;k>=0&&sobra>0;k--) if(d.ejercicios[k]._extra){ d.ejercicios.splice(k,1); sobra--; quitados++; }   // complementos del full body
    for(const tipo of ['a','c']) for(let k=d.ejercicios.length-1;k>=0&&sobra>0;k--){
      const e=d.ejercicios[k];
      if(prot.has(e) || e.potencia || coreFijo(e) || patronUnico(semana,e,ctx) || e.fase || esEjMovilidad(e) || esEjCardio(e) || esEjRondas(e)) continue;
      const kb=kbBuscar(e.nm||e.nombre); if((kb?kb.t:'c')!==tipo) continue;
      const g=grupoVol(e); if(g && d.ejercicios.filter(y=>grupoVol(y)===g).length<2) continue;
      d.ejercicios.splice(k,1); sobra--; quitados++;
    }
    // Muchos movimientos obligatorios en pocos lugares: sale lo que no es obligatorio ni principal y ya se trabaja otro día
    for(let k=d.ejercicios.length-1;k>=0&&sobra>0;k--){
      const e=d.ejercicios[k], g=grupoVol(e);
      if(prot.has(e)||!trabajo().includes(e)||e.potencia||patronUnico(semana,e,ctx)||(g&&!(semana||[]).some(x=>x&&x!==d&&(x.ejercicios||[]).some(y=>grupoVol(y)===g)))) continue;
      d.ejercicios.splice(k,1); sobra--; quitados++;
    }
    limpiarParejas(d,ctx);
  });
  return quitados;
}
// Un mismo ejercicio dos veces en el día (por nombres distintos del mismo movimiento): el segundo se cambia o se quita
function quitarRepetidos(semana,ctx){
  if(!ctx || ctx.sinMetodos || ctx.soloSuaves) return 0;
  let n=0;
  (semana||[]).forEach(d=>{
    if(!d || !Array.isArray(d.ejercicios) || d.tema) return;
    const clave=e=>{ const k=kbBuscar(e.nm||e.nombre); return k?k.id:kbNorm(e.nm||e.nombre||''); };
    const usados=new Set(d.ejercicios.map(clave)), vistos=new Set();
    d.ejercicios=d.ejercicios.filter(e=>{
      const c=clave(e); if(!vistos.has(c)){ vistos.add(c); return true; }
      n++; if(!metEsFuerza(e)) return false;
      const x=sustitutoSeguro(e,ctx,usados); if(!x || !!x.iso) return false;
      aplicarEjCatalogo(e,x); usados.add(x.id); vistos.add(x.id); return true;
    });
    limpiarParejas(d,ctx);
  });
  return n;
}
// Si el entrenador no contestó cómo programa el cardio: bajar grasa cierra cada sesión con 12 min suaves;
// recomposición lleva 10 min en 2 o 3 sesiones, primero en los días sin pierna, y descuenta los días con clase de cardio
function cardioPorObjetivo(semana,ctx,filo){
  const recomp=!!ctx && ctx.objetivo==='RECOMPOSICIÓN CORPORAL';
  if(!ctx || (ctx.objetivo!=='PERDER PESO' && !recomp) || ctx.sinMetodos || ctx.soloSuaves || (filo&&filo.tagline&&filo.sesion&&filo.sesion.cardio)) return 0;
  let n=0, dias=(semana||[]).filter(metDiaFuerza), tope=dias.length;
  if(recomp){
    const pierna=d=>/pierna|inferior/i.test(d.tipo||'');
    tope=Math.max(0,(dias.length>3?3:2)-(ctx.diasClaseCardio||0)-dias.filter(d=>d.ejercicios.some(e=>esEjCardio(e)||esEjRondas(e))).length);
    dias=[...dias.filter(d=>!pierna(d)),...dias.filter(pierna)];
  }
  dias.forEach(d=>{
    if(n>=tope || d.ejercicios.some(e=>esEjCardio(e)||esEjRondas(e))) return;
    const x=metElegir(n%2?['bici','caminadora_incl','eliptica']:['caminadora_incl','bici','eliptica'],ctx,ctx.evitaNm||[]); if(!x) return;
    const i=d.ejercicios.findIndex(e=>e.fase==='cierre'), e=metNuevo(x,{series:1, reps:(recomp?'10':'12')+' min — zona 2', peso:'', tip:'Ritmo en el que puedas hablar con frases cortas; suma a tu meta de bajar grasa sin restarte fuerza.'});
    if(i>=0) d.ejercicios.splice(i,0,e); else d.ejercicios.push(e);
    n++;
  });
  return n;
}
// VOLUMEN MÍNIMO — ningún músculo grande o pequeño se queda en cero en la semana y cada nivel llega a sus series.
// Mínimo del entrenador (el número menor de "12-16") o, si no contestó, VOL_MIN por nivel, menor con 2-3 días.
// Primero sube series de lo que ya está (hasta 4) y luego agrega un ejercicio seguro donde quepa. Respeta los topes de
// volumen y de ejercicios. En una zona lesionada solo evita el cero, con carga ligera.
const VOL_MIN={1:{g:6,h:4,p:3},2:{g:10,h:9,p:6},3:{g:14,h:12,p:9}};   // g = grandes · h = hombro · p = brazo y pantorrilla
const VOL_ZONA={piernas:['cuádriceps','femoral','pantorrilla'],gluteo:['glúteo'],'pecho espalda':['pecho','espalda'],'hombros brazos':['hombro','bíceps','tríceps']};   // por kbNorm de la opción del cuestionario
const VOL_GRUPOS=['pecho','espalda','cuádriceps','femoral','glúteo','hombro','bíceps','tríceps','pantorrilla'];
const VOL_ENF={pecho:['pecho','pecho_sup'],espalda:['espalda_media','dorsal'],'cuádriceps':['cuadriceps'],femoral:['femoral'],'glúteo':['gluteo'],
  hombro:['deltoide_post','deltoide_lat','deltoide'],'bíceps':['biceps','braquial'],'tríceps':['triceps'],pantorrilla:['pantorrilla']};
const VOL_LES={hombro:['pecho','hombro','tríceps'],lumbar:['espalda','femoral','glúteo'],rodilla:['cuádriceps'],cadera:['glúteo','femoral'],cuello:['hombro']};
function completarVolumen(semana,ctx){
  if(!ctx || ctx.sinMetodos || ctx.soloSuaves) return 0;
  const todos=(semana||[]).filter(d=>d&&Array.isArray(d.ejercicios)&&d.ejercicios.length);
  if(todos.some(d=>d.tema)) return 0;   // las plantillas de deporte traen su propio reparto
  const dias=todos.filter(d=>metDiaFuerza(d)&&!/Ligero|accesorios/i.test(d.tipo||''));
  if(!dias.length) return 0;
  const T=topesVolumen(ctx), n=e=>parseInt(e.series)||0, delicado=(ctx.edad||0)>=60||(ctx.imc||0)>=35, nv=delicado?1:ctx.nivel;
  const V=VOL_MIN[nv]||VOL_MIN[2], coach=String((ctx.volT||{})[ctx.nivel]||'').match(/\d{1,2}/g), esc=dias.length<=2?.6:dias.length===3?.8:1;
  const zona=new Set(ctx.les.flatMap(l=>VOL_LES[l]||[]));
  const de=(d,g)=>d.ejercicios.filter(e=>grupoVol(e)===g), sum=(d,g)=>de(d,g).reduce((a,e)=>a+n(e),0), total=g=>todos.reduce((a,d)=>a+sum(d,g),0);
  const meta=g=>{
    if(zona.has(g)) return 3;
    const k=g==='hombro'?'h':['bíceps','tríceps','pantorrilla'].includes(g)?'p':'g';
    const m=coach&&coach.length>1&&k!=='p'?+coach[0]:Math.round(V[k]*esc);
    const pri=(ctx.zonaVol||[]).includes(g);   // zona que el socio priorizó: cerca de un tercio más, o el número alto del entrenador
    return Math.max(3,Math.min(pri?(coach&&coach.length>1&&k!=='p'?+coach[coach.length-1]:Math.round(m*1.35)):m,T.sem));
  };
  const coreFijo=e=>(ctx.core==='diario'||ctx.core==='semanal')&&metEsCore(e);
  const cupo=ctx.maxEj||{1:7,2:8,3:9}[nv], carga=d=>d.ejercicios.filter(e=>!e.fase&&!esEjMovilidad(e)&&!esEjCardio(e)&&!esEjRondas(e)&&!coreFijo(e)).length;
  const lado=g=>MET_PIERNA.includes(VOL_ENF[g][0])?'pierna':'torso';
  const va=(d,g)=>{   // ¿el músculo va con el día? torso con torso, pierna con pierna; full body admite todo
    if(de(d,g).length) return true;
    const enf=[...metEnfDia(d)], p=enf.some(x=>MET_PIERNA.includes(x)), t=enf.some(x=>x&&!MET_PIERNA.includes(x)&&!['core','abdomen','cardio','trapecio'].includes(x));
    return lado(g)==='pierna'?p:t;
  };
  let cambios=0;
  const subir=g=>{
    const c=dias.filter(d=>sum(d,g)<T.ses).flatMap(d=>de(d,g)).filter(e=>{ const M=e.metodo&&KB_METODOS[e.metodo.id]; return !(M&&M.series)&&!e.grupo&&!(kbBuscar(e.nm||e.nombre)||{}).iso&&n(e)<rangoSeries(ctx,e)[1]; }).sort((a,b)=>n(a)-n(b))[0];
    if(!c) return false; c.series=n(c)+1; return true;
  };
  const agregar=g=>{
    const falta=total(g)===0;
    const cand=dias.filter(d=>va(d,g)&&carga(d)<cupo&&sum(d,g)+3<=T.ses&&total(g)+2<=T.sem&&(falta||de(d,g).length<3)).sort((a,b)=>sum(a,g)-sum(b,g)||carga(a)-carga(b));
    const sem=new Set(todos.flatMap(d=>d.ejercicios.map(e=>(kbBuscar(e.nm||e.nombre)||{}).id)));
    const conEnf=x=>todos.some(d=>d.ejercicios.some(e=>datosEj(e).enf===x));
    const enfs=VOL_ENF[g].slice().sort((a,b)=>conEnf(a)-conEnf(b));   // primero la parte del músculo que nadie trabaja (p. ej. hombro posterior)
    for(const d of cand){
      const hoy=new Set(d.ejercicios.map(e=>(kbBuscar(e.nm||e.nombre)||{}).id));
      for(const en of enfs){
        const x=KB_EJERCICIOS.filter(c=>c.enf===en&&!c.iso&&!c.rondas&&!c._custom&&!hoy.has(c.id)&&ejPermitido(c,ctx)&&!(ejLigero(c)&&g!=='pantorrilla'))
          .sort((a,b)=>sem.has(a.id)-sem.has(b.id)||(['maquina','polea'].includes(b.z)-['maquina','polea'].includes(a.z)))[0];
        if(!x) continue;
        const L=zona.has(g)||ctx.obj==='R'?'R':'H', dosis=String((L==='R'?ctx.dosisR:ctx.dosisH)||'').match(/\d{1,2}/g);
        const reps=dosis&&!zona.has(g)?dosis.slice(0,2).join('-'):L==='R'?'12-15':'10-12';
        const e=metNuevo(x,{series:3, reps:reps+' reps — '+(L==='R'?'resistencia':'hipertrofia'), peso:x.z==='corporal'?'Corporal':zona.has(g)?'Ligero — 40% 1RM':'Moderado — 50% 1RM'});
        { const r=rangoSeries(ctx,e); e.series=Math.min(T.sem-total(g),Math.max(r[0],Math.min(r[1],3))); }
        if(zona.has(g)) e.tip='Carga ligera y solo en el rango sin molestia. '+(e.tip||'');
        if(ctx.metodoInt && typeof metEsfuerzo==='function'){ const z=metEsfuerzo(ctx.metodoInt,L,ctx.nivel,ctx.pctT,ctx.rirT); if(z){ e.esfuerzo=z.txt; e.rir=z.rir; } }
        const dt=datosEj(e); e.descanso=descansoPara(e,ctx,dt); e.alternativas=alternativasPara(e,ctx,dt);
        // Compuestos junto a los compuestos y aislamiento después: no rompe el orden que pidió el entrenador
        let i=-1; d.ejercicios.forEach((y,k)=>{ if(metEsFuerza(y)&&!metEsCore(y)&&(datosEj(y).tipo==='c'||(x.t==='a'&&grupoVol(y)===g))) i=k; });
        if(i<0){ i=d.ejercicios.findIndex(y=>metEsCore(y)||esEjCardio(y)||esEjRondas(y)||y.fase==='cierre')-1; if(i<-1) i=d.ejercicios.length-1; }
        while(i>=0 && d.ejercicios[i].grupo && d.ejercicios[i+1] && d.ejercicios[i+1].grupo && d.ejercicios[i].grupo[0]===d.ejercicios[i+1].grupo[0]) i++;
        e._min=1; d.ejercicios.splice(i+1,0,e);
        return true;
      }
    }
    return false;
  };
  // Sesiones llenas (45 min, pocos ejercicios): cede su lugar un accesorio de un músculo que ya se trabaja varios días, o core repetido
  const cederLugar=g=>{
    const cores=()=>todos.reduce((a,d)=>a+(d.ejercicios.some(metEsCore)?1:0),0), op=[];
    dias.filter(d=>va(d,g)&&carga(d)>=cupo).forEach(d=>{
      const p=[...principalesDia(d,ctx)], pr=new Set(/full body/i.test(d.tipo||'')?p.slice(0,1):p);   // en cuerpo completo cada músculo se repite varios días: solo se protege el primero
      d.ejercicios.forEach((e,i)=>{
        if(pr.has(i)||e._min||e.potencia||e.fase||(!metEsFuerza(e)&&!metEsCore(e))||coreFijo(e)||patronUnico(todos,e,ctx)) return;
        const h=grupoVol(e), core=metEsCore(e);
        if(core?cores()<2:(!h||h===g||(ctx.zonaVol||[]).includes(h)||zona.has(h)||total(h)-n(e)<5)) return;
        op.push({d,e,p:core?20:total(h)});
      });
    });
    op.sort((a,b)=>b.p-a.p||a.d.ejercicios.filter(e=>e._min).length-b.d.ejercicios.filter(e=>e._min).length);
    for(const {d,e} of op){ const i=d.ejercicios.indexOf(e); d.ejercicios.splice(i,1); if(agregar(g)){ limpiarParejas(d,ctx); return true; } d.ejercicios.splice(i,0,e); }
    return false;
  };
  ['pecho','espalda','cuádriceps','femoral','glúteo','hombro','pantorrilla','bíceps','tríceps'].forEach(g=>{ if(!total(g)&&(agregar(g)||cederLugar(g))) cambios++; });   // primero, que nada quede en cero
  VOL_GRUPOS.slice().sort((a,b)=>(ctx.zonaVol||[]).includes(b)-(ctx.zonaVol||[]).includes(a)).forEach(g=>{ for(let v=0;v<20&&total(g)<meta(g);v++){ if(!(zona.has(g)?agregar(g):(subir(g)||agregar(g)))) break; cambios++; } });
  return cambios;
}
// La sesión cabe en el tiempo del socio o del entrenador: quita accesorios repetidos del día y luego baja series.
// Nunca toca los principales ni deja un músculo en cero en la semana.
// Recomposición: principales más pesados (6-10) para conservar y ganar fuerza; accesorios de 10-12 (compuestos) o 12-15 (aislamiento) con descanso corto.
// Lo que el entrenador escribió en su tabla o en su rutina modelo manda; también sus días pesados y ligeros.
function ajustarRecomposicion(semana,ctx,filo){
  if(!ctx || ctx.objetivo!=='RECOMPOSICIÓN CORPORAL' || ctx.sinMetodos || ctx.soloSuaves) return 0;
  const repsCoach=/\d/.test(ctx.dosisH) || !!(typeof filoModeloReps==='function' && filoModeloReps(filo,ctx.objetivo));
  const descCoach=/\d/.test((ctx.descT||{}).H||'') || ctx.restStyle==='autorregulado';
  const pesado=ctx.nivel>1 && ctx.edad>=18 && ctx.edad<60 && !ctx.les.length && !ctx.adaptacion;
  const corto=ctx.edad<60 && !ctx.les.includes('cardiaca');
  let q=0;
  (semana||[]).forEach(d=>{
    if(!metDiaFuerza(d) || d.tema || /·\s*(D[ií]a|Esfuerzo) /i.test(d.tipo||'')) return;
    const pr=principalesDia(d,ctx);
    d.ejercicios.forEach((e,i)=>{
      if(!metEsFuerza(e) || metEsCore(e) || e.potencia || !/—\s*hipertrofia/i.test(e.reps||'')) return;
      const p=pr.has(i), comp=datosEj(e).tipo==='c';
      if(e.metodo && !(p && ['tempo','pausa'].includes(e.metodo.id))) return;   // el método ya trae sus repeticiones
      if(!repsCoach && (!p || pesado)){
        e.reps=String(e.reps).replace(/^[^—·]*/,(p?'6-10':comp?'10-12':'12-15')+' reps ');
        if(p && ctx.metodoInt!=='porcentajes' && /1\s*RM/i.test(e.peso||'')) e.peso='Moderado — 70% 1RM';
        q++;
      }
      if(!p && corto && !descCoach && !e.grupo) e.descanso=comp?'60 s':'45 s';
    });
  });
  return q;
}
function ajustarDuracion(semana,ctx,s){
  if(!ctx || !ctx.durMax || ctx.sinMetodos || ctx.soloSuaves) return 0;
  const dias=(semana||[]).filter(d=>d&&Array.isArray(d.ejercicios)&&d.ejercicios.length&&!d.tema), n=e=>parseInt(e.series)||0; let q=0;
  const sem=e=>{ const g=grupoVol(e); return g?dias.reduce((a,d)=>a+d.ejercicios.reduce((b,y)=>b+(grupoVol(y)===g?n(y):0),0),0):99; };   // primero cede el músculo con más series
  dias.forEach(d=>{
    for(let v=0;v<25 && minutosDia(d,s)>ctx.durMax*1.1;v++){
      const pr=principalesDia(d,ctx), l=ejTrabajo(d,ctx).filter(e=>metEsFuerza(e)&&!e.potencia&&!pr.has(d.ejercicios.indexOf(e))&&!patronUnico(semana,e,ctx)).reverse();
      const x=l.filter(e=>{ const g=grupoVol(e); return !g||ejTrabajo(d,ctx).filter(y=>grupoVol(y)===g).length>1; }).sort((a,b)=>sem(b)-sem(a)||(datosEj(a).tipo==='c')-(datosEj(b).tipo==='c')||(ctx.zonaVol||[]).includes(grupoVol(a))-(ctx.zonaVol||[]).includes(grupoVol(b)))[0];
      if(x) d.ejercicios.splice(d.ejercicios.indexOf(x),1);
      else { const y=l.filter(e=>!(e.metodo&&(KB_METODOS[e.metodo.id]||{}).series)&&n(e)>2).sort((a,b)=>n(b)-n(a))[0]; if(!y) break; y.series=n(y)-1; }
      limpiarParejas(d,ctx); q++;
    }
  });
  return q;
}
// Superseries y demás parejas: las dos llevan las mismas series (suben si caben en los topes; si no, bajan)
function igualarParejas(semana,ctx){
  if(!ctx || ctx.sinMetodos || ctx.soloSuaves) return 0;
  const T=topesVolumen(ctx), dias=(semana||[]).filter(d=>d&&Array.isArray(d.ejercicios)), n=e=>parseInt(e.series)||0; let q=0;
  const suma=(l,g)=>l.reduce((a,e)=>a+(grupoVol(e)===g?n(e):0),0), todos=dias.flatMap(d=>d.ejercicios);
  dias.forEach(d=>{
    const gr={}; d.ejercicios.forEach(e=>{ if(e.grupo) (gr[e.grupo.charAt(0)]=gr[e.grupo.charAt(0)]||[]).push(e); });
    Object.values(gr).forEach(l=>{
      const v=l.map(n), a=Math.min(...v), b=Math.max(...v); if(a===b||!a) return;
      const cabe=e=>{ const g=grupoVol(e), x=b-n(e); return !x||!g||(suma(d.ejercicios,g)+x<=T.ses&&suma(todos,g)+x<=T.sem&&(g!=='cuádriceps'||suma(todos,'femoral')>=FEM_MIN*(suma(todos,g)+x))); };
      const t=l.every(cabe)?b:Math.max(2,a);
      // Bajar dejaría corto al femoral: se separan y cada uno conserva sus series
      const fem=l.reduce((x,e)=>x+(grupoVol(e)==='femoral'?n(e)-t:0),0), cua=l.reduce((x,e)=>x+(grupoVol(e)==='cuádriceps'?n(e)-t:0),0);
      if(fem>0 && suma(todos,'femoral')-fem<FEM_MIN*(suma(todos,'cuádriceps')-cua)){ delete l[0].grupo; if(l[0].metodo&&(KB_METODOS[l[0].metodo.id]||{}).pareja) delete l[0].metodo; if(l.length===2) limpiarParejas(d,ctx); q++; return; }
      l.forEach(e=>e.series=t); q++;
    });
  });
  return q;
}
// EQUILIBRIO CUÁDRICEPS / FEMORAL — en la semana, el femoral lleva al menos FEM_MIN de las series de cuádriceps.
// Va después de los topes. Primero ajusta series de accesorios (sube femoral hasta 4, baja cuádriceps hasta 2) y, si no
// alcanza, cambia un accesorio de cuádriceps por uno de femoral (curl si el día ya tiene bisagra, y al revés).
// No toca principales, potencia ni patrones del entrenador; con lesión de rodilla, espalda baja o cadera no actúa.
const FEM_MIN=0.6;
function equilibrarFemoral(semana,ctx){
  if(!ctx || ctx.sinMetodos || ctx.soloSuaves || ctx.les.some(l=>['rodilla','lumbar','cadera'].includes(l))) return 0;
  const T=topesVolumen(ctx), dias=(semana||[]).filter(d=>d&&Array.isArray(d.ejercicios)&&d.ejercicios.length);
  const n=e=>parseInt(e.series)||0, de=(d,g)=>d.ejercicios.filter(e=>grupoVol(e)===g), suma=(d,g)=>de(d,g).reduce((a,e)=>a+n(e),0);
  const total=g=>dias.reduce((a,d)=>a+suma(d,g),0), falta=()=>total('femoral')<FEM_MIN*total('cuádriceps');
  const fijo=e=>{ const M=e.metodo&&KB_METODOS[e.metodo.id]; return !!(M&&M.series); };
  const accesorios=()=>dias.flatMap(d=>{ const pr=principalesDia(d,ctx); return d.ejercicios.map((e,i)=>({d,e,i})).filter(x=>!pr.has(x.i)&&!patronUnico(semana,x.e,ctx)&&grupoVol(x.e)==='cuádriceps'); });
  let cambios=0;
  const subir=()=>{
    if(total('femoral')>=T.sem) return false;
    const x=dias.filter(d=>!/Ligero/.test(d.tipo||'')&&suma(d,'femoral')<T.ses).flatMap(d=>de(d,'femoral')).filter(e=>!fijo(e)&&n(e)<rangoSeries(ctx,e)[1]).sort((a,b)=>n(a)-n(b))[0];
    if(!x) return false; x.series=n(x)+1; return true;
  };
  const bajar=()=>{ const x=accesorios().filter(x=>!fijo(x.e)&&n(x.e)>rangoSeries(ctx,x.e)[0]).sort((a,b)=>n(b.e)-n(a.e)||b.i-a.i)[0]; if(!x) return false; x.e.series=n(x.e)-1; return true; };
  const cambiar=()=>{
    const l=accesorios().filter(x=>!x.d.tema&&de(x.d,'cuádriceps').length>1).sort((a,b)=>suma(a.d,'femoral')-suma(b.d,'femoral')||b.i-a.i);
    for(const {d,e} of l){
      if(suma(d,'femoral')+n(e)>T.ses) continue;
      const tipos=de(d,'femoral').map(y=>datosEj(y).tipo), quiero=tipos.includes('c')?'a':'c';
      const usados=new Set(d.ejercicios.map(y=>(kbBuscar(y.nm||y.nombre)||{}).id));
      const x=KB_EJERCICIOS.filter(c=>c.enf==='femoral'&&!c.iso&&!c.rondas&&!usados.has(c.id)&&(c.nv||1)<=ctx.nivel&&!ejLigero(c)&&!ejContraindicado(c,ctx)&&!(ctx.evitaNm||[]).some(k=>kbNorm(c.nm).includes(k)))
        .sort((a,b)=>(b.t===quiero)-(a.t===quiero)||(b.z==='maquina')-(a.z==='maquina'))[0];
      if(!x) continue;
      const keep={reps:/fuerza/i.test(e.reps||'')||e.metodo?'10-12 reps — hipertrofia':e.reps, series:fijo(e)?3:n(e)};
      aplicarEjCatalogo(e,x); Object.assign(e,keep);
      e.alternativas=alternativasPara(e,ctx,datosEj(e)); limpiarParejas(d,ctx);
      return true;
    }
    return false;
  };
  for(let v=0;v<40&&falta();v++){
    const ok=total('femoral')<10 ? (subir()||bajar()||cambiar()) : (bajar()||subir()||cambiar());
    if(!ok) break; cambios++;
  }
  return cambios;
}
// Días "Ligero" que pone la regla de recuperación (full body el día siguiente a otra sesión): menos series y rango de resistencia
function aligerarDias(semana){
  (semana||[]).forEach(d=>{
    if(!d || !/Ligero/.test(d.tipo||'') || !Array.isArray(d.ejercicios)) return;
    d.ejercicios.forEach(e=>{
      if(e.fase||esEjCardio(e)||esEjRondas(e)||esEjMovilidad(e)||esEjIsometrico(e)) return;
      e.series=Math.min(parseInt(e.series)||2,2);
      e.reps=String(e.reps||'').replace(/^[^—·]*/,'12-15 reps ').replace(/—\s*(fuerza|hipertrofia|potencia)/i,'— resistencia');
      if(/1\s*RM/i.test(e.peso||'')) e.peso='Ligero — 40% 1RM';
    });
    d.ejercicios=d.ejercicios.slice(0,5);
  });
  return semana;
}
function descansoPara(e,ctx,d){
  if(e.descanso) return e.descanso;
  let t = ctx.obj==='F' ? (d.tipo==='c'?'2-3 min':'90 s') : ctx.obj==='R' ? '30-45 s' : (d.tipo==='c'?'90 s':'60 s');
  const L={fuerza:'F',hipertrofia:'H',resistencia:'R',potencia:'P'}[((String(e.reps||'').match(/—\s*(fuerza|hipertrofia|resistencia|potencia)/i)||[])[1]||'').toLowerCase()];
  const propio=L && String((ctx.descT||{})[L]||'').trim();   // descanso de la tabla del entrenador
  if(propio) t=/^\d+$/.test(propio)?propio+' s':propio;
  if(/cardio/i.test(d.enf)) t='—';
  return ctx.restStyle==='autorregulado' && t!=='—' ? 'Autorregulado (~'+t+')' : t;
}
function alternativasPara(e,ctx,d){
  if(!d.kb) return [];
  const mapa=d.kb.alt||{};
  let ids=mapa[d.enf] || mapa[Object.keys(mapa)[0]] || [];
  const extraIds=KB_EJERCICIOS.filter(x=>x._custom && x.enf===d.enf && x.id!==d.kb.id).map(x=>x.id);
  ids=[...new Set([...ids,...extraIds])];
  if(!ids.length && d.enf) ids=KB_EJERCICIOS.filter(x=>x.enf===d.enf && x.id!==d.kb.id).map(x=>x.id);
  let alts=ids.map(id=>KB_IDX[id]).filter(a=>a && ejPermitido(a,ctx));
  if(!alts.length && d.enf) alts=KB_EJERCICIOS.filter(x=>x.enf===d.enf && x.id!==d.kb.id && !!x.iso===!!d.kb.iso && !x.rondas===!d.kb.rondas && ejPermitido(x,ctx));
  // Preferencia del entrenador para hora pico
  const pref={maquina:['maquina','polea'], mancuernas:['mancuernas','funcional'], corporal:['corporal','funcional'], metodo:['polea','mancuernas']}[ctx.sustit]||[];
  const libre=ctx.equipo>=4, maquina=ctx.equipo<=2;
  alts.sort((a,b)=>{
    const s=x=>(x.z!==d.kb.z?4:0)+(pref.includes(x.z)?2:0)+(libre&&['mancuernas','rack','banco','funcional'].includes(x.z)?1:0)+(maquina&&['maquina','polea'].includes(x.z)?1:0);
    return s(b)-s(a);
  });
  const etq=KB_ENFOQUES[d.enf]||d.kb.ms;
  return alts.slice(0,3).map(a=>({nm:a.nm, ms:a.ms, z:a.z, nota:`Mismo enfoque (${etq}) en ${KB_ZONAS[a.z]||a.z}`}));
}

// Enriquecer la lista de ejercicios de UN día (formato interno: nm, ms, series, reps...)
function kbMetodosPropios(f){ return Object.keys(KB_METODOS).filter(id=>KB_METODOS[id]._custom && f(KB_METODOS[id])); }
// Métodos que admite cada tema de la plantilla de deporte (índices de "intentos" en enriquecerDia):
// 0 compuesto principal · 1 pareja · 2 cierre en aislamiento · 3 tempo/pausa · 4 EMOM.
// Potencia y core van sin métodos de fatiga; el EMOM solo en los días metabólicos.
const TEMA_METODOS={inferior:[0,1,2], superior:[0,1,2], total:[0,1,2], potencia:[], core:[], resistencia:[1,4], circuito:[1,4]};
const TEMA_FUERZA=['inferior','superior','total'];
function enriquecerDia(ejs, ctx, seed, tema){
  if(!ejs||!ejs.length) return ejs;
  const rnd=prng(seed);
  const ds=ejs.map(datosEj);
  // 1) Opciones por área ocupada + enfoque + descanso
  ejs.forEach((e,i)=>{
    if(!e.enf && ds[i].enf) e.enf=ds[i].enf;
    if(!Array.isArray(e.alternativas) || !e.alternativas.length) e.alternativas=alternativasPara(e,ctx,ds[i]);
  });
  // 2) Métodos de intensidad
  const perm=metodosPermitidos(ctx);
  const valido=id=>perm.includes(id);
  ejs.forEach(e=>{ if(e.metodo && (!KB_METODOS[e.metodo.id] || esEjCardio(e) || (esEjRondas(e) && e.metodo.id!=='emom') || esEjMovilidad(e) || (e.metodo.id==='emom' && !esEjMetabolico(e)))) delete e.metodo; });
  let faltan=cuantosMetodos(ctx,ejs.length)-ejs.filter(e=>e.metodo).length;
  // Los que se miden en metros (farmer walk, trineo) no llevan método: perderían su distancia
  const libre=i=>ejs[i] && !ejs[i].metodo && !ejs[i].fase && !ejs[i].potencia && !/cardio/.test(ds[i].enf) && !esEjCardio(ejs[i]) && !esEjRondas(ejs[i]) && !esEjMovilidad(ejs[i]) && !/\d\s*m\b/.test(String(ejs[i].reps||''));
  const temaF=TEMA_FUERZA.includes(tema);
  // Sobre la zona lesionada solo métodos de baja carga (la fase manda: isométrico → resistencia → hipertrofia)
  const SEGUROS_LESION=['tempo','pausa','superserie_ant','biserie','circuito'];
  const esIsom=i=>/seg|isom|min/i.test(String(ejs[i].reps||'')+' '+(ejs[i].nm||''));
  const puede=(i,id)=>!(cargaLesion(ctx,ds[i]) && !SEGUROS_LESION.includes(id)) && !(esIsom(i) && !KB_METODOS[id].pareja);
  const intentos=[];
  // a) Compuesto principal
  let principalCon=0;
  intentos.push(()=>{
    if(temaF && principalCon) return false;   // día de fuerza: un solo método en los principales
    const iComp=ds.findIndex((d,i)=>d.tipo==='c' && libre(i));
    if(iComp<0) return false;
    const ops=['piramide_asc','piramide_desc','escalera','cluster','pausa','tempo',...kbMetodosPropios(m=>!m.pareja&&m.aplica!=='aislamiento')].filter(id=>valido(id)&&puede(iComp,id)&&!(temaF&&(id==='tempo'||id==='escalera')));
    const id=elegirPonderado(rnd,ops,ctx); if(!id) return false;
    aplicarMetodo(ejs[iComp],id); principalCon++; return true;
  });
  // b) Pareja (superserie / biserie / pre-agotamiento / contraste)
  intentos.push(()=>{
    for(let i=0;i<ejs.length-1;i++){
      if(!libre(i)||!libre(i+1)) continue;
      if(temaF && (/—\s*fuerza/i.test(ejs[i].reps||'')||/—\s*fuerza/i.test(ejs[i+1].reps||''))) continue;   // los principales de un día de fuerza van solos, descansados
      const a=ds[i].enf, b=ds[i+1].enf; let ops=[];
      if(ANTAG[a]===b) ops.push('superserie_ant');
      if(a && a===b) ops.push('biserie','post_agot');
      if(ctx.obj==='R') ops.push('superserie_ant','circuito');
      ops.push(...kbMetodosPropios(m=>m.pareja));
      ops=[...new Set(ops)].filter(id=>valido(id)&&puede(i,id)&&puede(i+1,id));
      if(ds[i].tipo==='c' && ds[i+1].tipo==='c') ops=ops.filter(id=>id!=='post_agot');
      const id=elegirPonderado(rnd,ops,ctx); if(!id) continue;
      const g=String.fromCharCode(65+Object.keys(gruposUsados).length);
      gruposUsados[g]=1;
      ejs[i].grupo=g+'1'; ejs[i+1].grupo=g+'2';
      aplicarMetodo(ejs[i],id,'Con '+(ejs[i+1].nm||ejs[i+1].nombre)); aplicarMetodo(ejs[i+1],id,'Con '+(ejs[i].nm||ejs[i].nombre));
      return true;
    }
    return false;
  });
  // c) Cierre en aislamiento (drop set, rest-pause, 21s...)
  intentos.push(()=>{
    for(let i=ejs.length-1;i>=0;i--){
      if(!libre(i) || ds[i].tipo!=='a' || /core|abdomen|manguito/.test(ds[i].enf)) continue;
      const ops=['drop_set','rest_pause','metodo21','una_y_media','drop_mec','tempo',...kbMetodosPropios(m=>!m.pareja&&m.aplica!=='compuesto')].filter(id=>valido(id)&&puede(i,id));
      const id=elegirPonderado(rnd,ops,ctx); if(!id) continue;
      aplicarMetodo(ejs[i],id); return true;
    }
    return false;
  });
  // d) Relleno: tempo / pausa / 1½ en cualquier ejercicio libre
  intentos.push(()=>{
    for(let i=0;i<ejs.length;i++){
      if(!libre(i)) continue;
      const ops=['tempo','pausa','una_y_media',...kbMetodosPropios(m=>!m.pareja)].filter(id=>valido(id)&&puede(i,id)&&(KB_METODOS[id].aplica==='ambos'||(KB_METODOS[id].aplica==='compuesto')===(ds[i].tipo==='c')));
      const id=elegirPonderado(rnd,ops,ctx); if(!id) continue;
      aplicarMetodo(ejs[i],id); return true;
    }
    return false;
  });
  // e) EMOM solo en un ejercicio metabólico por repeticiones (burpees, swings, saltos…)
  intentos.push(()=>{
    if(!valido('emom') || ejs.some(e=>e.metodo&&e.metodo.id==='emom')) return false;
    const i=ejs.findIndex((e,j)=>!e.metodo && !esEjCardio(e) && !esEjMovilidad(e) && esEjMetabolico(e) && !cargaLesion(ctx,ds[j]));
    if(i<0) return false;
    aplicarMetodo(ejs[i],'emom'); emomTope(ejs[i],ctx); return true;
  });
  const gruposUsados={}; ejs.forEach(e=>{ if(e.grupo) gruposUsados[e.grupo.charAt(0)]=1; });
  // orden: aleatorizado ligeramente por día para que no todas las sesiones se vean iguales
  const orden=[0,1,2,3,4].sort(()=>rnd()-0.5);
  if(ctx.obj==='R') orden.sort((x,y)=>(x===1?-1:y===1?1:0));
  const deTema=tema && TEMA_METODOS[tema];
  for(let pass=0; pass<2 && faltan>0; pass++) for(const k of orden){ if(faltan<=0) break; if(deTema && !deTema.includes(k)) continue; if(intentos[k] && intentos[k]()) faltan--; }
  // Principios del club: el método de alta fatiga (EMOM) va al final de la sesión, antes del cierre
  if(deTema){
    const iE=ejs.findIndex(e=>e.metodo&&e.metodo.id==='emom'&&!e.grupo);
    const fin=ejs.findIndex(e=>e.fase==='cierre'); const tope=fin<0?ejs.length-1:fin-1;
    if(iE>=0 && iE<tope){ const [e]=ejs.splice(iE,1); ejs.splice(tope,0,e); }
  }
  // 3) Descansos (en parejas, el primero va sin descanso)
  ejs.forEach((e,i)=>{
    if(e.grupo && /1$/.test(e.grupo) && ejs[i+1] && ejs[i+1].grupo && ejs[i+1].grupo.charAt(0)===e.grupo.charAt(0)) e.descanso=e.descanso||'Sin descanso → sigue con '+ejs[i+1].grupo;
    else e.descanso=descansoPara(e,ctx,ds[i]);
  });
  return ejs;
}
function enriquecerSemana(semana, ctx, semilla){
  (semana||[]).forEach((d,i)=>{
    if(!d || !Array.isArray(d.ejercicios) || !d.ejercicios.length) return;
    d.ejercicios.forEach(e=>{ if(!e.nm && e.nombre) e.nm=e.nombre; if(!e.ms && e.musculo) e.ms=e.musculo; });
    enriquecerDia(d.ejercicios, ctx, (semilla||'')+'|'+i+'|'+(d.tipo||''), d.tema);
  });
  return semana;
}
// Para socios que ya existen (botón del panel staff). Solo agrega lo que falta.
function enriquecerSocio(s){
  const ent=entRutina(s.entrenadorId);
  const ctx=ctxDesdePerfil({nivel:s.nivel,objetivo:s.objetivo,limitaciones:s.limitaciones,edad:s.edad,peso:s.peso,estatura:s.estatura}, ent&&ent.filosofia);
  const dias=DIAS_ORDER.map(k=>s.rutina&&s.rutina[k]).filter(Boolean);
  enriquecerSemana(dias, ctx, s.code);
  return s;
}
// Normaliza lo que devuelve la IA (alternativas con "nombre", método como texto, etc.)
function normalizarRutinaIA(r){
  (r.semana||[]).forEach(d=>(d.ejercicios||[]).forEach(e=>{
    e.nm=e.nm||e.nombre; e.ms=e.ms||e.musculo;
    if(typeof e.metodo==='string') e.metodo={id:e.metodo};
    if(e.metodo && KB_METODOS[e.metodo.id]) e.metodo.nm=KB_METODOS[e.metodo.id].nm; else delete e.metodo;
    if(e.metodo && e.metodo.id==='emom') normalizarEmom(e);
    if(Array.isArray(e.alternativas)) e.alternativas=e.alternativas.map(a=>{
      const nm=(a&&(a.nombre||a.nm))||String(a||''); const kb=kbBuscar(nm);
      return nm?{nm, ms:(a&&(a.musculo||a.ms))||(kb&&kb.ms)||'', z:kb?kb.z:'', nota:(a&&a.nota)||''}:null;
    }).filter(Boolean);
  }));
  return r;
}
// Texto de la base de conocimiento para el prompt de IA (filtrado para este socio)
function bloqueConocimientoIA(ctx){
  const perm=metodosPermitidos(ctx);
  const metodos=perm.map(id=>`   - ${id}: ${KB_METODOS[id].nm}${ctx.fav.includes(id)?' (FAVORITO DEL ENTRENADOR)':''} — ${KB_METODOS[id].como}`).join('\n');
  const porEnf={};
  KB_EJERCICIOS.forEach(e=>{ if(ctx.les.some(l=>(e.ev||[]).includes(l))) return; (porEnf[e.enf]=porEnf[e.enf]||[]).push(e.nm+' ['+e.z+']'); });
  const cat=Object.entries(porEnf).map(([k,v])=>`   ${KB_ENFOQUES[k]||k}: ${v.join(', ')}`).join('\n');
  const notasKB=Object.values(kbExtra().notas).filter(n=>n&&n.t).map(n=>`   - ${n.t}: ${n.x}`).join('\n');
  const linN=notasKB?`\nNOTAS Y CRITERIOS DEL CLUB:\n${notasKB}\n`:'';
  const lin=(DB.config&&DB.config.lineamientos)?`\nLINEAMIENTOS DEL COORDINADOR (obligatorios):\n${DB.config.lineamientos}\n`:'';
  return `PRINCIPIOS DEL CLUB:\n${KB_PRINCIPIOS.map((p,i)=>'   '+(i+1)+'. '+p).join('\n')}
${lin}${linN}
MÉTODOS DE INTENSIDAD PERMITIDOS PARA ESTE SOCIO (usa el id exacto en "metodo.id"):
${metodos||'   (ninguno: rutina con ejecución estándar y tempo controlado)'}
Usa ${cuantosMetodos(ctx,6)} métodos por sesión aproximadamente. Métodos de pareja (superserie, biserie, circuito, pre/post-agotamiento, contraste, triserie) se marcan con "grupo" (A1/A2, B1/B2...). Drop set y rest-pause solo en aislamiento y en la última serie. Nunca métodos de alta fatiga sobre la zona lesionada.

CATÁLOGO DE EJERCICIOS DEL GIMNASIO (usa estos nombres; entre corchetes la zona):
${cat}

OPCIONES POR ÁREA OCUPADA: cada ejercicio lleva 2 "alternativas" del MISMO enfoque muscular pero en OTRA zona del gimnasio (p. ej. Desplante con enfoque cuádriceps → Extensión de cuádriceps [maquina] o Prensa con pies bajos [maquina]).`;
}
