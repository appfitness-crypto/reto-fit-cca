/* ═══ Reto Fit CCA: las imágenes de avisos, patrocinadores y entrenadores se descargan una sola vez por celular ═══
   Módulo cargado por index.html en orden (script clásico: comparte el ámbito global).
   Antes la imagen viajaba dentro del aviso o del patrocinador (/config), y cada apertura de la app la volvía a bajar.
   · Ahora cada imagen vive aparte en /imagenes/<dueño>/<huella> (dueño: "club" o el uid del entrenador) y el
     registro solo lleva su referencia (imgRef, logoRef; en el perfil del entrenador, fotoRef). La huella sale del contenido: si el director cambia la
     imagen, cambia la referencia y el celular baja solo la nueva.
   · El celular la guarda en IndexedDB. En memoria el registro conserva img y logo, así js/57, js/60, js/77 y
     js/82 la usan igual que siempre.
   · Al guardar, fbEncolar separa la imagen. Mientras las reglas de /imagenes no estén publicadas, se guarda
     adentro del registro, como antes.
   · Las que ya estaban publicadas se pasan solas: las del club y las fotos de los entrenadores cuando entra el director; las de un grupo cuando
     su entrenador abre sus avisos. ═══ */

const IMGN_CAMPOS={img:'imgRef', logo:'logoRef', foto:'fotoRef'}, IMGN_REGLAS_LS='imgn_reglas_v1', IMGN_MAX=60;
const IMGN_MEM=new Map();      // referencia -> imagen (data:)
const imgnBajando=new Map();   // referencia -> promesa (para no pedir dos veces la misma)
const imgnDeRuta=new Map();    // ruta del registro -> referencias que usa (para borrar las que ya nadie usa)
const imgnPasadas=new Set();   // rutas que ya se separaron en esta sesión
let imgnReglas=(()=>{ try{ return localStorage.getItem(IMGN_REGLAS_LS)==='1'; }catch(e){ return false; } })();
function imgnReglasPoner(v){ imgnReglas=v; try{ if(v) localStorage.setItem(IMGN_REGLAS_LS,'1'); else localStorage.removeItem(IMGN_REGLAS_LS); }catch(e){} }

function imgnEsDato(v){ return typeof v==='string' && v.length<400000 && /^data:image\//.test(v); }
function imgnHuella(t){
  let a=0xdeadbeef, b=0x41c6ce57;
  for(let i=0;i<t.length;i++){ const c=t.charCodeAt(i); a=Math.imul(a^c,2654435761); b=Math.imul(b^c,1597334677); }
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);
  b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
  return (b>>>0).toString(36)+(a>>>0).toString(36)+t.length.toString(36);
}
// Dueño de las imágenes de un registro, según dónde se guarda ('' = esa ruta no lleva imágenes)
function imgnDueno(ruta){
  if(/^\/(config\/(avisos|patrocinadores)|patrocinadores)\/[^\/]+$/.test(ruta)) return 'club';
  const m=/^\/avisosGrupo\/([^\/]+)\/[^\/]+$/.exec(ruta) || /^\/entrenadores\/([^\/]+)$/.exec(ruta); return m?m[1]:'';
}

/* ── Guardadas en el celular (IndexedDB). Si el navegador no lo permite, solo duran mientras la app está abierta ── */
let imgnDBp=null;
function imgnAbrir(){
  if(!imgnDBp) imgnDBp=new Promise(res=>{
    try{
      const r=indexedDB.open('retofit-imagenes',1);
      r.onupgradeneeded=()=>{ r.result.createObjectStore('img',{keyPath:'k'}).createIndex('t','t'); };
      r.onsuccess=()=>res(r.result); r.onerror=()=>res(null); r.onblocked=()=>res(null);
    }catch(e){ res(null); }
  });
  return imgnDBp;
}
async function imgnLeer(k){
  const d=await imgnAbrir(); if(!d) return '';
  return new Promise(res=>{ try{ const q=d.transaction('img').objectStore('img').get(k); q.onsuccess=()=>res((q.result&&q.result.v)||''); q.onerror=()=>res(''); }catch(e){ res(''); } });
}
async function imgnGuardar(k,v){
  const d=await imgnAbrir(); if(!d) return;
  try{
    const o=d.transaction('img','readwrite').objectStore('img'); o.put({k,v,t:Date.now()});
    const n=o.count(); n.onsuccess=()=>{ let sobran=n.result-IMGN_MAX; if(sobran<=0) return;   // se van las más viejas
      o.index('t').openCursor().onsuccess=e=>{ const c=e.target.result; if(c && sobran-->0){ c.delete(); c.continue(); } }; };
  }catch(e){}
}
function imgnRecordar(ref,v){ if(IMGN_MEM.get(ref)===v) return; IMGN_MEM.set(ref,v); imgnGuardar(ref,v); }

