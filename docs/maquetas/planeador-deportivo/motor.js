/* Planeador deportivo · Motor de planificación (fútbol).
   Competencia → macrociclo → mesociclos → microciclos por día de partido → clases → progreso de cada jugador.
   Todo sale de reglas visibles y del banco: mismo grupo, mismo plan. No usa IA. */
if (typeof require !== 'undefined' && typeof module !== 'undefined') Object.assign(globalThis, require('./banco.js'));

const BLOQUES = {act:'Calentamiento', fis:'Físico', tec:'Técnico', tac:'Táctico', jue:'Juego', cal:'Vuelta a la calma'};
const ENFOQUES = {
  adaptativo: {nombre:'Adaptativo', que:'Prepara el cuerpo y las bases', rpe:4, principal:'tec', partes:[['act',15],['fis',25],['tec',30],['jue',20],['cal',10]]},
  tecnico:    {nombre:'Técnico', que:'Aprender o pulir una habilidad', rpe:5, principal:'tec', partes:[['act',15],['tec',25],['tec',20],['jue',30],['cal',10]], con:[['act',15],['fis',15],['tec',30],['jue',30],['cal',10]]},
  estrategico:{nombre:'Estratégico', que:'Decidir mejor: cuándo, dónde y con quién', rpe:5, principal:'tac', partes:[['act',15],['tec',20],['tac',30],['jue',25],['cal',10]], con:[['act',15],['fis',15],['tac',35],['jue',25],['cal',10]]},
  competitivo:{nombre:'Competitivo', que:'Aplicar con marcador, presión y rival', rpe:6, principal:'jue', partes:[['act',15],['tac',25],['jue',50],['cal',10]], con:[['act',15],['fis',15],['tac',20],['jue',40],['cal',10]]}
};
/* Orientación física del día. m2 = metros cuadrados por jugador en los juegos; w y r = minutos de trabajo y pausa */
const ORIENTA = {
  fuerza:      {nombre:'Fuerza', corto:'Fuerza', sub:'Tensión', que:'espacios chicos, duelos, frenar y cambiar de dirección', rpe:1, vol:1, m2:45, w:2, r:1.5, fis:'fuerza'},
  resistencia: {nombre:'Resistencia', corto:'Resist.', sub:'Duración', que:'espacios amplios, más jugadores y series largas', rpe:1, vol:1, m2:90, w:5, r:1.5, fis:'resistencia'},
  velocidad:   {nombre:'Velocidad', corto:'Veloc.', sub:'Máxima intensidad', que:'acciones cortas al máximo con pausa completa', rpe:0, vol:1, m2:110, w:1, r:1.5, fis:'velocidad'},
  activacion:  {nombre:'Activación', corto:'Activ.', sub:'Víspera', que:'poco volumen, reacción y repaso del plan de partido', rpe:-1, vol:.8, m2:60, w:3, r:1.5, fis:'velocidad'},
  recuperacion:{nombre:'Recuperación', corto:'Recup.', sub:'Regenerar', que:'carga baja, técnica y movilidad', rpe:-2, vol:.8, m2:60, w:3, r:1.5, fis:'coordinacion'}
};
const PERIODOS = {
  gen:{nombre:'Preparación general', corto:'General', mini:'Gral.', fam:'prep', meta:'Construir las bases', enf:['adaptativo','tecnico','tecnico','adaptativo','estrategico'], i:0, vol:1},
  esp:{nombre:'Preparación específica', corto:'Específica', mini:'Espec.', fam:'prep', meta:'Desarrollar el modelo de juego', enf:['tecnico','estrategico','competitivo'], i:1, vol:1},
  pre:{nombre:'Precompetitivo', corto:'Precomp.', mini:'Prec.', fam:'pre', meta:'Jugar como se va a competir', enf:['estrategico','competitivo','tecnico','competitivo'], i:2, vol:1},
  com:{nombre:'Competitivo', corto:'Competitivo', mini:'Compet.', fam:'com', meta:'Llegar frescos y rendir', enf:['competitivo','estrategico','tecnico'], i:3, vol:.9},
  tra:{nombre:'Transición', corto:'Transición', mini:'Trans.', fam:'tra', meta:'Descanso activo', enf:['adaptativo'], i:0, vol:.8}
};
const SEMANAS = {
  ajuste:{nombre:'Ajuste', que:'Entrar al bloque con carga suave y evaluar', rpe:-1, vol:1},
  carga:{nombre:'Carga', que:'Trabajo normal del bloque', rpe:0, vol:1},
  impacto:{nombre:'Impacto', que:'La semana más fuerte del bloque', rpe:1, vol:1},
  recuperacion:{nombre:'Recuperación', que:'Bajar para asimilar lo entrenado', rpe:-2, vol:.85},
  aproximacion:{nombre:'Aproximación', que:'Clases más cortas, sin perder intensidad', rpe:0, vol:.8},
  competencia:{nombre:'Competencia', que:'Activar, repasar el plan y competir', rpe:-1, vol:.7},
  libre:{nombre:'Sin clases', que:'Vacaciones o cierre del club', rpe:0, vol:0}
};
const METODOS = {
  juego:{nombre:'Aprender jugando', que:'Más minutos de juego, la técnica sale del partido'},
  mixto:{nombre:'Equilibrado', que:'Técnica, táctica y juego en partes parejas'},
  tecnica:{nombre:'Técnica primero', que:'Más repetición antes de jugar'}
};

