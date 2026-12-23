/* ═══ Revisión automática de la rutina y propuestas de bloque en grupo ═══
   Script clásico: comparte el ámbito global. Solo lo ve el staff.
   1) revisarRutina(s, rutina): compara cualquier rutina (nueva, editada o propuesta de bloque) con la lesión del socio,
      los topes y mínimos de volumen, su tiempo por sesión y lo que contestó su entrenador. Solo devuelve lo que NO se cumple.
   2) Propuestas en grupo: genera y aprueba los bloques de varios socios desde una sola lista. ═══ */

// → null si no aplica (rehabilitación, flexibilidad) · [] si todo está bien · [{n:'r'|'y', t}] r = seguridad, y = por revisar
function revisarRutina(s,rutina){
  rutina=rutina||(s&&s.rutina);
  if(!s || !rutina || MET_SIN_REHACER.includes(s.objetivo)) return null;
  const ctx=pqCtx(s), ent=typeof entRutina==='function'?entRutina(s.entrenadorId):null, ph=ent&&metActiva(ent.filosofia)?ent.filosofia:null;
  const dias=DIAS_ORDER.map(k=>rutina[k]).filter(d=>d&&comoArray(d.ejercicios).length); if(!dias.length) return null;
  const ejs=dias.flatMap(d=>d.ejercicios.filter(Boolean)), out=[], add=(n,t)=>out.push({n,t});
  const lista=a=>{ const u=[...new Set(a)]; return u.slice(0,3).join(', ')+(u.length>3?' y '+(u.length-3)+' más':''); };
  const mal=ejs.filter(e=>ejContraindicado(e,ctx)).map(e=>e.nm); if(mal.length) add('r','No conviene con su lesión: '+lista(mal));
  const iso=ejs.filter(e=>(kbBuscar(e.nm)||{}).iso && !/seg|min|\ds\b/i.test(e.reps||'')).map(e=>e.nm); if(iso.length) add('y','Va en segundos, no en repeticiones: '+lista(iso));
  if(s.modo==='casa' || s.disciplina || s.objetivo==='RENDIMIENTO DEPORTIVO') return out;   // en casa y en deporte el reparto de volumen es otro
  const nunca=ejs.filter(e=>(ctx.evitaNm||[]).some(x=>kbNorm(e.nm).includes(x))).map(e=>e.nm); if(nunca.length) add('y','Ejercicios que el entrenador no programa: '+lista(nunca));
  const T=topesVolumen(ctx), tot={}; VOL_GRUPOS.forEach(g=>tot[g]=0);
  ejs.forEach(e=>{ const g=grupoVol(e); if(g in tot) tot[g]+=parseInt(e.series)||0; });
  const cero=VOL_GRUPOS.filter(g=>!tot[g]); if(cero.length) add('y','Sin trabajo directo en la semana: '+cero.join(', '));
  const mas=VOL_GRUPOS.filter(g=>tot[g]>T.sem); if(mas.length) add('y','Pasa de '+T.sem+' series por semana: '+mas.map(g=>g+' ('+tot[g]+')').join(', '));
  const vm=String((ctx.volT||{})[ctx.nivel]||'').match(/\d{1,2}/g), cuidado=new Set(ctx.les.flatMap(l=>VOL_LES[l]||[]));
  if(vm && vm.length>1){ const m=VOL_GRUPOS.filter(g=>!['bíceps','tríceps','pantorrilla'].includes(g)&&tot[g]&&tot[g]<Math.min(+vm[0],T.sem)&&!cuidado.has(g)); if(m.length) add('y','No llega a las '+vm[0]+' series del entrenador: '+m.map(g=>g+' ('+tot[g]+')').join(', ')); }
  if(!ctx.les.some(l=>['rodilla','lumbar','cadera'].includes(l)) && tot.femoral && tot.femoral<FEM_MIN*tot['cuádriceps']) add('y','Poco femoral para su cuádriceps ('+tot.femoral+' y '+tot['cuádriceps']+' series)');
  const nm=d=>sc(DIAS_NAMES[DIAS_ORDER.find(k=>rutina[k]===d)]||'');
  if(ctx.maxEj){ const l=dias.filter(d=>ejTrabajo(d,ctx).length>ctx.maxEj); if(l.length) add('y','Más de '+ctx.maxEj+' ejercicios: '+l.map(nm).join(', ')); }
  if(ctx.durMax){ const l=dias.map(d=>[nm(d),minutosDia(d,s)]).filter(x=>x[1]>ctx.durMax*1.2); if(l.length) add('y','Pasa de '+ctx.durMax+' min: '+l.map(x=>x[0]+' ('+x[1]+')').join(', ')); }
  const cardio=dias.filter(d=>d.ejercicios.some(e=>esEjCardio(e)||esEjRondas(e))).length;
  if(ph){
    const ss=ph.sesion||{}, dur=parseInt(ss.duracion), corto=dur&&(!s.tiempoSesion||s.tiempoSesion>=dur)?dias.filter(d=>metDiaFuerza(d)&&minutosDia(d,s)<dur*.6):[];
    if(corto.length) add('y','Queda corta para los '+dur+' min del entrenador: '+corto.map(nm).join(', ')+'. Ya está en su volumen; puedes alargar descansos o sumar movilidad');
    const pat=ph.seleccion&&ph.seleccion.patrones, faltan=(Array.isArray(pat)?pat:Object.values(pat||{})).filter(id=>MET_PATRONES[id]&&!ejs.some(e=>MET_PATRONES[id].rx.test(kbNorm(e.nm))));
    if(faltan.length) add('y','Falta un movimiento que pide el entrenador: '+faltan.map(id=>REV_PATRON[id]||id).join(', '));
    const fr=parseInt(ph.structure&&ph.structure.frecuencia)||0;
    if(fr>1){ const veces=g=>dias.filter(d=>d.ejercicios.some(e=>grupoVol(e)===g)).length, l=['pecho','espalda','cuádriceps','femoral','glúteo','hombro'].filter(g=>tot[g]&&!cuidado.has(g)&&veces(g)<fr); if(l.length) add('y','El entrenador pide '+fr+' veces por semana y no se logra con sus días: '+l.join(', ')); }
    if(ss.seguidos==='nunca'){ const j=DIAS_ORDER.slice(0,6).filter((k,i)=>{ const G=x=>new Set(comoArray(rutina[x]&&rutina[x].ejercicios).map(grupoVol).filter(g=>['pecho','espalda','cuádriceps','femoral','glúteo'].includes(g))), a=G(k), b=G(DIAS_ORDER[i+1]); return [...a].some(g=>b.has(g)); }); if(j.length) add('y','Repite músculo en días seguidos y el entrenador no lo quiere: después del '+j.map(k=>DIAS_NAMES[k].toLowerCase()).join(', ')); }
    if(ss.cardio==='dias' && !dias.some(d=>/cardio/i.test(d.tipo||''))) add('y','El entrenador pide días propios de cardio, pero con '+dias.length+' días de gym '+(cardio?'va al final de la sesión':'no hay cardio'));
    if(ss.core==='diario' && dias.some(d=>metDiaFuerza(d)&&!d.ejercicios.some(metEsCore))) add('y','El entrenador pide core en cada sesión y falta en alguna');
  }
  if(ctx.objetivo==='PERDER PESO' && !cardio) add('y','Su meta es bajar grasa y la semana no trae cardio');
  return out;
}
const REV_PATRON={sentadilla:'sentadilla',bisagra:'bisagra de cadera',unilateral:'pierna a una pierna',empujeH:'empuje horizontal',empujeV:'empuje vertical',jalonH:'remo',jalonV:'jalón',cargar:'acarreo',antirrotacion:'antirrotación',rotacion:'rotación'};
function revisionHTML(s,rutina,propuesta){
  let r=null; try{ r=revisarRutina(s,rutina); }catch(e){ console.warn('revisión',e); }
  if(!r) return '';
  if(!r.length) return `<div class="rv ok">${ico('check')}<span>Revisión automática: respeta su lesión, el volumen y el método.</span></div>`;
  const mal=r.some(x=>x.n==='r');
  return `<details class="rv${mal?' mal':''}"${mal||propuesta?' open':''}><summary>Revisión automática: ${r.length} ${r.length===1?'punto':'puntos'} por revisar</summary>
    <ul>${r.map(x=>`<li class="${x.n}">${esc(x.t)}</li>`).join('')}</ul>
    ${mal&&!propuesta&&s.modo!=='casa'?`<button type="button" class="sd-b p" onclick="ofrecerCuidarLesion(getSocio('${esc(s.code)}'))">Cambiar por opciones seguras</button>`:''}</details>`;
}

