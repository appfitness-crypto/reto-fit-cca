/* Planeador deportivo · Dibujos: pizarra táctica, gráficas y PDF */

/* ── Pizarra táctica: lee el diagrama del banco y lo dibuja. Colores fijos para que el PDF salga igual ── */
const FICHA = {a:'#123F5C', b:'#C63D28', c:'#F2C230', p:'#15181A'};
function flecha(t, x1, y1, x2, y2, k = 0){
  const L = Math.hypot(x2-x1, y2-y1) || 1, nx = -(y2-y1)/L, ny = (x2-x1)/L, cx = (x1+x2)/2 + nx*k*2, cy = (y1+y2)/2 + ny*k*2;
  const en = u => [(1-u)**2*x1 + 2*(1-u)*u*cx + u*u*x2, (1-u)**2*y1 + 2*(1-u)*u*cy + u*u*y2], a = Math.atan2(y2-cy, x2-cx), T = t === '!' ? 3 : 2.4, col = t === '!' ? '#FFD84D' : '#fff';
  const fin = [x2-Math.cos(a)*T*.8, y2-Math.sin(a)*T*.8]; let d;
  if (t === '~'){ const n = Math.max(8, Math.round(L*1.4)); d = Array.from({length:n+1}, (_, i) => { const u = i/n*(1-T/L), [x, y] = en(u), am = i > n-3 || !i ? 0 : Math.sin(i/n*L*1.15)*1.05; return `${i ? 'L' : 'M'}${(x+nx*am).toFixed(2)} ${(y+ny*am).toFixed(2)}`; }).join(''); }
  else d = `M${x1} ${y1}Q${cx} ${cy} ${fin[0].toFixed(2)} ${fin[1].toFixed(2)}`;
  const p = (g, r) => `${(x2+Math.cos(a+g)*r).toFixed(2)} ${(y2+Math.sin(a+g)*r).toFixed(2)}`;
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${t === '!' ? 1.2 : .75}" stroke-linecap="round" stroke-linejoin="round"${t === '>' ? ' stroke-dasharray="2 1.7"' : ''}/><path d="M${x2} ${y2}L${p(Math.PI-.45, T)}L${p(Math.PI+.45, T)}Z" fill="${col}"/>`;
}
function porteria(x, y, l){
  const s = l === 'd' ? 1 : -1, g = x < 12 || x > 88 ? 1 : .62, r = (a, b, w, h, o) => `<rect x="${s > 0 ? a : a-w}" y="${b}" width="${w}" height="${h}" fill="none" stroke="#fff" stroke-width=".5" opacity="${o}"/>`;
  return `<path d="M${x} 3V59" stroke="#fff" stroke-width=".5" opacity=".7"/>` + r(x-s*17*g, y-19*g, 17*g, 38*g, .7) + r(x-s*6.5*g, y-10*g, 6.5*g, 20*g, .7) + `<rect x="${s > 0 ? x : x-3.6}" y="${y-6.5}" width="3.6" height="13" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-width=".8"/>`;
}
const SIM = {
  z:(x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" fill-opacity=".09" stroke="#fff" stroke-width=".45" stroke-dasharray="1.6 1.3"/>`,
  k:(x, y) => `<path d="M${x} ${y-1.9}l1.7 3.2h-3.4z" fill="#F58A2C" stroke="#7A3A05" stroke-width=".25"/>`,
  o:(x, y) => `<circle cx="${x}" cy="${y}" r="1.25" fill="#fff" stroke="#15181A" stroke-width=".45"/><circle cx="${x}" cy="${y}" r=".4" fill="#15181A"/>`,
  m:(x, y, l) => { const v = l === 'd' || l === 'i', w = v ? 2.4 : 8, h = v ? 8 : 2.4; return `<rect x="${l === 'i' ? x-w : v ? x : x-w/2}" y="${l === 'a' ? y-h : v ? y-h/2 : y}" width="${w}" height="${h}" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width=".7"/>`; },
  e:(x, y) => `<g fill="none" stroke="#FFD84D" stroke-width=".55"><rect x="${x}" y="${y-3}" width="26" height="6"/>${[1,2,3,4,5].map(i => `<path d="M${x+i*26/6} ${y-3}v6"/>`).join('')}</g>`,
  G:porteria
};
for (const t of 'abcp') SIM[t] = (x, y) => `<circle cx="${x}" cy="${y}" r="2.7" fill="${FICHA[t]}" stroke="#fff" stroke-width=".65"/>`;
function pizarra(e){
  const dia = e.dia || Array.from({length:Math.min(e.tam || 4, 10)}, (_, i, a) => { const t = i/Math.min(e.tam || 4, 10)*Math.PI*2; return `a ${Math.round(50+Math.cos(t)*24)} ${Math.round(31+Math.sin(t)*18)}`; }).join(';')+';o 50 31';
  const p = dia.split(';').map(x => x.trim().split(' ')).map(([t, ...n]) => [t, ...n.map(x => isNaN(x) ? x : +x)]), de = ts => p.filter(x => ts.includes(x[0])).map(([t, ...n]) => SIM[t] ? SIM[t](...n) : flecha(t, ...n)).join('');
  return `<svg class="pizarra" viewBox="0 0 100 62" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagrama: ${esc(e.nom)}"><rect width="100" height="62" fill="#3F7540"/>${[0,2,4,6,8].map(i => `<rect x="${i*10}" width="10" height="62" fill="#477F47"/>`).join('')}<rect x="1.2" y="1.2" width="97.6" height="59.6" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".4"/>${de('zGme')}${de('k')}${de('>-~!')}${de('abcp')}${de('o')}</svg>`;
}
const simbolo = (h, w = 34) => `<svg viewBox="0 0 ${w} 14" width="${w*1.5}" height="21" aria-hidden="true"><rect width="${w}" height="14" rx="2" fill="#3F7540"/>${h}</svg>`;
const leyendaPizarra = () => `<ul class="simbolos">${[[SIM.a(7,7),'Equipo A',14],[SIM.b(7,7),'Equipo B',14],[SIM.c(7,7),'Comodín',14],[SIM.p(7,7),'Portero',14],[SIM.o(7,7),'Balón',14],[SIM.k(7,7),'Cono',14],[flecha('>',3,7,31,7),'Pase'],[flecha('-',3,7,31,7),'Carrera sin balón'],[flecha('~',3,7,31,7),'Conducción'],[flecha('!',3,7,31,7),'Tiro']].map(([h, t, w]) => `<li>${simbolo(h, w)}${t}</li>`).join('')}</ul>`;

/* ── Gráficas ── */
const tip = t => ` data-tip="${esc(t)}"`;
function escala(max){ const paso = [10,20,25,50,100,200,250,500,1000,2000].find(p => max/p <= 4) || 5000, n = Math.max(1, Math.ceil(max/paso)); return {tope:n*paso, marcas:Array.from({length:n+1}, (_, i) => i*paso)}; }
const barra = (x, y, w, h, cls, r = 4) => h <= 0 ? '' : `<path class="${cls}" d="M${x} ${y+h}V${y+Math.min(r, h)}q0 ${-Math.min(r, h)} ${Math.min(r, w/2)} ${-Math.min(r, h)}h${w-2*Math.min(r, w/2)}q${Math.min(r, w/2)} 0 ${Math.min(r, w/2)} ${Math.min(r, h)}V${y+h}z"/>`;
/* Barras por semana: referencia clara atrás, valor real encima. d = [{i, ref, val, per, hoy, tip}] */
function gBarras(w, d, alto = 200){
  const izq = 38, base = alto-30, {tope, marcas} = escala(Math.max(1, ...d.flatMap(x => [x.ref||0, x.val||0]))), y = v => base - v/tope*(base-10), b = (w-izq)/d.length, bw = Math.min(24, b-2), cada = Math.ceil(20/b);
  return `<svg class="gra" width="${w}" height="${alto}" role="img" aria-label="Carga por semana, planeada y real">${marcas.map(m => `<path class="reja" d="M${izq} ${y(m)}H${w}"/><text class="eje" x="${izq-7}" y="${y(m)+4}" text-anchor="end">${m}</text>`).join('')}
    ${d.map((x, k) => { const X = izq+k*b+(b-bw)/2, iw = Math.max(4, bw*.5); return `<g${tip(x.tip)} tabindex="0">${x.hoy ? `<rect class="col-hoy" x="${izq+k*b}" y="4" width="${b}" height="${alto-6}" rx="4"/>` : ''}<rect x="${izq+k*b}" y="0" width="${b}" height="${alto}" fill="transparent"/>${barra(X, y(x.ref||0), bw, base-y(x.ref||0), 'b-ref')}${barra(X+(bw-iw)/2, y(x.val||0), iw, base-y(x.val||0), 'b-val', 3)}<rect class="p-${x.per}" x="${izq+k*b+1}" y="${base+3}" width="${b-2}" height="4"/>${k%cada === 0 || x.hoy ? `<text class="eje${x.hoy ? ' fuerte' : ''}" x="${izq+k*b+b/2}" y="${alto-7}" text-anchor="middle">${x.i+1}</text>` : ''}</g>`; }).join('')}</svg>`;
}
/* Líneas por evaluación. Subir siempre es mejorar: en pruebas de tiempo el eje va al revés */
function gLineas(w, alto, p, xs, series, {banda, fin = 46} = {}){
  const izq = 40, der = fin, arr = 14, ab = alto-24, todos = series.flatMap(s => s.vals.filter(v => v != null)).concat(banda || []); if (!todos.length) return '';
  let lo = Math.min(...todos), hi = Math.max(...todos); const m = (hi-lo)*.12 || hi*.05 || 1; lo -= m; hi += m; if (p.u === 'de 10'){ lo = Math.max(0, lo); hi = Math.min(10, hi); }
  const X = i => xs.length === 1 ? (izq+w-der)/2 : izq + 8 + i*(w-izq-der-8)/(xs.length-1), Y = v => p.sentido > 0 ? ab-(v-lo)/(hi-lo)*(ab-arr) : arr+(v-lo)/(hi-lo)*(ab-arr), n = v => v.toFixed(p.dec);
  const marcas = [.12,.5,.88].map(q => lo+(hi-lo)*q), linea = s => s.vals.map((v, i) => v == null ? null : [X(i), Y(v)]).filter(Boolean).map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');
  return `<svg class="gra" width="${w}" height="${alto}" role="img" aria-label="${esc(p.nom)} por evaluación">
    ${banda ? `<rect class="banda" x="${izq}" y="${Math.min(Y(banda[0]), Y(banda[1])).toFixed(1)}" width="${w-izq-der+8}" height="${Math.abs(Y(banda[0])-Y(banda[1])).toFixed(1)}"/>` : ''}
    ${marcas.map(v => `<path class="reja" d="M${izq} ${Y(v)}H${w-der+8}"/><text class="eje" x="${izq-6}" y="${Y(v)+4}" text-anchor="end">${n(v)}</text>`).join('')}
    ${xs.map((x, i) => `<text class="eje" x="${X(i)}" y="${alto-5}" text-anchor="${i === 0 && xs.length > 1 ? 'start' : i === xs.length-1 && xs.length > 1 ? 'end' : 'middle'}">${x}</text>`).join('')}
    ${series.map(s => { const u = s.vals.findLastIndex(v => v != null); if (u < 0) return ''; return `<g class="${s.cls}"${s.attr || ''}>${s.attr ? `<path d="${linea(s)}" fill="none" stroke="transparent" stroke-width="12"/>` : ''}<path class="li" d="${linea(s)}"/>${s.puntos ? s.vals.map((v, i) => v == null ? '' : `<circle class="pt" cx="${X(i)}" cy="${Y(v)}" r="4.5"/><circle cx="${X(i)}" cy="${Y(v)}" r="13" fill="transparent" tabindex="0"${tip(`${s.nom}, ${xs[i]}: ${n(v)} ${p.u}`)}/>`).join('') : ''}${s.fin ? `<text class="fin" x="${X(u)+9}" y="${Y(s.vals[u])+4}">${n(s.vals[u])}</text>` : ''}</g>`; }).join('')}</svg>`;
}

/* ── PDF ── */
let descargas = null; window.claude?.use?.('downloads').then(d => descargas = d, () => {});
const cargaScript = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });
async function nuevoPDF(o){
  if (!window.jspdf) for (const u of ['../../../vendor/jspdf/jspdf.umd.min.js','jspdf.umd.min.js']) try { await cargaScript(u); if (window.jspdf) break; } catch {}
  return new window.jspdf.jsPDF({unit:'mm', format:'letter', orientation:o});
}
async function guardaPDF(doc, nombre){
  nombre = nombre.replace(/[^\wáéíóúñÁÉÍÓÚÑ -]/g, '').trim()+'.pdf';
  if (descargas) return descargas.save({filename:nombre, data:doc.output('blob')});
  doc.save(nombre);
}
const aImagen = (svg, w = 1000, h = 620) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); ok(c.toDataURL('image/jpeg', .88)); }; i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ', `<svg width="${w}" height="${h}" `)); });
const PDFC = {navy:[12,47,66], tinta:[18,37,47], gris:[84,102,112], linea:[214,222,226], fondo:[241,244,245], prep:[67,127,38], pre:[31,111,165], com:[210,69,47], tra:[107,118,125]};