// Imagen de una referencia: memoria → celular → Firebase (una sola vez)
function imgnTraer(ref){
  if(IMGN_MEM.has(ref)) return Promise.resolve(IMGN_MEM.get(ref));
  if(imgnBajando.has(ref)) return imgnBajando.get(ref);
  const p=(async()=>{
    let v=await imgnLeer(ref);
    if(v){ IMGN_MEM.set(ref,v); return v; }
    if(!fbListo || !fbDB || !fbAuth || !fbAuth.currentUser) return '';   // se reintenta cuando llegue /config
    try{ v=(await fbDB.ref('/imagenes/'+ref).once('value')).val(); }catch(e){ console.warn('imagen',e&&e.code); v=''; }
    if(!imgnEsDato(v)) return '';
    imgnRecordar(ref,v); return v;
  })().finally(()=>imgnBajando.delete(ref));
  imgnBajando.set(ref,p); return p;
}

/* ── Poner las imágenes en los registros que están en memoria ── */
function imgnPonerYa(r){
  let faltan=false;
  Object.keys(IMGN_CAMPOS).forEach(c=>{ const ref=r[IMGN_CAMPOS[c]]; if(!ref || r[c]) return; if(IMGN_MEM.has(ref)) r[c]=IMGN_MEM.get(ref); else faltan=true; });
  return faltan;
}
async function imgnPoner(r){
  let puso=false;
  await Promise.all(Object.keys(IMGN_CAMPOS).map(async c=>{ const ref=r[IMGN_CAMPOS[c]]; if(!ref || r[c]) return;
    const v=await imgnTraer(ref); if(v && !r[c] && r[IMGN_CAMPOS[c]]===ref){ r[c]=v; puso=true; } }));
  return puso;
}
function imgnRegistros(){
  const C=DB.config||{}, L=[], hoy=fechaISO(new Date());
  // El director ve todo en su panel; los demás solo bajan lo que está vigente
  const todo=fbEsStaff && fbRolDB==='coordinador';
  Object.values(C.avisos||{}).forEach(a=>{ if(a && (todo || avisoVigente(a,hoy))) L.push(a); });
  [C.patrocinadores, C.patrocinadores?null:patPublicos].forEach(o=>Object.values(o||{}).forEach(p=>{ if(p && (todo || patVigente(p,hoy))) L.push(p); }));
  Object.keys(DB.avisosGrupo||{}).forEach(g=>Object.values(DB.avisosGrupo[g]||{}).forEach(a=>{ if(a && (g===fbUid || avisoVigente(a,hoy))) L.push(a); }));
  Object.values(DB.entrenadores||{}).forEach(e=>{ if(e) L.push(e); });
  return L;
}
function imgnRutasAnotar(){
  const C=DB.config||{}, anotar=(base,o)=>Object.keys(o||{}).forEach(id=>{ const r=o[id]; if(r) imgnDeRuta.set(base+id, Object.values(IMGN_CAMPOS).map(k=>r[k]).filter(Boolean)); });
  anotar('/config/avisos/',C.avisos); anotar('/config/patrocinadores/',C.patrocinadores); anotar('/entrenadores/',DB.entrenadores);
  Object.keys(DB.avisosGrupo||{}).forEach(g=>anotar('/avisosGrupo/'+g+'/',DB.avisosGrupo[g]));
}
// Primero las que ya están en memoria (sin parpadeo); las demás llegan después y se repinta
function imgnHidratar(){
  imgnRutasAnotar();
  const faltan=imgnRegistros().filter(imgnPonerYa);
  if(!faltan.length) return Promise.resolve(false);
  return Promise.all(faltan.map(imgnPoner)).then(r=>{
    if(!r.some(Boolean)) return false;
    try{ avisosPintar(); }catch(e){}
    try{ patRepintar(); }catch(e){}
    return true;
  });
}