/* ── Fechas locales ── */
const aFecha = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const aTexto = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const mas = (s, n) => { const d = aFecha(s); d.setDate(d.getDate()+n); return aTexto(d); };
const lunes = s => mas(s, -((aFecha(s).getDay()+6)%7));
const dias = (a, b) => Math.round((aFecha(b)-aFecha(a))/864e5);
const semanasEntre = (a, b) => Math.floor(dias(lunes(a), lunes(b))/7)+1;
const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h>>>15; return (Math.imul(h, 2246822519)>>>0)/4294967296; };
const cinco = n => Math.round(n/5)*5;
const pl = (n, u, p) => `${n} ${n === 1 ? u : p}`;

const EJ = {};
for (const f of BANCO){ const [id,nom,b,hab,n1,n2,tam,modo,cap,w,r,esp,cf,mat,desc,claves,vars,preg,dia] = f; EJ[id] = {id,nom,b,hab,n1,n2,tam,modo,cap,w,r,esp,cf,mat,desc,claves,vars,preg,dia}; }
const HAB = Object.fromEntries(HABS.map(h => [h[0], {id:h[0], nombre:h[1], n:h[2], corto:{conduccion:'Conducción', pase:'Pase', presion:'Presión'}[h[0]] || h[1], pesos:h.slice(3,7), obj:h[7], criterio:h[8]}]));
const habsDe = g => HABS.filter(h => h[2] <= g.nivel).map(h => HAB[h[0]]);
const disponibles = (g, bloque, propios = []) => [...propios, ...Object.values(EJ)].filter(e => e.b === bloque && e.n1 <= g.nivel && e.n2 >= g.nivel);
const nJug = g => g.jugadores?.length || g.alumnos || 14;

/* ── 1. Macrociclo ── */
function partirPeriodos(n){
  const com = n >= 14 ? 3 : n >= 6 ? 2 : 1, pre = n >= 6 ? Math.max(1, Math.round(n*.2)) : 0, resto = n - com - pre, esp = Math.floor(resto*.45);
  return [['gen',resto-esp],['esp',esp],['pre',pre],['com',com]].filter(p => p[1] > 0);
}
const partirMeso = n => { const k = Math.max(1, Math.round(n/4)); return Array.from({length:k}, (_, i) => Math.floor(n/k) + (i < n%k ? 1 : 0)); };
function tiposDeSemana(per, largo, primero){
  if (per === 'com') return ['competencia','aproximacion','carga'].slice(0, largo).reverse();
  if (per === 'tra') return Array(largo).fill('recuperacion');
  const base = {1:['carga'],2:['carga','recuperacion'],3:['ajuste','impacto','recuperacion'],4:['ajuste','carga','impacto','recuperacion'],5:['ajuste','carga','carga','impacto','recuperacion'],6:['ajuste','carga','carga','carga','impacto','recuperacion']}[largo].slice();
  if (primero) base[0] = 'ajuste';
  return base;
}
function macro(g){
  const n = Math.max(1, semanasEntre(g.inicio, g.meta.fecha)), mesos = []; let s = 0, jornada = 0;
  for (const [per, largo] of [...partirPeriodos(n), ['tra', 2]]){
    const partes = per === 'com' || per === 'tra' ? [largo] : partirMeso(largo);
    partes.forEach((l, k) => {
      const semanas = tiposDeSemana(per, l, s === 0).map((auto, j) => {
        const i = s + j, lun = mas(lunes(g.inicio), i*7);
        if (g.edad <= 12 && auto === 'impacto') auto = 'carga';                     // niños: sin semanas de choque
        const eventos = [g.meta, ...(g.torneos||[])].filter(t => t.fecha && lunes(t.fecha) === lun).map(t => ({...t}));
        if (eventos.length && per !== 'com') auto = 'competencia';
        const tipo = (g.tipos||{})[lun] || auto;
        if (g.partido != null && !eventos.length && tipo !== 'libre' && per !== 'tra'){  // partido de liga cada semana
          const f = mas(lun, g.partido);
          if (f >= (g.liga || g.inicio) && f < g.meta.fecha) eventos.push({nombre:`Jornada ${++jornada}`, fecha:f, liga:true});
        }
        return {i, lunes:lun, per, auto, tipo, eventos, evalua:j === 0 && per !== 'tra' && (l >= 3 || i === 0)};
      });
      mesos.push({n:mesos.length+1, per, nombre:PERIODOS[per].nombre + (partes.length > 1 ? ' '+(k+1) : ''), semanas});
      s += l;
    });
  }
  return {total:n, mesos, semanas:mesos.flatMap(m => m.semanas)};
}

