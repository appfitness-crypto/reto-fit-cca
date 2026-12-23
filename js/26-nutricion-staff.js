/* ═══ nutricion staff ═══
   Fitness System Pro · módulo cargado por index.html en orden (script clásico: comparte el ámbito global).
   No cambia la lógica: es el mismo código que antes vivía dentro de index.html. ═══ */
// ═════════════════════════════════════════
// NUTRICIÓN — nutriólogo asignado, ajuste de requerimientos y menú
// ═════════════════════════════════════════
function entFunciones(e){ const f=e&&e.funciones; return (Array.isArray(f)&&f.length)?f:['entrenamiento']; }
function entHace(e,f){ return !!e && entFunciones(e).includes(f); }
function entTipoLabel(e){
  if(!e) return '';
  if(e.rol==='coordinador') return 'Director';
  const f=entFunciones(e), ent=f.includes('entrenamiento'), nut=f.includes('nutricion');
  return ent&&nut?'Entrenador · Nutrición':nut?'Nutriólogo':'Entrenador';
}
function staffNutricionistas(){ return Object.values(DB.entrenadores||{}).filter(e=>e && e.rol!=='coordinador' && entHace(e,'nutricion')); }
function nutPuedeEditar(s){
  if(staffRol==='coordinador') return true;
  if(!staffActivoEntId) return false;
  if(s.nutriologoId===staffActivoEntId) return true;
  const propio=DB.entrenadores[staffActivoEntId];
  return s.entrenadorId===staffActivoEntId && entHace(propio,'nutricion');
}
function bloqueAsignacionStaff(s){
  if(staffRol!=='coordinador') return '';
  const activosDe = id => (typeof sociosParaStaff==='function'?sociosParaStaff():Object.values(DB.socios||{})).filter(x=>x&&x.entrenadorId===id&&x.status==='activo').length;
  const ents=Object.values(DB.entrenadores||{}).filter(e=>e&&e.rol!=='coordinador'&&entHace(e,'entrenamiento'));
  const entPropio=s.entrenadorId?DB.entrenadores[s.entrenadorId]:null;
  const entPropioNut=entPropio&&entHace(entPropio,'nutricion');
  return `<div class="sd-sec">Asignación de staff <small>Decisión interna — el socio no la ve</small></div>
    <div class="sd-body">
      <div class="f-row">
        <div class="f-grp"><label class="f-lbl">Entrenador</label>
          <select class="ti" onchange="entAsignar('${esc(s.code)}',this.value)">
            <option value="">Sin asignar</option>
            ${ents.map(e=>`<option value="${esc(e.id)}" ${s.entrenadorId===e.id?'selected':''}>${esc(e.nombre)} · ${activosDe(e.id)} activo${activosDe(e.id)===1?'':'s'}</option>`).join('')}
          </select>
        </div>
        <div class="f-grp"><label class="f-lbl">Nutriólogo</label>
          <select class="ti" onchange="nutAsignar('${esc(s.code)}',this.value)">
            <option value="">${entPropioNut?'Su entrenador ('+esc(entPropio.nombre)+')':'Sin asignar'}</option>
            ${staffNutricionistas().filter(e=>e.id!==s.entrenadorId).map(e=>`<option value="${esc(e.id)}" ${s.nutriologoId===e.id?'selected':''}>${esc(e.nombre)}${entHace(e,'entrenamiento')?' (también entrena)':''}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="f-nota">Mover a un socio de entrenador solo cambia quién ve y edita su ficha — su rutina, historial y datos se quedan igual.</div>
    </div>`;
}
function entAsignar(code,entId){
  if(staffRol!=='coordinador') return;
  const s=getSocio(code); if(!s) return;
  if(entId && DB.entrenadores[entId]){ s.entrenadorId=entId; s.asignado=DB.entrenadores[entId].nombre; }
  else { s.entrenadorId=''; s.asignado='Sin asignar'; }
  pqGuardarStaff(s,['entrenadorId','asignado']);
  staffRenderList(); staffRenderContent(s);
  showToast(s.entrenadorId?'🏋️ Reasignado a '+s.asignado:'🏋️ Entrenador: sin asignar');
}
const nutBorrador={};   // código → requerimientos que se están ajustando en la ficha (aún sin guardar)
// Los tres pasos del cálculo, por separado: basal → gasto total → ajuste por objetivo
function nutDesgloseHTML(b,nut,obj){
  const f=n=>Number(n).toLocaleString('es-MX'), sig=b.ajustePct>0?'+':'';
  const cambio=obj && b.objetivoAplicado && b.objetivoAplicado!==obj;
  const md=b.med, sg=x=>(x>0?'+':'')+x;
  const medLi=md?`<li><span>0 · Mediciones oficiales</span><b>${b.grasaPct!=null?b.grasaPct+' %':'—'}</b><small>Medición ${esc((OFI_TOMAS[md.toma]||'').toLowerCase())}${md.fecha?' del '+esc(fmtFecha(md.fecha)):''}: peso ${md.peso} kg${b.grasaPct!=null?' · grasa '+b.grasaPct+' % ('+esc(b.grasaFuente||'')+')':''}${md.sumaPl?' · pliegues '+md.sumaPl+' mm':''}${md.mme?' · MME '+md.mme+' kg':''}${md.visc?' · visceral '+md.visc:''}${md.rcc?' · cintura-cadera '+md.rcc:''}${md.somato?' · '+esc((OFI_SOMATO[md.somato]||'').toLowerCase()):''}${md.prog?'. Desde la '+esc((OFI_TOMAS[md.prog.desde]||'').toLowerCase())+': '+[md.prog.dMme!=null?'músculo '+sg(md.prog.dMme)+' kg':'', md.prog.dMg!=null?'grasa '+sg(md.prog.dMg)+' kg':''].filter(Boolean).join(', '):''}${md.riesgo.length?'. <b>Riesgo:</b> '+esc(md.riesgo.join(', ')):''}.</small></li>`
    :`<li><span>0 · Mediciones oficiales</span><b>—</b><small>Sin medición todavía: el cálculo usa la ficha${b.grasaPct!=null?' ('+esc(b.grasaFuente||'')+')':''}. Con InBody o pliegues se afina.</small></li>`;
  return `<ol class="nt-pasos">
    ${medLi}
    <li><span>1 · Metabolismo basal</span><b>${f(b.bmr)} kcal</b><small>${esc(b.bmrMetodo||'')}</small></li>
    <li><span>2 · Gasto total</span><b>${f(b.tdee)} kcal</b><small>${f(b.bmr)} × ${b.factor} (${esc(b.factorTxt||'')}) · rango ${f(b.tdeeRango[0])}–${f(b.tdeeRango[1])}</small></li>
    ${b.recal?`<li><span>2b · Recalibrado con su peso</span><b>${b.recal.corr>0?'+':''}${f(b.recal.corr)} kcal</b><small>Estimado ${f(b.tdeeEst)} → ${f(b.tdee)}. En ${b.recal.semanas} semanas (${b.recal.pesajes} pesajes) su peso cambió ${b.recal.pendiente>0?'+':''}${b.recal.pendiente} kg/sem; con su plan se esperaba ${b.recal.esperado>0?'+':''}${b.recal.esperado}. Supone que comió lo de su plan; se corrige la mitad de la diferencia y máximo 15 %.</small></li>`:`<li><span>2b · Recalibración con su peso</span><b>—</b><small>Se activa con 3 pesajes o más en 2 semanas o más (los suyos o los del InBody).</small></li>`}
    <li><span>3 · Ajuste por objetivo</span><b>${sig}${b.ajustePct} %</b><small>${esc(b.ajusteTxt||'')}${cambio?' · Su objetivo es aumento muscular, pero con su '+(b.med&&b.med.riesgo.length?esc(b.med.riesgo.join(' y ')):'% de grasa'+(b.grasaFuente?' ('+esc(b.grasaFuente)+')':''))+' se aplica recomposición (sin superávit).':''}</small></li>
    <li class="tot"><span>Meta automática</span><b>${f(b.kcal)} kcal</b><small>${f(b.tdee)} ${b.ajustePct<0?'−':'+'} ${Math.abs(b.ajustePct)} % · proteína ${b.protKg} g/kg sobre ${b.pesoRef} kg</small></li>
  </ol>
  ${nut.manual?`<p class="nt-aviso">${nut.adaptado?'El ajuste del staff se adaptó solo al nuevo peso o frecuencia (se escala con el gasto total). ':''}Lo que ve el socio es el ajuste del staff: ${f(nut.kcal)} kcal.</p>`:''}
  ${nut.overrideViejo?'<p class="nt-aviso">Cambió su objetivo: el ajuste anterior del staff ya no aplica y ve el cálculo automático. Ajústalo de nuevo si hace falta.</p>':''}`;
}
function bloqueNutricionStaff(s){
  const nut=nutricionFinal(s), base=calcNutricion(s), c=esc(s.code);
  const nutriEnt=s.nutriologoId?DB.entrenadores[s.nutriologoId]:null;
  const entPropio=s.entrenadorId?DB.entrenadores[s.entrenadorId]:null;
  const entPropioNut=entPropio&&entHace(entPropio,'nutricion');
  const asignadoTxt = nutriEnt?esc(nutriEnt.nombre):entPropioNut?esc(entPropio.nombre)+' (su entrenador)':'Sin nutriólogo asignado';
  const menu=comoArray(s.nutricion&&s.nutricion.menu);
  const puede=nutPuedeEditar(s);
  const D=puede&&nutBorrador[s.code], v=D||{kcal:nut.kcal,prot:nut.prot,carbs:nut.carbs,grasas:nut.grasas,agua:nut.agua};
  const kMac=v.prot*4+v.carbs*4+v.grasas*9, pc=x=>kMac?Math.round(x/kMac*100):0;
  const pP=pc(v.prot*4), pC=pc(v.carbs*4), pG=Math.max(0,100-pP-pC);
  const cuadra=Math.abs(kMac-v.kcal)<=v.kcal*0.05, cSug=Math.max(0,Math.round((v.kcal-v.prot*4-v.grasas*9)/4));
  const step=(f,val,d,lb,w)=>`<div class="nt-step"><button type="button" onclick="nutPaso('${c}','${f}',${-d})" aria-label="Menos ${lb}">−</button><input inputmode="decimal" value="${val}" aria-label="${lb}" style="width:${w||58}px" onchange="nutValor('${c}','${f}',this.value)"><button type="button" onclick="nutPaso('${c}','${f}',${d})" aria-label="Más ${lb}">+</button></div>`;
  const mac=(f,lb,val,p,cls)=>`<div class="nt-mac"><span class="k"><i class="${cls}"></i>${lb}</span>${D?step(f,val,5,lb+' en gramos'):`<b>${val} g</b>`}<small>${p}% de las kcal</small></div>`;
  const fuente=nut.manual?'Ajustado por '+esc(s.nutricion.por||'staff')+(s.nutricion.fecha?', '+esc(fmtFecha(s.nutricion.fecha)):''):'Cálculo automático';
  return `<div class="fx-grid">
    <section class="fx-sec"><h3>Requerimientos <small>${asignadoTxt}</small></h3><div class="fx-panel">
      <div class="nt-kcal">${D?step('kcal',v.kcal,50,'Calorías',76):`<b>${Number(v.kcal).toLocaleString('es-MX')}</b>`}<span>kcal al día</span><em>${D?'Ajustando':fuente}</em></div>
      <div class="nt-split" aria-hidden="true"><i class="m-p" style="flex:${pP}"></i><i class="m-c" style="flex:${pC}"></i><i class="m-g" style="flex:${pG}"></i></div>
      <div class="nt-macs">${mac('prot','Proteína',v.prot,pP,'m-p')}${mac('carbs','Carbohidratos',v.carbs,pC,'m-c')}${mac('grasas','Grasas',v.grasas,pG,'m-g')}</div>
      ${D?`<div class="nt-chk ${cuadra?'ok':'bad'}">${ico(cuadra?'check':'warn')}<span>${cuadra?'Los macros suman '+kMac.toLocaleString('es-MX')+' kcal y cuadran con el total.':'Los macros suman '+kMac.toLocaleString('es-MX')+' kcal y el total es '+Number(v.kcal).toLocaleString('es-MX')+'. Con '+cSug+' g de carbohidratos cuadra. <button type="button" class="fx-lnk" onclick="nutValor(\''+c+'\',\'carbs\','+cSug+')">Usar '+cSug+' g</button>'}</span></div>`:''}
      <div class="fx-rows"><div><span>Agua</span><b>${D?step('agua',v.agua,0.25,'Litros de agua'):esc(v.agua)+' L al día'}</b></div>
</div>
      ${nutDesgloseHTML(base,nut,s.objetivo)}
      ${puede?`<div class="fx-acts" style="margin-top:12px">${D?`<button type="button" class="sd-b p" onclick="nutGuardarFicha('${c}')" ${cuadra?'':'disabled'}>Guardar requerimientos</button><button type="button" class="sd-b" onclick="nutCancelarFicha('${c}')">Cancelar</button>`
        :`<button type="button" class="sd-b p" onclick="nutEditarFicha('${c}')">Ajustar requerimientos</button>${nut.manual?`<button type="button" class="sd-b" onclick="nutRestablecer('${c}')">Volver al cálculo automático</button>`:''}`}</div>`:''}
    </div></section>
    ${maResumenStaffHTML(s)}
    ${(nut.manual&&s.nutricion.nota)?`<section class="fx-sec"><h3>Indicaciones para el socio</h3><div class="fx-panel"><p class="fx-vacio" style="color:var(--tx)">${esc(s.nutricion.nota)}</p></div></section>`:''}
  </div>`;
}
function nutEditarFicha(code){ const s=getSocio(code); if(!s||!nutPuedeEditar(s)) return; const n=nutricionFinal(s); nutBorrador[code]={kcal:n.kcal,prot:n.prot,carbs:n.carbs,grasas:n.grasas,agua:n.agua}; nutRepintar(code); }
function nutCancelarFicha(code){ delete nutBorrador[code]; nutRepintar(code); }
function nutRepintar(code){ const s=getSocio(code), p=document.getElementById('sdp-nutricion'); if(s&&p) p.innerHTML=bloqueNutricionStaff(s); }
function nutPaso(code,f,d){ const D=nutBorrador[code]; if(!D) return; D[f]=Math.max(0,Math.round((+D[f]+d)*100)/100); nutRepintar(code); }
function nutValor(code,f,v){ const D=nutBorrador[code]; if(!D) return; const n=parseFloat(String(v).replace(',','.')); if(!isNaN(n)) D[f]=Math.max(0,n); nutRepintar(code); }
function nutGuardarFicha(code){
  const s=getSocio(code), D=nutBorrador[code]; if(!s||!D||!nutPuedeEditar(s)) return;
  const kcal=Math.round(D.kcal), prot=Math.round(D.prot), carbs=Math.round(D.carbs), grasas=Math.round(D.grasas), agua=+D.agua;
  if(!(kcal>=800&&kcal<=6000)){ showToast('Revisa las calorías (800 a 6000)'); return; }
  if(Math.abs(prot*4+carbs*4+grasas*9-kcal)>kcal*0.05){ showToast('Los macros no cuadran con las calorías'); return; }
  const o=s.nutricion||{};
  const b=calcNutricion(s);
  // Contra qué se hizo el ajuste: si cambia el objetivo vuelve al automático; si cambia el peso o el gasto, se escala solo
  s.nutricion={ override:true, kcal,prot,carbs,grasas, agua:agua||b.agua, nota:o.nota||'', menu:comoArray(o.menu), por:pqStaffNombre(), fecha:fechaISO(new Date()),
    baseObj:s.objetivo||'', baseTdee:b.tdee, basePeso:b.pesoBase };
  if(o.plan) s.nutricion.plan=o.plan;
  pqGuardarStaff(s,['nutricion']); delete nutBorrador[code];
  staffRenderList(); nutRepintar(code);
  showToast('Nutrición actualizada. El socio la ve al instante');
}
function nutAsignar(code,nutId){
  if(staffRol!=='coordinador') return;
  const s=getSocio(code); if(!s) return;
  if(nutId && DB.entrenadores[nutId]){ s.nutriologoId=nutId; s.nutriologo=DB.entrenadores[nutId].nombre; }
  else { s.nutriologoId=''; s.nutriologo=''; }
  pqGuardarStaff(s,['nutriologoId','nutriologo']);
  staffRenderList(); staffRenderContent(s);
  showToast(s.nutriologo?'🥗 Nutrición asignada a '+s.nutriologo:'🥗 Nutrición: sin nutriólogo dedicado');
}
let nutMenuTemp=[];
function nutAbrir(code){
  const s=getSocio(code); if(!s||!nutPuedeEditar(s)){ showToast('No tienes permiso para editar la nutrición de este socio'); return; }
  const base=calcNutricion(s), o=s.nutricion||{};
  document.getElementById('nut-code').value=code;
  document.getElementById('nut-titulo').textContent='Nutrición · '+tc(s.nombre);
  document.getElementById('nut-kcal').value=o.override?o.kcal:base.kcal;
  document.getElementById('nut-prot').value=o.override?o.prot:base.prot;
  document.getElementById('nut-carbs').value=o.override?o.carbs:base.carbs;
  document.getElementById('nut-grasas').value=o.override?o.grasas:base.grasas;
  document.getElementById('nut-agua').value=o.override?o.agua:base.agua;
  document.getElementById('nut-nota').value=o.nota||'';
  nutMenuTemp=comoArray(o.menu).map(m=>({nombre:m.nombre||'',detalle:m.detalle||''}));
  nutRenderMenu();
  document.getElementById('modal-nutricion').classList.add('open');
}
function nutCerrar(){ document.getElementById('modal-nutricion').classList.remove('open'); }
function nutRenderMenu(){
  document.getElementById('nut-menu-list').innerHTML = nutMenuTemp.length ? nutMenuTemp.map((m,i)=>`
    <div class="nut-comida">
      <button type="button" class="nut-del" onclick="nutQuitarComida(${i})" aria-label="Quitar">✕</button>
      <input type="text" class="ti" style="min-height:44px;padding:0 14px;margin-bottom:6px" value="${esc(m.nombre)}" placeholder="Ej. Desayuno · 8:00 am" oninput="nutMenuTemp[${i}].nombre=this.value">
      <textarea class="ti" rows="2" placeholder="Ej. 3 claras + 1 huevo, avena con fruta, café solo" oninput="nutMenuTemp[${i}].detalle=this.value">${esc(m.detalle)}</textarea>
    </div>`).join('') : '<div class="q-sub" style="margin-bottom:10px">Aún no agregas comidas — es opcional, puedes dejar solo los requerimientos.</div>';
}
function nutAgregarComida(){ nutMenuTemp.push({nombre:'',detalle:''}); nutRenderMenu(); }
function nutQuitarComida(i){ nutMenuTemp.splice(i,1); nutRenderMenu(); }
function nutGuardar(){
  const code=document.getElementById('nut-code').value; const s=getSocio(code); if(!s||!nutPuedeEditar(s)) return;
  const v=id=>document.getElementById(id).value;
  const kcal=parseInt(v('nut-kcal')), prot=parseInt(v('nut-prot')), carbs=parseInt(v('nut-carbs')), grasas=parseInt(v('nut-grasas')), agua=parseFloat(v('nut-agua'));
  if(!(kcal>=800&&kcal<=6000)){ showToast('Revisa las calorías (800 a 6000)'); return; }
  if(!(prot>=0&&carbs>=0&&grasas>=0)){ showToast('Revisa los gramos de macros'); return; }
  const kMacros=prot*4+carbs*4+grasas*9;
  if(Math.abs(kMacros-kcal)>kcal*0.05){
    const cSug=Math.max(0,Math.round((kcal-prot*4-grasas*9)/4));
    showToast('Los macros suman '+kMacros+' kcal y escribiste '+kcal+'. Para que cuadren, los carbohidratos serían '+cSug+' g.');
    return;
  }
  const menu=nutMenuTemp.filter(m=>m.nombre.trim()||m.detalle.trim()).map(m=>({nombre:limpiarTexto(m.nombre),detalle:limpiarTexto(m.detalle)}));
  const plan=s.nutricion&&s.nutricion.plan;
  s.nutricion={ override:true, kcal,prot,carbs,grasas, agua: agua||calcNutricion(s).agua, nota:limpiarTexto(v('nut-nota')), menu, por:pqStaffNombre(), fecha:fechaISO(new Date()) };
  if(plan) s.nutricion.plan=plan;
  pqGuardarStaff(s,['nutricion']);
  nutCerrar(); staffRenderList(); staffRenderContent(s);
  showToast('🥗 Nutrición actualizada — el socio la verá al instante');
}
function nutRestablecer(code){
  const s=getSocio(code); if(!s||!nutPuedeEditar(s)) return;
  const plan=s.nutricion&&s.nutricion.plan;
  uiConfirm(plan?'¿Restablecer los requerimientos al cálculo automático? El menú que armaste se queda.':'¿Restablecer al cálculo automático? Se perderá el ajuste y el menú personalizado.',()=>{
    if(plan) s.nutricion={override:false, plan}; else delete s.nutricion;
    pqGuardarStaff(s,['nutricion']);
    staffRenderList(); staffRenderContent(s);
    showToast('↺ Nutrición restablecida al cálculo automático');
  },{label:'Restablecer',danger:true});
}

// Lista de socios filtrada por un entrenador (desde su tarjeta)
function entVerSocios(id){ staffEntVal=id; if(typeof staffVolverLista==='function') staffVolverLista(); staffRenderList(); }
// Con qué entra el entrenador (lo ve solo el director para decírselo)
function entAccesoHTML(t){
  const acc=t.acceso||'';
  const txt=acc?(acc.includes('@')?'Entra con el correo <b>'+esc(acc)+'</b>':'Entra con el usuario <b>'+esc(acc)+'</b>')
    :(t.uid?'Entra con el usuario que le diste al darlo de alta':'Aún no tiene acceso: ponle contraseña en Editar');
  return `<div class="ent-acc">🔑 ${txt} · en la portada, “Soy entrenador del reto”</div>`;
}
function abrirEntrenadores(){
  if(staffRol!=='coordinador'){ showToast('Solo el director puede ver esta sección'); return; }
  staffActivoId=null; staffRenderList();
  const lista=Object.values(DB.entrenadores||{}).filter(e=>e && e.rol!=='coordinador')
    .sort((a,b)=>(a.nombre||'').localeCompare(b.nombre||''));
  const coords=Object.values(DB.entrenadores||{}).filter(e=>e && e.rol==='coordinador');
  const tarjeta=(t,esCoord)=>{
    const socios=esCoord?[]:sociosDeEntrenador(t.id);
    const activos=socios.filter(s=>s.status==='activo').length, pend=socios.filter(s=>s.status==='pendiente').length;
    const tieneFilo=filoLlena(t), frase=t.filosofia&&t.filosofia.tagline&&String(t.filosofia.tagline).trim();
    return `<div style="border:1px solid var(--b);border-radius:12px;padding:16px;background:var(--gl);display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:10px">
      <div style="flex:0 0 auto">${t.foto||!tieneFilo?(typeof entAvatarHTML==='function'?entAvatarHTML(t,'ent-av ent-av-l'):''):svgRadarFilosofia(t.filosofia,54)}</div>
      <div style="flex:1;min-width:220px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <div style="font-family:var(--fd);font-size:var(--fs-xl)">${esc(t.nombre)}</div>
          <span style="font-size:var(--fs-2xs);letter-spacing:.02em;color:var(--mu);font-family:var(--fb);border:1px solid var(--b);border-radius:10px;padding:2px 7px">${esc(entTipoLabel(t)).toUpperCase()}</span>
        </div>
        <div style="font-size:var(--fs-xs);margin:5px 0;${tieneFilo?'color:var(--v);font-style:italic':'color:var(--mu)'}">${frase?'"'+esc(frase)+'"':tieneFilo?'Filosofía guardada · falta su frase (paso 1)':'Sin filosofía definida todavía'}</div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">${(t.especialidades||[]).map(s=>`<span style="font-size:var(--fs-2xs);text-transform:uppercase;letter-spacing:.03em;background:var(--in-bg2);border:1px solid var(--b);color:var(--mu);padding:2px 7px;border-radius:20px">${esc(s)}</span>`).join('')||'<span style="font-size:var(--fs-2xs);color:var(--mu)">Sin especialidades registradas</span>'}</div>
        ${esCoord?'':`<div style="font-size:var(--fs-2xs);color:var(--mu);font-family:var(--fb)">${socios.length} socio${socios.length===1?'':'s'} asignado${socios.length===1?'':'s'} · ${activos} activos · ${pend} pendientes</div>`}
        ${esCoord?'':entAccesoHTML(t)}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button onclick="abrirEditarEntrenador('${esc(t.id)}')" style="padding:7px 12px;border:1px solid var(--b);border-radius:7px;background:none;color:var(--tx);font-size:var(--fs-2xs);cursor:pointer">✎ Editar</button>
        ${esCoord||!socios.length?'':`<button onclick="entVerSocios('${esc(t.id)}')" style="padding:7px 12px;border:1px solid var(--b);border-radius:7px;background:none;color:var(--tx);font-size:var(--fs-2xs);cursor:pointer">👥 Ver sus socios</button>`}
        ${esCoord?'':`<button onclick="abrirMiFilosofia('${esc(t.id)}')" style="padding:7px 12px;border:1px solid color-mix(in srgb,var(--p) 35%,transparent);border-radius:7px;background:none;color:var(--p);font-size:var(--fs-2xs);cursor:pointer">🧬 ${tieneFilo?'Editar':'Llenar'} filosofía</button>`}
        ${esCoord?'':`<button onclick="confirmarEliminarEntrenador('${esc(t.id)}')" class="ent-del">Eliminar</button>`}
      </div>
    </div>`;
  };
  document.getElementById('staff-content').innerHTML=`
    <div style="padding:22px;max-width:820px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <h2 style="font-family:var(--fd);font-size:var(--fs-5xl);margin:0">Entrenadores</h2>
        <button class="tb-btn" onclick="abrirNuevoEntrenador()" style="padding:9px 14px;color:var(--v);border-color:color-mix(in srgb, var(--v) 30%, transparent)">➕ Nuevo entrenador o nutriólogo</button>
      </div>
      <p style="font-size:var(--fs-xs);color:var(--mu);margin:4px 0 18px">${lista.length} entrenador${lista.length===1?'':'es'}${coords.length?' · '+coords.length+' director'+(coords.length===1?'':'es'):''}</p>
      ${lista.length?lista.map(t=>tarjeta(t,false)).join(''):'<p style="font-size:var(--fs-xs);color:var(--mu)">Aún no hay entrenadores dados de alta.</p>'}
      ${coords.length?`<h3 style="font-family:var(--fd);font-size:var(--fs-lg);margin:22px 0 8px;color:var(--mu)">Coordinación</h3>${coords.map(t=>tarjeta(t,true)).join('')}`:''}
    </div>`;
}
// Compara especialidades ignorando emoji, mayúsculas y espacios — así "Tenis" y "🎾 TENIS" son la misma
function normEsp(s){ return String(s||'').toLowerCase().replace(/[^\p{L}\p{N} ]/gu,'').trim(); }
function abrirEditarEntrenador(id){
  if(staffRol!=='coordinador'){ showToast('Solo el director puede editar entrenadores'); return; }
  const t=DB.entrenadores[id]; if(!t) return;
  document.getElementById('ee-titulo').textContent=t.nombre;
  document.getElementById('ee-id').value=id;
  document.getElementById('ee-nombre').value=t.nombre||'';
  document.getElementById('ee-pass').value='';
  document.getElementById('ee-usuario').value='';
  document.getElementById('ee-acc-actual').textContent=t.acceso?('Hoy entra con: '+t.acceso):(t.uid?'Tiene acceso (usuario sin registrar en la app)':'Aún no tiene acceso');
  document.getElementById('ee-acc-nota').textContent=t.uid?'Déjalos vacíos para no cambiar nada. Si los llenas, se le crea un acceso nuevo con todo lo suyo (socios, código y filosofía) y el anterior deja de servir.':'Escribe un usuario o correo y una contraseña para que pueda entrar.';
  document.getElementById('ee-func-ent').classList.toggle('ck', entHace(t,'entrenamiento'));
  document.getElementById('ee-func-nut').classList.toggle('ck', entHace(t,'nutricion'));
  const cont=document.getElementById('ee-especialidades');
  const todas=[...DEPORTES.map(d=>d.emoji+' '+d.nm),'🏋️ Fuerza','🤸 Funcional','🏥 Rehabilitación'];
  const clavesLista=todas.map(normEsp);
  const actuales=(t.especialidades||[]);
  const actualesKeys=new Set(actuales.map(normEsp));
  const otras=actuales.filter(e=>!clavesLista.includes(normEsp(e))); // especialidades propias que no están en la lista fija (no se pierden)
  cont.innerHTML=todas.map(nm=>`<div class="chk ${actualesKeys.has(normEsp(nm))?'ck':''}" onclick="this.classList.toggle('ck')">${esc(nm)}</div>`).join('');
  document.getElementById('ee-otras').value=otras.join(', ');
  eeFotoDraft=undefined; eeFotoPintar();
  document.getElementById('modal-editar-ent').classList.add('open');
}
// Foto del entrenador: se prepara aquí y se guarda con "Guardar cambios" (undefined = sin cambios, '' = quitarla)
let eeFotoDraft;
function eeFotoActual(){
  if(eeFotoDraft!==undefined) return eeFotoDraft;
  const t=DB.entrenadores[document.getElementById('ee-id').value]; return (t&&t.foto)||'';
}
function eeFotoPintar(){
  const id=document.getElementById('ee-id').value, t=DB.entrenadores[id]||{};
  const foto=eeFotoActual();
  document.getElementById('ee-foto-prev').innerHTML=entAvatarHTML({nombre:document.getElementById('ee-nombre').value||t.nombre, foto},'ent-av ee-av');
  document.getElementById('ee-foto-quitar').hidden=!foto;
}
async function eeFotoElegir(inp){
  const f=inp.files&&inp.files[0]; inp.value=''; if(!f) return;
  try{ eeFotoDraft=await aparComprimir(f,320); eeFotoPintar(); showToast('Foto lista. Toca Guardar cambios.'); }
  catch(er){ showToast('No se pudo usar esa imagen: '+(er&&er.message||'')); }
}
function eeFotoQuitar(){ eeFotoDraft=''; eeFotoPintar(); }
function cerrarModalEditarEnt(){ document.getElementById('modal-editar-ent').classList.remove('open'); }
async function guardarEdicionEntrenador(){
  if(staffRol!=='coordinador'){ showToast('Solo el director puede editar entrenadores'); return; }
  const id=document.getElementById('ee-id').value;
  const t=DB.entrenadores[id]; if(!t) return;
  const nombre=limpiarTexto(document.getElementById('ee-nombre').value);
  if(!nombre){ showToast('El nombre no puede quedar vacío'); return; }
  const funciones=[document.getElementById('ee-func-ent').classList.contains('ck')?'entrenamiento':null, document.getElementById('ee-func-nut').classList.contains('ck')?'nutricion':null].filter(Boolean);
  if(!funciones.length){ showToast('Elige al menos una función: entrenamiento o nutrición'); return; }
  t.nombre=nombre; t.funciones=funciones;
  const pass=document.getElementById('ee-pass').value.trim();
  const crudo=document.getElementById('ee-usuario').value.trim().toLowerCase();
  const usuario=crudo.includes('@')?(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(crudo)?crudo:''):crudo.replace(/[^a-z0-9_]/g,'');
  let nuevoId=null;
  if(crudo||pass){
    if(!usuario){ showToast('Escribe un usuario (letras y números) o un correo válido'); return; }
    if(pass.length<6){ showToast('La contraseña debe tener al menos 6 caracteres'); return; }
    if(!navigator.onLine||!fbListo){ showToast('Necesitas conexión para cambiar el acceso'); return; }
    const btn=document.querySelector('#modal-editar-ent .btn-main'); if(btn) btn.disabled=true;
    try{
      if(t.uid){ nuevoId=await entCambiarAcceso(id,usuario,pass); }
      else { t.uid=await fbCrearAccesoStaff(usuario,pass,'entrenador'); t.acceso=usuario; delete t.pass; }
    }catch(e){ showToast('❌ '+msgErrorAcceso(e)); if(btn) btn.disabled=false; return; }
    if(btn) btn.disabled=false;
  }
  const msg=usuario?'✓ Listo: ahora entra con '+(usuario.includes('@')?'el correo ':'el usuario ')+usuario:'';
  entEdicionTerminar(nuevoId||id,nombre,msg);
}
function entEdicionTerminar(id,nombre,msg){
  const t=DB.entrenadores[id]; if(!t) return;
  const marcadas=[...document.querySelectorAll('#ee-especialidades .chk.ck')].map(e=>e.textContent.trim());
  const otras=limpiarTexto(document.getElementById('ee-otras').value).split(',').map(x=>x.trim()).filter(Boolean);
  t.especialidades=[...marcadas,...otras];
  if(eeFotoDraft!==undefined){ if(eeFotoDraft) t.foto=eeFotoDraft; else { delete t.foto; delete t.fotoRef; } eeFotoDraft=undefined; }
  // Reflejar el nombre en los socios que ya lo tenían asignado
  sociosDeEntrenador(id).forEach(s=>{ s.asignado=nombre; dbSaveStaff(s.code); });
  dbSaveEntrenador(id);
  cerrarModalEditarEnt();
  abrirEntrenadores();
  showToast(msg||'✓ Entrenador actualizado');
}
// Acceso nuevo para un entrenador que ya tenía cuenta: Firebase no deja cambiar la contraseña de otra persona
// desde la app, así que se crea otra cuenta y se le pasa todo lo suyo (perfil, código, socios y avisos de grupo).
async function entCambiarAcceso(viejoId,usuario,pass){
  const t=DB.entrenadores[viejoId]; if(!t) throw new Error('No se encontró al entrenador');
  const nuevo=await fbCrearAccesoStaff(usuario,pass,'entrenador');
  if(typeof imgnPoner==='function') await imgnPoner(t);   // la foto se vuelve a subir a nombre de la cuenta nueva
  const ent=Object.assign({},t,{id:nuevo, uid:nuevo, acceso:usuario}); delete ent.pass; if(ent.foto) delete ent.fotoRef;
  // 1) Perfil con la llave nueva (antes que nada, para que el código y los socios apunten a algo que existe)
  await fbDB.ref('/entrenadores/'+nuevo).set(limpio(ent));
  DB.entrenadores[nuevo]=ent;
  // 2) Su código de entrenador pasa a la cuenta nueva (las reglas piden borrarlo y volverlo a crear)
  if(t.codigo){ try{ await fbDB.ref('/codigos/'+t.codigo).remove(); await fbDB.ref('/codigos/'+t.codigo).set(nuevo); }catch(e){ console.warn('codigo',e); } }
  // 3) Sus socios (entrenamiento y nutrición)
  Object.values(DB.socios||{}).forEach(s=>{
    if(!s) return; let cambio=false;
    if(s.entrenadorId===viejoId){ s.entrenadorId=nuevo; cambio=true; }
    if(s.nutriologoId===viejoId){ s.nutriologoId=nuevo; cambio=true; }
    if(cambio) dbSaveStaff(s.code);
  });
  // 4) Avisos de grupo
  try{ const sn=await fbDB.ref('/avisosGrupo/'+viejoId).once('value'); if(sn.exists()){ await fbDB.ref('/avisosGrupo/'+nuevo).set(sn.val()); await fbDB.ref('/avisosGrupo/'+viejoId).remove(); } }catch(e){ console.warn('avisos',e); }
  // 5) La cuenta anterior deja de ser entrenador y se quita su perfil viejo
  if(t.uid){ try{ await fbDB.ref('/roles/'+t.uid).remove(); }catch(e){} }
  delete DB.entrenadores[viejoId]; guardarLocal();
  OUTBOX=OUTBOX.filter(x=>x.path!=='/entrenadores/'+viejoId); outGuardar();
  fbEncolar('/entrenadores/'+viejoId,'remove',null);
  if(typeof staffEntVal!=='undefined' && staffEntVal===viejoId) staffEntVal=nuevo;
  return nuevo;
}
function confirmarEliminarEntrenador(id){
  if(staffRol!=='coordinador'){ showToast('Solo el director puede eliminar entrenadores'); return; }
  const t=DB.entrenadores[id]; if(!t) return;
  const socios=sociosDeEntrenador(id);
  const aviso=socios.length
    ? `Tiene ${socios.length} socio(s) asignado(s) — quedarán SIN entrenador asignado (sus rutinas no se borran). `
    : '';
  uiConfirm(`¿Eliminar a ${t.nombre}? ${aviso}`,
    ()=>uiPrompt('Para confirmar, escribe ELIMINAR','ELIMINAR',()=>confirmarEliminarEntrenadorFinal(id),{label:'Eliminar'}),
    {label:'Continuar',danger:true});
}
function confirmarEliminarEntrenadorFinal(id){
  if(staffRol!=='coordinador'){ showToast('Solo el director puede eliminar entrenadores'); return; }
  const t=DB.entrenadores[id]; if(!t) return;
  // Necesita conexión: el borrado se confirma con Firebase. Si se rechaza, el entrenador regresa en pantalla
  // (antes desaparecía solo en este equipo y volvía a salir al abrir otra vez la app).
  if(!requiereConexion('Necesitas internet para eliminar a un entrenador: se confirma con la base de datos.')) return;
  const socios=sociosDeEntrenador(id), copia=JSON.parse(JSON.stringify(t));
  delete DB.entrenadores[id];
  guardarLocal();
  // Ningún cambio pendiente de este entrenador (foto, filosofía, acceso…) debe volver a crearlo
  OUTBOX=OUTBOX.filter(x=>!(x.path==='/entrenadores/'+id || x.path.indexOf('/entrenadores/'+id+'/')===0)); outGuardar();
  abrirEntrenadores();
  showToast('Eliminando a '+(t.nombre||'el entrenador')+'…');
  fbEncolar('/entrenadores/'+id,'remove',null,{
    ok:()=>{
      // Ya confirmado: sus socios quedan sin entrenador, se revoca su acceso y se libera su código
      socios.forEach(s=>{ s.entrenadorId=''; s.asignado='Sin asignar'; dbSaveStaff(s.code); });
      if(t.uid) fbDB.ref('/roles/'+t.uid).remove().catch(e=>console.warn('rol',e));
      if(t.codigo) fbDB.ref('/codigos/'+t.codigo).remove().catch(e=>console.warn('codigo',e));
      abrirEntrenadores(); staffRenderList();
      showToast('🗑 '+(t.nombre||'Entrenador')+' eliminado'+(socios.length?' · reasigna a sus '+socios.length+' socios cuando puedas':''));
    },
    err:e=>{
      DB.entrenadores[id]=copia; guardarLocal(); abrirEntrenadores();
      console.warn('No se pudo eliminar al entrenador',e);
      const txt=String(e&&(e.code||e.message)||'').toLowerCase();
      showToast(txt.includes('permission')
        ? '🔒 La base de datos no permitió eliminarlo: sus reglas están desactualizadas. Publica las de firebase-rules.json y vuelve a intentar.'
        : '⚠ No se pudo eliminar: '+(e&&e.message||e));
    }
  });
}
