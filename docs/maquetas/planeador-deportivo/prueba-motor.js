/* node prueba-motor.js [nivel]   (por nivel, 1 a 3, se puede correr en paralelo) */
const M = require('./motor.js'), assert = require('assert'); let n = 0, clases = 0; const fallas = {};
for (const nivel of process.argv[2] ? [+process.argv[2]] : [1,2,3]) for (const edad of [8,12,15,30]) for (const dias of [[1],[1,3],[0,2,4],[0,1,2,3]]) for (const partido of [null,5,6]) for (const sem of [0,2,5,9,15,19,40]) for (const metodo of ['juego','mixto','tecnica']) for (const [dur, exigencia] of [[45,0],[60,1],[90,-1]]){
  const inicio = '2027-01-11', g = {id:'x',nivel,edad,dias,dur,metodo,alumnos:15,canchas:2,exigencia,partido,inicio,liga:M.mas(inicio, 21),meta:{nombre:'T',fecha:M.mas(inicio, sem*7+5)},torneos:[]}, P = M.plan(g); n++;
  assert.equal(P.semanas.length, P.total+2); assert(P.semanas[P.total-1].eventos.some(e => !e.liga));
  for (const c of P.clases){ clases++;
    assert(!P.partidos.includes(c.fecha), 'clase en día de partido');
    const ids = c.bloques.map(b => b.id); assert.equal(new Set(ids).size, ids.length, 'ejercicio repetido en la clase');
    assert.equal(c.dur, c.plan.dur, 'los minutos no suman'); assert(c.bloques.every(b => b.min >= 5 && b.min%5 === 0));
    assert(c.rpe <= M.topeRpe(g)); if (c.faltan === 1) assert(c.rpe <= 4, 'víspera pesada'); if (c.faltan === 2) assert.equal(c.ori, 'velocidad');
    assert(c.bloques.some(b => M.EJ[b.id].hab === c.hab), 'sin ejercicio de la habilidad '+c.enf+c.hab);
    for (const b of c.bloques){ const d = M.serie(M.EJ[b.id], b.min, c.ori), t = d.series*(d.reps*d.w+(d.reps-1)*d.micro)+(d.series-1)*d.macro; assert(t <= b.min+.01 && d.efectivo > 0, `${b.id} ${b.min} ${JSON.stringify(d)}`); M.espacio(M.EJ[b.id], 15, g, c.ori); }
    assert.equal(M.objetivos(c).filter(Boolean).length, 3); M.porque(g, P, c);
  }
  for (const f of M.filasMacro(g, P)) assert(f.vals.length === P.semanas.length && f.vals.every(Number.isFinite), f.nombre);
  M.revision(g, P).filter(r => !r.ok).forEach(r => { const k = r.t+' · '+(sem+1)+' sem · '+dias.length+' días'; fallas[k] = (fallas[k]||0)+1; });
}
for (const e of Object.values(M.EJ)) for (let k = 1; k <= 40; k++) for (const c of [1,2,4]){ const a = M.acomodo(e, k, c); assert.equal(a.grupos.reduce((x, y) => x+y, 0)+a.sobran, k); }
const v = M.PRUEBAS.find(p => p.id === 'vel'); assert.equal(M.cambio(v, 3.5, 3.3).estado, 'mejora'); assert.equal(M.cambio(v, 3.5, 3.45).estado, 'estable'); assert.equal(M.cambio(v, 3.3, 3.5).estado, 'baja');
console.log(n, 'planes,', clases, 'clases ·', Object.keys(M.EJ).length, 'ejercicios'); console.log(fallas);