/* ── 2. Orientación del día según el partido más cercano ── */
function orientar(g, s, k, fecha, partidos){
  const sig = partidos.find(p => p > fecha), ant = partidos.filter(p => p < fecha).at(-1), n = g.dias.length;
  const faltan = sig ? dias(fecha, sig) : 99, desde = ant ? dias(ant, fecha) : 99;
  const md = faltan <= 5 ? `MD-${faltan}` : desde <= 3 ? `MD+${desde}` : '';
  let ori;
  if (faltan > 6) ori = desde === 1 ? 'recuperacion' : ['fuerza','resistencia','velocidad','fuerza','resistencia','recuperacion','recuperacion'][n < 3 ? (k+s.i*n)%3 : k];
  else if (faltan === 1) ori = 'activacion';
  else if (faltan === 2) ori = 'velocidad';
  else if (faltan === 3) ori = n <= 2 && s.i%2 ? 'fuerza' : 'resistencia';
  else if (faltan === 4) ori = n <= 2 && s.i%2 ? 'resistencia' : 'fuerza';
  else ori = desde <= 1 || (desde === 2 && n >= 4) ? 'recuperacion' : 'fuerza';
  return {ori, md, faltan, desde};
}

/* ── 3. Carga ── */
const topeRpe = g => g.edad <= 12 ? 7 : g.nivel === 1 ? 8 : 9;
function dosis(g, enf, tipo, ori, per){
  const t = SEMANAS[tipo], o = ORIENTA[ori], vol = (tipo === 'aproximacion' && g.nivel === 3 && g.edad >= 13 ? .55 : t.vol)*(t.vol ? o.vol*PERIODOS[per].vol : 0);
  let rpe = ENFOQUES[enf].rpe + t.rpe + o.rpe + (g.exigencia||0);
  if (ori === 'activacion') rpe = Math.min(rpe, 4); if (ori === 'recuperacion') rpe = Math.min(rpe, 3);
  return {rpe:Math.max(2, Math.min(topeRpe(g), rpe)), dur:Math.min(g.dur, Math.max(30, cinco(g.dur*(vol || 1))))};
}
const carga = c => c.dur*c.rpe;                                                    // minutos × esfuerzo (sRPE)
const nivelCarga = rpe => rpe >= 7 ? 'fuerte' : rpe >= 5 ? 'moderada' : 'ligera';

/* ── 4. Minutos por bloque, en múltiplos de 5 que suman la clase ── */
function minutos(enf, dur, metodo, ori){
  const E = ENFOQUES[enf], base = E.con && ['fuerza','velocidad','activacion'].includes(ori) && dur >= 60 ? E.con : E.partes;
  const p = base.map(([b, v]) => ({b, v:v + (metodo === 'juego' ? (b === 'jue' ? 10 : b === 'tec' ? -5 : 0) : metodo === 'tecnica' ? (b === 'jue' ? -8 : b === 'tec' ? 6 : 0) : 0)}));
  const suma = p.reduce((a, x) => a+x.v, 0);
  p.forEach(x => x.min = Math.max(5, cinco(x.v/suma*dur)));
  for (let dif = dur - p.reduce((a, x) => a+x.min, 0), k = 0; dif && k < 40; k++){
    const x = p.filter(y => dif > 0 ? y.b !== 'cal' : y.min > 5).sort((a, b) => dif > 0 ? (b.v/suma*dur-b.min)-(a.v/suma*dur-a.min) : b.min-a.min)[0];
    if (!x) break;
    x.min += Math.sign(dif)*5; dif -= Math.sign(dif)*5;
  }
  return p.map(({b, min}) => ({b, min}));
}

