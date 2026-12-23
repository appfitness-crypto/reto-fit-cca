/* Planeador deportivo · Motor de planificación.
   Competencia → macrociclo (periodos) → mesociclos → microciclos (semanas) → clases.
   Todo sale de reglas visibles y del banco: mismo grupo, mismo plan. No usa IA. */
if (typeof require !== 'undefined' && typeof module !== 'undefined') Object.assign(globalThis, require('./banco.js'));

const BLOQUES = {act:'Activación', fis:'Físico', tec:'Técnico', tac:'Estratégico', jue:'Juego', cal:'Vuelta a la calma'};
const ENFOQUES = {
  adaptativo: {nombre:'Adaptativo', que:'Prepara el cuerpo y las bases, con carga baja', rpe:4, principal:'tec', partes:[['act',15],['fis',25],['tec',30],['jue',20],['cal',10]]},
  tecnico:    {nombre:'Técnico', que:'Aprender o pulir una habilidad', rpe:5, principal:'tec', partes:[['act',15],['tec',25],['tec',20],['jue',30],['cal',10]]},
  estrategico:{nombre:'Estratégico', que:'Decidir mejor: cuándo, dónde y con quién', rpe:6, principal:'tac', partes:[['act',15],['tec',20],['tac',35],['jue',20],['cal',10]]},
  competitivo:{nombre:'Competitivo', que:'Aplicar con marcador, presión y rival', rpe:7, principal:'jue', partes:[['act',15],['tac',25],['jue',50],['cal',10]]}
};
const PERIODOS = {
  gen:{nombre:'Preparación general', meta:'Bases técnicas, coordinación y condición', enf:['adaptativo','tecnico','tecnico','adaptativo','estrategico'], i:0},
  esp:{nombre:'Preparación específica', meta:'Llevar la técnica a situaciones de juego', enf:['tecnico','estrategico','competitivo','tecnico','estrategico'], i:1},
  pre:{nombre:'Precompetitivo', meta:'Jugar como se va a competir', enf:['estrategico','competitivo','tecnico','competitivo','estrategico'], i:2},
  com:{nombre:'Competitivo', meta:'Llegar frescos y con plan de juego', enf:['competitivo','estrategico','competitivo','tecnico'], i:3},
  tra:{nombre:'Transición', meta:'Descanso activo, jugar por gusto', enf:['adaptativo'], i:0}
};
const SEMANAS = {
  ajuste:{nombre:'Ajuste', que:'Entrar al bloque con carga suave', rpe:-1, vol:1},
  carga:{nombre:'Carga', que:'Trabajo normal del bloque', rpe:0, vol:1},
  impacto:{nombre:'Impacto', que:'La semana más fuerte del bloque', rpe:1, vol:1},
  recuperacion:{nombre:'Recuperación', que:'Bajar para asimilar', rpe:-2, vol:1},
  aproximacion:{nombre:'Aproximación', que:'Clases más cortas, sin perder intensidad', rpe:0, vol:.8},
  competencia:{nombre:'Competencia', que:'Activar, repasar el plan y competir', rpe:-1, vol:.8},
  libre:{nombre:'Sin clases', que:'Vacaciones o cierre del club', rpe:0, vol:0}
};
const METODOS = {
  juego:{nombre:'Aprender jugando', que:'Más minutos de juego, la técnica sale del partido'},
  mixto:{nombre:'Equilibrado', que:'Técnica, estrategia y juego en partes parejas'},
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

const EJ = {};
function fila(f, dep){ const [id,nom,b,hab,n1,n2,tam,modo,cap,w,r,mat,desc,claves,vars] = f; return {id,nom,b,hab,n1,n2,tam,modo,cap,w,r,mat,desc,claves,vars,dep}; }
for (const dep in BANCO) for (const f of BANCO[dep]) EJ[f[0]] = fila(f, dep);

/* Ejercicios que le sirven a un grupo: su deporte + los comunes + los que escribió el entrenador */
function disponibles(g, bloque, propios = []){
  const d = DEPORTES[g.deporte];
  return [...propios.filter(e => e.dep === g.deporte), ...Object.values(EJ)]
    .filter(e => e.b === bloque && (e.dep === g.deporte || (e.dep === 'comun' && d.comun)) && e.n1 <= g.nivel && e.n2 >= g.nivel);
}

/* ── 1. Macrociclo: reparte las semanas en periodos y mesociclos ── */
function partirPeriodos(n){
  const com = n >= 14 ? 3 : n >= 6 ? 2 : 1;
  const pre = n >= 6 ? Math.max(1, Math.round(n*.2)) : 0;
  const resto = n - com - pre;
  const esp = Math.floor(resto*.45);
  return [['gen',resto-esp],['esp',esp],['pre',pre],['com',com]].filter(p => p[1] > 0);
}
function partirMeso(n){ const k = Math.max(1, Math.round(n/4)); return Array.from({length:k}, (_, i) => Math.floor(n/k) + (i < n%k ? 1 : 0)); }
function tiposDeSemana(per, largo, primero){
  if (per === 'com') return ['competencia','aproximacion','carga'].slice(0, largo).reverse();
  if (per === 'tra') return Array(largo).fill('recuperacion');
  const base = {1:['carga'],2:['carga','recuperacion'],3:['carga','impacto','recuperacion'],4:['ajuste','carga','impacto','recuperacion'],5:['ajuste','carga','carga','impacto','recuperacion'],6:['ajuste','carga','carga','carga','impacto','recuperacion']}[largo].slice();
  if (primero) base[0] = 'ajuste';
  return base;
}
function macro(g){
  const n = Math.max(1, semanasEntre(g.inicio, g.meta.fecha));
  const mesos = []; let s = 0;
  for (const [per, largo] of [...partirPeriodos(n), ['tra', 2]]){
    const partes = per === 'com' || per === 'tra' ? [largo] : partirMeso(largo);
    partes.forEach((l, k) => {
      const semanas = tiposDeSemana(per, l, s === 0).map((auto, j) => {
        const i = s + j, lun = mas(lunes(g.inicio), i*7);
        if (g.edad <= 12 && auto === 'impacto') auto = 'carga';           // niños: sin semanas de choque
        const eventos = [g.meta, ...(g.torneos||[])].filter(t => t.fecha && lunes(t.fecha) === lun);
        if (eventos.length && per !== 'com') auto = 'competencia';
        return {i, lunes:lun, per, auto, tipo:(g.tipos||{})[lun] || auto, eventos};
      });
      mesos.push({n:mesos.length+1, per, nombre:PERIODOS[per].nombre + (partes.length > 1 ? ' '+(k+1) : ''), semanas});
      s += l;
    });
  }
  return {total:n, mesos, semanas:mesos.flatMap(m => m.semanas)};
}

/* ── 2. Carga: esfuerzo del 1 al 10 y minutos según la semana, la edad y la filosofía ── */
const topeRpe = g => g.edad <= 12 ? 7 : g.nivel === 1 ? 8 : 9;
function dosis(g, enf, tipo){
  const t = SEMANAS[tipo], vol = tipo === 'aproximacion' && g.nivel === 3 && g.edad >= 13 ? .55 : t.vol;
  return {rpe:Math.max(2, Math.min(topeRpe(g), ENFOQUES[enf].rpe + t.rpe + (g.exigencia||0))), dur:Math.max(vol ? 25 : 0, cinco(g.dur*vol))};
}
const carga = c => c.dur*c.rpe;   // sRPE: minutos × esfuerzo

/* ── 3. Minutos por bloque: múltiplos de 5 que siempre suman la clase ── */
function minutos(enf, dur, metodo){
  const p = ENFOQUES[enf].partes.map(([b, v]) => ({b, v:v + (metodo === 'juego' ? (b === 'jue' ? 10 : b === 'tec' ? -5 : 0) : metodo === 'tecnica' ? (b === 'jue' ? -8 : b === 'tec' ? 6 : 0) : 0)}));
  const suma = p.reduce((a, x) => a+x.v, 0);
  p.forEach(x => x.min = Math.max(5, cinco(x.v/suma*dur)));
  for (let dif = dur - p.reduce((a, x) => a+x.min, 0), k = 0; dif && k < 40; k++){
    const x = p.filter(y => dif > 0 ? y.b !== 'cal' : y.min > 5).sort((a, b) => dif > 0 ? (b.v/suma*dur-b.min)-(a.v/suma*dur-a.min) : b.min-a.min)[0];
    if (!x) break;
    x.min += Math.sign(dif)*5; dif -= Math.sign(dif)*5;
  }
  return p.map(({b, min}) => ({b, min}));
}

/* ── 4. Elegir ejercicios: primero la habilidad del día, y castigar lo que se usó hace poco ── */
function elegir(g, b, habs, uso, idx, evitar, semilla, propios, exigir){
  let mejor, top = -1e9;
  let lista = disponibles(g, b, propios).filter(e => !evitar.includes(e.id));
  if (exigir && lista.some(e => e.hab === habs[0])) lista = lista.filter(e => e.hab === habs[0]);   // el bloque principal trabaja la habilidad del día
  for (const e of lista){
    const u = uso[e.id], hace = u ? idx - u.ultima : 99;
    const p = (e.hab === habs[0] ? 14 : e.hab === habs[1] ? 6 : 0) + (e.dep === g.deporte ? 2 : 0) - (hace <= 2 ? 22 : 26/hace) + hash(semilla+e.id)*3;
    if (p > top){ top = p; mejor = e; }
  }
  return mejor;
}
function armarBloques(g, enf, habs, dur, uso, idx, semilla, propios, fijos = [], evitar = []){
  const usados = fijos.map(f => f.id).concat(evitar), quedan = fijos.slice(); let hecho = false;
  return minutos(enf, dur, g.metodo).map(({b, min}) => {
    const f = quedan.findIndex(x => x.b === b);
    if (f >= 0) return {...quedan.splice(f, 1)[0], min};
    const e = elegir(g, b, habs, uso, idx, usados, semilla, propios, b === ENFOQUES[enf].principal && !hecho) || elegir(g, b, habs, uso, idx, [], semilla, propios);
    usados.push(e.id); if (e.hab === habs[0]) hecho = true;
    return {id:e.id, b, min, v:(uso[e.id]?.veces || 0) % (e.vars.length+1)};
  });
}
function plan(g, propios = []){
  const M = macro(g), D = DEPORTES[g.deporte], uso = {}, avance = {}, clases = []; let idx = 0;
  for (const m of M.mesos) m.semanas.forEach(s => {
    s.clases = [];
    [...g.dias].sort((a, b) => a-b).forEach((dia, k) => {
      const fecha = mas(s.lunes, dia);
      if (fecha < g.inicio) return;
      const P = PERIODOS[m.per], enf = P.enf[(s.i*g.dias.length + k) % P.enf.length], principal = ENFOQUES[enf].principal;
      // Habilidad del día: la que va más atrasada contra su peso en el periodo y sí tiene ejercicios para el bloque principal
      const cand = D.habs.filter(h => h[2] <= g.nivel);
      const total = cand.reduce((a, h) => a + h[3+P.i], 0);
      cand.forEach(h => avance[h[0]] = (avance[h[0]]||0) + h[3+P.i]/total);
      const con = new Set(disponibles(g, principal).map(e => e.hab));
      const orden = cand.slice().sort((a, b) => avance[b[0]]-avance[a[0]]);
      const h1 = orden.find(h => con.has(h[0])) || orden[0], h2 = orden.find(h => h !== h1);
      avance[h1[0]] -= .7; avance[h2[0]] -= .3;
      const d = dosis(g, enf, s.tipo), durBase = d.dur || g.dur;
      const bloques = armarBloques(g, enf, [h1[0], h2[0]], durBase, uso, idx, g.id+fecha, []);
      bloques.forEach(x => uso[x.id] = {ultima:idx, veces:(uso[x.id]?.veces||0)+1});
      const gen = {fecha, enf, hab:h1[0], hab2:h2[0], dur:durBase, rpe:d.rpe, bloques};
      const c = {...gen, ...(g.clases||{})[fecha], idx, semana:s.i, editada:!!(g.clases||{})[fecha]?.bloques};
      c.dur = c.bloques.reduce((a, x) => a+x.min, 0);
      idx++;
      // No hay clase si la semana es libre o si ese día se compite
      if (s.tipo === 'libre' || s.eventos.some(t => t.fecha === fecha)) return;
      s.clases.push(c); clases.push(c);
    });
    s.carga = s.clases.reduce((a, c) => a+carga(c), 0);
  });
  return {...M, clases};
}
/* Otra propuesta para una clase, sin tocar los ejercicios fijados */
function otra(g, P, c, propios, {enf = c.enf, hab = c.hab, vuelta = 1} = {}){
  const uso = {}; P.clases.forEach(x => { if (x.idx < c.idx) x.bloques.forEach(b => uso[b.id] = {ultima:x.idx, veces:(uso[b.id]?.veces||0)+1}); });
  const hab2 = hab === c.hab2 ? c.hab : c.hab2;
  const fijos = c.bloques.filter(b => b.fijo), evitar = c.bloques.filter(b => !b.fijo).map(b => b.id);
  return {enf, hab, hab2, bloques:armarBloques(g, enf, [hab, hab2], g.dur && c.dur, uso, c.idx, c.fecha+'#'+vuelta+'#'+c.bloques.map(b => b.id).join(), propios, fijos, evitar)};
}

/* ── 5. Acomodo: grupos, turnos y series para los alumnos que hay ── */
function repartir(n, tam, modo){
  if (modo === 'x' && n > tam){ const k = Math.floor(n/tam); return {grupos:Array(k).fill(tam), sobran:n - k*tam}; }
  const k = Math.max(1, Math.round(n/tam));
  return {grupos:Array.from({length:k}, (_, i) => Math.floor(n/k) + (i < n%k ? 1 : 0)), sobran:0};
}
const pl = (n, u, p) => `${n} ${n === 1 ? u : p}`;
function acomodo(e, n, canchas){
  const {grupos, sobran} = repartir(n, e.tam, e.modo), cupo = Math.max(1, canchas*e.cap);
  const turnos = Math.ceil(grupos.length/cupo), max = grupos[0], cuantos = grupos.filter(x => x === max).length;
  let t = grupos.length === 1 ? (max === 1 ? '1 alumno' : `Todos juntos (${max})`) : cuantos === grupos.length ? `${grupos.length} grupos de ${max}` : `${cuantos === 1 ? '1 grupo' : cuantos+' grupos'} de ${max} y ${grupos.length-cuantos} de ${max-1}`;
  if (e.modo === 'v' && max > 1){
    const f = k => `${Math.floor(k/2)} contra ${Math.floor(k/2)}${k%2 ? ' con comodín' : ''}`;
    t += `: ${f(max)}${cuantos < grupos.length ? ' y '+f(max-1) : ''}`;
  }
  if (sobran) t += `; ${sobran === 1 ? 'uno espera y entra' : sobran+' esperan y entran'} en cada pausa`;
  return {texto:t, grupos, sobran, turnos, activos:grupos.slice(0, cupo), aviso:turnos > 1 ? `No caben todos a la vez: háganlo en ${turnos} turnos. Los que esperan repiten la técnica del día sin rival.` : ''};
}
function series(e, min){
  if (!e.w || e.w+e.r > min) return `${min} min seguidos`;
  const n = Math.max(1, Math.floor((min + e.r)/(e.w+e.r))), f = x => x < 1 ? `${x*60} s` : x%1 ? `${Math.floor(x)}:30 min` : `${x} min`;
  return `${n} × ${f(e.w)}${e.r ? `, pausa ${f(e.r)}` : ''}`;
}
function materiales(lista, n, canchas){
  const tot = {};
  for (const e of lista){
    const {activos} = acomodo(e, n, canchas);
    for (const m of (e.mat||'').split(', ').filter(Boolean)){
      const x = m.match(/^(.+) ([agf])([\d.]+)$/), q = x ? Math.ceil(x[2] === 'a' ? n*x[3] : x[2] === 'g' ? activos.length*x[3] : +x[3]) : 0;
      const k = x ? x[1] : m; tot[k] = Math.max(tot[k]||0, q);
    }
  }
  return Object.entries(tot).sort((a, b) => b[1]-a[1]);
}

/* ── 6. Avisos y variedad ── */
function avisos(g, P){
  const a = [];
  if (g.edad < 18 && g.dias.length > 5) a.push('Más de 5 días del mismo deporte por semana. En menores se recomienda máximo 5 y al menos 1 de descanso.');
  if (g.edad < 18 && P.total > 43) a.push('La temporada deja menos de 2 meses al año sin este deporte. Marca semanas sin clases.');
  if (P.total < 6) a.push(`Solo hay ${pl(P.total,'semana','semanas')} antes de la competencia: el plan se concentra en lo básico y en competir.`);
  return a;
}
function variedad(P, hasta){
  const c = P.clases.filter(x => x.idx <= hasta).slice(-12), usados = c.flatMap(x => x.bloques.filter(b => !['act','cal'].includes(b.b)).map(b => b.id+'/'+(b.v||0)+(b.nom||'')));
  return usados.length ? Math.round(new Set(usados).size/usados.length*100) : 100;
}

if (typeof module !== 'undefined') module.exports = {plan, macro, minutos, acomodo, series, materiales, otra, avisos, variedad, disponibles, dosis, carga, EJ, mas, lunes, aTexto, DEPORTES, topeRpe};
