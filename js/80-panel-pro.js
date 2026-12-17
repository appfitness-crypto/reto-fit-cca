/* ═══ Reto Fit CCA: panel del staff con apariencia de app nativa (estilos en css/panel-pro.css) ═══
   Mismo acomodo; este módulo solo reacomoda y agrega:
   · Semáforo antes del arranque: nadie sale "Urgente" por no tener sesiones si el reto no ha empezado.
     Antes del arranque: dolor = Urgente; sin medición inicial = Atención; lo demás = listo.
   · Lista de socios agrupada (Urgente / Atención / Al día…), "Todos" en el control segmentado,
     menús compactos de Entrenador y Estado, colores de avatar y el porqué del semáforo al pie.
   · Ficha: avatar, acciones a la derecha del nombre, migas con "‹ 3 de 10 ›" y Ctrl+B para la lista.
   · La lista se oculta sola en Rutina y Nutrición (computadora y tablet) y vuelve en Resumen y Progresión.
   · Pestaña inicial según el rol: entrenador → Rutina, nutriólogo → Nutrición, director → Resumen.
   · Resumen: 4 cifras clave y "Pendientes" con su botón, calculados con los datos del socio.
   · Rutina: barra con el estado y "Generar rutina" (sistema, método, deshacer); Nutrición: barra del plan.
   · Indicador de sincronización real (cola de cambios por subir y conexión).
   · Íconos de línea en lugar de emojis en botones del panel. ═══ */
