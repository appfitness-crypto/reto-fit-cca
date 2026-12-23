/* node prueba-motor.js [deporte]   (por deporte se pueden correr en paralelo) */
const M = require('./motor.js'), assert = require('assert'); let n = 0, minVar = 100, rep = 0, tot = 0;
for (const deporte of process.argv[2] ? [process.argv[2]] : Object.keys(M.DEPORTES)) for (const nivel of [1,2,3]) for (const edad of [8,12,15,30]) for (const dias of [[1],[0,2],[0,2,4],[0,1,2,3,4]]) for (const sem of [0,2,5,9,15,25,45]) for (const metodo of ['juego','mixto','tecnica']) for (const dur of [45,60,90]){
  const inicio = '2027-01-13', g = {id:'x',deporte,nivel,edad,dias,dur,metodo,alumnos:13,canchas:2,exigencia:1,inicio,meta:{nombre:'T',fecha:M.mas(inicio, sem*7+3)},torneos:[]};
  const P = M.plan(g); n++;
  assert.equal(P.semanas.length, P.total+2);
  assert(P.semanas[P.total-1].eventos.length, 'la última semana del plan contiene la competencia');
  assert.deepEqual(P.semanas.map(s=>s.i), P.semanas.map((_,i)=>i));
  for (const c of P.clases){
    assert(c.fecha >= inicio && c.fecha !== g.meta.fecha);
    const ids = c.bloques.map(b=>b.id);
    assert.equal(new Set(ids).size, ids.length, 'ejercicio repetido en la clase '+deporte+nivel+c.enf);
    assert(c.bloques.every(b => b.min >= 5 && b.min%5===0));
    assert.equal(c.dur, M.dosis(g,c.enf,P.semanas[c.semana].tipo).dur, 'los minutos no suman');
    assert(c.rpe <= M.topeRpe(g));
    assert(c.bloques.some(b=>M.EJ[b.id].hab===c.hab), 'sin ejercicio de la habilidad del día '+deporte+nivel+c.enf+c.hab);
    c.bloques.forEach(b => { M.series(M.EJ[b.id], b.min); });
  }
  if (sem===15 && dias.length===3){ minVar = Math.min(minVar, M.variedad(P, 40));
    P.clases.forEach((c,i)=>{ if(i){ const a=P.clases[i-1].bloques.map(b=>b.id); c.bloques.filter(b=>!['act','cal'].includes(b.b)).forEach(b=>{tot++; if(a.includes(b.id)) rep++;}); }}); }
  if (edad<=12) assert(!P.semanas.some(s=>s.tipo==='impacto'));
}
for (const e of Object.values(M.EJ)) for (let k=1;k<=40;k++) for (const c of [1,2,4]){ const a=M.acomodo(e,k,c); assert.equal(a.grupos.reduce((x,y)=>x+y,0)+a.sobran,k); M.materiales([e],k,c).forEach(m=>assert(m[1]>0, e.id+m)); }
console.log(n,'planes revisados ·',Object.keys(M.EJ).length,'ejercicios · variedad mínima',minVar+'% · repetidos de una clase a la siguiente',rep+'/'+tot);
