/* ═══ Reto Fit CCA: registro de quién aceptó el Aviso de Privacidad, y cuándo ═══
   Módulo cargado por index.html en orden (script clásico: comparte el ámbito global). Estilos en css/cine.css.
   · Al crear la cuenta (js/36 y js/79) hay que marcar la casilla del aviso; sin ella no se crea.
   · Cada aceptación se guarda en /consentimientos/<uid>/<llave> y ya no se puede cambiar (firebase-rules.json):
       v  versión del aviso        ts fecha y hora del SERVIDOR de Firebase (no la del celular)
       d  hora del celular         m  medio: 'registro' (al crear la cuenta) o 'entrada' (se le pidió al entrar)
       t  'cliente' o 'staff'      n  nombre      c  correo
     Se borra completo solo si la persona elimina su cuenta (así lo promete el aviso).
   · Si no hay señal, queda guardada en el celular y se sube la siguiente vez que abra la app.
   · Quien ya tenía cuenta y no ha aceptado la versión vigente ve el aviso al entrar.
   · El socio lo consulta en Perfil → Aviso de privacidad; el director ve a todos en Menú → Avisos de privacidad. ═══ */

// ── Copia en el celular, por cuenta: {k:llave, v, d, ts, m, t, n, c, pend} ──
const consLS=uid=>'rf_consent_'+uid;
function consLocal(uid){ try{ return JSON.parse(localStorage.getItem(consLS(uid)))||null; }catch(e){ return null; } }
function consLocalGuardar(uid,r){ try{ r?localStorage.setItem(consLS(uid),JSON.stringify(r)):localStorage.removeItem(consLS(uid)); }catch(e){} }
function consFechaHora(ms){
  const f=new Date(ms); if(!ms || isNaN(f)) return '—';
  return f.toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'})+', '+f.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit',hour12:true});
}

// ── Guardar una aceptación ──
function consentRegistrar(user, medio, tipo, nombre){
  const r={k:fbDB.ref('/consentimientos').push().key, v:privVersion(), d:Date.now(), m:medio, t:tipo, n:String(nombre||user.displayName||'').slice(0,80), c:String(user.email||'').slice(0,120), pend:1};
  consLocalGuardar(user.uid,r);
  return consentSubir(user);
}
let consSubiendo='';
async function consentSubir(user){
  const uid=user.uid, r=consLocal(uid); if(!r || !r.pend || !fbDB || consSubiendo===r.k) return;
  consSubiendo=r.k;
  const ref=fbDB.ref('/consentimientos/'+uid+'/'+r.k);
  const listo=ts=>{ const x=consLocal(uid); if(x && x.k===r.k){ delete x.pend; x.ts=ts||r.d; consLocalGuardar(uid,x); } };
  try{
    await user.getIdToken(true);   // la sesión pudo venir de anónima: las reglas piden la cuenta con correo
    await ref.set({v:r.v, ts:firebase.database.ServerValue.TIMESTAMP, d:r.d, m:r.m, t:r.t, n:r.n, c:r.c});
    listo((await ref.child('ts').once('value')).val());
  }catch(e){
    // Si un intento anterior sí llegó, las reglas rechazan repetirlo: basta con leerlo. Si no, se reintenta al volver a entrar.
    try{ const v=(await ref.once('value')).val(); if(v){ listo(v.ts); return; } }catch(_){}
    console.warn('Consentimiento pendiente de subir',e);
  }finally{ consSubiendo=''; }
}
// La aceptación más reciente guardada en Firebase para esa cuenta. Lanza error si no se pudo leer.
async function consentLeer(uid){
  const v=(await Promise.race([fbDB.ref('/consentimientos/'+uid).once('value'), new Promise((_,no)=>setTimeout(()=>no(new Error('sin respuesta')),7000))])).val();
  const l=Object.entries(v||{}).map(([k,x])=>Object.assign({k},x)).sort((a,b)=>b.ts-a.ts);
  return l[0]||null;
}
// Lo que se copia dentro del expediente del socio
function consentParaSocio(uid){
  const r=consLocal(uid);
  return r ? {aviso:r.v, fecha:new Date(r.ts||r.d).toISOString(), medio:r.m} : null;
}