(function(){
  const $=(q,r)=>(r||document).querySelector(q), $$=(q,r)=>[...(r||document).querySelectorAll(q)];
  const ESCRITORIO=()=>matchMedia('(min-width:1024px)').matches;
  const panelOn=()=>{ const p=document.getElementById('s-panel'); return !!(p&&p.classList.contains('on')); };
  const envolver=(nombre,despues)=>{ const o=window[nombre]; if(typeof o!=='function') return; window[nombre]=function(){ const r=o.apply(this,arguments); try{ const x=despues.call(this,r,arguments); return x===undefined?r:x; }catch(e){ console.warn('panel-pro',nombre,e); return r; } }; };

  // ═════════ 1. Semáforo antes del arranque del reto ═════════
  let ofiListo=false;   // /oficial ya respondió: hasta entonces no se acusa a nadie de "sin medición"
  const retoAntes=()=>{ try{ const e=typeof retoEstado==='function'&&retoEstado(); return e&&e.estado==='antes'?e:null; }catch(e){ return null; } };
  const tieneInicial=s=>!!(typeof ofiDe==='function' && ((ofiDe(s.code)||{}).med||{}).ini);
  if(typeof semaforoSocio==='function'){
    const so=semaforoSocio;
    window.semaforoSocio=semaforoSocio=function(s){
      if(!retoAntes()) return so.apply(this,arguments);
      if(s.status==='pendiente') return null;
      if(s.alertaDolor) return 'r';
      if(ofiListo && !tieneInicial(s)) return 'y';
      return 'g';
    };
  }
  if(typeof semaforoMotivo==='function'){
    const mo=semaforoMotivo;
    window.semaforoMotivo=semaforoMotivo=function(s){
      const e=retoAntes(); if(!e) return mo.apply(this,arguments);
      const c=semaforoSocio(s);
      if(c===null||c==='r') return mo.apply(this,arguments);
      if(c==='y') return {c, txt:'Falta su medición inicial'};
      return {c:'g', txt:'Listo para arrancar'};
    };
  }
  if(typeof ofiFichaPintar==='function'){
    const of=ofiFichaPintar;
    window.ofiFichaPintar=ofiFichaPintar=function(){
      const nuevo=!ofiListo; ofiListo=true;
      const r=of.apply(this,arguments);
      try{
        const s=staffActivoId&&getSocio(staffActivoId); if(s) spResumenPintar(s);
        if(nuevo && retoAntes() && panelOn() && typeof staffRenderList==='function') setTimeout(staffRenderList,0);
      }catch(e){}
      return r;
    };
  }

  // ═════════ 2. Íconos de línea en lugar de emojis ═════════
  const EMO=[['🧬','dna'],['🏋️','dumbbell'],['🏋','dumbbell'],['🏠','home'],['📈','up'],['🔑','key'],['🥗','food'],['👥','users'],['➕','plus'],['📚','book'],['📍','pin'],['🏆','trophy'],['📊','chart'],['🎨','palette'],['💾','save'],['⟲','refresh'],['🔥','bolt'],['🗑️','trash'],['🗑','trash'],['🔍','search'],['📏','ruler'],['📋','clipboard'],['✨','spark']];
  function sinEmoji(root){
    if(!root) return;
    $$('button,.tb-btn,.sl-f,.sl-search>span,[role="button"],summary',root).forEach(el=>{
      if(el.dataset.spIco) return;
      const tn=[...el.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
      if(!tn) return;
      const t=tn.textContent.replace(/^\s+/,'');
      const m=EMO.find(([e])=>t.startsWith(e)); if(!m) return;
      el.dataset.spIco='1';
      tn.textContent=t.slice(m[0].length).replace(/^\uFE0F/,'').replace(/^\s+/,'');
      tn.parentNode.insertBefore(document.createRange().createContextualFragment(ico(m[1])),tn);
    });
  }

  // ═════════ 3. Lista de socios ═════════
  const PAL=['#4F7A2C','#1C6E96','#7A5C2E','#5B6B8C','#2E7A6A','#8C4E5E','#3F6E8C','#6E7A2E','#45607A','#7A4E8C','#356B5A','#8A6230'];
  const colorDe=c=>{ let h=0; for(const ch of String(c)) h=(h*31+ch.charCodeAt(0))>>>0; return PAL[h%PAL.length]; };
  const codeDe=el=>{ const m=(el.getAttribute('onclick')||'').match(/'([^']+)'/); return m?m[1]:null; };
  let spOrden=[];   // códigos en el orden en que se ven en la lista (para "‹ 3 de 10 ›")
  const GRUPO={p:['#2F7FB0','Por aprobar'],r:['#C42B37','Urgente'],y:['#D08A00','Atención'],g:['#2E7A3A','Al día'],n:['#8A938F','Sin semáforo'],i:['#8A938F','Inactivos']};
  function listaPulir(){
    const att=document.getElementById('staff-att');
    if(att && !att.querySelector('.sp-todos')){
      const n=$$('#staff-socio-list .sl-item').length;
      att.insertAdjacentHTML('afterbegin',`<button type="button" class="sp-todos" aria-pressed="${!staffSemVal}" onclick="spSemTodos()"><b></b><span>Todos</span></button>`);
    }
    if(att){
      const total=(document.getElementById('slc-todos')||{}).textContent||'';
      const t=att.querySelector('.sp-todos'); if(t){ t.querySelector('b').textContent=total; t.setAttribute('aria-pressed',String(!staffSemVal)); }
    }
    // Entrenador y Estado en una fila
    const head=$('#s-panel .sl-head');
    if(head && !head.querySelector('.sp-filt')){
      const fila=document.createElement('div'); fila.className='sp-filt';
      const ent=document.getElementById('staff-entf'); if(ent) fila.appendChild(ent);
      fila.insertAdjacentHTML('beforeend',`<label class="sp-ml"><span>Estado</span><select id="sp-estado" onchange="staffFiltroDirecto(this.value)" aria-label="Filtrar socios por estado"></select></label>`);
      const ref=document.getElementById('staff-filters')||att; if(ref) ref.insertAdjacentElement('afterend',fila);
    }
    const sel=document.getElementById('sp-estado');
    if(sel){
      const ops=$$('#staff-filters .sl-f').filter(b=>b.style.display!=='none').map(b=>{ const v=((b.getAttribute('onclick')||'').match(/'([^']+)'\)/)||[])[1]; const n=(b.querySelector('i')||{}).textContent||''; const l=[...b.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join('').trim(); return v?{v,l,n}:null; }).filter(Boolean);
      sel.innerHTML=ops.map(o=>`<option value="${esc(o.v)}"${staffFilterVal===o.v?' selected':''}>${esc(o.l)}${o.n!==''?' ('+esc(o.n)+')':''}</option>`).join('');
    }
    // Grupos, colores y pie
    const L=document.getElementById('staff-socio-list'); if(!L) return;
    $$('.sp-sec,.sp-foot',L).forEach(x=>x.remove());
    const items=$$('.sl-item',L); spOrden=items.map(codeDe).filter(Boolean);
    const gr=it=>{ if(it.classList.contains('off')) return 'i'; const d=it.querySelector('.sl-ini .sl-dot'); if(d){ const k=['r','y','g'].find(c=>d.classList.contains(c)); if(k) return k; } const w=it.querySelector('.sl-why'); return w&&/aprobar/i.test(w.textContent)?'p':'n'; };
    const cnt={}; items.forEach(it=>{ const k=gr(it); it.dataset.sp=k; cnt[k]=(cnt[k]||0)+1; });
    let ult=null;
    if(!staffSelModo) items.forEach(it=>{ const k=it.dataset.sp; if(k!==ult){ it.insertAdjacentHTML('beforebegin',`<div class="sp-sec" role="presentation"><i style="background:${GRUPO[k][0]}"></i>${GRUPO[k][1]} · ${cnt[k]}</div>`); ult=k; } });
    items.forEach(it=>{ const c=codeDe(it); const ini=it.querySelector('.sl-ini'); if(c&&ini) ini.style.setProperty('--sp-av',colorDe(c)); });
    if(items.length){
      const e=retoAntes();
      L.insertAdjacentHTML('beforeend',e
        ?`<div class="sp-foot"><b>Antes del arranque</b> (faltan ${e.faltan} día${e.faltan===1?'':'s'}): Urgente = reportó dolor · Atención = falta su medición inicial.</div>`
        :`<div class="sp-foot"><b>Urgente:</b> más de 7 días sin entrenar o reportó dolor · <b>Atención:</b> faltan sesiones o se estancó.</div>`);
    }
    sinEmoji($('#s-panel .staff-side'));
  }
  window.spSemTodos=function(){ if(staffSemVal) staffFiltroSem(staffSemVal); };
  envolver('staffRenderList',()=>{ listaPulir(); spSyncPintar(); });

  // ═════════ 4. Lista visible u oculta ═════════
  let spManual=false;
  function spLista(ver){
    const p=document.getElementById('s-panel'); if(!p) return;
    p.classList.toggle('side-min',!ver);
    const b=$('.sp-crumb .sp-lista'); if(b) b.innerHTML=ver?`${ico('chevl')}<span>Ocultar lista</span>`:`${ico('menu')}<span>Socios</span><span style="color:var(--sp-tx3)">${spOrden.length||''}</span>`;
    const k=$('.sp-crumb kbd'); if(k) k.title=ver?'Ctrl+B oculta la lista':'Ctrl+B muestra la lista';
  }
  window.spListaAlt=function(){
    if(!ESCRITORIO()){ if(typeof staffVolverLista==='function') staffVolverLista(); return; }
    const p=document.getElementById('s-panel'); spManual=true; spLista(!!(p&&p.classList.contains('side-min')));
  };
  window.spSocioMover=function(d){
    if(!spOrden.length||!staffActivoId) return;
    const i=spOrden.indexOf(staffActivoId), j=i<0?0:Math.min(spOrden.length-1,Math.max(0,i+d));
    if(j!==i) staffOpenSocio(spOrden[j]);
  };
  function spAutoLista(tab){
    if(!ESCRITORIO()||spManual) return;
    spLista(!(tab==='rutina'||tab==='nutricion'));
  }
  envolver('staffSetTab',(r,a)=>{ spManual=false; spAutoLista(a[0]); });
  document.addEventListener('keydown',ev=>{
    if(!panelOn()||!(ev.ctrlKey||ev.metaKey)||ev.altKey||ev.shiftKey) return;
    if(ev.key==='b'||ev.key==='B'){ if(!document.getElementById('staff-content')) return; ev.preventDefault(); spListaAlt(); }
  });

  // ═════════ 5. Pestaña inicial según el rol ═════════
  if(typeof staffOpenSocio==='function'){
    const oo=staffOpenSocio;
    window.staffOpenSocio=staffOpenSocio=function(code){
      if(staffTabCode!==code){
        const s=getSocio(code);
        if(s && !s._lite){
          staffTabCode=code; staffProgSel='actual'; spManual=false;
          staffTab=s.status==='pendiente'?'rutina'
            :(typeof fbNutri!=='undefined'&&fbNutri)?'nutricion'
            :staffRol==='coordinador'?'evolucion':'rutina';
        }
      }
      return oo.apply(this,arguments);
    };
  }

  // ═════════ 6. Ficha: migas, avatar y acciones ═════════
  function fichaPulir(s){
    const fx=$('#staff-content .sd.fx'); if(!fx||!s) return;
    const head=$('.fx-head',fx);
    if(head && !head.querySelector('.sp-av')){
      const ini=tc(s.nombre||'').replace(/\(.*?\)/g,'').split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
      head.insertAdjacentHTML('afterbegin',`<div class="sp-av" aria-hidden="true" style="background:linear-gradient(150deg,${colorDe(s.code)},#145678)">${esc(ini)}</div>`);
    }
    const acc=$('#staff-content .fx-acc');
    if(head && !head.querySelector('.sp-acts')){
      const a=document.createElement('div'); a.className='sp-acts';
      if(acc) [...acc.children].forEach(c=>a.appendChild(c));
      $$('.fx-chat small',a).forEach(sm=>{ if(/pasar|chat/i.test(sm.textContent)) sm.remove(); });
      head.appendChild(a);
    }
    if(acc) acc.remove();
    if(!$('.sp-crumb',fx)){
      const i=spOrden.indexOf(s.code), N=spOrden.length;
      fx.insertAdjacentHTML('afterbegin',`<div class="sp-crumb">
        <button type="button" class="sp-b sp-lista" onclick="spListaAlt()"></button><span class="sp-sep">/</span><span class="sp-nm">${esc(tc(s.nombre||''))}</span>
        <span class="sp-ml">${i>=0&&N?(i+1)+' de '+N:''}</span>
        <button type="button" class="sp-b sp-ib" onclick="spSocioMover(-1)" aria-label="Socio anterior"${i<=0?' disabled':''}>${ico('chevl')}</button>
        <button type="button" class="sp-b sp-ib" onclick="spSocioMover(1)" aria-label="Socio siguiente"${i<0||i>=N-1?' disabled':''}>${ico('chev')}</button>
        <kbd aria-hidden="true">Ctrl B</kbd></div>`);
    }
    const p=document.getElementById('s-panel');
    if(ESCRITORIO()){ if(!spManual) spLista(!(staffTab==='rutina'||staffTab==='nutricion')); else spLista(!(p&&p.classList.contains('side-min'))); }
    else { const b=$('.sp-crumb .sp-lista',fx); if(b) b.innerHTML=`${ico('chevl')}<span>Socios</span>`; const k=$('.sp-crumb kbd',fx); if(k) k.hidden=true; }
    spResumenPintar(s);
    spResumenAcomodar(s);
    sinEmoji(fx);
  }
  envolver('staffRenderContent',(r,a)=>fichaPulir(a[0]));

  // ═════════ 7. Resumen: cifras clave y pendientes ═════════
  function spResumenHTML(s){
    const ev=calcEvolucion(s), an=analisisSocio(s), e=retoAntes();
    const med=(typeof ofiDe==='function'&&(ofiDe(s.code)||{}).med)||{}, nMed=['ini','mid','fin'].filter(k=>med[k]).length;
    const dias=parseInt(s.dias)||0, sem=ev.estaSemana||0, dp=ev.deltaPeso;
    const obj=String(s.objetivo||'');
    const pesoBueno=dp==null||dp===0?'':/grasa|peso|perder/i.test(obj)?(dp<0?'ok':'bad'):/m[uú]sculo|masa/i.test(obj)?(dp>0?'ok':''):'';
    const kpis=`<div class="sp-card sp-kpis">
      <div class="sp-kpi"><span>${ico('calendar')}Esta semana</span><b>${sem}<small>/ ${dias||'—'}</small></b><div class="sp-bar"><i style="width:${dias?Math.min(100,Math.round(sem/dias*100)):0}%"></i></div></div>
      <div class="sp-kpi"><span>${ico('chart')}Asistencia · 4 sem</span><b>${ev.total?esc(ev.adherencia)+'<small>%</small>':'—'}</b><em>${ev.total?ev.total+' sesiones en total':e?'Empieza a contar con el reto':'Empieza con su 1.ª sesión'}</em></div>
      <div class="sp-kpi"><span>${ico('clipboard')}Mediciones oficiales</span><b>${nMed}<small>/ 3</small></b><div class="sp-bar"><i style="width:${Math.round(nMed/3*100)}%"></i></div></div>
      <div class="sp-kpi"><span>${ico('scale')}Cambio de peso</span><b class="${pesoBueno}">${dp==null?'—':(dp>0?'+':dp<0?'−':'')+Math.abs(dp)+'<small>kg</small>'}</b><em>${esc(sc(s.objetivo)||'')}</em></div>
    </div>`;
    const T=[];
    if(!nMed && s.status!=='pendiente') T.push({k:'ofi',c:'wa',i:'camera',t:'Medición inicial con InBody',d:'Con ella se calcula su resultado en el reto (40 pts).',b:`<button type="button" class="sp-b sp-pri" onclick="ofiAbrir('${esc(s.code)}')">${ico('camera')}Capturar inicial</button>`});
    if(s.status==='activo' && !e){
      if(an.diasSin===null) T.push({k:'ses',c:'bad',i:'dumbbell',t:'Primera sesión',d:'Todavía no registra ninguna; su plan tiene '+(dias||'—')+' días por semana.',b:`<button type="button" class="sp-b" onclick="chatAbrir('${esc(s.code)}')">${ico('chat')}Escribirle</button>`});
      else if(an.diasSin>7) T.push({k:'ses',c:'bad',i:'clock',t:an.diasSin+' días sin entrenar',d:'Su última sesión fue hace '+an.diasSin+' días.',b:`<button type="button" class="sp-b" onclick="chatAbrir('${esc(s.code)}')">${ico('chat')}Escribirle</button>`});
    }
    if(typeof pqNecesitaAccion==='function' && s.status!=='pendiente' && pqNecesitaAccion(s)) T.push({k:'prog',c:'ac',i:'up',t:'Toca progresar cargas',d:'Ya cumple lo que pedía su bloque: revisa el siguiente.',b:`<button type="button" class="sp-b" onclick="staffSetTab('progresion')">Revisar progresión</button>`});
    const plan=s.nutricion&&s.nutricion.plan;
    if(typeof nutPuedeEditar==='function' && nutPuedeEditar(s) && !(plan&&plan.tipo==='nutri') && (staffRol==='coordinador'||(typeof fbNutri!=='undefined'&&fbNutri))) T.push({k:'plan',c:'ok',i:'leaf',t:'Plan de alimentación sin revisar',d:'Hoy ve el plan automático de la app.',b:`<button type="button" class="sp-b" onclick="staffSetTab('nutricion')">Revisar plan</button>`});
    const pend=`<div><div class="sp-h">Pendientes <small>${T.length||''}</small></div><div class="sp-card">${T.length
      ?T.map(x=>`<div class="sp-todo" data-p="${x.k}"><div class="sp-tic ${x.c}">${ico(x.i)}</div><div class="sp-tx"><b>${x.t}</b><span>${x.d}</span></div>${x.b}</div>`).join('')
      :`<div class="sp-todo"><div class="sp-tic ok">${ico('check')}</div><div class="sp-tx"><b>Nada pendiente</b><span>Va al corriente con su plan, sus mediciones y su progresión.</span></div></div>`}</div></div>`;
    return {kpis,pend};
  }
  function spResumenPintar(s){
    const g=$('#sdp-evolucion .fx-grid'); if(!g||!s) return;
    let h; try{ h=spResumenHTML(s); }catch(e){ console.warn('panel-pro resumen',e); return; }
    let k=$('.sp-res-k',g), p=$('.sp-res-p',g);
    if(!k){ g.insertAdjacentHTML('afterbegin','<div class="fx-full sp-res sp-res-k"></div>'); k=$('.sp-res-k',g); }
    if(!p){
      k.insertAdjacentHTML('afterend','<div class="fx-full sp-res sp-res-p"></div>'); p=$('.sp-res-p',g);
    }
    k.innerHTML=h.kpis; p.innerHTML=h.pend;
  }

  // Resumen en dos columnas que no dejan huecos: a la izquierda la semana, el peso y las cargas; a la derecha los datos.
  // Antes del arranque los días pasados no salen como faltas. Eliminar socio va al final, en su propia franja.
  function spResumenAcomodar(s){
    const g=$('#sdp-evolucion .fx-grid'); if(!g||!s) return;
    if(retoAntes()) $$('.fx-wk i.miss',g).forEach(i=>{ i.className='pre'; i.innerHTML=''; i.title=(i.title||'').replace(/faltó$/,'antes del arranque'); });
    if(!g.querySelector(':scope>.sp-cols')){
      const secs=$$(':scope>section.fx-sec:not(.fx-full)',g); const datos=secs.find(x=>x.querySelector('.fx-dl'));
      if(secs.length>1&&datos){
        const w=document.createElement('div'); w.className='fx-full sp-cols';
        const a=document.createElement('div'), b=document.createElement('div'); a.className=b.className='sp-col';
        secs[0].before(w); secs.forEach(x=>(x===datos?b:a).appendChild(x)); w.append(a,b);
      }
    }
    const del=$('#staff-content .fx-del');
    if(del && !del.closest('.sp-zona')){
      const z=document.createElement('div'); z.className='fx-full sp-zona';
      z.innerHTML='<div><b>Eliminar socio</b><span>Borra su ficha del sistema. Te pedirá confirmación antes de hacerlo.</span></div>';
      del.innerHTML=ico('trash')+'Eliminar'; z.appendChild(del); g.appendChild(z);
    }
  }

  // ═════════ 8. Rutina: barra con "Generar rutina" ═════════
  window.spPDFRutina=async function(code){
    const s=getSocio(code); if(!s||typeof generarPDFRutina!=='function') return;
    const prev=typeof activeSocio!=='undefined'?activeSocio:null;
    try{ activeSocio=s; await generarPDFRutina(); } finally{ activeSocio=prev; }
  };
  const conDesc=(html,desc)=>html?html.replace(/<\/button>\s*$/,`<small>${desc}</small></button>`):'';
  envolver('rtRutinaHTML',(h,a)=>{
    const s=a[0]; if(!s||typeof h!=='string') return h;
    const n=DIAS_ORDER.filter(k=>comoArray(s.rutina&&s.rutina[k]&&s.rutina[k].ejercicios).length).length;
    const e=typeof retoEstado==='function'?retoEstado():null;
    const fase=e&&e.estado==='en curso'&&e.fase?' · '+esc(e.fase.nombre||''):'';
    const ent=(DB.entrenadores[s.entrenadorId]&&DB.entrenadores[s.entrenadorId].nombre)||'';
    const sucio=typeof staffDirty!=='undefined'&&staffDirty.has(s.code);
    const est=s.status==='pendiente'?`<i class="sp-st wa">${ico('warn')}Por aprobar</i>`:sucio?`<i class="sp-st ac">${ico('pencil')}Cambios sin guardar</i>`:`<i class="sp-st ok">${ico('check')}Activa</i>`;
    const modo=s.modo==='casa'?'Rutina en casa':'Hecha con la filosofía de su entrenador';
    const sis=typeof staffBotonSistemaHTML==='function'?conDesc(staffBotonSistemaHTML(s),'Con sus días, su nivel, su objetivo y su entorno'):'';
    const met=typeof staffBotonMetodoHTML==='function'?conDesc(staffBotonMetodoHTML(s),'Split, periodización, reps e intensidad del método'):'';
    const des=staffRutBackup&&staffRutBackup[s.code]?`<hr><button type="button" class="sd-b" onclick="staffDeshacerBase('${s.code}')">${ico('refresh')}Deshacer rutina cargada<small>Regresa a la que tenía antes</small></button>`:'';
    const gen=(sis||met)?`<details class="sp-gen"><summary class="sp-b sp-pri">${ico('spark')}Generar rutina${ico('chev')}</summary><div class="sp-menu" role="menu">${sis}${met}${des}</div></details>`:'';
    const bar=`<div class="sp-bar-t"><div class="sp-t"><b>Rutina de ${n} día${n===1?'':'s'}${fase}</b><span>${est}${esc(modo)}${ent?' · '+esc(tc(ent)):''}</span></div>
      <div class="sp-acc"><button type="button" class="sd-b" onclick="staffEnriquecer('${s.code}')" title="Agrega métodos de intensidad y opciones por área ocupada donde falten, según tu filosofía">${ico('spark')}Métodos y opciones</button>${typeof casaBarraHTML==='function'?casaBarraHTML(s):''}<button type="button" class="sd-b" onclick="spPDFRutina('${s.code}')">${ico('download')}PDF</button>${gen}</div></div>`;
    return h.replace(/<details class="rt-opc">[\s\S]*?<\/details>/,bar);
  });
  // cerrar el menú al elegir o al tocar fuera
  document.addEventListener('click',ev=>{ $$('.sp-gen[open]').forEach(d=>{ if(!d.contains(ev.target)||ev.target.closest('.sp-menu .sd-b')) d.open=false; }); });
  document.addEventListener('keydown',ev=>{ if(ev.key==='Escape') $$('.sp-gen[open]').forEach(d=>{ d.open=false; const s=d.querySelector('summary'); if(s) s.focus(); }); });
  envolver('rtRefrescar',(r,a)=>{ sinEmoji(document.getElementById('sdp-rutina')); });

  // ═════════ 9. Nutrición: barra del plan ═════════
  envolver('bloqueNutricionStaff',(h,a)=>{
    const s=a[0]; if(!s||typeof h!=='string'||h.indexOf('pn-cta')<0) return h;
    const plan=s.nutricion&&s.nutricion.plan, hecho=plan&&plan.tipo==='nutri';
    const nut=s.nutriologoId&&DB.entrenadores&&DB.entrenadores[s.nutriologoId];
    const est=hecho?`<i class="sp-st ok">${ico('check')}Ajustado por ${esc(plan.por||'nutrición')}</i>${plan.fecha?esc(fmtFecha(plan.fecha)):''}`:`<i class="sp-st wa">${ico('warn')}Automático, sin revisar</i>Ve el plan que calcula la app`;
    const bar=`<div class="sp-bar-t"><div class="sp-t"><b>Plan de alimentación</b><span>${est}${nut?' · '+esc(tc(nut.nombre||'')):' · sin nutriólogo asignado'}</span></div>
      <div class="sp-acc"><button type="button" class="sp-b sp-pri" onclick="pnAbrir('${esc(s.code)}')">${ico('leaf')}${hecho?'Editar plan':'Generar plan'}</button></div></div>`;
    return bar+h;
  });

  // ═════════ 10. Indicador de sincronización ═════════
  function spSyncPintar(){
    const box=$('#s-panel .staff-tb-actions'); if(!box) return;
    let el=document.getElementById('sp-sync');
    if(!el){ box.insertAdjacentHTML('afterbegin','<span class="sp-sync" id="sp-sync" role="status" aria-live="polite"><i></i><span></span></span>'); el=document.getElementById('sp-sync'); }
    const pend=(typeof OUTBOX!=='undefined'&&Array.isArray(OUTBOX))?OUTBOX.filter(x=>x&&x.st).length:0;
    const enLinea=navigator.onLine!==false, fb=typeof fbListo!=='undefined'&&fbListo;
    let cls='', txt='Sincronizado';
    if(!enLinea){ cls='off'; txt='Sin conexión'+(pend?' · '+pend+' por subir':''); }
    else if(!fb){ cls='local'; txt='Guardado en este equipo'; }
    else if(pend){ cls='sube'; txt='Subiendo '+pend+' cambio'+(pend===1?'':'s'); }
    el.className='sp-sync'+(cls?' '+cls:''); el.title=txt;
    const sp=el.querySelector('span'); if(sp.textContent!==txt) sp.textContent=txt;
  }
  window.addEventListener('online',spSyncPintar); window.addEventListener('offline',spSyncPintar);
  setInterval(()=>{ if(panelOn()) spSyncPintar(); },3000);

  // Menú del staff y barra superior: sin emojis
  envolver('staffMenu',()=>{ sinEmoji(document.body); });
  document.addEventListener('DOMContentLoaded',()=>{ sinEmoji($('#s-panel .staff-topbar')); sinEmoji($('#s-panel .staff-side')); });
  sinEmoji($('#s-panel .staff-topbar')); sinEmoji($('#s-panel .staff-side'));
})();