/* ── 5. Elegir ejercicios: habilidad del día, orientación física y castigo a lo reciente ── */
function elegir(g, b, habs, ori, uso, idx, evitar, semilla, propios, exigir){
  let mejor, top = -1e9, lista = disponibles(g, b, propios).filter(e => !evitar.includes(e.id));
  if (exigir && lista.some(e => e.hab === habs[0])) lista = lista.filter(e => e.hab === habs[0]);
  if (b === 'fis' && lista.some(e => e.cf === ORIENTA[ori].fis)) lista = lista.filter(e => e.cf === ORIENTA[ori].fis);
  for (const e of lista){
    const u = uso[e.id], hace = u ? idx - u.ultima : 99;
    const p = (e.hab === habs[0] ? 14 : e.hab === habs[1] ? 6 : 0) - (hace <= 2 ? 22 : 26/hace) + hash(semilla+e.id)*3;
    if (p > top){ top = p; mejor = e; }
  }
  return mejor;
}
function armarBloques(g, enf, habs, ori, dur, uso, idx, semilla, propios, fijos = [], evitar = []){
  const usados = fijos.map(f => f.id).concat(evitar), quedan = fijos.slice(); let hecho = false;
  return minutos(enf, dur, g.metodo, ori).map(({b, min}) => {
    const f = quedan.findIndex(x => x.b === b);
    if (f >= 0) return {...quedan.splice(f, 1)[0], min};
    const exigir = b === ENFOQUES[enf].principal && !hecho;
    const e = elegir(g, b, habs, ori, uso, idx, usados, semilla, propios, exigir) || elegir(g, b, habs, ori, uso, idx, [], semilla, propios, exigir);
    usados.push(e.id); if (e.hab === habs[0]) hecho = true;
    return {id:e.id, b, min, v:(uso[e.id]?.veces || 0) % (e.vars.length+1)};
  });
}
function plan(g){
  const M = macro(g), uso = {}, avance = {}, clases = [], habs = habsDe(g), veces = {}, partidos = M.semanas.flatMap(s => s.eventos.map(e => e.fecha)).sort(); let idx = 0, paso = 0;
  for (const m of M.mesos) m.semanas.forEach(s => {
    s.clases = [];
    const antes = (g.hist||[]).find(h => mas(s.lunes, 6) < h.hasta);                 // semanas ya entrenadas con otro horario
    [...(antes?.dias || g.dias)].sort((a, b) => a-b).forEach((dia, k) => {
      const fecha = mas(s.lunes, dia);
      if (fecha < g.inicio) return;
      const P = PERIODOS[m.per], O = orientar(g, s, k, fecha, partidos);
      const enf = O.ori === 'activacion' ? 'estrategico' : O.ori === 'recuperacion' ? 'tecnico' : P.enf[paso++ % P.enf.length], principal = ENFOQUES[enf].principal;
      // Habilidad del día: la más atrasada contra su peso en el periodo
      const total = habs.reduce((a, h) => a + h.pesos[P.i], 0);
      habs.forEach(h => avance[h.id] = (avance[h.id]||0) + h.pesos[P.i]/total);
      const con = new Set(disponibles(g, principal).map(e => e.hab)), orden = habs.slice().sort((a, b) => avance[b.id]-avance[a.id]);
      const h1 = orden.find(h => con.has(h.id)) || orden[0], h2 = orden.find(h => h !== h1), v1 = veces[h1.id];
      avance[h1.id] -= .7; avance[h2.id] -= .3;
      const d = dosis(g, enf, s.tipo, O.ori, m.per), bloques = armarBloques(g, enf, [h1.id, h2.id], O.ori, d.dur, uso, idx, g.id+fecha, []);
      const nuevos = bloques.filter(x => !uso[x.id] || x.v).length;
      bloques.forEach(x => uso[x.id] = {ultima:idx, veces:(uso[x.id]?.veces||0)+1});
      const gen = {fecha, enf, hab:h1.id, hab2:h2.id, dur:d.dur, rpe:d.rpe, bloques, ...O, nuevos, previas:v1?.n || 0, ultima:v1?.fecha};
      const guardada = (g.clases||{})[fecha], c = {...gen, ...guardada, idx, semana:s.i, meso:m.n, editada:!!guardada?.bloques && !guardada.cong};
      c.dur = c.bloques.reduce((a, x) => a+x.min, 0); c.plan = d;
      idx++;
      if (s.tipo === 'libre' || s.eventos.some(t => t.fecha === fecha)) return;
      veces[c.hab] = {n:(veces[c.hab]?.n||0)+1, fecha};
      s.clases.push(c); clases.push(c);
    });
    s.carga = s.clases.reduce((a, c) => a+carga(c), 0);
    s.min = s.clases.reduce((a, c) => a+c.dur, 0);
    s.efectivo = s.clases.reduce((a, c) => a + c.bloques.reduce((x, b) => x + (EJ[b.id] ? serie(EJ[b.id], b.min, c.ori).efectivo : b.min), 0), 0);
    s.rpe = s.min ? s.carga/s.min : 0;
    const d = s.clases.filter(c => c.dada); s.real = d.reduce((a, c) => a+c.dur*c.dada.rpe, 0); s.dadas = d.length;
  });
  return {...M, clases, partidos};
}
function otra(g, P, c, propios, {enf = c.enf, hab = c.hab, vuelta = 1} = {}){
  const uso = {}; P.clases.forEach(x => { if (x.idx < c.idx) x.bloques.forEach(b => uso[b.id] = {ultima:x.idx, veces:(uso[b.id]?.veces||0)+1}); });
  const hab2 = hab === c.hab2 ? c.hab : c.hab2, fijos = c.bloques.filter(b => b.fijo), evitar = c.bloques.filter(b => !b.fijo).map(b => b.id);
  return {enf, hab, hab2, bloques:armarBloques(g, enf, [hab, hab2], c.ori, c.dur, uso, c.idx, c.fecha+'#'+vuelta+'#'+c.bloques.map(b => b.id).join(), propios, fijos, evitar)};
}

