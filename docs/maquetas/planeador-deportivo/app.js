/* Planeador deportivo · Pantallas. Los datos viven en este navegador (prototipo, sin servidor). */
{
const $ = q => document.querySelector(q), app = $('#app'), hoja = $('#hoja');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const DIA = ['lun','mar','mié','jue','vie','sáb','dom'], LLAVE = 'planeador-cca-v1';
const IC = {grupos:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 5a3.5 3.5 0 0 1 0 6.6M18 14.6c2.2.8 3.5 2.8 3.5 5.4"/>', temporada:'<path d="M4 20v-6M9 20V9M14 20V4M19 20v-9"/>', semana:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', clase:'<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',
  mas:'<path d="M12 5v14M5 12h14"/>', menos:'<path d="M5 12h14"/>', abajo:'<path d="m6 9 6 6 6-6"/>', izq:'<path d="m15 5-7 7 7 7"/>', der:'<path d="m9 5 7 7-7 7"/>', x:'<path d="m6 6 12 12M18 6 6 18"/>', ok:'<path d="m5 12.5 4.5 4.5L19 7.5"/>', otra:'<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>', fijo:'<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', lapiz:'<path d="m4 20 1-4.5L16.5 4 20 7.5 8.5 19z"/>', copia:'<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const f = (s, o) => aFecha(s).toLocaleDateString('es-MX', o), corta = s => f(s, {day:'numeric', month:'short'}), larga = s => f(s, {weekday:'long', day:'numeric', month:'long'});
const hoy = () => aTexto(new Date());
const NIVEL = ['','Principiante','Intermedio','Avanzado'];
const edadTx = e => e >= 18 ? 'Adultos' : `${e} años`;
const anio = e => aFecha(hoy()).getFullYear() - e;
const enfoque = (e, x = '') => `<span class="enf ${e}">${ENFOQUES[e].nombre}${x}</span>`;
const habN = (g, id) => DEPORTES[g.deporte].habs.find(h => h[0] === id)?.[1] || '';

/* ── Datos ── */
function ejemplos(){
  const L = lunes(hoy()), g = (o, antes, faltan) => ({metodo:'mixto', exigencia:0, torneos:[], tipos:{}, clases:{}, ejemplo:true, inicio:mas(L, -7*antes), ...o, meta:{nombre:o.meta, fecha:mas(L, 7*faltan+5)}});
  return [
    g({id:'demo-fut', nombre:'Fútbol 2012', deporte:'futbol', edad:Math.min(17, anio(2012)), nivel:2, alumnos:16, canchas:2, dias:[0,2,4], hora:'17:00', dur:75, meta:'Torneo de primavera'}, 6, 9),
    g({id:'demo-ten', nombre:'Tenis intermedio', deporte:'tenis', edad:12, nivel:2, alumnos:8, canchas:2, dias:[1,3], hora:'16:00', dur:60, meta:'Interclubes'}, 3, 8),
    g({id:'demo-nat', nombre:'Natación principiantes', deporte:'natacion', edad:8, nivel:1, alumnos:12, canchas:3, dias:[0,1,2,3], hora:'15:30', dur:45, metodo:'juego', meta:'Festival interno'}, 1, 11)].map(x => {   // clases pasadas ya registradas, para ver el seguimiento
    plan(x).clases.filter(c => c.fecha < hoy()).forEach((c, i) => { if (i%7 !== 5) x.clases[c.fecha] = {dada:{rpe:Math.max(1, Math.min(10, c.rpe + [0,1,0,-1,0,2][i%6])), asis:x.alumnos - i%4}}; });
    return x; });
}
let S = {v:'grupos', grupos:ejemplos(), gid:'demo-fut', sem:null, fecha:null, propios:[], abierto:1, form:null, paso:1};
try { const x = JSON.parse(localStorage.getItem(LLAVE)); if (x?.grupos) S = {...S, ...x}; } catch {}
let atras = null, memo = {};
const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch {} };
const G = () => S.grupos.find(g => g.id === S.gid) || S.grupos[0];
const E = b => ({...(EJ[b.id] || S.propios.find(e => e.id === b.id) || {nom:'Ejercicio borrado', desc:'', claves:[], vars:[], tam:4, cap:1, modo:'n', w:0, r:0, mat:''}), ...(b.nom ? {nom:b.nom} : {}), ...(b.desc ? {desc:b.desc} : {})});
const P = g => { const k = JSON.stringify(g); if (memo[g.id]?.k !== k) memo[g.id] = {k, p:plan(g, S.propios)}; return memo[g.id].p; };
const semHoy = p => Math.max(0, Math.min(p.semanas.length-1, p.semanas.findIndex(s => s.lunes === lunes(hoy())) >= 0 ? p.semanas.findIndex(s => s.lunes === lunes(hoy())) : hoy() < p.semanas[0].lunes ? 0 : p.semanas.length-1));
const proxima = p => p.clases.find(c => c.fecha >= hoy() && !c.dada) || p.clases.at(-1);
const sem = p => p.semanas[S.sem ?? semHoy(p)] || p.semanas[0];
const claseActual = p => p.clases.find(c => c.fecha === S.fecha) || proxima(p);

function cambio(fn, aviso){ atras = JSON.stringify(S.grupos); fn(); pinta(); guardar(); if (aviso) toast(aviso, true); }
let tT; function toast(t, deshacer){ const e = $('#toast'); e.innerHTML = `<span></span>${deshacer ? '<button class="liga" data-a="deshacer">Deshacer</button>' : ''}`; e.firstChild.textContent = t; e.style.paddingRight = deshacer ? '' : '20px'; e.hidden = false; clearTimeout(tT); tT = setTimeout(() => e.hidden = true, 6000); }
function editarClase(fn, aviso){ cambio(() => { const g = G(), c = claseActual(P(g)), n = structuredClone(c); S.fecha = c.fecha; fn(n, c); g.clases = {...g.clases, [c.fecha]:{enf:n.enf, hab:n.hab, hab2:n.hab2, rpe:n.rpe, bloques:n.bloques, notas:n.notas, dada:n.dada}}; }, aviso); }
function soloDato(k, v){ const g = G(), c = claseActual(P(g)); S.fecha = c.fecha; g.clases = {...g.clases, [c.fecha]:{...g.clases[c.fecha], [k]:v}}; guardar(); }

/* ── Canchas dibujadas, con los alumnos acomodados ── */
function lineas(dep, w, h){
  const r = (x, y, a, b) => `<rect x="${x}" y="${y}" width="${a}" height="${b}"/>`, l = (a, b, c, d) => `<path d="M${a} ${b}L${c} ${d}"/>`;
  if (dep === 'futbol') return r(6,6,w-12,h-12) + r(6,h*.24,w*.2,h*.52) + r(6,h*.37,w*.08,h*.26) + `<path d="M${w-6} ${h*.3}a${h*.2} ${h*.2} 0 0 0 0 ${h*.4}"/>`;
  if (dep === 'tenis') return r(10,8,w-20,h-16) + l(10,h*.2,w-10,h*.2) + l(10,h*.8,w-10,h*.8) + l(w*.27,h*.2,w*.27,h*.8) + l(w*.73,h*.2,w*.73,h*.8) + l(w*.27,h/2,w*.73,h/2) + l(w/2,2,w/2,h-2);
  if (dep === 'padel') return `<rect x="6" y="6" width="${w-12}" height="${h-12}" stroke-width="4"/>` + l(w*.2,8,w*.2,h-8) + l(w*.8,8,w*.8,h-8) + l(w*.2,h/2,w*.8,h/2) + l(w/2,3,w/2,h-3);
  return r(4,4,w-8,h-8) + [1,2,3].map(i => `<path stroke-dasharray="6 5" d="M6 ${h*i/4}H${w-6}"/>`).join('');
}
const croquis = dep => `<svg class="cancha" viewBox="0 0 200 110" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" opacity=".7">${lineas(dep,200,110)}</g></svg>`;
function dibujo(g, e){
  const a = acomodo(e, g.alumnos, g.canchas), nat = g.deporte === 'natacion' && e.dep !== 'comun', nc = nat ? 1 : Math.min(g.canchas, 4, a.activos.length), W = 640, H = nc > 2 ? 200 : 230, w = W/nc;
  let s = '';
  for (let c = 0; c < nc; c++){
    const gs = nat ? a.activos : a.activos.filter((_, i) => i%nc === c), cols = nat ? 1 : gs.length > 2 || (gs.length === 2 && w > 400) ? 2 : 1, rows = Math.ceil(gs.length/cols), cw = w/cols, ch = H/rows;
    s += `<g transform="translate(${c*w} 0)"><g fill="none" stroke="#fff" stroke-width="1.5" opacity=".32">${nat ? `<rect x="4" y="4" width="${w-8}" height="${H-8}"/>` : lineas(g.deporte, w, H)}</g>`;
    gs.forEach((k, i) => {
      const x = (i%cols)*cw, y = Math.floor(i/cols)*ch, cx = x+cw/2, cy = y+ch/2;
      if (gs.length > 1) s += `<rect x="${x+9}" y="${y+7}" width="${cw-18}" height="${ch-14}" rx="10" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-opacity=".5" stroke-dasharray="5 5"/>`;
      for (let j = 0; j < k; j++){
        let px, py, col = '#fff';
        if (nat){ px = x+50+j*(cw-100)/Math.max(1, k-1)*.6; py = cy; }
        else if (e.modo !== 'n' && k > 1){ const eq = Math.floor(k/2), com = k%2 && j === k-1, lado = j%2, m = Math.floor(j/2); if (com){ px = cx; py = cy; col = '#E8E27A'; } else { px = cx + (lado ? 1 : -1)*cw*(.13+.16*(m%2)); py = y+ch*(m+1)/(eq+1); col = lado ? '#F58A42' : '#fff'; } }
        else { const t = j/k*Math.PI*2-Math.PI/2; px = cx+Math.cos(t)*Math.min(cw*.32, 120); py = cy+Math.sin(t)*ch*.3; if (k === 1){ px = cx; py = cy; } }
        s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7.5" fill="${col}" stroke="#1D2B27" stroke-width="1.5"/>`;
      }
    });
    s += '</g>';
  }
  return `<svg class="cancha" viewBox="0 0 ${W} ${H}" role="img" aria-label="Acomodo: ${esc(a.texto)}">${s}</svg>`;
}

/* ── Pantallas ── */
const cabeza = (t, sub, extra = '') => `<header class="top"><img src="logo.png" alt="CCA" width="46" height="46"><div><h1>${t}</h1><p class="mu s">${sub}</p></div>${extra}</header>`;
const elegirGrupo = g => S.grupos.length > 1 ? `<select id="sel-grupo" data-c="grupo" aria-label="Grupo" class="sel">${S.grupos.map(x => `<option value="${x.id}"${x === g ? ' selected' : ''}>${esc(x.nombre)}</option>`)}</select>` : '';
const resumen = g => `${DEPORTES[g.deporte].nombre} · ${edadTx(g.edad)} · ${NIVEL[g.nivel].toLowerCase()}`;
const tira = c => `<div class="tira">${c.bloques.map(b => `<i class="${b.b === ENFOQUES[c.enf].principal ? 'p' : ''}" style="flex:${b.min}"></i>`).join('')}</div>`;
const diasQue = n => n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`;

const V = {
grupos(){
  if (!S.grupos.length) return cabeza('Mis grupos', 'Planeador deportivo CCA') + `<section class="card pila"><h2>Empieza con tu primer grupo</h2><p>Dinos deporte, categoría, alumnos y competencia. La app arma la temporada completa y tú la ajustas.</p><button class="btn pri" data-a="nuevo">Planear un grupo</button></section>`;
  const prox = S.grupos.map(g => ({g, c:P(g).clases.find(c => c.fecha >= hoy() && !c.dada)})).filter(x => x.c).sort((a, b) => (a.c.fecha+a.g.hora).localeCompare(b.c.fecha+b.g.hora))[0];
  const h = prox && `<section class="hero"><svg class="fondo" viewBox="0 0 200 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6">${lineas(prox.g.deporte,200,110)}</g></svg>
    <p class="mu">Tu siguiente clase, ${diasQue(dias(hoy(), prox.c.fecha))}</p><h2>${habN(prox.g, prox.c.hab)}</h2><p>${esc(prox.g.nombre)}, ${larga(prox.c.fecha)} a las ${prox.g.hora}</p>
    <div class="datos"><span><b>${prox.c.dur}</b>minutos</span><span><b>${prox.g.alumnos}</b>alumnos</span><span><b>${prox.c.rpe}/10</b>esfuerzo</span><span><b>${ENFOQUES[prox.c.enf].nombre}</b>enfoque</span></div>
    <button class="btn pri" data-a="ver-clase" data-g="${prox.g.id}" data-f="${prox.c.fecha}">Abrir la clase ${ico('der')}</button></section>`;
  return cabeza('Mis grupos', 'Planeador deportivo CCA') + `<div class="pila">${h || ''}
    <div class="grupos">${S.grupos.map(g => { const p = P(g), i = semHoy(p), d = p.clases.filter(c => c.dada).length, pas = p.clases.filter(c => c.fecha < hoy()).length; return `<button class="card grupo" data-a="abrir" data-g="${g.id}"><span><h3>${esc(g.nombre)}</h3><span class="mu s">${resumen(g)}</span></span>
      <span class="s"><b>${PERIODOS[p.semanas[i].per].nombre}</b>, semana ${Math.min(i+1, p.total)} de ${p.total}</span><span class="barra"><i style="width:${Math.min(100, (i+1)/p.total*100)}%"></i></span>
      <span class="s mu">${esc(g.meta.nombre)}: ${corta(g.meta.fecha)}${pas ? `. Registradas ${d} de ${pas} clases` : ''}</span></button>`; }).join('')}</div>
    <button class="btn pri" data-a="nuevo">${ico('mas')} Planear un grupo nuevo</button>
    ${S.grupos.some(g => g.ejemplo) ? `<p class="s">Los grupos que ves son ejemplos inventados para probar. <button class="liga" data-a="quitar-ejemplos">Quitar ejemplos</button></p>` : ''}</div>`;
},
temporada(){
  const g = G(), p = P(g), max = Math.max(1, ...p.semanas.map(s => s.carga)), i = semHoy(p), av = avisos(g, p);
  const grupos = []; p.semanas.forEach(s => { const u = grupos.at(-1); u?.per === s.per ? u.n++ : grupos.push({per:s.per, n:1, i:s.i}); });
  const falta = dias(hoy(), g.meta.fecha), cuenta = {}; p.clases.forEach(c => { cuenta[c.hab] = (cuenta[c.hab]||0)+1; cuenta[c.hab2] = (cuenta[c.hab2]||0)+.5; });
  const mh = Math.max(1, ...Object.values(cuenta));
  return cabeza('Temporada', esc(resumen(g)), elegirGrupo(g)) + `<div class="pila">
  <section class="card pila"><div><h2>${falta > 0 ? `Faltan ${falta < 14 ? pl(falta, 'día', 'días') : Math.floor(falta/7)+' semanas'} para ${esc(g.meta.nombre)}` : `${esc(g.meta.nombre)} ya pasó`}</h2><p class="mu s">Carga planeada de cada semana. Toca una para abrirla.</p></div>
    <div class="scroll" style="overflow-x:auto"><div style="min-width:${p.semanas.length*12}px"><div class="curva">${p.semanas.map((s, n) => `<button class="${s.tipo}${n === i ? ' hoy' : ''}${s.eventos.length ? ' ev' : ''}" style="--h:${Math.max(3, s.carga/max*100)}%;--n:${n}" data-a="ver-semana" data-s="${n}" aria-label="Semana ${n+1}, ${SEMANAS[s.tipo].nombre}, carga ${s.carga}"><i style="height:var(--h)"></i></button>`).join('')}</div>
    <div class="bandas">${grupos.map(x => `<div style="flex:${x.n} 0 0" class="${x.per === p.semanas[i].per ? 'act' : ''}">${x.n/p.semanas.length > .1 ? {gen:'General', esp:'Específica', pre:'Precomp', com:'Compite', tra:''}[x.per] : ''}</div>`).join('')}</div></div></div>
    <div class="claves"><span style="--k:var(--adaptativo);--o:.75">Ajuste y carga</span><span style="--k:var(--deep)">Impacto</span><span style="--k:var(--adaptativo);--o:.35">Recuperación</span><span style="--k:var(--or)">Aproximación y competencia</span></div></section>
  ${av.map(a => `<p class="aviso">${a}</p>`).join('')}
  <div class="dos"><div class="pila">${p.mesos.map(m => `<section class="card"><h3>${m.n}. ${m.nombre}</h3><p class="mu s" style="margin-bottom:10px">${PERIODOS[m.per].meta}</p>${m.semanas.map(s => `<button class="sem${s.i === i ? ' ahora' : ''}" data-a="ver-semana" data-s="${s.i}"><span class="num">${s.i+1}</span><span><b>${SEMANAS[s.tipo].nombre}</b>${s.eventos.map(e => ` · <b style="color:var(--or-tx)">${esc(e.nombre)}</b>`).join('')}<br><span class="mu s">${[...new Set(s.clases.map(c => habN(g, c.hab)))].join(', ') || 'Sin clases'}</span></span><span class="s mu">${corta(s.lunes)}</span></button>`).join('')}</section>`).join('')}</div>
  <aside class="pila"><section class="card pila"><h3>Habilidades de la temporada</h3>${DEPORTES[g.deporte].habs.filter(h => h[2] <= g.nivel).map(h => `<div class="hab"><span>${h[1]}</span><span class="mu">${pl(p.clases.filter(c => c.hab === h[0]).length, 'clase', 'clases')}</span><span class="barra"><i style="width:${(cuenta[h[0]]||0)/mh*100}%"></i></span></div>`).join('')}</section>
  <section class="card pila"><h3>Competencias</h3>${[...(g.torneos||[]).map((t, k) => ({...t, k})), g.meta].sort((a, b) => a.fecha.localeCompare(b.fecha)).map(t => `<div class="fila"><span class="crece"><b>${esc(t.nombre)}</b><br><span class="mu s">${larga(t.fecha)}${t.k === undefined ? ', principal' : ''}</span></span>${t.k === undefined ? '' : `<button class="btn ico" data-a="quitar-torneo" data-k="${t.k}" aria-label="Quitar ${esc(t.nombre)}">${ico('x')}</button>`}</div>`).join('')}<button class="btn" data-a="torneo">${ico('mas')} Agregar competencia</button></section>
  <button class="btn" data-a="editar-grupo">${ico('lapiz')} Cambiar datos del grupo</button></aside></div></div>`;
},
semana(){
  const g = G(), p = P(g), s = sem(p), m = p.mesos.find(x => x.semanas.includes(s)), ant = p.semanas[s.i-1], dif = ant?.carga ? Math.round((s.carga/ant.carga-1)*100) : null;
  return cabeza('Semana '+(s.i+1), `${m.nombre}`, elegirGrupo(g)) + `<div class="pila">
  <div class="fila"><button class="btn ico" data-a="mover-sem" data-d="-1" aria-label="Semana anterior"${s.i ? '' : ' disabled'}>${ico('izq')}</button><b class="crece" style="text-align:center">${corta(s.lunes)} al ${corta(mas(s.lunes, 6))}</b><button class="btn ico" data-a="mover-sem" data-d="1" aria-label="Semana siguiente"${s.i < p.semanas.length-1 ? '' : ' disabled'}>${ico('der')}</button></div>
  <section class="card dos"><label class="c">Tipo de semana<select id="tipo-semana" data-c="tipo">${Object.entries(SEMANAS).map(([k, v]) => `<option value="${k}"${k === s.tipo ? ' selected' : ''}>${v.nombre}${k === s.auto ? ' (sugerida)' : ''}</option>`)}</select><span class="mu s" style="font-weight:400">${SEMANAS[s.tipo].que}</span></label>
    <div><span class="mu s">Carga de la semana</span><p class="num" style="font-size:32px;font-weight:700">${s.carga.toLocaleString('es-MX')}</p><p class="mu s">${dif === null ? 'Suma de minutos por esfuerzo' : dif === 0 ? 'Igual que la semana anterior' : `${Math.abs(dif)}% ${dif > 0 ? 'más' : 'menos'} que la semana anterior`}</p></div></section>
  ${[...s.clases.map(c => [c.fecha, `<button class="card clase ${c.enf}" data-a="ver-clase" data-f="${c.fecha}"><span class="dia">${DIA[(aFecha(c.fecha).getDay()+6)%7]}<b>${aFecha(c.fecha).getDate()}</b></span><span>${enfoque(c.enf)}<h3>${habN(g, c.hab)}</h3><span class="mu s">${c.dur} min, esfuerzo ${c.rpe}/10${c.editada ? '. Ajustada por ti' : ''}</span>${tira(c)}</span>${c.dada ? `<span class="listo">${ico('ok')} Dada</span>` : ico('der')}</button>`]), ...s.eventos.map(e => [e.fecha, `<section class="hero"><p class="mu">${larga(e.fecha)}</p><h2 style="font-size:26px">${esc(e.nombre)}</h2><p>Día de competencia</p></section>`])].sort((a, b) => a[0].localeCompare(b[0])).map(x => x[1]).join('') || '<section class="card"><h3>Semana sin clases</h3><p class="mu">Cambia el tipo de semana si sí van a entrenar.</p></section>'}</div>`;
},
clase(){
  const g = G(), p = P(g), c = claseActual(p);
  if (!c) return cabeza('Clase', '', elegirGrupo(g)) + '<section class="card">Esta temporada no tiene clases. Revisa los días y fechas del grupo.</section>';
  const s = p.semanas[c.semana], obj = dosis(g, c.enf, s.tipo).dur, i = p.clases.indexOf(c), d = c.dada;
  return cabeza('Clase', larga(c.fecha), elegirGrupo(g)) + `<div class="pila">
  <section class="hero"><svg class="fondo" viewBox="0 0 200 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6">${lineas(g.deporte,200,110)}</g></svg>
    <span class="enf">${ENFOQUES[c.enf].nombre}</span><h2>${habN(g, c.hab)}</h2><p class="mu">${ENFOQUES[c.enf].que}. Semana ${s.i+1}, ${SEMANAS[s.tipo].nombre.toLowerCase()}.</p>
    <div class="datos"><span><b>${c.dur}</b>minutos</span><span><b>${g.alumnos}</b>alumnos</span><span><b>${c.rpe}/10</b>esfuerzo</span><span><b>${carga(c)}</b>carga</span></div>
    <div class="fila w"><button class="btn" data-a="enfoque">${ico('lapiz')} Enfoque y habilidad</button><button class="btn" data-a="otra">${ico('otra')} Otra propuesta</button></div></section>
  ${obj && c.dur !== obj ? `<p class="aviso">La clase suma ${c.dur} min y esta semana se planearon ${obj}. ${c.dur > obj ? 'Quita' : 'Agrega'} ${Math.abs(c.dur-obj)} min o déjala así.</p>` : ''}
  <div class="dos"><div class="pila">${c.bloques.map((b, k) => { const e = E(b), a = acomodo(e, g.alumnos, g.canchas), ab = S.abierto === k; return `<section class="card bloque ${b.b === ENFOQUES[c.enf].principal ? c.enf : ''}"><button class="cab" data-a="abre" data-k="${k}" aria-expanded="${ab}"><span class="num">${b.min}<small>min</small></span><span><span class="enf" style="--c:${b.b === ENFOQUES[c.enf].principal ? `var(--${c.enf})` : 'var(--mu)'}">${BLOQUES[b.b]}</span><h3>${esc(e.nom)}</h3><span class="mu s">${series(e, b.min)}</span></span>${ico('abajo')}</button>
    ${ab ? `<div class="cuerpo"><p>${esc(e.desc)}</p>${b.v && e.vars[b.v-1] ? `<p class="aviso"><b>Variante de hoy:</b> ${esc(e.vars[b.v-1])}. Ya lo hicieron antes, así no se repite igual.</p>` : ''}${e.claves.length ? `<ul>${e.claves.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${['act','cal'].includes(b.b) ? '' : dibujo(g, e)}<p class="s"><b>Acomodo:</b> ${a.texto}. ${a.aviso}</p>${e.vars.length ? `<label class="c s">Versión<select id="var-${k}" data-c="variante" data-k="${k}">${['Básica', ...e.vars].map((v, n) => `<option value="${n}"${n === (b.v||0) ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></label>` : ''}</div>` : ''}
    <div class="acc"><button class="btn ch" data-a="cambiar" data-k="${k}">${ico('otra')} Cambiar</button><span class="paso"><button data-a="min" data-k="${k}" data-d="-5" aria-label="5 minutos menos">${ico('menos')}</button><b>${b.min}</b><button data-a="min" data-k="${k}" data-d="5" aria-label="5 minutos más">${ico('mas')}</button></span>
    ${ab ? `<button class="btn ch${b.fijo ? ' on' : ''}" data-a="fijar" data-k="${k}" aria-pressed="${!!b.fijo}">${ico('fijo')} ${b.fijo ? 'Fijo' : 'Fijar'}</button><button class="btn ch" data-a="escribir" data-k="${k}">${ico('lapiz')} Editar</button>${k ? `<button class="btn ch" data-a="subir" data-k="${k}">Subir</button>` : ''}${c.bloques.length > 1 ? `<button class="btn ch" data-a="quitar" data-k="${k}">Quitar</button>` : ''}` : b.fijo ? `<span class="fila s">${ico('fijo')} Fijo</span>` : ''}</div></section>`; }).join('')}
    <button class="btn" data-a="agregar">${ico('mas')} Agregar ejercicio</button></div>
  <aside class="pila"><section class="card pila"><h3>Material para ${pl(g.alumnos, 'alumno', 'alumnos')}</h3><ul class="mat">${materiales(c.bloques.map(E), g.alumnos, g.canchas).map(([m, n]) => `<li><b>${n}</b>${esc(m)}</li>`).join('') || '<li>Sin material</li>'}</ul></section>
    <section class="card pila"><h3>Al terminar</h3><p class="s mu">¿Qué tan fuerte la sintió el grupo? 1 es muy suave y 10 es al máximo. Planeado: ${c.rpe}.</p><div class="escala">${[1,2,3,4,5,6,7,8,9,10].map(n => `<button data-a="dada" data-n="${n}" class="${d?.rpe === n ? 'on' : ''}" aria-pressed="${d?.rpe === n}">${n}</button>`).join('')}</div>
      ${d ? `<div class="fila"><span class="crece">Asistieron</span><span class="paso"><button data-a="asis" data-d="-1" aria-label="Uno menos">${ico('menos')}</button><b>${d.asis}</b><button data-a="asis" data-d="1" aria-label="Uno más">${ico('mas')}</button></span></div><p class="s">Carga real ${c.dur*d.rpe}, planeada ${carga(c)}. ${d.rpe - c.rpe >= 2 ? 'Salió más fuerte de lo planeado: conviene aligerar la siguiente.' : d.rpe - c.rpe <= -2 ? 'Salió más suave de lo planeado: hay margen para exigir más.' : 'Quedó como se planeó.'}</p><button class="liga" data-a="no-dada">Borrar registro</button>` : ''}
      <label class="c">Notas<textarea id="notas" rows="3" data-i="notas" placeholder="Qué funcionó y qué repetir">${esc(c.notas)}</textarea></label></section>
    <button class="btn" data-a="copiar">${ico('copia')} Copiar para WhatsApp</button>${c.editada ? '<button class="btn" data-a="original">Volver a la propuesta original</button>' : ''}
    <p class="s mu">Variedad: ${variedad(p, c.idx)}% de los ejercicios de las últimas 12 clases son distintos o llevan otra variante.</p>
    <div class="fila"><button class="btn crece" data-a="ir-clase" data-d="-1"${i ? '' : ' disabled'}>${ico('izq')} Anterior</button><button class="btn crece" data-a="ir-clase" data-d="1"${i < p.clases.length-1 ? '' : ' disabled'}>Siguiente ${ico('der')}</button></div></aside></div></div>`;
},
nuevo(){
  const x = S.form, D = DEPORTES[x.deporte], n = S.paso, op = (k, v, t, sub = '') => `<button class="op${x[k] === v ? ' on' : ''}" data-a="op" data-k="${k}" data-v="${v}" aria-pressed="${x[k] === v}"><b>${t}</b>${sub ? `<span class="s mu">${sub}</span>` : ''}</button>`;
  const cont = (k, min, max) => `<div class="cuenta"><button class="btn ico" data-a="cont" data-k="${k}" data-d="-1" data-m="${min}" aria-label="Menos">${ico('menos')}</button><b>${x[k]}</b><button class="btn ico" data-a="cont" data-k="${k}" data-d="1" data-m="${max}" aria-label="Más">${ico('mas')}</button></div>`;
  const sems = x.meta.fecha && x.inicio ? semanasEntre(x.inicio, x.meta.fecha) : 0;
  const pasos = {
   1:['¿Qué deporte?', `<div class="ops">${Object.entries(DEPORTES).map(([k, d]) => `<button class="op${x.deporte === k ? ' on' : ''}" data-a="op" data-k="deporte" data-v="${k}" aria-pressed="${x.deporte === k}">${croquis(k)}<b>${d.nombre}</b></button>`).join('')}</div><p class="s mu">Después siguen ${PROXIMOS.join(', ')}: el motor es el mismo, falta cargar sus ejercicios.</p>`],
   2:['¿Qué grupo es?', `<label class="c">Categoría por año de nacimiento<select id="edad" data-c="edad">${Array.from({length:14}, (_, i) => i+4).map(e => `<option value="${e}"${x.edad === e ? ' selected' : ''}>${anio(e)} (cumplen ${e})</option>`).join('')}<option value="30"${x.edad >= 18 ? ' selected' : ''}>Adultos</option></select></label><div class="pila"><b>Nivel</b><div class="ops">${op('nivel',1,'Principiante')+op('nivel',2,'Intermedio')+op('nivel',3,'Avanzado')}</div></div>
      <label class="c">Nombre del grupo<input type="text" id="nombre" data-i="f-nombre" maxlength="40" value="${esc(x.nombre)}" placeholder="${esc(nombreAuto(x))}"></label>`],
   3:['¿Cómo son tus clases?', `<div class="dos" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))"><div class="pila"><b>Alumnos</b>${cont('alumnos',1,40)}</div><div class="pila"><b>${D.espacio}</b>${cont('canchas',1,8)}</div></div><div class="pila"><b>Días</b><div class="sems">${DIA.map((d, i) => `<button data-a="dia" data-v="${i}" class="${x.dias.includes(i) ? 'on' : ''}" aria-pressed="${x.dias.includes(i)}" aria-label="${d}">${d[0].toUpperCase()}</button>`).join('')}</div></div>
      <div class="pila"><b>Duración</b><div class="fila w">${[45,60,75,90,120].map(v => `<button class="btn${x.dur === v ? ' on' : ''}" data-a="op" data-k="dur" data-v="${v}">${v} min</button>`).join('')}</div></div><label class="c">Hora<input type="time" id="hora" data-i="f-hora" value="${x.hora}"></label>`],
   4:['¿Para qué se preparan?', `<label class="c">Competencia o cierre<input type="text" id="meta" data-i="f-meta" maxlength="50" value="${esc(x.meta.nombre)}" placeholder="Torneo de primavera"></label><label class="c">Fecha de la competencia<input type="date" id="fecha-meta" data-c="f-fmeta" value="${x.meta.fecha}"></label><label class="c">Primera semana de clases<input type="date" id="inicio" data-c="f-inicio" value="${x.inicio}"></label>
      <p class="${sems > 0 && sems <= 52 ? 's mu' : 'aviso'}">${sems > 52 ? 'Son más de 52 semanas. Divide la temporada en dos.' : sems > 0 ? `Son ${pl(sems, 'semana', 'semanas')} de preparación, más 2 de transición. ¿No compiten? Pon la fecha de su clase de cierre.` : 'La competencia debe ser después de la primera semana de clases.'}</p>`],
   5:['¿Cuál es tu filosofía?', `<div class="ops g">${Object.entries(METODOS).map(([k, m]) => op('metodo', k, m.nombre, m.que)).join('')}</div><div class="pila"><b>Exigencia</b><div class="ops g">${op('exigencia',-1,'Suave','Un punto menos de esfuerzo')+op('exigencia',0,'Normal','La carga sugerida')+op('exigencia',1,'Exigente','Un punto más de esfuerzo')}</div></div>${x.edad <= 12 ? '<p class="s mu">En menores de 13 el esfuerzo se queda en 7 de 10 y no hay semanas de impacto.</p>' : ''}`]};
  const ok = n === 3 ? x.dias.length : n === 4 ? sems > 0 && sems <= 52 : true;
  return cabeza(x.id ? 'Cambiar grupo' : 'Grupo nuevo', `Paso ${n} de 5`, `<button class="btn ico" data-a="cerrar-form" aria-label="Cerrar">${ico('x')}</button>`) + `<div class="pila" style="max-width:720px;margin:auto"><div class="pasos">${[1,2,3,4,5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div><section class="card pila" style="gap:20px"><h2>${pasos[n][0]}</h2>${pasos[n][1]}</section>
    <div class="pie">${n > 1 ? `<button class="btn" style="min-height:54px" data-a="paso" data-d="-1">${ico('izq')} Atrás</button>` : ''}<button class="btn pri" data-a="paso" data-d="1"${ok ? '' : ' disabled'}>${n < 5 ? 'Seguir' : x.id ? 'Actualizar el plan' : 'Crear la temporada'}</button></div>${x.id && n === 5 ? `<p class="s mu">Las clases que ya ajustaste o registraste se conservan. <button class="liga" data-a="borrar-grupo">Borrar este grupo</button></p>` : ''}</div>`;
}};
const nombreAuto = x => `${DEPORTES[x.deporte].nombre} ${x.edad >= 18 ? 'adultos' : anio(x.edad)} ${DEPORTES[x.deporte].por === 'nivel' ? NIVEL[x.nivel].toLowerCase() : ''}`.trim();

function pinta(arriba){
  if (S.v === 'nuevo' && !S.form) S.v = 'grupos';
  if (!S.grupos.length && !['nuevo','grupos'].includes(S.v)) S.v = 'grupos';
  const foco = document.activeElement?.id, y = scrollY; app.innerHTML = V[S.v]();
  $('#tabs').hidden = S.v === 'nuevo';
  $('#tabs').innerHTML = ['grupos','temporada','semana','clase'].map(k => `<button data-a="ir" data-v="${k}"${k === S.v ? ' aria-current="page"' : ''}>${ico(k)}${k === 'grupos' ? 'Grupos' : k[0].toUpperCase()+k.slice(1)}</button>`).join('');
  if (arriba) scrollTo(0, 0); else { scrollTo(0, y); if (foco) document.getElementById(foco)?.focus({preventScroll:true}); }
  window.claude?.hot?.snapshot?.(() => S);
}
function ir(v){ S.v = v; $('#toast').hidden = true; pinta(true); guardar(); if (v !== 'nuevo' && location.hash.slice(1) !== v) location.hash = v; }

/* ── Hojas ── */
const abrirHoja = (t, html) => { hoja.innerHTML = `<div class="hoja"><div class="cabeza"><h2 class="crece">${t}</h2><button class="btn ico" data-a="cerrar" aria-label="Cerrar">${ico('x')}</button></div>${html}</div>`; if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0; };
function hojaEjercicios(k){
  const g = G(), c = claseActual(P(g)), b = c.bloques[k], fil = hoja.dataset.b || b?.b || 'tec', en = c.bloques.map(x => x.id);
  const lista = disponibles(g, fil, S.propios).filter(e => !en.includes(e.id)).sort((a, z) => (z.hab === c.hab)-(a.hab === c.hab));
  abrirHoja(b ? 'Cambiar ejercicio' : 'Agregar ejercicio', `<select id="fil" data-c="filtro" data-k="${k}" aria-label="Tipo de ejercicio">${Object.entries(BLOQUES).map(([x, n]) => `<option value="${x}"${x === fil ? ' selected' : ''}>${n}</option>`)}</select><button class="btn" data-a="escribir" data-k="${k}" data-nuevo="1">${ico('lapiz')} Escribir uno mío</button>
    <div>${lista.map(e => `<button class="elige" data-a="pon" data-k="${k}" data-id="${e.id}"><b>${esc(e.nom)}</b><span class="s">${esc(e.desc)}</span><span class="s mu">${[habN(g, e.hab), e.dep === g.deporte && String(e.id).startsWith('mio') ? 'Tuyo' : ''].filter(Boolean).join(' · ') || 'General'}</span></button>`).join('') || '<p>Ya usaste todos los de este tipo. Escribe uno tuyo.</p>'}</div>`);
}
const acciones = {
  ir:d => { if (d.v === 'semana' || d.v === 'clase'){ if (S.v === 'grupos' || S.v === 'temporada'){ S.sem = null; S.fecha = null; } } ir(d.v); },
  deshacer(){ if (atras){ S.grupos = JSON.parse(atras); atras = null; if (!S.grupos.some(g => g.id === S.gid)) S.gid = S.grupos[0]?.id; pinta(); guardar(); $('#toast').hidden = true; } },
  abrir:d => { S.gid = d.g; S.sem = S.fecha = null; ir('temporada'); },
  'ver-clase':d => { if (d.g) S.gid = d.g; S.fecha = d.f; S.sem = claseActual(P(G())).semana; S.abierto = 1; ir('clase'); },
  'ver-semana':d => { S.sem = +d.s; S.fecha = null; ir('semana'); },
  'mover-sem':d => { S.sem = sem(P(G())).i + +d.d; pinta(); guardar(); },
  'ir-clase':d => { const p = P(G()), c = p.clases[p.clases.indexOf(claseActual(p)) + +d.d]; S.fecha = c.fecha; S.sem = c.semana; S.abierto = 1; ir('clase'); },
  abre:d => { S.abierto = S.abierto === +d.k ? -1 : +d.k; pinta(); guardar(); },
  min:d => editarClase(c => { const b = c.bloques[d.k]; b.min = Math.max(5, Math.min(90, b.min + +d.d)); }),
  fijar:d => editarClase(c => c.bloques[d.k].fijo = !c.bloques[d.k].fijo),
  subir:d => { const k = +d.k; S.abierto = k-1; editarClase(c => c.bloques.splice(k-1, 0, c.bloques.splice(k, 1)[0])); },
  quitar:d => { S.abierto = -1; editarClase(c => c.bloques.splice(d.k, 1), 'Ejercicio quitado'); },
  otra:() => { S.abierto = 1; editarClase((n, c) => Object.assign(n, otra(G(), P(G()), c, S.propios)), 'Nueva propuesta lista'); },
  original:() => cambio(() => { const g = G(), c = claseActual(P(g)); S.fecha = c.fecha; g.clases = {...g.clases, [c.fecha]:{notas:c.notas, dada:c.dada}}; }, 'Volviste a la propuesta original'),
  cambiar:d => { delete hoja.dataset.b; hojaEjercicios(+d.k); },
  agregar:() => { delete hoja.dataset.b; hojaEjercicios(-1); },
  pon:d => { const e = E({id:d.id}), k = +d.k; hoja.close(); if (k < 0) S.abierto = claseActual(P(G())).bloques.length; editarClase(c => { if (k < 0) c.bloques.push({id:d.id, b:e.b, min:10, v:0}); else c.bloques[k] = {id:d.id, b:e.b, min:c.bloques[k].min, v:0}; }, 'Listo: '+e.nom); },
  escribir:d => { const g = G(), c = claseActual(P(g)), k = +d.k, nuevo = d.nuevo || k < 0, e = nuevo ? {nom:'', desc:'', b:hoja.dataset.b || c.bloques[k]?.b || 'tec', hab:c.hab, tam:4} : E(c.bloques[k]);
    abrirHoja(nuevo ? 'Escribir ejercicio' : 'Editar en esta clase', `<label class="c">Nombre<input type="text" id="e-nom" maxlength="70" value="${esc(e.nom)}"></label><label class="c">Cómo se hace<textarea id="e-desc" rows="4" maxlength="600">${esc(e.desc)}</textarea></label>${nuevo ? `<label class="c">Tipo<select id="e-b">${Object.entries(BLOQUES).map(([x, n]) => `<option value="${x}"${x === e.b ? ' selected' : ''}>${n}</option>`)}</select></label><label class="c">Habilidad<select id="e-hab">${DEPORTES[g.deporte].habs.map(h => `<option value="${h[0]}"${h[0] === e.hab ? ' selected' : ''}>${h[1]}</option>`)}</select></label><label class="c">Alumnos por grupo<select id="e-tam">${[1,2,3,4,5,6,8,10,20].map(n => `<option${n === 4 ? ' selected' : ''}>${n}</option>`)}</select></label><p class="s mu">Se guarda en tu banco y te aparece en los demás grupos de ${DEPORTES[g.deporte].nombre.toLowerCase()}.</p>` : ''}<button class="btn pri" data-a="guardar-ej" data-k="${k}" data-nuevo="${nuevo ? 1 : ''}">Guardar</button>`); },
  'guardar-ej':d => { const g = G(), k = +d.k, nom = $('#e-nom').value.trim(), desc = $('#e-desc').value.trim(); if (!nom){ $('#e-nom').focus(); return; }
    if (d.nuevo){ const e = {id:'mio'+Date.now(), nom, desc, b:$('#e-b').value, hab:$('#e-hab').value, n1:1, n2:3, tam:+$('#e-tam').value, modo:'n', cap:2, w:0, r:0, mat:'', claves:[], vars:[], dep:g.deporte}; S.propios.push(e); acciones.pon({k, id:e.id}); }
    else { hoja.close(); editarClase(c => Object.assign(c.bloques[k], {nom, desc}), 'Ejercicio editado'); } },
  enfoque:() => { const g = G(), c = claseActual(P(g)); abrirHoja('Enfoque y habilidad', `<p class="s mu">Al cambiarlos se arma otra clase. Lo que tengas fijo se queda.</p><div class="ops g">${Object.entries(ENFOQUES).map(([k, e]) => `<button class="op${k === c.enf ? ' on' : ''}" data-a="pon-enf" data-e="${k}"><b>${e.nombre}</b><span class="s mu">${e.que}</span></button>`).join('')}</div><h3>Habilidad</h3><div class="fila w">${DEPORTES[g.deporte].habs.filter(h => h[2] <= g.nivel).map(h => `<button class="btn${h[0] === c.hab ? ' on' : ''}" data-a="pon-hab" data-h="${h[0]}">${h[1]}</button>`).join('')}</div>`); },
  'pon-enf':d => { hoja.close(); S.abierto = 1; editarClase((n, c) => { const g = G(), p = P(g); Object.assign(n, otra(g, p, c, S.propios, {enf:d.e})); n.rpe = dosis(g, d.e, p.semanas[c.semana].tipo).rpe; }, 'Clase con enfoque '+ENFOQUES[d.e].nombre.toLowerCase()); },
  'pon-hab':d => { hoja.close(); S.abierto = 1; editarClase((n, c) => Object.assign(n, otra(G(), P(G()), c, S.propios, {hab:d.h})), 'Clase de '+habN(G(), d.h).toLowerCase()); },
  dada:d => { const c = claseActual(P(G())); soloDato('dada', {rpe:+d.n, asis:c.dada?.asis ?? G().alumnos}); pinta(); },
  asis:d => { const x = claseActual(P(G())).dada; soloDato('dada', {...x, asis:Math.max(0, Math.min(60, x.asis + +d.d))}); pinta(); },
  'no-dada':() => { soloDato('dada', undefined); pinta(); },
  async copiar(){ const g = G(), c = claseActual(P(g)), t = [`*${g.nombre}*, ${larga(c.fecha)}, ${g.hora}`, `${habN(g, c.hab)} (${ENFOQUES[c.enf].nombre.toLowerCase()}). ${c.dur} min, esfuerzo ${c.rpe}/10`, '', ...c.bloques.map((b, i) => { const e = E(b); return `${i+1}. *${e.nom}* (${b.min} min)\n${e.desc}\n${series(e, b.min)}. ${acomodo(e, g.alumnos, g.canchas).texto}${b.v && e.vars[b.v-1] ? '\nVariante: '+e.vars[b.v-1] : ''}\n`; }), 'Material: '+(materiales(c.bloques.map(E), g.alumnos, g.canchas).map(([m, n]) => `${n} ${m.toLowerCase()}`).join(', ') || 'ninguno')].join('\n');
    try { await navigator.clipboard.writeText(t); toast('Clase copiada'); } catch { abrirHoja('Copia el texto', `<textarea id="txt" rows="14" readonly>${esc(t)}</textarea>`); $('#txt').select(); } },
  torneo:() => { const g = G(); abrirHoja('Agregar competencia', `<label class="c">Nombre<input type="text" id="t-nom" maxlength="50" placeholder="Amistoso"></label><label class="c">Fecha<input type="date" id="t-fecha" min="${g.inicio}" max="${g.meta.fecha}"></label><p class="s mu">Debe caer antes de la principal. Esa semana baja la carga.</p><button class="btn pri" data-a="guardar-torneo">Agregar</button>`); },
  'guardar-torneo':() => { const g = G(), fecha = $('#t-fecha').value; if (!fecha || fecha < g.inicio || fecha >= g.meta.fecha){ $('#t-fecha').focus(); toast('Elige una fecha entre el inicio y la principal'); return; } const nombre = $('#t-nom').value.trim() || 'Competencia'; hoja.close(); cambio(() => g.torneos = [...(g.torneos||[]), {nombre, fecha}], 'Competencia agregada'); },
  'quitar-torneo':d => cambio(() => G().torneos.splice(d.k, 1), 'Competencia quitada'),
  cerrar:() => hoja.close(),
  nuevo:() => { S.paso = 1; S.form = {deporte:'futbol', edad:12, nivel:1, nombre:'', alumnos:14, canchas:2, dias:[0,2], hora:'17:00', dur:60, metodo:'mixto', exigencia:0, inicio:lunes(mas(hoy(), 6)), meta:{nombre:'', fecha:mas(lunes(hoy()), 7*16+5)}, torneos:[], tipos:{}, clases:{}}; ir('nuevo'); },
  'editar-grupo':() => { S.paso = 1; S.form = structuredClone(G()); ir('nuevo'); },
  'cerrar-form':() => { const v = S.form.id ? 'temporada' : 'grupos'; S.form = null; ir(v); },
  op:d => { const v = ['deporte','metodo'].includes(d.k) ? d.v : +d.v; if (d.k === 'deporte' && v !== S.form.deporte) S.form.clases = {}; S.form[d.k] = v; pinta(); guardar(); },
  cont:d => { const v = S.form[d.k] + +d.d; S.form[d.k] = +d.d > 0 ? Math.min(+d.m, v) : Math.max(+d.m, v); pinta(); guardar(); },
  dia:d => { const v = +d.v, x = S.form.dias; S.form.dias = x.includes(v) ? x.filter(y => y !== v) : [...x, v]; pinta(); guardar(); },
  paso:d => { S.paso += +d.d; if (S.paso <= 5) return ir('nuevo'); const x = S.form; x.nombre = x.nombre.trim() || nombreAuto(x); x.meta.nombre = x.meta.nombre.trim() || 'Competencia principal'; x.torneos = x.torneos.filter(t => t.fecha >= x.inicio && t.fecha < x.meta.fecha); const era = x.id; S.form = null; S.paso = 1;
    cambio(() => { if (era) S.grupos = S.grupos.map(g => g.id === era ? x : g); else { x.id = 'g'+Date.now(); S.grupos.push(x); } S.gid = x.id; S.sem = S.fecha = null; S.v = 'temporada'; }); ir('temporada'); toast(era ? 'Plan actualizado' : `Temporada lista: ${pl(P(x).clases.length, 'clase', 'clases')}`); },
  'borrar-grupo':() => { const id = S.form.id; S.form = null; S.v = 'grupos'; cambio(() => { S.grupos = S.grupos.filter(g => g.id !== id); S.gid = S.grupos[0]?.id; }, 'Grupo borrado'); ir('grupos'); },
  'quitar-ejemplos':() => cambio(() => { S.grupos = S.grupos.filter(g => !g.ejemplo); S.gid = S.grupos[0]?.id; }, 'Ejemplos quitados')
};
const alCambiar = {
  grupo:e => { S.gid = e.value; S.sem = S.fecha = null; S.abierto = 1; pinta(true); guardar(); },
  tipo:e => { const s = sem(P(G())), hay = s.clases.some(c => c.editada); S.sem = s.i; cambio(() => { const g = G(); g.tipos = {...g.tipos, [s.lunes]:e.value}; if (e.value === s.auto) delete g.tipos[s.lunes]; }, hay ? 'Semana cambiada. Tus clases ajustadas siguen igual' : 'Semana de '+SEMANAS[e.value].nombre.toLowerCase()); },
  variante:e => editarClase(c => c.bloques[e.dataset.k].v = +e.value),
  filtro:e => { hoja.dataset.b = e.value; hojaEjercicios(+e.dataset.k); },
  edad:e => { S.form.edad = +e.value; pinta(); guardar(); },
  'f-fmeta':e => { S.form.meta.fecha = e.value; pinta(); guardar(); },
  'f-inicio':e => { S.form.inicio = e.value; pinta(); guardar(); }
};
const alEscribir = {notas:e => soloDato('notas', e.value), 'f-nombre':e => { S.form.nombre = e.value; guardar(); }, 'f-hora':e => { S.form.hora = e.value || '17:00'; guardar(); }, 'f-meta':e => { S.form.meta.nombre = e.value; guardar(); }};
document.addEventListener('click', ev => { if (ev.target === hoja) return hoja.close(); const b = ev.target.closest('[data-a]'); if (b && !b.disabled) acciones[b.dataset.a]?.(b.dataset); });
document.addEventListener('change', ev => alCambiar[ev.target.dataset.c]?.(ev.target));
document.addEventListener('input', ev => alEscribir[ev.target.dataset.i]?.(ev.target));
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (['grupos','temporada','semana','clase'].includes(v) && v !== S.v){ S.form = null; S.v = v; pinta(true); } });
const h0 = location.hash.slice(1); if (['grupos','temporada','semana','clase'].includes(h0)) S.v = h0;
const arranca = d => { if (d?.grupos) S = {...S, ...d}; pinta(); };
window.claude?.hot?.ready ? window.claude.hot.ready(arranca) : arranca(window.claude?.hot?.data);
}