// ── Propuestas de bloque en grupo ──
let GP={sel:null, sem:0, ocupado:false};
function gpLista(){ return staffGetSocios().filter(s=>!s._lite && s.rutina && pqNecesitaAccion(s)).sort((a,b)=>String(a.nombre||'').localeCompare(String(b.nombre||''),'es')); }
function gpAbrir(){
  if(typeof idxCargarTodos==='function' && typeof fbListo!=='undefined' && fbListo && !idxTodosCargados){ idxCargarTodos().then(()=>{ if(idxTodosCargados) gpAbrir(); }); return; }
  // Marcados al abrir: quien ya contestó su evaluación o ya tiene propuesta sin alerta de lesión
  GP={sel:new Set(gpLista().filter(s=>!staffDirty.has(s.code)&&(pqEstado(s)==='respondido'||(pqEstado(s)==='propuesta'&&!gpAlerta(s)))).map(s=>s.code)), sem:0, ocupado:false};
  let m=document.getElementById('modal-gp');
  if(!m){ m=document.createElement('div'); m.className='modal'; m.id='modal-gp'; m.onclick=e=>{ if(e.target===m) gpCerrar(); }; document.body.appendChild(m); }
  gpPintar(); m.classList.add('open');
}
function gpCerrar(){ const m=document.getElementById('modal-gp'); if(m) m.classList.remove('open'); }
function gpAlerta(s){ const p=s.progresion&&s.progresion.propuesta; if(!p) return false; try{ return (revisarRutina(s,p.rutina)||[]).some(x=>x.n==='r'); }catch(e){ return true; } }
function gpMarca(code,on){ if(on) GP.sel.add(code); else GP.sel.delete(code); gpPintar(); }
function gpPintar(){
  const m=document.getElementById('modal-gp'); if(!m) return;
  const L=gpLista(), prop=L.filter(s=>pqEstado(s)==='propuesta'&&s.progresion.propuesta), sin=L.filter(s=>!prop.includes(s));
  const elegidos=l=>l.filter(s=>GP.sel.has(s.code)&&!staffDirty.has(s.code)), nG=elegidos(sin).length, nA=elegidos(prop).length;
  const nEv=elegidos(sin).filter(s=>pqEstado(s)!=='respondido').length;
  const fila=(s,txt,extra)=>{ const d=staffDirty.has(s.code); return `<div class="gp-f"><label><input type="checkbox" ${GP.sel.has(s.code)&&!d?'checked':''} ${d?'disabled':''} onchange="gpMarca('${esc(s.code)}',this.checked)"><span><b>${esc(tc(s.nombre||''))}</b><small>${d?'Tiene cambios sin guardar en su rutina':txt}</small></span></label>${extra||''}</div>`; };
  const abiertos=new Set([...m.querySelectorAll('details[open]')].map(x=>x.dataset.c)), caja=m.querySelector('.mbox'), st=caja?caja.scrollTop:0;
  m.innerHTML=`<div class="mbox gp" role="dialog" aria-modal="true" aria-labelledby="gp-t">
    <div class="m-title" id="gp-t">Bloques por preparar</div>
    ${!L.length?'<p class="gp-p">Ningún socio necesita bloque nuevo por ahora.</p>':''}
    ${sin.length?`<h3>1. Generar propuestas</h3><p class="gp-p">El socio no ve nada hasta que apruebes.</p>
      ${sin.map(s=>fila(s,pqEstado(s)==='respondido'?'Contestó su evaluación':'Sin evaluación: usaría solo sus registros')).join('')}
      <button type="button" class="sd-pri" ${nG?'':'disabled'} onclick="gpGenerar()">Generar ${nG||''} ${nG===1?'propuesta':'propuestas'}</button>
      ${nEv?`<button type="button" class="sd-b" onclick="gpEvaluar()">Mejor enviar evaluación a ${nEv}</button>`:''}`:''}
    ${prop.length?`<h3>${sin.length?'2. ':''}Revisar y aprobar</h3>
      ${prop.map(s=>{ const p=s.progresion.propuesta, n=(p.cambios||[]).length;
        return fila(s,`Bloque ${esc(p.deBloque+1)}: ${n} ${n===1?'ajuste':'ajustes'}, ${esc(((PQ_ESTRATEGIAS[p.estrategia]||{}).nm||'').toLowerCase())}`,
          `${revisionHTML(s,p.rutina,true)}<details class="gp-d" data-c="${esc(s.code)}"${abiertos.has(s.code)?' open':''}><summary>Ver cambios</summary>${(p.cambios||[]).map(c=>`<div class="gp-c"><b>${c.antes.nm!==c.despues.nm?esc(c.antes.nm)+' → ':''}${esc(c.despues.nm)}</b><small>${esc(c.motivo)}</small></div>`).join('')||'<p class="gp-p">Mantiene la misma rutina.</p>'}</details>`); }).join('')}
      <label class="gp-s">Duración<select class="sf-in" onchange="GP.sem=+this.value"><option value="0">La de cada socio</option>${[3,4,5,6].map(n=>`<option value="${n}" ${GP.sem===n?'selected':''}>${n} semanas</option>`).join('')}</select></label>
      <button type="button" class="sd-pri" ${nA?'':'disabled'} onclick="gpAprobar()">Aprobar ${nA||''} ${nA===1?'bloque':'bloques'}</button>`:''}
    <button type="button" class="sd-b" onclick="gpCerrar()">Cerrar</button></div>`;
  m.querySelector('.mbox').scrollTop=st;
}
function gpElegidos(f){ return gpLista().filter(s=>GP.sel.has(s.code)&&!staffDirty.has(s.code)&&f(s)); }
function gpTrasCambio(){
  staffRenderList(); const a=staffActivoId&&getSocio(staffActivoId); if(a && !staffDirty.has(a.code)) staffRenderContent(a);
  gpPintar();
}
function gpGenerar(){
  if(GP.ocupado) return; GP.ocupado=true;
  let ok=0; const mal=[];
  gpElegidos(s=>pqEstado(s)!=='propuesta').forEach(s=>{
    try{ pqGenerarDatos(s); ok++; if(gpAlerta(s)) GP.sel.delete(s.code); }
    catch(e){ console.warn('propuesta',e); mal.push(tc(s.nombre||'')); }
  });
  GP.ocupado=false; gpTrasCambio();
  showToast(ok+(ok===1?' propuesta lista':' propuestas listas')+'. Revísalas antes de aprobar'+(mal.length?'. No se pudo con: '+mal.join(', '):''));
}
function gpEvaluar(){
  const l=gpElegidos(s=>!['propuesta','respondido'].includes(pqEstado(s)));
  l.forEach(s=>{ pqEnviarDatos(s); GP.sel.delete(s.code); });
  gpTrasCambio(); showToast('Evaluación enviada a '+l.length+(l.length===1?' socio':' socios'));
}
function gpAprobar(){
  const l=gpElegidos(s=>pqEstado(s)==='propuesta'&&s.progresion.propuesta); if(!l.length) return;
  const riesgo=l.filter(gpAlerta).length;
  uiConfirm('¿Activar el bloque nuevo de '+l.length+(l.length===1?' socio':' socios')+'?\nSu rutina actual pasa al historial y verán la nueva al instante.'+(riesgo?'\nOJO: '+riesgo+(riesgo===1?' tiene':' tienen')+' ejercicios que no convienen con su lesión.':''),()=>{
    l.forEach(s=>{ pqAprobarDatos(s,GP.sem||Math.max(3,Math.min(8,pqBloque(s).semanas||4))); GP.sel.delete(s.code); });
    gpTrasCambio(); showToast(l.length+(l.length===1?' bloque activado':' bloques activados'));
  },{label:'Activar'});
}
// Botón en la lista de socios cuando el filtro es "Progresión"
if(typeof staffRenderList==='function'){
  const _srl=staffRenderList;
  window.staffRenderList=staffRenderList=function(){
    const r=_srl.apply(this,arguments);
    try{
      const c=document.getElementById('staff-socio-list'); let b=document.getElementById('gp-btn');
      const n=staffFilterVal==='progresion'?staffGetSocios().filter(pqNecesitaAccion).length:0;
      if(!b && c && n){ b=document.createElement('button'); b.type='button'; b.id='gp-btn'; b.className='sd-b p gp-btn'; b.onclick=gpAbrir; c.parentElement.insertBefore(b,c); }
      if(b){ b.hidden=!n; b.textContent='Preparar bloques en grupo ('+n+')'; }
    }catch(e){ console.warn('gp',e); }
    return r;
  };
}
