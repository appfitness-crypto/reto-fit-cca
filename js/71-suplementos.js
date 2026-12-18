/* ═══ Suplementación ═══
   Reto Fit CCA · módulo cargado por index.html después de js/70 (script clásico: comparte el ámbito global).
   - Base del gimnasio (SUP_TIPOS): suplementos genéricos con valores sugeridos (dosis, cuándo, días, aporte).
   - Catálogo del nutriólogo (/nutri/suple/<id>): sus marcas, con foto (/nutri/fotos/s-<id>) y valores que puede cambiar.
   - Asignación al socio (s.suple = {on, items:[…], nota, por, fecha}), aparte de s.nutricion para que ningún
     guardado del plan la borre. Cada item guarda una copia (nombre, marca, dosis…) para que el socio la vea sin el catálogo.
   - Dos entradas que editan lo mismo: la ficha del socio (pestaña Nutrición, se guarda al momento) y el paso
     "Suplementos" del plan de alimentación (se guarda con "Guardar y asignar").
   - El socio la ve en su pestaña Nutrición y en el PDF. A menores de edad no se les asigna. ═══ */

const SUP_CUANDO=[['ayunas','En ayunas'],['desayuno','Con el desayuno'],['comida','Con una comida'],['pre','Antes de entrenar'],['durante','Durante el entreno'],['post','Después de entrenar'],['noche','Antes de dormir'],['diario','Diario, a cualquier hora']];
const SUP_DIAS=[['todos','Todos los días'],['entreno','Días de entreno'],['descanso','Días de descanso']];
// Valores típicos por tipo (lo que el sistema llena solo; el nutriólogo los cambia)
const SUP_TIPOS={
  proteina:{lb:'Proteína en polvo', n:'Proteína en polvo', dosis:'1 scoop (30 g)', cuando:'post', dias:'todos', m:{k:120,p:24,c:3,l:1.5}, nota:'Mézclala con agua o leche descremada. Ayuda a completar la proteína del día.'},
  creatina:{lb:'Creatina', n:'Creatina monohidratada', dosis:'3 a 5 g', cuando:'diario', dias:'todos', nota:'Todos los días, también en descanso, con suficiente agua.'},
  cafeina:{lb:'Cafeína', n:'Cafeína', dosis:'3 mg por kg (máx. 200 mg)', cuando:'pre', dias:'entreno', nota:'30 a 60 min antes de entrenar. Evítala en las 6 horas antes de dormir.'},
  electrolitos:{lb:'Electrolitos', n:'Electrolitos', dosis:'1 sobre en 500 ml de agua', cuando:'durante', dias:'entreno', nota:'En entrenamientos de más de 60 min o con mucho calor.'},
  omega3:{lb:'Omega 3', n:'Omega 3', dosis:'1 a 2 g de EPA + DHA', cuando:'comida', dias:'todos', nota:''},
  vitd:{lb:'Vitamina D', n:'Vitamina D3', dosis:'1,000 a 2,000 UI', cuando:'comida', dias:'todos', nota:'Idealmente con un análisis de sangre previo.'},
  multi:{lb:'Multivitamínico', n:'Multivitamínico', dosis:'1 tableta', cuando:'desayuno', dias:'todos', nota:''},
  otro:{lb:'Otro', n:'', dosis:'', cuando:'comida', dias:'todos', nota:''}
};
const SUP_CAMPOS=['dosis','cuando','dias','nota'];
let NSUP={};            // catálogo del nutriólogo (/nutri/suple)
let nsupRef=null;