/* ── Guardar: la imagen se sube aparte y el registro lleva solo la referencia ── */
function imgnSeparar(ruta,r,dueno){
  const reg=Object.assign({},r), subir=[];
  Object.keys(IMGN_CAMPOS).forEach(c=>{
    const k=IMGN_CAMPOS[c], v=r[c];
    if(imgnEsDato(v)){
      const ref=dueno+'/'+imgnHuella(v);
      // Si la referencia es la misma que ya tenía, la imagen ya está en Firebase
      const ya=r[k] && r[k].split('/')[1]===ref.split('/')[1];
      if(!ya){ subir.push([ref,v]); r[k]=ref; }
      imgnRecordar(r[k],v); reg[k]=r[k]; delete reg[c];
    } else if(!v && r[k]) delete reg[c];   // todavía no se descargaba en este celular: se conserva la referencia
  });
  return {reg,subir};
}
function imgnEnUso(ref,salvo){
  for(const [ruta,refs] of imgnDeRuta) if(ruta!==salvo && refs.includes(ref)) return true;
  return false;
}
// Perfil del entrenador: se guarda por campos (dbSaveEntrenador con ['foto'])
function imgnFotoUpdate(enc,path,dueno,data,cb){
  const e=(DB.entrenadores||{})[dueno]||{}, v=data.foto, antes=imgnDeRuta.get(path)||[];
  if(!imgnReglas || (v && !imgnEsDato(v))){ delete e.fotoRef; imgnDeRuta.set(path,[]); return enc(path,'update',Object.assign({},data,{fotoRef:null}),cb); }
  const ref=v?dueno+'/'+imgnHuella(v):null;
  if(ref){ e.fotoRef=ref; imgnRecordar(ref,v); } else delete e.fotoRef;
  imgnDeRuta.set(path,ref?[ref]:[]);
  if(ref && !antes.includes(ref)) enc('/imagenes/'+ref,'set',v,{err:er=>{
    if(!String(er&&(er.code||er.message)||'').toLowerCase().includes('permission')){ showToast(fbErrorMsg(er)); return; }
    imgnReglasPoner(false);
    if((imgnDeRuta.get(path)||[]).includes(ref)) enc(path,'update',{foto:v,fotoRef:null},cb);   // reglas sin publicar: como antes
  }});
  const en=enc(path,'update',Object.assign({},data,{foto:null,fotoRef:ref}),cb);
  antes.forEach(r=>{ if(r!==ref && r.indexOf(dueno+'/')===0 && !imgnEnUso(r,path)) enc('/imagenes/'+r,'remove',null,{err:()=>{}}); });
  return en;
}
if(typeof fbEncolar==='function'){
  const _enc=fbEncolar;
  window.fbEncolar=fbEncolar=function(path,op,data,cb){
    const dueno=imgnDueno(String(path||''));
    if(dueno && op==='update' && data && 'foto' in data) return imgnFotoUpdate(_enc,path,dueno,data,cb);
    if(!dueno || (op!=='set' && op!=='remove')) return _enc.apply(this,arguments);
    const publica=path.indexOf('/patrocinadores/')===0;   // copia de /config/patrocinadores: usa las mismas imágenes
    const antes=imgnDeRuta.get(path)||[];
    let en, refs=[];
    if(op==='set' && data && imgnReglas){
      const {reg,subir}=imgnSeparar(path,data,dueno);
      subir.forEach(([ref,v])=>_enc('/imagenes/'+ref,'set',v,{err:e=>{
        // Reglas sin publicar: el registro se guarda completo, como antes, si nadie lo cambió ni lo borró mientras tanto
        if(!String(e&&(e.code||e.message)||'').toLowerCase().includes('permission')){ showToast(fbErrorMsg(e)); return; }
        imgnReglasPoner(false);
        if((imgnDeRuta.get(path)||[]).includes(ref)){ const c=Object.assign({},data); Object.values(IMGN_CAMPOS).forEach(k=>delete c[k]); _enc(path,'set',c,cb); }
      }}));
      refs=Object.values(IMGN_CAMPOS).map(k=>reg[k]).filter(Boolean);
      en=_enc(path,op,reg,cb);
    } else en=_enc(path,op,data,cb);
    if(!publica){
      if(op==='remove') imgnDeRuta.delete(path); else imgnDeRuta.set(path,refs);
      if(imgnReglas) antes.forEach(ref=>{ if(!refs.includes(ref) && ref.indexOf(dueno+'/')===0 && !imgnEnUso(ref,path)) _enc('/imagenes/'+ref,'remove',null,{err:()=>{}}); });
    }
    return en;
  };
}