// ── Al entrar: ¿ya aceptó la versión vigente? Si no, se le muestra y no puede seguir sin decidir ──
let consRevisando=false;
async function consentRevisar(){
  if(consRevisando || !fbListo || !fbAuth || (typeof vistaSocioActiva==='function' && vistaSocioActiva())) return;
  consRevisando=true;
  try{
    await fbPrimerEstado;
    const u=fbAuth.currentUser; if(!u || u.isAnonymous || fbEsStaff || fbRolError) return;
    const uid=u.uid, socio=()=>activeSocio && activeSocio.code===uid ? activeSocio : null;
    const copiar=()=>{ const s=socio(), c=consentParaSocio(uid); if(s && c && !consentimientoVigente(s)){ s.consentimiento=c; dbSave(uid); } };
    let r=consLocal(uid);
    if(r && r.v===privVersion()){ copiar(); if(r.pend) consentSubir(u); return; }
    if(consentimientoVigente(socio())) return;               // lo aceptó antes de que existiera este registro
    try{ r=await consentLeer(uid); }
    catch(e){ if(!String(e&&(e.code||e.message)||'').toLowerCase().includes('permission')) return; r=null; }   // sin señal: se pregunta la próxima vez
    if(!fbAuth.currentUser || fbAuth.currentUser.uid!==uid) return;
    if(r && r.v===privVersion()){ consLocalGuardar(uid,r); copiar(); return; }
    abrirAvisoPrivacidad('consent', ok=>{
      if(!ok){ logoutSocio(); showToast('Para usar la app necesitas aceptar el Aviso de Privacidad.'); return; }
      const s=socio();
      consentRegistrar(u,'entrada','cliente', s?tc(s.nombre):u.displayName);
      copiar();
      showToast('✓ Aviso de Privacidad aceptado');
      if(s && document.getElementById('dsec-perfil')?.classList.contains('on')) renderPerfilTab();
    });
  }finally{ consRevisando=false; }
}

// ── Casilla de la pantalla de registro ──
function regPrivOk(){
  const c=document.getElementById('reg-priv'); if(c && c.checked) return true;
  cuentaErr('reg-err','Para crear tu cuenta, lee y acepta el Aviso de Privacidad.');
  if(c) c.focus();
  return false;
}

// ── Mi copia: el aviso con mi fecha de aceptación (Perfil del socio y Menú del staff) ──
function consentReciboTxt(c){ return c ? `Lo aceptaste el <b>${esc(consFechaHora(c.ms))}</b> · versión ${esc(c.v||'')}` : 'Sin fecha de aceptación registrada.'; }
function consentMio(uid, s){
  const r=uid&&consLocal(uid); if(r) return {ms:r.ts||r.d, v:r.v};
  const c=s&&s.consentimiento; return c&&c.fecha ? {ms:Date.parse(c.fecha), v:c.aviso} : null;
}
function consentFilaPerfilHTML(s){
  const c=consentMio(s.code,s);
  return `<button type="button" class="pf-row" onclick="abrirMiAviso()">${it('shield','sm')}<span class="pf-row-t">Aviso de privacidad<small class="pf-priv">${c?'Aceptado el '+esc(consFechaHora(c.ms)):'Consúltalo cuando quieras'}</small></span>${ico('chev')}</button>`;
}
async function abrirMiAviso(){
  const s=activeSocio, uid=s?s.code:cuentaUid();
  abrirAvisoPrivacidad('lectura');
  const caja=document.createElement('p'); caja.className='priv-recibo';
  const pinta=c=>{ caja.innerHTML=ico('shield')+'<span>'+consentReciboTxt(c)+'</span>'; };
  const c=consentMio(uid,s); pinta(c);
  document.getElementById('aviso-cuerpo').prepend(caja);
  if(!c && uid && fbDB && uid===cuentaUid()){ try{ const r=await consentLeer(uid); if(r){ consLocalGuardar(uid,r); pinta({ms:r.ts,v:r.v}); } }catch(e){} }
}