async function pdfClase(g, p, c, E, tx){
  const d = await nuevoPDF('portrait'), W = 216, M = 12, A = W-2*M, n = nJug(g); let y = 0;
  const t = (s, x, yy, {z = 9, b = 0, col = PDFC.tinta, w, al} = {}) => { d.setFont('helvetica', b ? 'bold' : 'normal'); d.setFontSize(z); d.setTextColor(...col); const l = w ? d.splitTextToSize(String(s), w) : [String(s)]; d.text(l, x, yy, {align:al}); return l.length*z*.42; };
  const salto = h => { if (y+h > 266){ d.addPage(); y = 14; } };
  d.setFillColor(...PDFC.navy); d.rect(0, 0, W, 30, 'F'); t(tx.titulo, M, 13, {z:18, b:1, col:[255,255,255]}); t(`${g.nombre} · ${tx.fecha} · ${g.hora}`, M, 20, {z:10, col:[205,220,228]}); t(tx.semana, M, 25.5, {z:9, col:[205,220,228]}); y = 38;
  const k = A/4; [['Jugadores', n], ['Duración', c.dur+' min'], ['Esfuerzo planeado', c.rpe+' de 10'], ['Día', tx.dia]].forEach(([a, b], i) => { d.setDrawColor(...PDFC.linea); d.rect(M+i*k, y-5, k, 12); t(a, M+i*k+2.5, y-.8, {z:7.5, col:PDFC.gris}); t(b, M+i*k+2.5, y+4.4, {z:10, b:1}); }); y += 14;
  t('Objetivos', M, y, {b:1, z:10}); y += 4.5; tx.objetivos.forEach(o => { y += t('• '+o, M, y, {w:A})+.8; }); y += 3;
  t('Material', M, y, {b:1, z:10}); y += 4.5; y += t(tx.material, M, y, {w:A})+3;
  let min = 0;
  for (const b of c.bloques){
    const e = E(b), D = serie(e, b.min, c.ori), a = acomodo(e, n, g.canchas), H = 40; salto(H+34);
    d.setFillColor(...PDFC.navy); d.rect(M, y, A, 7.5, 'F'); t(`${BLOQUES[b.b]}: ${e.nom}`, M+2.5, y+5.2, {b:1, z:10.5, col:[255,255,255]}); t(`${min}' a ${min+b.min}'`, M+A-2.5, y+5.2, {b:1, z:10, col:[255,255,255], al:'right'}); y += 10; min += b.min;
    d.addImage(await aImagen(pizarra(e)), 'JPEG', M, y, H/.62, H); const x = M+H/.62+5, w = A-H/.62-5; let q = y+3;
    q += t(e.desc, x, q, {w})+2; q += t('Acomodo: '+a.texto+'. '+a.aviso, x, q, {w})+2; e.claves.forEach(z => { q += t('• '+z, x, q, {w})+.6; }); if (b.v && e.vars[b.v-1]) q += t('Variante de hoy: '+e.vars[b.v-1], x, q+1, {w, b:1})+2; if (e.preg) q += t('Pregunta: '+e.preg, x, q+1, {w, col:PDFC.gris});
    y = Math.max(y+H, q)+3; const cel = [['Series', D.series], ['Repeticiones', D.reps], ['Trabajo', D.seguido ? D.w+' min' : tiempo(D.w)], ['Micropausa', tiempo(D.micro)], ['Macropausa', tiempo(D.macro)], ['Carga', cargaBloque(e, c)], ['Espacio', espacio(e, n, g, c.ori).texto], ['Total', b.min+' min']], cw = A/8;
    cel.forEach(([h, v], i) => { d.setFillColor(...PDFC.fondo); d.rect(M+i*cw, y, cw, 5, 'F'); d.setDrawColor(...PDFC.linea); d.rect(M+i*cw, y, cw, 12); t(h, M+i*cw+cw/2, y+3.5, {z:7, col:PDFC.gris, al:'center'}); d.setFontSize(7.5); const l = d.splitTextToSize(String(v), cw-1.5).slice(0, 2); d.setFont('helvetica','bold'); d.setTextColor(...PDFC.tinta); d.text(l, M+i*cw+cw/2, y+(l.length > 1 ? 7.8 : 9.3), {align:'center'}); }); y += 17;
  }
  salto(26); t('Notas del entrenador', M, y, {b:1, z:10}); y += 5; if (c.notas) y += t(c.notas, M, y, {w:A}); d.setDrawColor(...PDFC.linea); for (let i = 0; i < 3; i++) d.line(M, y+5+i*6, M+A, y+5+i*6);
  await guardaPDF(d, `Clase ${g.nombre} ${c.fecha}`);
}
/* Tono 1 a 4 de cada cuadro, entre la semana con menos y la semana con más de su propia fila */
function tono(vals, v){ const x = vals.filter(Boolean), lo = Math.min(...x), hi = Math.max(...x); return !v ? 0 : hi === lo ? 2 : 1+Math.min(3, Math.floor((v-lo)/(hi-lo)*4)); }
async function pdfMacro(g, p, F, tx){
  const d = await nuevoPDF('landscape'), W = 279, M = 9, L = 36, S = p.semanas, cw = (W-2*M-L)/S.length; let y = 0;
  const t = (s, x, yy, z = 7, b = 0, col = PDFC.tinta, al) => { d.setFont('helvetica', b ? 'bold' : 'normal'); d.setFontSize(z); d.setTextColor(...col); d.text(String(s), x, yy, {align:al}); }, bl = [255,255,255], cx = i => M+L+i*cw;
  d.setFillColor(...PDFC.navy); d.rect(0, 0, W, 20, 'F'); t(`Macrociclo ${g.nombre}`, M, 9.5, 17, 1, bl); t(tx, M, 15.5, 9.5, 0, [205,220,228]); y = 25;
  const banda = (nom, grupos, h, col) => { t(nom, M+1, y+h/2+1.2, 7, 1); let i = 0; for (const [s, n, per] of grupos){ d.setFillColor(...(col ? PDFC[PERIODOS[per].fam] : PDFC.fondo)); d.rect(cx(i)+.2, y, n*cw-.4, h-.5, 'F'); d.setFontSize(7); t(col && d.getTextWidth(s) > n*cw-1 ? PERIODOS[per].mini : s, cx(i)+n*cw/2, y+h/2+1.1, 7, 1, col ? bl : PDFC.tinta, 'center'); i += n; } y += h; };
  const junta = f => S.reduce((a, s) => { const v = f(s), u = a.at(-1); if (u && u[0] === v) u[1]++; else a.push([v, 1, s.per]); return a; }, []);
  banda('Mes', junta(s => aFecha(s.lunes).toLocaleDateString('es-MX', {month:'short'})), 6); banda('Periodo', junta(s => PERIODOS[s.per].corto), 7, 1); banda('Mesociclo', p.mesos.map(m => [String(m.n), m.semanas.length, m.per]), 6); banda('Semana', S.map(s => [String(s.i+1), 1, s.per]), 6);
  let gr = ''; for (const f of F){ const h = f.tipo === 'barra' ? 11.5 : 4.8; if (f.grupo !== gr){ gr = f.grupo; y += .5; d.setFillColor(...PDFC.navy); d.rect(M, y, W-2*M, 4.2, 'F'); t(gr, M+1.5, y+3, 7, 1, bl); y += 4.3; }
    t(f.nombre, M+1, y+h/2+1, 7); const mx = Math.max(...f.vals) || 1; d.setDrawColor(...PDFC.linea); d.line(M, y+h, W-M, y+h);
    f.vals.forEach((v, i) => { if (!v) return; const x = cx(i); if (f.tipo === 'barra'){ const a = v/mx*(h-4); d.setFillColor(91,139,165); d.rect(x+cw*.2, y+h-a, cw*.6, a, 'F'); t(Math.round(v*10)/10 >= 10 ? Math.round(v) : v, x+cw/2, y+h-a-.7, 5.5, 0, PDFC.tinta, 'center'); }
      else if (f.tipo === 'calor'){ const q = tono(f.vals, v)/4, m = c => Math.round(235-(235-c)*q); d.setFillColor(m(18), m(67), m(94)); d.rect(x+.4, y+.5, cw-.8, h-1, 'F'); }
      else if (f.tipo === 'partido' || f.tipo === 'eval'){ d.setFillColor(...(f.clave?.[i] ? PDFC.com : PDFC.navy)); d.circle(x+cw/2, y+h/2, f.clave?.[i] ? 1.7 : 1.1, 'F'); }
      else t(v, x+cw/2, y+h/2+1, 7, 1, PDFC.tinta, 'center'); }); y += h; }
  t('Cuadros más oscuros: más trabajo que en otras semanas de la misma fila. Círculo rojo: competencia principal.', M, y+5, 7, 0, PDFC.gris);
  await guardaPDF(d, `Macrociclo ${g.nombre}`);
}