function supCuandoTxt(k){ return (SUP_CUANDO.find(x=>x[0]===k)||[,''])[1]; }
function supDiasTxt(k){ return (SUP_DIAS.find(x=>x[0]===k)||[,''])[1]; }
function supMenor(s){ const e=parseInt(s&&s.edad)||0; return e>0&&e<18; }
// Base + catálogo, en un solo formato
function supLista(){
  // la base trae los valores típicos; si nutrición la editó (foto, marca, dosis…), /nutri/suple/b-<tipo> manda
  const base=Object.keys(SUP_TIPOS).filter(t=>t!=='otro').map(t=>{ const d=SUP_TIPOS[t], o=NSUP['b-'+t];
    const x={id:'b-'+t, base:true, tipo:t, n:d.n, marca:'', dosis:d.dosis, cuando:d.cuando, dias:d.dias, m:d.m||null, nota:d.nota||'', foto:false, editada:false};
    if(o&&o.n) Object.assign(x,{n:o.n, marca:o.marca||'', dosis:o.dosis||d.dosis, cuando:o.cuando||d.cuando, dias:o.dias||d.dias,
      m:o.m&&+o.m.k?{k:+o.m.k||0,p:+o.m.p||0,c:+o.m.c||0,l:+o.m.l||0}:null, nota:o.nota||'', foto:!!o.foto, editada:true});
    return x; });
  const cat=Object.keys(NSUP).filter(k=>NSUP[k]&&NSUP[k].n&&k.indexOf('b-')!==0).map(k=>{ const x=NSUP[k]; return {id:k, base:false, tipo:SUP_TIPOS[x.tipo]?x.tipo:'otro', n:x.n, marca:x.marca||'', dosis:x.dosis||'', cuando:x.cuando||'comida', dias:x.dias||'todos',
    m:x.m&&+x.m.k?{k:+x.m.k||0,p:+x.m.p||0,c:+x.m.c||0,l:+x.m.l||0}:null, nota:x.nota||'', foto:!!x.foto, autor:x.autor||'', autorId:x.autorId||''}; })
    .sort((a,b)=>String(a.n).localeCompare(String(b.n)));
  return cat.concat(base);
}
function supDe(id){ return supLista().find(x=>x.id===id)||null; }
// Item asignado: copia del catálogo con lo que el nutriólogo ajustó para ese socio
function supItem(x){ return {id:x.id, n:x.n, marca:x.marca||'', tipo:x.tipo, dosis:x.dosis, cuando:x.cuando, dias:x.dias, m:x.m||null, macros:false, nota:x.nota||'', foto:!!x.foto}; }
function supClonar(v){ const o=v&&typeof v==='object'?v:{}; return {on:!!o.on, items:comoArray(o.items).filter(Boolean).map(x=>Object.assign({},x)), nota:o.nota||''}; }
function supMacrosDia(st){ const t={k:0,p:0,c:0,l:0}; if(!st||!st.on) return t;
  st.items.forEach(x=>{ if(x.macros&&x.m){ t.k+=+x.m.k||0; t.p+=+x.m.p||0; t.c+=+x.m.c||0; t.l+=+x.m.l||0; } }); return t; }
function supPuede(){ return staffRol==='coordinador' || (typeof esNutriologo==='function'&&esNutriologo()); }