/* ── 6. Dosificación: series, repeticiones, pausas y espacio ── */
function serie(e, min, ori){
  if (!e.w || e.w > min) return {series:1, reps:1, w:min, micro:0, macro:0, efectivo:min, seguido:true};
  let {w, r} = e; const o = ORIENTA[ori];
  if (e.modo === 'v' && !e.esp && o && e.b !== 'fis'){ w = o.w; r = o.r; }           // en los juegos, el día manda
  if (w > min) w = min;
  if (w > 1.5){ const n = Math.max(1, Math.floor((min+r)/(w+r))); return {series:n, reps:1, w, micro:0, macro:n > 1 ? r : 0, efectivo:n*w}; }
  let mejor = {t:0};
  for (let reps = 3; reps <= 8; reps++) for (let s = 1; s <= 5; s++){ const t = s*(reps*w + (reps-1)*r) + (s-1)*2; if (t <= min && s*reps*w > mejor.t) mejor = {t:s*reps*w, series:s, reps}; }
  if (!mejor.t){ const n = Math.max(1, Math.floor((min+r)/(w+r))); mejor = {t:n*w, series:1, reps:n}; }
  return {series:mejor.series, reps:mejor.reps, w, micro:mejor.reps > 1 ? r : 0, macro:mejor.series > 1 ? 2 : 0, efectivo:mejor.t};
}
const tiempo = x => !x ? 'Sin pausa' : x < 1 ? `${Math.round(x*60)} s` : x%1 ? `${Math.floor(x)} min ${Math.round(x%1*60)} s` : `${x} min`;
const serieTx = d => d.seguido ? `${d.w} min continuos` : d.reps > 1 ? `${pl(d.series,'serie','series')} de ${d.reps} × ${tiempo(d.w)}` : `${d.series} × ${tiempo(d.w)}`;
function repartir(n, tam, modo){
  if (modo === 'x' && n > tam){ const k = Math.floor(n/tam); return {grupos:Array(k).fill(tam), sobran:n - k*tam}; }
  const k = Math.max(1, Math.round(n/tam));
  return {grupos:Array.from({length:k}, (_, i) => Math.floor(n/k) + (i < n%k ? 1 : 0)), sobran:0};
}
function acomodo(e, n, canchas){
  const {grupos, sobran} = repartir(n, e.tam, e.modo), cupo = Math.max(1, canchas*e.cap), turnos = Math.ceil(grupos.length/cupo), max = grupos[0], cuantos = grupos.filter(x => x === max).length;
  let t = grupos.length === 1 ? (max === 1 ? '1 jugador' : `Todos juntos (${max})`) : cuantos === grupos.length ? `${grupos.length} grupos de ${max}` : `${pl(cuantos,'grupo','grupos')} de ${max} y ${grupos.length-cuantos} de ${max-1}`;
  if (e.modo === 's' && max > 1){ const f = k => `${Math.floor(k/2)+1} contra ${k-Math.floor(k/2)-1}`; t += `: ${f(max)}${cuantos < grupos.length ? ' y '+f(max-1) : ''}`; }
  if (e.modo === 'v' && max > 1){ const f = k => `${Math.floor(k/2)} contra ${Math.floor(k/2)}${k%2 ? ' con comodín' : ''}`; t += `: ${f(max)}${cuantos < grupos.length ? ' y '+f(max-1) : ''}`; }
  return {texto:t, grupos, sobran, turnos, max, activos:grupos.slice(0, cupo), aviso:turnos > 1 ? `Háganlo en ${turnos} turnos: los que esperan repiten la técnica del día sin rival.` : ''};
}
function espacio(e, n, g, ori){
  if (e.esp) return {texto:e.esp};
  if (e.modo !== 'v') return {texto:'Libre'};
  const m2 = Math.round((ORIENTA[ori]?.m2 || 60)*(g.edad <= 12 ? .8 : 1)), k = acomodo(e, n, g.canchas).max, ancho = Math.round(Math.sqrt(m2*k/1.35));
  return {texto:`${Math.round(m2*k/ancho)} × ${ancho} m`, m2};
}
const cargaBloque = (e, c) => e.b === 'act' ? '3 a 5 de 10' : e.b === 'cal' ? '1 a 2 de 10' : e.b === 'fis' && e.cf === 'velocidad' ? 'Máxima' : `${Math.max(2, Math.min(10, c.rpe + (e.b === 'tec' ? -1 : e.b === 'jue' ? 1 : 0)))} de 10`;
function materiales(lista, n, canchas){
  const tot = {};
  for (const e of lista){ const {activos} = acomodo(e, n, canchas);
    for (const m of (e.mat||'').split(', ').filter(Boolean)){ const x = m.match(/^(.+) ([agf])([\d.]+)$/); if (!x) continue; const q = Math.ceil(x[2] === 'a' ? n*x[3] : x[2] === 'g' ? activos.length*x[3] : +x[3]); tot[x[1]] = Math.max(tot[x[1]]||0, q); } }
  return Object.entries(tot).sort((a, b) => b[1]-a[1]);
}

