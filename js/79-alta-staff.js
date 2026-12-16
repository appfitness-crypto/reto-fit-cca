/* ═══ Reto Fit CCA: alta propia de entrenadores y nutriólogos con una clave de registro ═══
   Módulo cargado por index.html en orden (script clásico: comparte el ámbito global).
   · El director pone dos claves en Menú → Claves de registro del staff: una para entrenadores y otra para nutriólogos.
     Se guardan en /staffClaves (solo el director las lee). Se las pasa al staff una vez; puede cambiarlas cuando quiera
     (las cuentas ya creadas no se ven afectadas).
   · En la portada → "Soy entrenador del reto" → "Soy nuevo": nombre, correo, contraseña, qué hace y la clave.
     La app crea la cuenta con su correo (así recupera su contraseña solo) y escribe, en este orden:
       /altaStaff/<uid> {clave, tipo, ts} → /nutris/<uid> (si es nutriólogo) → /roles/<uid> = 'entrenador' → su perfil.
     Las reglas (firebase-rules.json) solo aceptan el rol si la clave coincide con /staffClaves, y /nutris solo con la
     clave de nutrición. Si la clave no coincide, se borra la cuenta recién creada y no queda nada.
   · Qué ve cada quien: el entrenador solo a sus socios asignados (los que entraron con su código);
     el nutriólogo a todos los socios; el director a todos. ═══ */