// ── Fotos (mismo almacén que las recetas, con clave s-<id>) ──
// La foto se busca por id (también para lo ya asignado): si nutrición le pone foto después, el socio la ve sin reasignar
function supFotoPedir(id){
  const k='s-'+id; if(NFOTO[k]!==undefined) return;
  if(typeof fbDB==='undefined'||!fbDB||!fbListo) return;   // sin conexión todavía: se intenta en el siguiente pintado
  NFOTO[k]=null;
  fbDB.ref('/nutri/fotos/'+k).once('value').then(sn=>{ const v=sn.val(); NFOTO[k]=typeof v==='string'?v:'';
    if(NFOTO[k]) document.querySelectorAll('[data-sfoto="'+id.replace(/["\\]/g,'')+'"]').forEach(el=>{ el.outerHTML=supImgHTML(NFOTO[k],el.className.replace('sp-ph','')); }); })
    .catch(()=>{ delete NFOTO[k]; });
}
function supFotoCargar(id){
  const k='s-'+id; if(NFOTO[k]) return Promise.resolve(NFOTO[k]); if(NFOTO[k]==='') return Promise.resolve('');
  if(typeof fbDB==='undefined'||!fbDB||!fbListo) return Promise.resolve('');
  return fbDB.ref('/nutri/fotos/'+k).once('value').then(sn=>{ const v=sn.val(); NFOTO[k]=typeof v==='string'?v:''; return NFOTO[k]; }).catch(()=>'');
}
function supImgHTML(src,cls){ return `<img class="${String(cls||'sp-img').trim()}" src="${src}" alt="" width="48" height="48" loading="lazy">`; }
function supMiniHTML(x,cls){
  const f=NFOTO['s-'+x.id]; if(f) return supImgHTML(f,'sp-img '+(cls||''));
  supFotoPedir(x.id);
  return `<span class="sp-img sp-ph ${cls||''}" data-sfoto="${esc(x.id)}" aria-hidden="true">${ico('box')}</span>`;
}
function supResumen(x){ return [x.dosis, supCuandoTxt(x.cuando).toLowerCase(), x.dias!=='todos'?supDiasTxt(x.dias).toLowerCase():''].filter(Boolean).join(' · '); }

// ═════════════ Estado según la entrada: 'ficha' (se guarda al momento) o 'plan' (se guarda con el plan) ═════════════
let SUP_FICHA=null;   // código del socio de la ficha abierta
function supSocio(ctx){ return ctx==='plan'?(PN&&pnSocio()):getSocio(SUP_FICHA); }
function supEstado(ctx){
  if(ctx==='plan'){ if(!PN) return null; if(!PN.suple) PN.suple=supClonar(pnSocio()&&pnSocio().suple); return PN.suple; }
  const s=supSocio('ficha'); if(!s) return null; s.suple=supClonar(s.suple); return s.suple;
}
function supCommit(ctx,msg){
  if(ctx==='plan'){ if(PN){ PN.cambios=true; pnRender(); } return; }
  const s=supSocio('ficha'); if(!s||!nutPuedeEditar(s)) return;
  const st=s.suple; st.por=pqStaffNombre(); st.fecha=fechaISO(new Date());
  pqGuardarStaff(s,['suple']); supFichaPintar(); if(msg) showToast(msg);
}
function supToggle(ctx){
  const s=supSocio(ctx), st=supEstado(ctx); if(!s||!st) return;
  if(!st.on&&supMenor(s)){ showToast('A menores de edad no se les asigna suplementación'); return; }
  st.on=!st.on; supCommit(ctx,ctx==='ficha'?(st.on?'Suplementación activada':'Suplementación desactivada: el socio ya no la ve'):'');
}
function supMarcar(ctx,id){
  const st=supEstado(ctx); if(!st) return; const i=st.items.findIndex(x=>x.id===id);
  if(i>=0) st.items.splice(i,1); else { const x=supDe(id); if(!x) return; st.items.push(supItem(x)); }
  supCommit(ctx);
}
function supNotaGeneral(ctx,v){ const st=supEstado(ctx); if(!st) return; st.nota=limpiarTexto(v).slice(0,300); supCommit(ctx); }

// Lista con casillas (la misma en la ficha y en el paso del plan)
function supSelectorHTML(ctx,s,st){
  if(supMenor(s)) return `<p class="pn-nota">${ico('warn')} ${esc(tc(String(s.nombre||'El socio').split(' ')[0]))} es menor de edad: no se le asigna suplementación.</p>`;
  const L=supLista(), asig=new Set(st.items.map(x=>x.id));
  // los asignados primero, en su orden; luego el resto
  const filas=st.items.map((x,i)=>({x, i, on:true})).concat(L.filter(x=>!asig.has(x.id)).map(x=>({x, on:false})));
  return `<div class="sp-sw" role="group">
      <button type="button" class="sp-tg${st.on?' on':''}" role="switch" aria-checked="${st.on}" aria-label="Suplementación" onclick="supToggle('${ctx}')"><i></i></button>
      <div><b>${ctx==='plan'?'Incluir suplementación en este plan':'Suplementación'}</b><small>${st.on?'Activada: el socio la ve en su app y en su PDF':ctx==='plan'?'Paso opcional: si no la necesita, déjala apagada y sigue a Entrega':'Apagada: el socio no ve esta sección'}</small></div></div>
    ${st.on?`<ul class="sp-lista">${filas.map(({x,i,on})=>{ const enCat=on&&!supDe(x.id);
      return `<li class="sp-li${on?' on':''}">
        <button type="button" class="sp-ck" role="checkbox" aria-checked="${on}" aria-label="${esc(x.n)}" onclick="supMarcar('${ctx}','${esc(x.id)}')">${on?ico('check'):''}</button>
        ${supMiniHTML(x)}
        <div class="sp-tx"><b>${esc(x.n)}${x.marca?` <span class="sp-marca">${esc(x.marca)}</span>`:''}${!on&&x.base?' <em class="sp-base">Base</em>':''}</b>
          <small>${esc(supResumen(x))}${on&&x.macros&&x.m?` · <span class="sp-mac">cuenta en sus macros</span>`:''}${enCat?' · ya no está en el catálogo':''}</small></div>
        ${on?`<button type="button" class="ma-lnk" onclick="supAjustar('${ctx}',${i})">Ajustar</button>`:''}</li>`; }).join('')}</ul>
      <label class="pn-rc"><span>Indicación general (opcional)</span><input class="sf-in" maxlength="300" value="${esc(st.nota||'')}" placeholder="Ej. Toma suficiente agua durante el día" onchange="supNotaGeneral('${ctx}',this.value)"></label>
      <div class="sp-pie"><small>Base del gimnasio y las marcas registradas por nutrición.</small>${supPuede()?`<button type="button" class="sd-b" onclick="supNuevo('${ctx}')">${ico('plus')}Registrar suplemento</button>`:''}</div>`:''}`;
}

// ── Entrada A: ficha del socio (pestaña Nutrición, debajo del plan de alimentación) ──
function supFichaHTML(s){
  SUP_FICHA=s.code; const st=supClonar(s.suple);
  return `<section class="sp-card" id="sp-ficha">${supSelectorHTML('ficha',s,st)}<p class="sp-legal">Lo que actives aquí aparece también en el paso "Suplementos" del plan, y al revés.</p></section>`;
}
function supFichaPintar(){ const el=document.getElementById('sp-ficha'), s=supSocio('ficha'); if(el&&s) el.outerHTML=supFichaHTML(s); }

// ── Entrada B: paso "Suplementos" del plan de alimentación ──
function supPasoHTML(s){
  const st=supEstado('plan'), t=supMacrosDia(st);
  return `<section class="pn-card sp-paso">${supSelectorHTML('plan',s,st)}</section>
    ${t.k?`<p class="pn-nota">${ico('info')} Los suplementos que "cuentan en sus macros" suman ${pnNum(t.k)} kcal y ${pnNum(t.p)} g de proteína al menú del día (arriba, en "Menú"). Ajusta las porciones si hace falta.</p>`:''}
    <p class="f-nota">"Ajustar" cambia dosis, cuándo y qué días solo para este socio. Revisa medicamentos y condiciones médicas antes de indicar un suplemento.</p>`;
}

// ── Ajustar un suplemento asignado (solo para este socio) ──
let SUPA=null;   // {ctx, i, x}
function supAjustar(ctx,i){
  const st=supEstado(ctx); if(!st||!st.items[i]) return;
  SUPA={ctx, i, x:Object.assign({},st.items[i])}; supAjustarRender();
}
function supAjustarRender(){
  const x=SUPA.x, cat=supDe(x.id);
  pnAux(`<div class="m-tag">Solo para este socio</div><div class="m-title" id="pnx-titulo" style="font-size:var(--fs-2xl)">${esc(x.n)}</div>
    ${x.marca?`<p class="pn-nota">${esc(x.marca)}</p>`:''}
    <label class="pn-rc"><span>Dosis</span><input class="sf-in" maxlength="80" value="${esc(x.dosis)}" oninput="SUPA.x.dosis=limpiarTexto(this.value)"></label>
    <div class="sp-g2">
      <label class="pn-rc"><span>Cuándo</span><select class="ti" onchange="SUPA.x.cuando=this.value">${SUP_CUANDO.map(([k,lb])=>`<option value="${k}" ${x.cuando===k?'selected':''}>${lb}</option>`).join('')}</select></label>
      <label class="pn-rc"><span>Días</span><select class="ti" onchange="SUPA.x.dias=this.value">${SUP_DIAS.map(([k,lb])=>`<option value="${k}" ${x.dias===k?'selected':''}>${lb}</option>`).join('')}</select></label>
    </div>
    <label class="pn-rc"><span>Nota para el socio</span><input class="sf-in" maxlength="200" value="${esc(x.nota||'')}" oninput="SUPA.x.nota=limpiarTexto(this.value)"></label>
    ${x.m&&+x.m.k?`<label class="sp-chk"><input type="checkbox" ${x.macros?'checked':''} onchange="SUPA.x.macros=this.checked"><span><b>Contar en sus macros del día</b><small>+${pnNum(x.m.k)} kcal · +${pnNum(x.m.p)} g proteína por dosis. Se suma al menú del día en el plan para que ajustes las porciones.</small></span></label>`:''}
    ${cat?`<button type="button" class="ma-lnk" onclick="supAjustarRestaurar()">${ico('refresh')}Restaurar los valores del catálogo</button>`:''}
    <div class="pn-acc" style="margin-top:14px"><button type="button" class="sd-b" onclick="pnAuxCerrar()">Cancelar</button><button type="button" class="sd-pri" onclick="supAjustarGuardar()">Guardar</button></div>`);
}
function supAjustarRestaurar(){ const c=supDe(SUPA.x.id); if(!c) return; SUP_CAMPOS.forEach(k=>{ SUPA.x[k]=c[k]; }); SUPA.x.m=c.m; supAjustarRender(); }
function supAjustarGuardar(){
  if(!SUPA) return; const st=supEstado(SUPA.ctx); if(!st||!st.items[SUPA.i]) return;
  if(!SUPA.x.dosis){ showToast('Escribe la dosis'); return; }
  st.items[SUPA.i]=SUPA.x; const ctx=SUPA.ctx; SUPA=null; pnAuxCerrar(); supCommit(ctx,ctx==='ficha'?'Suplemento actualizado':'');
}

// ═════════════ Registrar o editar un suplemento del catálogo (marca, foto y valores sugeridos) ═════════════
let SUPE=null;   // {id, ctx, tipo, n, marca, dosis, cuando, dias, k,p,c,l, nota, foto, fotoCambio}
function supNuevo(ctx,id){
  if(!supPuede()){ showToast('Solo nutrición o el director registran suplementos'); return; }
  const esBase=!!id&&id.indexOf('b-')===0, x=esBase?supDe(id):id&&NSUP[id];
  if(id&&!x) return;
  if(x&&!esBase&&!(staffRol==='coordinador'||x.autorId===staffActivoEntId)){ showToast('Solo quien lo registró o el director pueden editarlo'); return; }
  const t=x?(SUP_TIPOS[x.tipo]?x.tipo:'otro'):'proteina', d=SUP_TIPOS[t], m=x?x.m||{}:d.m||{};
  SUPE={id:id||'', base:esBase, ctx:ctx||'', tipo:t, n:x?x.n:'', marca:x?x.marca||'':'', dosis:x?x.dosis||'':d.dosis, cuando:x?x.cuando||d.cuando:d.cuando, dias:x?x.dias||d.dias:d.dias,
    k:m.k!=null?String(m.k):'', p:m.p!=null?String(m.p):'', c:m.c!=null?String(m.c):'', l:m.l!=null?String(m.l):'', nota:x?x.nota||'':d.nota||'', foto:id?NFOTO['s-'+id]||'':'', fotoCambio:false};
  if(id&&!NFOTO['s-'+id]) supFotoCargar(id).then(f=>{ if(SUPE&&SUPE.id===id&&f){ SUPE.foto=f; supNuevoRender(); } });
  supNuevoRender();
}
// Verde = valor sugerido del tipo · naranja = lo cambió el nutriólogo
function supSug(campo){ const d=SUP_TIPOS[SUPE.tipo], m=d.m||{}; return ['k','p','c','l'].includes(campo)?(m[campo]!=null?String(m[campo]):''):String(d[campo]||''); }
function supEstilo(campo){ const v=String(SUPE[campo]||''), sg=supSug(campo); return !sg&&!v?'':v===sg?' sp-sug':' sp-mod'; }
function supSet(el,campo){ SUPE[campo]=campo==='n'||campo==='marca'||campo==='dosis'||campo==='nota'?limpiarTexto(el.value):el.value;
  el.classList.remove('sp-sug','sp-mod'); const c=supEstilo(campo).trim(); if(c) el.classList.add(c); }
function supTipo(t){
  if(!SUPE||!SUP_TIPOS[t]) return; const d=SUP_TIPOS[t], m=d.m||{};
  Object.assign(SUPE,{tipo:t, dosis:d.dosis, cuando:d.cuando, dias:d.dias, nota:d.nota||'', k:m.k!=null?String(m.k):'', p:m.p!=null?String(m.p):'', c:m.c!=null?String(m.c):'', l:m.l!=null?String(m.l):''});
  if(!SUPE.n||Object.values(SUP_TIPOS).some(x=>x.n===SUPE.n)) SUPE.n=d.n;
  supNuevoRender();
}
function supRestaurar(){ supTipo(SUPE.tipo); }
function supNuevoRender(){
  const S=SUPE, d=SUP_TIPOS[S.tipo];
  const mac=(k,lb,un)=>`<label class="nra-m"><small>${lb}</small><span><input class="${supEstilo(k).trim()}" inputmode="decimal" value="${esc(S[k])}" placeholder="—" aria-label="${lb}" oninput="supSet(this,'${k}')">${un}</span></label>`;
  pnAux(`<div class="m-tag">Catálogo de suplementos</div><div class="m-title" id="pnx-titulo" style="font-size:var(--fs-2xl)">${S.base?'Suplemento base':S.id?'Editar suplemento':'Nuevo suplemento'}</div>
    ${S.base?`<p class="pn-nota">Es de la base del gimnasio: lo que cambies (foto, marca, dosis) lo ven todos los nutriólogos al asignarlo, y la foto les aparece también a los socios que ya lo tienen.</p>`:''}
    <label class="pn-rc"><span>Tipo</span><select class="ti" ${S.base?'disabled':''} onchange="supTipo(this.value)">${Object.keys(SUP_TIPOS).map(k=>`<option value="${k}" ${S.tipo===k?'selected':''}>${SUP_TIPOS[k].lb}</option>`).join('')}</select></label>
    ${S.tipo!=='otro'?`<div class="sp-banner">${ico('spark')}<span>Llenamos los valores típicos de <b>${esc(d.lb.toLowerCase())}</b>. Cámbialos si tu marca es distinta.</span></div>`:''}
    <div class="sp-g2">
      <label class="pn-rc"><span>Nombre comercial</span><input class="sf-in" maxlength="60" value="${esc(S.n)}" placeholder="Ej. Whey isolate vainilla" oninput="supSet(this,'n')"></label>
      <label class="pn-rc"><span>Marca (opcional)</span><input class="sf-in" maxlength="40" value="${esc(S.marca)}" placeholder="Ej. la que recomiendas" oninput="supSet(this,'marca')"></label>
    </div>
    <div class="sp-g2">
      <label class="pn-rc"><span>Dosis</span><input class="sf-in${supEstilo('dosis')}" maxlength="80" value="${esc(S.dosis)}" placeholder="Ej. 1 scoop (30 g)" oninput="supSet(this,'dosis')"></label>
      <label class="pn-rc"><span>Cuándo</span><select class="ti${supEstilo('cuando')}" onchange="supSet(this,'cuando')">${SUP_CUANDO.map(([k,lb])=>`<option value="${k}" ${S.cuando===k?'selected':''}>${lb}</option>`).join('')}</select></label>
    </div>
    <label class="pn-rc"><span>Días</span><select class="ti${supEstilo('dias')}" onchange="supSet(this,'dias')">${SUP_DIAS.map(([k,lb])=>`<option value="${k}" ${S.dias===k?'selected':''}>${lb}</option>`).join('')}</select></label>
    <div class="pn-rc"><span>Aporte por dosis (opcional, de la etiqueta)</span><div class="nra-g4">${mac('k','Kcal','')}${mac('p','Proteína',' g')}${mac('c','Carbohidrato',' g')}${mac('l','Grasa',' g')}</div></div>
    <div class="sp-ley"><span><i class="sp-sug"></i>Sugerido</span><span><i class="sp-mod"></i>Lo cambiaste</span>${S.tipo!=='otro'?`<button type="button" class="ma-lnk" onclick="supRestaurar()">${ico('refresh')}Restaurar sugeridos</button>`:''}</div>
    <div class="pn-rc"><span>Foto del producto (opcional)</span><div class="nr-foto">${S.foto?`<img src="${S.foto}" alt="" width="120" height="120" style="object-fit:contain;background:#fff">`:`<span class="ma-ph">${ico('camera')}</span>`}
      <label class="sd-b">${ico('camera')}${S.foto?'Cambiar foto':'Tomar o subir foto'}<input type="file" accept="image/*" hidden onchange="supFoto(this)"></label>${S.foto?`<button type="button" class="ma-lnk dng" onclick="SUPE.foto='';SUPE.fotoCambio=true;supNuevoRender()">Quitar</button>`:''}</div></div>
    <label class="pn-rc"><span>Nota para el socio</span><input class="sf-in${supEstilo('nota')}" maxlength="200" value="${esc(S.nota)}" placeholder="Ej. Mézclala con agua" oninput="supSet(this,'nota')"></label>
    <div class="pn-acc" style="margin-top:14px">${S.base?(NSUP[S.id]?`<button type="button" class="sd-b" onclick="supBorrar('${esc(S.id)}')">${ico('refresh')}Restaurar la base</button>`:''):S.id?`<button type="button" class="sd-b rt-dng" onclick="supBorrar('${esc(S.id)}')">${ico('trash')}Borrar</button>`:''}<button type="button" class="sd-b" onclick="pnAuxCerrar()">Cancelar</button>
      <button type="button" class="sd-pri" onclick="supGuardar()">${S.ctx&&!S.id?'Guardar y asignar':'Guardar suplemento'}</button></div>`);
}
async function supFoto(inp){
  const f=inp.files&&inp.files[0]; inp.value=''; if(!f) return;
  try{ let d=await aparComprimir(f,480); if(d.length>190000) d=await aparComprimir(f,360); if(d.length>190000){ showToast('La foto es muy pesada'); return; }
    SUPE.foto=d; SUPE.fotoCambio=true; supNuevoRender(); }catch(e){ showToast('No se pudo usar esa imagen'); }
}
function supGuardar(){
  const S=SUPE; if(!S) return;
  const n=limpiarTexto(S.n).slice(0,60), num=v=>{ const x=parseFloat(String(v||'').replace(',','.')); return x>=0?Math.round(x*10)/10:null; };
  if(!n){ showToast('Ponle nombre al suplemento'); return; }
  if(!limpiarTexto(S.dosis)){ showToast('Escribe la dosis'); return; }
  const m={k:num(S.k),p:num(S.p),c:num(S.c),l:num(S.l)};
  if(m.k!=null&&m.k>1500||[m.p,m.c,m.l].some(v=>v!=null&&v>300)){ showToast('Revisa el aporte por dosis'); return; }
  const id=S.id||pnId(), prev=NSUP[id]||{};   // la base se guarda como b-<tipo>
  const x={n, tipo:S.tipo, marca:limpiarTexto(S.marca).slice(0,40), dosis:limpiarTexto(S.dosis).slice(0,80), cuando:S.cuando, dias:S.dias, nota:limpiarTexto(S.nota).slice(0,200),
    foto:S.fotoCambio?!!S.foto:!!prev.foto, autor:prev.autor||pqStaffNombre(), autorId:prev.autorId||staffActivoEntId||'', fecha:fechaISO(new Date())};
  if(m.k) x.m={k:m.k, p:m.p||0, c:m.c||0, l:m.l||0};
  NSUP[id]=x; fbEncolar('/nutri/suple/'+id,'set',x);
  if(S.fotoCambio){ NFOTO['s-'+id]=S.foto||''; fbEncolar('/nutri/fotos/s-'+id,S.foto?'set':'remove',S.foto||undefined); }
  supGuardarLocal(); const ctx=S.ctx, nuevo=!S.id; SUPE=null; pnAuxCerrar();
  if(ctx&&nuevo){ const st=supEstado(ctx); if(st){ st.on=true; st.items.push(supItem(supDe(id))); supCommit(ctx,ctx==='ficha'?'Suplemento registrado y asignado':''); } }
  else { if(PN) pnRender(); supFichaPintar(); }
  if(document.getElementById('nr-cuerpo')) nrPanelRender();
  showToast(nuevo?'Suplemento guardado en el catálogo':'Suplemento actualizado. Los socios que ya lo tienen conservan su dosis y horario');
}
function supBorrar(id){
  const base=id.indexOf('b-')===0;
  uiConfirm(base?'¿Regresar este suplemento a los valores de la base? Se quitan su foto y los cambios.':'¿Borrar este suplemento del catálogo? Los socios que ya lo tienen asignado lo siguen viendo hasta que se los quites.',()=>{
    delete NSUP[id]; fbEncolar('/nutri/suple/'+id,'remove'); fbEncolar('/nutri/fotos/s-'+id,'remove'); delete NFOTO['s-'+id];
    supGuardarLocal(); SUPE=null; pnAuxCerrar(); if(PN) pnRender(); supFichaPintar(); if(document.getElementById('nr-cuerpo')) nrPanelRender(); showToast(base?'Suplemento base restaurado':'Suplemento borrado');
  },base?{label:'Restaurar'}:{label:'Borrar',danger:true});
}

// Pestaña "Suplementos" en Herramientas del nutriólogo
function supPanelHTML(){
  const L=supLista();
  return `<p class="pn-nota">La base del gimnasio trae valores sugeridos. Registra las marcas que recomiendas, con su foto: aparecen para asignar en la ficha del socio y en el plan.</p>
    <div class="ma-tools"><button type="button" class="sd-pri" onclick="supNuevo('')">${ico('plus')}Nuevo suplemento</button></div>
    <ul class="sp-lista sp-cat">${L.map(x=>{ const ed=x.base?supPuede():(staffRol==='coordinador'||x.autorId===staffActivoEntId);
      return `<li class="sp-li">${supMiniHTML(x)}<div class="sp-tx"><b>${esc(x.n)}${x.marca?` <span class="sp-marca">${esc(x.marca)}</span>`:''} ${x.base?'<em class="sp-base">Base</em>':'<em class="sp-gym">Del nutriólogo</em>'}</b>
        <small>${esc(supResumen(x))}${x.m?' · '+pnNum(x.m.k)+' kcal, '+pnNum(x.m.p)+' g proteína':''}${x.autor?' · '+esc(x.autor):''}</small></div>
        ${ed?`<button type="button" class="ma-lnk" onclick="supNuevo('','${esc(x.id)}')">${x.base&&!x.foto?ico('camera')+'Foto':ico('pencil')+'Editar'}</button>`:''}</li>`; }).join('')}</ul>`;
}

// ═════════════ App del socio: tarjeta "Tu suplementación" ═════════════
function supHoyToca(s,x){
  if(x.dias==='todos') return true;
  let t='medio'; try{ t=pnTipoDia(s,PN_DIA_JS[new Date().getDay()]).t; }catch(e){}
  return x.dias==='entreno'?t!=='descanso':t==='descanso';
}
function supSocioHTML(s){
  const st=s&&s.suple; if(!st||!st.on||supMenor(s)) return '';
  const items=comoArray(st.items).filter(Boolean); if(!items.length) return '';
  return `<section class="nx-sup" aria-label="Tu suplementación">
    <div class="nx-sup-h"><h3>Tu suplementación</h3><small>Indicado por ${esc(st.por||'tu nutriólogo')}</small></div>
    <ul>${items.map(x=>{ const hoy=supHoyToca(s,x);
      return `<li class="${hoy?'':'no'}">${supMiniHTML(x)}<div><b>${esc(x.n)}</b>${x.marca?`<span class="m">${esc(x.marca)}</span>`:''}
        <span class="d">${esc(x.dosis)}${x.nota?' · '+esc(x.nota):''}</span>
        <span class="w">${esc(supCuandoTxt(x.cuando))}${x.dias!=='todos'?' · '+(hoy?'hoy sí':'hoy no toca'):''}</span></div></li>`; }).join('')}</ul>
    <p>${st.nota?esc(st.nota)+'<br>':''}Si tienes alguna condición médica, estás embarazada o tomas medicamentos, consúltalo con tu médico antes de tomarlos.</p>
  </section>`;
}

// ═════════════ Carga y enganches ═════════════
function supGuardarLocal(){ try{ localStorage.setItem('nutri_suple',JSON.stringify(NSUP)); }catch(e){} }
(function(){ try{ NSUP=JSON.parse(localStorage.getItem('nutri_suple'))||{}; }catch(e){ NSUP={}; } })();
(function(){
  if(typeof nrEscuchar==='function'){
    const o=nrEscuchar;
    window.nrEscuchar=nrEscuchar=function(){
      const r=o.apply(this,arguments);
      try{ if(!nsupRef&&typeof fbDB!=='undefined'&&fbDB&&fbListo&&typeof fbEsStaff!=='undefined'&&fbEsStaff){
        nsupRef=fbDB.ref('/nutri/suple'); nsupRef.on('value',sn=>{ NSUP=sn.val()||{}; supGuardarLocal(); },e=>{ console.warn('suple',e&&e.code); nsupRef=null; }); } }catch(e){}
      return r;
    };
  }
  // Entrada A: debajo de la tarjeta "Plan de alimentación" de la ficha
  if(typeof bloqueNutricionStaff==='function'){
    const o=bloqueNutricionStaff;
    window.bloqueNutricionStaff=bloqueNutricionStaff=function(s){
      const h=o.apply(this,arguments); if(!s||!nutPuedeEditar(s)||!supPuede()) return h;
      const card=supFichaHTML(s), k=h.indexOf('<section class="pn-cta">');
      if(k<0) return card+h;
      const f=h.indexOf('</section>',k)+'</section>'.length; return h.slice(0,f)+card+h.slice(f);
    };
  }
  // App del socio: debajo del resumen del día
  if(typeof nutTabHTML==='function'){
    const o=nutTabHTML;
    window.nutTabHTML=nutTabHTML=function(s){
      const h=o.apply(this,arguments), c=supSocioHTML(s); if(!c||typeof h!=='string') return h;
      const k=h.indexOf('<section class="nx-dia"'); return k<0?h+c:h.slice(0,k)+c+h.slice(k);
    };
  }
})();