/* ── 7. Explicación de cada clase: de dónde sale ── */
const objetivos = c => [HAB[c.hab].obj[ENFOQUES[c.enf].principal], HAB[c.hab2].obj.tec, `${ORIENTA[c.ori].nombre}: ${ORIENTA[c.ori].que}`];
function porque(g, P, c){
  const s = P.semanas[c.semana], ant = P.semanas[c.semana-1], per = PERIODOS[s.per], sig = P.partidos.find(p => p > c.fecha), x = [];
  x.push(['Periodo', `Semana ${s.i+1}, ${per.nombre.toLowerCase()}. La meta es ${per.meta.toLowerCase()}.`]);
  x.push(['Día', c.faltan <= 6 ? `${c.faltan === 1 ? 'Mañana hay partido' : `Faltan ${c.faltan} días para el partido`}: toca ${ORIENTA[c.ori].nombre.toLowerCase()}, con ${ORIENTA[c.ori].que}.` : `Sin partido esta semana, los días rotan. Hoy es ${ORIENTA[c.ori].nombre.toLowerCase()}, con ${ORIENTA[c.ori].que}.`]);
  x.push(['Habilidad', c.previas ? `${HAB[c.hab].nombre} se ha trabajado en ${pl(c.previas,'clase','clases')}, la última hace ${pl(dias(c.ultima, c.fecha),'día','días')}. Era la más atrasada para este periodo.` : `Primera clase de la temporada con ${HAB[c.hab].nombre.toLowerCase()} como tema principal.`]);
  x.push(['Carga', `Semana de ${SEMANAS[s.tipo].nombre.toLowerCase()}: esfuerzo ${c.rpe} de 10.${ant?.carga && s.carga ? ` La semana queda ${Math.abs(Math.round((s.carga/ant.carga-1)*100))}% ${s.carga >= ant.carga ? 'arriba' : 'abajo'} de la anterior.` : ''}`]);
  x.push(['Variedad', `${c.nuevos} de ${c.bloques.length} ejercicios son nuevos o traen otra variante.`]);
  return x;
}

/* ── 8. Revisión del plan: siete reglas, siempre a la vista ── */
function revision(g, P){
  const L = [], add = (ok, t, d, f) => L.push({ok, t, d, fecha:f}), menor = g.edad < 18;
  const vis = P.clases.filter(c => c.faltan === 1 && c.rpe > 4 + (g.exigencia > 0 ? 1 : 0));
  add(!vis.length, 'Víspera de partido con carga ligera', vis.length ? `${pl(vis.length,'clase queda pesada','clases quedan pesadas')} un día antes del partido.` : 'Ninguna clase fuerte un día antes de jugar.', vis[0]?.fecha);
  const max = Math.max(...P.semanas.map(s => s.clases.length + s.eventos.length)), tope = menor ? 5 : 6;
  add(max <= tope, 'Días de descanso', max <= tope ? `Máximo ${max} días de fútbol por semana, partido incluido.` : `Hay semanas con ${max} días de fútbol. ${menor ? 'En menores se recomienda máximo 5.' : 'Deja al menos uno libre.'}`);
  let racha = 0, peor = 0; P.semanas.forEach(s => { racha = ['carga','impacto'].includes(s.tipo) ? racha+1 : 0; peor = Math.max(peor, racha); });
  add(peor <= 4, 'Semanas para recuperar', peor <= 4 ? `Nunca más de ${pl(peor,'semana exigente seguida','semanas exigentes seguidas')}.` : `Hay ${peor} semanas exigentes seguidas sin bajar la carga.`);
  const alto = P.clases.filter(c => c.rpe > topeRpe(g));
  add(!alto.length, 'Esfuerzo adecuado a la edad', alto.length ? `${pl(alto.length,'clase pasa','clases pasan')} de ${topeRpe(g)} de 10.` : `Ninguna clase pasa de ${topeRpe(g)} de 10.`, alto[0]?.fecha);
  const falt = habsDe(g).filter(h => !P.clases.some(c => c.hab === h.id || c.hab2 === h.id));
  add(!falt.length, 'Todas las habilidades cubiertas', falt.length ? `Falta: ${falt.map(h => h.nombre.toLowerCase()).join(', ')}.` : `Las ${habsDe(g).length} habilidades del nivel aparecen en la temporada.`);
  const rep = []; P.clases.forEach((c, i) => { const a = P.clases.slice(Math.max(0, i-2), i).flatMap(x => x.bloques.map(b => b.id+'/'+(b.v||0))); if (c.bloques.some(b => !['act','cal'].includes(b.b) && a.includes(b.id+'/'+(b.v||0)))) rep.push(c.fecha); });
  add(!rep.length, 'Ejercicios sin repetir', rep.length ? `${pl(rep.length,'clase repite','clases repiten')} un ejercicio igual al de las dos anteriores.` : 'Ningún ejercicio se repite igual en tres clases seguidas.', rep[0]);
  if (P.total >= 4){ const pico = Math.max(...P.semanas.slice(0, P.total-1).map(s => s.efectivo)), fin = P.semanas[P.total-1].efectivo, baja = Math.round((1-fin/pico)*100);
    add(baja >= 20, 'Llegada fresca a la competencia', baja >= 20 ? `En la última semana el trabajo baja ${baja}% contra la semana con más volumen.` : 'La última semana casi no baja el trabajo.'); }
  return L;
}