const ALTA_TIPOS={entrenador:{lbl:'Entrenador', fun:['entrenamiento']}, nutricion:{lbl:'Nutriólogo', fun:['nutricion']}, ambos:{lbl:'Entrenador y nutriólogo', fun:['entrenamiento','nutricion']}};
const CLAVE_LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // sin 0/O ni 1/I
function claveAzar(){ let s=''; const a=new Uint32Array(8); (window.crypto||{}).getRandomValues?crypto.getRandomValues(a):a.forEach((_,i)=>a[i]=Math.random()*1e9); a.forEach(v=>{ s+=CLAVE_LETRAS[v%CLAVE_LETRAS.length]; }); return s.slice(0,4)+'-'+s.slice(4); }
function claveNorm(t){ return String(t||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').trim(); }

// ── Registro del staff ──
async function altaStaffCrear(nombre, correo, pass){
  const tipo=(document.querySelector('input[name="reg-func"]:checked')||{}).value||'entrenador';
  const clave=claveNorm(document.getElementById('reg-clave').value);
  if(!clave){ cuentaErr('reg-err','Escribe la clave de registro que te dio el director.'); return; }
  cuentaErr('reg-err','');
  const btn=document.getElementById('reg-btn'); btn.disabled=true;
  let user=null, paso='cuenta';
  try{
    // Cuenta nueva con su correo. No se convierte la sesión anónima (el staff empieza limpio) ni se cierra antes:
    // crearla ya reemplaza la sesión actual, y cerrar antes haría que la app abriera otra anónima en paralelo.
    user=(await fbAuth.createUserWithEmailAndPassword(correo, pass)).user;
    if(fbAuth.currentUser && fbAuth.currentUser.uid!==user.uid) await fbAuth.updateCurrentUser(user);
    try{ await user.updateProfile({displayName:nombre}); }catch(e){}
    await user.getIdToken(true);
    fbUid=user.uid;
    paso='clave';
    await fbDB.ref('/altaStaff/'+user.uid).set({clave, tipo, ts:Date.now(), nombre:nombre.slice(0,60), correo});
    if(tipo!=='entrenador') await fbDB.ref('/nutris/'+user.uid).set(true);
    await fbDB.ref('/roles/'+user.uid).set('entrenador');
    paso='perfil';
    const ent=await entRegistrarPerfil(user.uid, nombre, {funciones:ALTA_TIPOS[tipo].fun, acceso:correo, alta:'propia'});
    document.getElementById('reg-pass').value=''; document.getElementById('reg-clave').value='';
    await fbCargarRol(user);
    guardarSesion({tipo:'staff', user:user.uid, rol:fbRolDB||'entrenador'});
    fbEscuchar(); fbEscucharStaff();
    entrarComoStaff(user.uid, fbRolDB||'entrenador');
    if(tipo!=='nutricion') setTimeout(()=>mostrarMiCodigo(ent.codigo, true), 400);
    else showToast('✓ Cuenta de nutriólogo lista: ves a todos los socios del reto');
  }catch(e){
    console.warn('altaStaff',paso,e);
    const permiso=String(e&&(e.code||e.message)||'').toLowerCase().includes('permission');
    // Si la clave no pasó, se deshace todo: no queda una cuenta a medias
    if(user && paso==='clave'){
      try{ await fbDB.ref('/nutris/'+user.uid).remove(); }catch(_){}
      try{ await fbDB.ref('/altaStaff/'+user.uid).remove(); }catch(_){}
      try{ await user.delete(); }catch(_){ try{ await fbAuth.signOut(); }catch(__){} }
      fbUid=null;
    }
    cuentaErr('reg-err', paso==='clave' && permiso
      ? (tipo==='entrenador' ? 'La clave no es correcta. Pídele al director la clave de registro.' : 'La clave no es correcta para nutriólogos. Pídele al director la clave de nutrición.')
      : cuentaMsgError(e));
  }finally{ btn.disabled=false; }
}

// ── Director: claves de registro ──
async function clavesStaffAbrir(){
  if(staffRol!=='coordinador'){ showToast('Solo el director ve las claves'); return; }
  let m=document.getElementById('modal-claves'); if(!m){ m=document.createElement('div'); m.className='modal'; m.id='modal-claves'; m.onclick=e=>{ if(e.target===m) m.classList.remove('open'); }; document.body.appendChild(m); }
  m.innerHTML=`<div class="mbox rg-box" role="dialog" aria-modal="true" aria-labelledby="cl-t"><div class="rg-h"><h2 id="cl-t">Claves de registro del staff</h2><button type="button" class="av3d-cerrar" onclick="document.getElementById('modal-claves').classList.remove('open')" aria-label="Cerrar">✕</button></div><p class="rg-p">Cargando…</p></div>`;
  m.classList.add('open');
  let v={};
  try{ v=(await fbDB.ref('/staffClaves').once('value')).val()||{}; }catch(e){ console.warn('claves',e); }
  const fila=(k,lb,sub)=>`<div class="cl-f"><label for="cl-${k}"><b>${lb}</b><small>${sub}</small></label>
    <div class="cl-r"><input type="text" id="cl-${k}" class="ti" value="${esc(v[k]||'')}" placeholder="Sin clave: registro cerrado" autocomplete="off" spellcheck="false" maxlength="40">
    <button type="button" class="sd-b" onclick="document.getElementById('cl-${k}').value=claveAzar()">Nueva</button>
    <button type="button" class="sd-b" onclick="clavesStaffCopiar('${k}')">Copiar</button></div></div>`;
  m.querySelector('.mbox').innerHTML=`<div class="rg-h"><h2 id="cl-t">Claves de registro del staff</h2><button type="button" class="av3d-cerrar" onclick="document.getElementById('modal-claves').classList.remove('open')" aria-label="Cerrar">✕</button></div>
    <p class="rg-p">Con estas claves, entrenadores y nutriólogos crean su propia cuenta con su correo: en la portada → “Soy entrenador del reto” → “Soy nuevo”. Así recuperan su contraseña sin ti.</p>
    ${fila('entrenador','Entrenadores','Ven solo a los socios que entraron con su código.')}
    ${fila('nutricion','Nutriólogos','Ven a todos los socios del reto, sus mediciones y su plan de alimentación. Dásela solo a nutrición.')}
    <p class="rg-p">Mínimo 6 caracteres. Si cambias una clave, las cuentas ya creadas siguen igual; solo la nueva sirve para registrarse. Bórrala para cerrar el registro.</p>
    <div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="sd-pri" style="flex:1" onclick="clavesStaffGuardar()">Guardar</button></div>`;
}
function clavesStaffCopiar(k){
  const t=claveNorm(document.getElementById('cl-'+k).value); if(!t){ showToast('No hay clave que copiar'); return; }
  const msg='Clave de registro del Reto Fit CCA ('+(k==='nutricion'?'nutriólogos':'entrenadores')+'): '+t+'\nEn la app: “Soy entrenador del reto” → “Soy nuevo”.';
  (navigator.clipboard?navigator.clipboard.writeText(msg):Promise.reject()).then(()=>showToast('✓ Copiada con las instrucciones')).catch(()=>showToast('Clave: '+t));
}
async function clavesStaffGuardar(){
  const val={}, err=[];
  ['entrenador','nutricion'].forEach(k=>{ const t=claveNorm(document.getElementById('cl-'+k).value); if(t && t.length<6) err.push(k); val[k]=t||null; });
  if(err.length){ showToast('Cada clave necesita al menos 6 caracteres'); return; }
  if(val.entrenador && val.entrenador===val.nutricion){ showToast('Usa una clave distinta para nutriólogos'); return; }
  try{
    await fbDB.ref('/staffClaves').set({entrenador:val.entrenador, nutricion:val.nutricion});
    document.getElementById('modal-claves').classList.remove('open');
    showToast('✓ Claves guardadas');
  }catch(e){ showToast('No se pudieron guardar: '+(e&&e.code||e)); }
}

// Botón del menú, solo para el director
(function(){
  if(typeof actualizarBotonMiFilosofia!=='function') return;
  const o=actualizarBotonMiFilosofia;
  window.actualizarBotonMiFilosofia=actualizarBotonMiFilosofia=function(){
    const r=o.apply(this,arguments);
    const b=document.getElementById('btn-claves-staff'); if(b) b.style.display = staffRol==='coordinador' ? 'inline-block' : 'none';
    return r;
  };
})();