/* ── Pasar a /imagenes las que ya estaban publicadas dentro del registro ── */
function imgnRevisarReglas(){
  if(!fbListo || !fbDB || !fbEsStaff) return Promise.resolve(false);
  return fbDB.ref('/imagenes/club/_').once('value').then(()=>{ imgnReglasPoner(true); return true; })
    .catch(e=>{ if(String(e&&(e.code||e.message)||'').toLowerCase().includes('permission')) imgnReglasPoner(false); return false; });
}
function imgnPasar(base,lista,copia){
  Object.keys(lista||{}).forEach(id=>{
    const r=lista[id], ruta=base+id; if(!r || imgnPasadas.has(ruta)) return;
    if(!Object.keys(IMGN_CAMPOS).some(c=>imgnEsDato(r[c]) && !r[IMGN_CAMPOS[c]])) return;
    imgnPasadas.add(ruta);
    fbEncolar(ruta,'set',r,{err:()=>{}});
    if(copia) fbEncolar(copia+id,'set',r,{err:()=>{}});
  });
}
async function imgnMigrarClub(){
  // Solo con los datos recién llegados de Firebase, nunca con la copia del celular
  if(!imgnConfigFresca || !fbEsStaff || fbRolDB!=='coordinador') return;
  if(!(await imgnRevisarReglas())) return;
  const C=DB.config||{};
  imgnPasar('/config/avisos/',C.avisos); imgnPasar('/config/patrocinadores/',C.patrocinadores,'/patrocinadores/');
  guardarLocal();
}
// Fotos de los entrenadores. La copia del celular (guardarLocal) sí las conserva, para que salgan desde el primer momento
let imgnEntFrescos=false;
function imgnEntrenadoresAntes(){ Object.values(DB.entrenadores||{}).forEach(e=>{ if(e && e.fotoRef && imgnEsDato(e.foto)) imgnRecordar(e.fotoRef,e.foto); }); }
function imgnEntrenadoresLlego(){
  imgnEntFrescos=true;
  const p=imgnHidratar().then(puso=>{ if(puso) guardarLocal(); return puso; });
  imgnMigrarFotos().catch(e=>console.warn('fotos',e));
  return p;
}
async function imgnMigrarFotos(){
  if(!imgnEntFrescos || !fbEsStaff || fbRolDB!=='coordinador') return;
  const hay=()=>Object.keys(DB.entrenadores||{}).filter(id=>{ const e=DB.entrenadores[id]; return e && !e.fotoRef && imgnEsDato(e.foto) && !imgnPasadas.has('/entrenadores/'+id); });
  if(!hay().length || !(await imgnRevisarReglas())) return;
  hay().forEach(id=>{ imgnPasadas.add('/entrenadores/'+id); fbEncolar('/entrenadores/'+id,'update',{foto:DB.entrenadores[id].foto},{err:()=>{}}); });
  guardarLocal();
}
let imgnConfigFresca=false;
function imgnConfigLlego(){ imgnConfigFresca=true; imgnMigrarClub().catch(e=>console.warn('imagenes',e)); }
// Llegaron los avisos de un grupo (js/61)
function imgnGrupoLlego(id){
  const p=imgnHidratar();
  if(fbEsStaff && id===fbUid) imgnRevisarReglas().then(ok=>{ if(ok) imgnPasar('/avisosGrupo/'+id+'/',(DB.avisosGrupo||{})[id]); });
  return p;
}
if(typeof fbEscucharStaff==='function'){
  const _es=fbEscucharStaff;
  window.fbEscucharStaff=fbEscucharStaff=function(){ const r=_es.apply(this,arguments); imgnHidratar(); imgnMigrarClub().catch(e=>console.warn('imagenes',e)); imgnMigrarFotos().catch(e=>console.warn('fotos',e)); return r; };
}
// Llegó /config, o la app arrancó con la copia del celular; y al volver al tablero (un aviso programado ya empezó)
['kbAplicarExtra','refreshDash'].forEach(fn=>{
  if(typeof window[fn]!=='function') return;
  const orig=window[fn];
  window[fn]=function(){ try{ imgnHidratar(); }catch(e){ console.warn('imagenes',e); } return orig.apply(this,arguments); };
});