// ── Director: registro de todas las personas ──
let CONS=[], CONS_F='todos', CONS_Q='';
const CONS_MEDIO={registro:'Al crear su cuenta', entrada:'Al entrar a la app', previo:'Al confirmar su plan'};
function consCerrar(){ const m=document.getElementById('modal-cons'); if(m) m.classList.remove('open'); }
async function abrirConsentimientos(){
  if(staffRol!=='coordinador'){ showToast('Solo dirección ve este registro'); return; }
  let m=document.getElementById('modal-cons');
  if(!m){ m=document.createElement('div'); m.className='modal'; m.id='modal-cons'; m.setAttribute('onclick','if(event.target===this)consCerrar()'); document.body.appendChild(m); }
  const cab=`<div class="rg-h"><h2 id="cons-t">Avisos de privacidad</h2><button type="button" class="av3d-cerrar" onclick="consCerrar()" aria-label="Cerrar">✕</button></div>`;
  const caja=h=>{ m.innerHTML=`<div class="mbox rg-box cons-box" role="dialog" aria-modal="true" aria-labelledby="cons-t">${cab}${h}</div>`; };
  caja('<p class="rg-p">Cargando…</p>'); m.classList.add('open');
  CONS=[]; CONS_F='todos'; CONS_Q='';
  try{
    const [cs,ix]=(await Promise.race([Promise.all([fbDB.ref('/consentimientos').once('value'), fbDB.ref('/indice').once('value')]), new Promise((_,no)=>setTimeout(()=>no(new Error('sin respuesta')),12000))])).map(x=>x.val()||{});
    Object.keys(cs).forEach(uid=>{
      const h=Object.values(cs[uid]).sort((a,b)=>b.ts-a.ts), u=h[0], staff=u.t==='staff';
      CONS.push({uid, n:(ix[uid]&&ix[uid].n)||u.n, c:u.c, h, nota:staff?'Staff':(ix[uid]?'':'Sin plan activo'), ok:u.v===privVersion()});
    });
    // Socios que aceptaron antes de que existiera este registro: la fecha está en su expediente
    const faltan=Object.keys(ix).filter(k=>!cs[k] && k.indexOf('demo-')!==0);
    const prev=await Promise.all(faltan.map(k=>fbDB.ref('/socios/'+k+'/consentimiento').once('value').then(x=>x.val())));
    faltan.forEach((k,i)=>{
      const p=prev[i], h=p&&p.fecha?[{v:p.aviso, ts:Date.parse(p.fecha), m:p.medio==='registro'?'previo':p.medio}]:[];
      CONS.push({uid:k, n:ix[k].n, c:'', h, nota:'', ok:!!(h[0]&&h[0].v===privVersion())});
    });
    CONS.sort((a,b)=>((b.h[0]||{}).ts||0)-((a.h[0]||{}).ts||0));
  }catch(e){
    console.warn('consentimientos',e);
    caja('<p class="rg-p">No se pudo cargar el registro. Revisa tu conexión y que las reglas nuevas de Firebase estén publicadas.</p><button type="button" class="sd-pri rg-btn" onclick="abrirConsentimientos()">Reintentar</button>'); return;
  }
  const ok=CONS.filter(x=>x.ok).length, pend=CONS.length-ok;
  caja(`<p class="rg-p">Quién aceptó el aviso, con fecha y hora. El registro no se puede modificar. Versión vigente: ${esc(privVersion())}.</p>
    <label class="cons-q">${ico('search')}<input type="search" placeholder="Buscar por nombre o correo" aria-label="Buscar por nombre o correo" autocomplete="off" oninput="CONS_Q=this.value;consPintar()"></label>
    <div class="ep-rowc" role="group" aria-label="Filtrar">${[['todos','Todos',CONS.length],['ok','Aceptaron',ok],['pend','Pendientes',pend]].map(([k,t,n])=>`<button type="button" class="ch" data-f="${k}" onclick="CONS_F='${k}';consPintar()">${t} · ${n}</button>`).join('')}</div>
    <div id="cons-lista" class="cons-l"></div>
    <button type="button" class="sd-pri rg-btn" onclick="consExportar()">Descargar para Excel</button>`);
  consPintar();
}
function consPintar(){
  const el=document.getElementById('cons-lista'); if(!el) return;
  document.querySelectorAll('#modal-cons .ch').forEach(b=>{ const on=b.dataset.f===CONS_F; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(), q=norm(CONS_Q).trim();
  const L=CONS.filter(x=>(CONS_F==='todos'||x.ok===(CONS_F==='ok')) && (!q || norm(x.n+' '+x.c).includes(q)));
  const linea=r=>`<span class="cons-f"><b>${esc(consFechaHora(r.ts))}</b><small>Versión ${esc(r.v||'')} · ${esc(CONS_MEDIO[r.m]||r.m||'')}${r.d && Math.abs(r.ts-r.d)>6e5?' · hora de su celular: '+esc(consFechaHora(r.d)):''}</small></span>`;
  el.innerHTML=L.length?L.map(x=>`<article class="cons-i${x.ok?'':' pend'}">
      <div class="cons-n"><b>${esc(tc(x.n)||'Sin nombre')}</b>${x.nota?`<em>${esc(x.nota)}</em>`:''}${x.ok?'':'<em class="p">Pendiente</em>'}</div>
      ${x.c?`<small class="cons-c">${esc(x.c)}</small>`:''}
      ${x.h.length?x.h.map(linea).join(''):'<small class="cons-c">Todavía no acepta. Se le pedirá la próxima vez que entre.</small>'}
    </article>`).join(''):'<p class="rg-p">No hay personas con ese filtro.</p>';
}
function consExportar(){
  // Un nombre que empiece con = + - @ lo tomaría Excel como fórmula
  const q=v=>{ let t=String(v==null?'':v); if(/^[=+\-@\t\r]/.test(t)) t="'"+t; return '"'+t.replace(/"/g,'""')+'"'; };
  const dos=n=>String(n).padStart(2,'0');
  const fila=(x,r)=>{ const f=r&&new Date(r.ts); return [tc(x.n), x.c, x.nota==='Staff'?'Staff':'Socio', x.ok?'Aceptado':'Pendiente', f?fechaISO(f):'', f?dos(f.getHours())+':'+dos(f.getMinutes())+':'+dos(f.getSeconds()):'', r?r.v:'', r?(CONS_MEDIO[r.m]||r.m):'', x.uid].map(q).join(','); };
  const filas=[['nombre','correo','tipo','estado','fecha','hora','version_aviso','medio','id_cuenta'].join(',')];
  CONS.forEach(x=>{ (x.h.length?x.h:[null]).forEach(r=>filas.push(fila(x,r))); });
  descargarArchivo('avisos_privacidad_'+fechaISO(new Date())+'.csv','\ufeff'+filas.join('\r\n'),'text/csv;charset=utf-8');
}

// Botón del menú, solo para el director
(function(){
  const o=actualizarBotonMiFilosofia;
  window.actualizarBotonMiFilosofia=actualizarBotonMiFilosofia=function(){
    const r=o.apply(this,arguments);
    const b=document.getElementById('btn-consent'); if(b) b.style.display = staffRol==='coordinador' ? 'inline-block' : 'none';
    return r;
  };
})();