/* ── 9. Pruebas y progreso de cada jugador ──
   sentido 1: más es mejor · -1: menos es mejor.  umbral: % de cambio que ya no es ruido de medición */
const PRUEBAS = [
  {id:'vel', ran:[2.5,6.5], nom:'Velocidad 20 m', u:'s', sentido:-1, umbral:5, dec:2, tipo:'fis', como:'Dos intentos con salida detenida. Se anota el mejor.'},
  {id:'agi', ran:[8,18], nom:'Agilidad en T', u:'s', sentido:-1, umbral:5, dec:2, tipo:'fis', como:'Recorrido en T de 10 × 10 m, sin cruzar los pies al ir de lado.'},
  {id:'sal', ran:[8,90], nom:'Salto vertical', u:'cm', sentido:1, umbral:11.5, dec:0, tipo:'fis', como:'Tres saltos con impulso de brazos. Se anota el mejor.'},
  {id:'yoyo', ran:[40,3640], nom:'Resistencia Yo-Yo', u:'m', sentido:1, umbral:11.5, dec:0, tipo:'fis', como:'Yo-Yo de recuperación, nivel 1, con audio. Metros totales.'},
  {id:'con', ran:[6,45], nom:'Conducción en slalom', u:'s', sentido:-1, umbral:5, dec:1, tipo:'tec', hab:'conduccion', como:'Seis conos a 1.5 m, ida y vuelta con balón.'},
  {id:'pas', ran:[0,10], nom:'Pase a diana', u:'de 10', sentido:1, umbral:20, dec:0, tipo:'tec', hab:'pase', como:'Diez pases rasos a una puerta de 1 m, a 12 m de distancia.'},
  {id:'tir', ran:[0,10], nom:'Tiro a zona', u:'de 10', sentido:1, umbral:20, dec:0, tipo:'tec', hab:'tiro', como:'Diez tiros desde el borde del área a las zonas laterales.'}
];
const RUBROS = [['tecnica','Técnica en juego'],['decide','Toma de decisiones'],['posicion','Posicionamiento'],['actitud','Actitud y equipo']];
const evaluadas = g => Object.keys(g.evals||{}).sort();
const historia = (g, jid, pid) => evaluadas(g).map(f => ({f, v:g.evals[f][jid]?.[pid]})).filter(x => x.v != null);
const media = a => a.length ? a.reduce((x, y) => x+y, 0)/a.length : null;
const grupoEn = (g, f, pid) => media(Object.values(g.evals[f]||{}).map(x => x[pid]).filter(x => x != null));
function cambio(p, a, b){ if (a == null || b == null || !a) return null; const pct = (b/a-1)*100*p.sentido; return {pct, estado:pct >= p.umbral ? 'mejora' : pct <= -p.umbral ? 'baja' : 'estable'}; }
const cambioJug = (g, jid, p) => { const h = historia(g, jid, p.id); return h.length > 1 ? cambio(p, h[0].v, h.at(-1).v) : null; };
function asistencia(P, jid){ const d = P.clases.filter(c => c.dada), f = d.filter(c => c.dada.faltas?.includes(jid)); return {n:d.length, faltas:f.length, pct:d.length ? Math.round((1-f.length/d.length)*100) : null, ultimas:d.slice(-12).map(c => ({fecha:c.fecha, vino:!c.dada.faltas?.includes(jid)}))}; }
const cargaJug = (P, jid) => P.semanas.filter(s => s.dadas).map(s => ({i:s.i, v:s.clases.filter(c => c.dada && !c.dada.faltas?.includes(jid)).reduce((a, c) => a + c.dur*(c.dada.ind?.[jid] ?? c.dada.rpe), 0), g:s.real}));
/* Prioridad individual: la prueba técnica donde el jugador está más lejos de su grupo */
function prioridad(g, jid){
  const f = evaluadas(g).at(-1); if (!f || !g.evals[f][jid]) return null;
  return PRUEBAS.filter(p => p.hab).map(p => { const v = Object.values(g.evals[f]).map(x => x[p.id]).filter(x => x != null), m = media(v), sd = Math.sqrt(media(v.map(x => (x-m)**2))) || 1, y = g.evals[f][jid][p.id]; return y == null ? null : {p, z:(y-m)/sd*p.sentido}; }).filter(Boolean).sort((a, b) => a.z-b.z)[0];
}
function atencion(g, P, j){
  const a = asistencia(P, j.id), x = [], ult = a.ultimas.slice(-4).filter(u => !u.vino).length;
  if (ult >= 2) x.push(`Faltó a ${ult} de las últimas 4 clases`); else if (a.pct != null && a.n >= 6 && a.pct < 75) x.push(`Asistencia de ${a.pct}%`);
  const h = PRUEBAS.filter(p => { const v = historia(g, j.id, p.id); return v.length > 1 && cambio(p, v.at(-2).v, v.at(-1).v).estado === 'baja'; });
  if (h.length) x.push(`Bajó en ${h.map(p => p.nom.toLowerCase()).join(' y ')}`);
  return x;
}
/* Si las dos últimas clases salieron más fuertes o suaves de lo planeado, propone ajustar la siguiente */
function ajuste(P, c){
  const d = P.clases.filter(x => x.dada && x.idx < c.idx).slice(-2); if (d.length < 2 || c.dada) return null;
  const m = media(d.map(x => x.dada.rpe - x.rpe)); return Math.abs(m) >= 1.5 ? {d:-Math.sign(m), t:`Las dos últimas clases salieron ${Math.abs(m).toFixed(1).replace('.0','')} puntos más ${m > 0 ? 'fuertes' : 'suaves'} de lo planeado.`} : null;
}

/* ── 10. Filas del macrociclo (las usan la pantalla y el PDF) ── */
function filasMacro(g, P){
  const S = P.semanas, bl = (s, f) => s.clases.reduce((a, c) => a + c.bloques.reduce((x, b) => x + (f(b, c) ? b.min : 0), 0), 0), cf = b => EJ[b.id]?.cf || '';
  const mov = b => ['act','cal'].includes(b.b) || ['coordinacion','movilidad'].includes(cf(b)), dia = (b, c, o) => !mov(b) && (cf(b) ? cf(b) === o : (c.ori === 'activacion' ? 'velocidad' : c.ori) === o);
  const calor = (grupo, nombre, f) => ({grupo, nombre, tipo:'calor', vals:S.map(f), u:'min'});
  return [
    {grupo:'Carga', nombre:'Intensidad', tipo:'barra', vals:S.map(s => +s.rpe.toFixed(1)), u:'de 10', max:Math.max(...S.map(s => s.rpe))},
    {grupo:'Carga', nombre:'Volumen', tipo:'barra', vals:S.map(s => Math.round(s.efectivo)), u:'min de trabajo', max:Math.max(...S.map(s => s.efectivo))},
    ...['fuerte','moderada','ligera'].map(n => ({grupo:'Carga', nombre:n[0].toUpperCase()+n.slice(1), tipo:'marca', nivel:n, vals:S.map(s => s.clases.filter(c => nivelCarga(c.rpe) === n).length), u:'clases'})),
    ...['fuerza','resistencia','velocidad'].map(o => calor('Capacidades', ORIENTA[o].nombre, s => bl(s, (b, c) => dia(b, c, o)))),
    calor('Capacidades', 'Coordinación', s => bl(s, mov)),
    calor('Prioridades', 'Técnico', s => bl(s, b => b.b === 'tec')), calor('Prioridades', 'Táctico', s => bl(s, b => b.b === 'tac')), calor('Prioridades', 'Físico', s => bl(s, b => b.b === 'fis')), calor('Prioridades', 'Juego', s => bl(s, b => b.b === 'jue')),
    ...habsDe(g).map(h => ({grupo:'Habilidades', nombre:h.corto, tipo:'calor', vals:S.map(s => s.clases.reduce((a, c) => a + (c.hab === h.id ? 1 : c.hab2 === h.id ? .5 : 0), 0)), u:'clases', hab:true})),
    {grupo:'Calendario', nombre:'Clases', tipo:'punto', vals:S.map(s => s.clases.length), u:'clases'},
    {grupo:'Calendario', nombre:'Partidos', tipo:'partido', vals:S.map(s => s.eventos.length), nombres:S.map(s => s.eventos.map(e => e.nombre).join(', ')), clave:S.map(s => s.eventos.some(e => !e.liga)), u:''},
    {grupo:'Calendario', nombre:'Evaluación', tipo:'eval', vals:S.map(s => s.evalua ? 1 : 0), u:''}
  ];
}

if (typeof module !== 'undefined') module.exports = {plan, macro, minutos, acomodo, serie, espacio, materiales, otra, revision, porque, objetivos, disponibles, dosis, carga, EJ, HAB, mas, lunes, aTexto, topeRpe, filasMacro, cambio, PRUEBAS, asistencia, prioridad, atencion, ajuste, cargaJug, evaluadas, grupoEn, historia, RUBROS};
