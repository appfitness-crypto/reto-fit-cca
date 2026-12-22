/* ═══ Reto Fit CCA: los logos de los patrocinadores se acomodan solos ═══
   Módulo cargado por index.html en orden (script clásico: comparte el ámbito global). Estilos en css/cine.css.
   El club sube el logo tal como lo manda la marca; nadie lo edita. Al mostrarlo, el celular lo lee una vez (en memoria):
   · Color de fondo: si el logo trae un fondo liso (negro, gris, de color), la tarjeta toma ese mismo color y el logo
     se ve como una sola pieza, no como "un cuadro dentro de otro cuadro". Si es transparente, la tarjeta es blanca,
     o oscura cuando el logo es claro (letras blancas).
   · Márgenes vacíos: se recorta solo para mostrarlo (el archivo guardado no cambia), así el logo usa todo su espacio.
   · Proporción: los logos anchos ocupan una tarjeta más ancha y los cuadrados una más compacta, con la misma
     presencia visual (misma área), para que ninguno se vea diminuto junto a otro.
   Se aplica a toda <img class="pl"> que esté dentro de un elemento .pl-t (la tarjeta). Las tarjetas que ya existen
   (franja de Aliados, Presentado por, mini logos, lista del panel) se marcan aquí sin tocar js/60 ni js/77. ═══ */

const PL_CACHE=new Map();

function plLum(r,g,b){ return (0.2126*r+0.7152*g+0.0722*b)/255; }
function plHex(r,g,b){ return '#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''); }

// Lee el logo en un lienzo pequeño: fondo, caja del contenido y si el contenido es claro u oscuro
function plMedir(im){
  const W=im.naturalWidth, H=im.naturalHeight; if(!W||!H) return null;
  const s=Math.min(1,180/Math.max(W,H)), w=Math.max(1,Math.round(W*s)), h=Math.max(1,Math.round(H*s));
  const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
  const cx=cv.getContext('2d',{willReadFrequently:true}); cx.drawImage(im,0,0,w,h);
  const d=cx.getImageData(0,0,w,h).data, px=(x,y)=>(y*w+x)*4;
  // Orilla: los 2 px de todo el borde
  const borde=[]; for(let y=0;y<h;y++) for(let x=0;x<w;x++){ if(x<2||y<2||x>=w-2||y>=h-2) borde.push(px(x,y)); }
  const transp=borde.filter(i=>d[i+3]<32).length/borde.length;
  let modo='trans', bg=null, plano=1;
  if(transp<0.5){
    // Color dominante de la orilla (cubetas de 16 tonos por canal)
    const cub=new Map();
    borde.forEach(i=>{ if(d[i+3]<32) return; const k=(d[i]>>4)<<8|(d[i+1]>>4)<<4|(d[i+2]>>4); const c=cub.get(k)||{n:0,r:0,g:0,b:0}; c.n++; c.r+=d[i]; c.g+=d[i+1]; c.b+=d[i+2]; cub.set(k,c); });
    // Se suman las cubetas vecinas: un fondo con degradado suave o viñeta también cuenta como liso
    let top=null; cub.forEach((c,k)=>{ const R=k>>8,G=(k>>4)&15,B=k&15; const t={n:0,r:0,g:0,b:0};
      for(let dr=-1;dr<=1;dr++) for(let dg=-1;dg<=1;dg++) for(let db=-1;db<=1;db++){ const v=cub.get((R+dr)<<8|(G+dg)<<4|(B+db)); if(v&&R+dr>=0&&G+dg>=0&&B+db>=0&&R+dr<16&&G+dg<16&&B+db<16){ t.n+=v.n; t.r+=v.r; t.g+=v.g; t.b+=v.b; } }
      if(!top||t.n>top.n) top=t; });
    let uno=0; cub.forEach(c=>{ if(c.n>uno) uno=c.n; }); plano=uno/borde.length;   // < 0.8: fondo con degradado
    if(top && top.n/borde.length>=0.6){ modo='liso'; bg=[top.r/top.n,top.g/top.n,top.b/top.n]; }
    else modo='foto';
  }
  // Caja del contenido: lo que no es fondo
  const esCont=i=>{ if(d[i+3]<32) return false; if(modo!=='liso') return true; return Math.abs(d[i]-bg[0])+Math.abs(d[i+1]-bg[1])+Math.abs(d[i+2]-bg[2])>54; };
  let x0=w,y0=h,x1=-1,y1=-1, lumS=0, lumN=0;
  // Foto, o fondo con degradado: se muestra completa (recortarla dejaría una orilla visible dentro de la tarjeta)
  if(modo==='foto' || plano<0.8){ x0=0;y0=0;x1=w-1;y1=h-1; }
  else for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=px(x,y); if(!esCont(i)) continue;
    if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; const a=d[i+3]/255; lumS+=plLum(d[i],d[i+1],d[i+2])*a; lumN+=a; }
  if(x1<x0){ x0=0;y0=0;x1=w-1;y1=h-1; }
  // Un respiro de 3 % alrededor para que el recorte no toque las letras
  const m=Math.round(Math.max(x1-x0,y1-y0)*0.03);
  x0=Math.max(0,x0-m); y0=Math.max(0,y0-m); x1=Math.min(w-1,x1+m); y1=Math.min(h-1,y1+m);
  const cw=(x1-x0+1)/s, ch=(y1-y0+1)/s, r=cw/ch;
  // Color de la tarjeta
  let fondo='#ffffff', oscuro=false;
  if(modo==='liso'){ fondo=plHex(bg[0],bg[1],bg[2]); oscuro=plLum(bg[0],bg[1],bg[2])<0.55; }
  else if(modo==='trans' && lumN && lumS/lumN>0.78){ fondo='#17231F'; oscuro=true; }   // logo blanco sin fondo
  else if(modo==='foto'){ // poster o foto: tarjeta del color promedio de la orilla
    let R=0,G=0,B=0,n=0; borde.forEach(i=>{ if(d[i+3]<32) return; R+=d[i];G+=d[i+1];B+=d[i+2];n++; });
    if(n){ fondo=plHex(R/n,G/n,B/n); oscuro=plLum(R/n,G/n,B/n)<0.55; } }
  // Recorte solo para mostrarlo, si sobraba más del 8 % de margen
  let src='';
  const area=((x1-x0+1)*(y1-y0+1))/(w*h);
  if(modo!=='foto' && area<0.92){
    const k=Math.min(1,480/Math.max(cw,ch)), o=document.createElement('canvas');
    o.width=Math.max(1,Math.round(cw*k)); o.height=Math.max(1,Math.round(ch*k));
    o.getContext('2d').drawImage(im,x0/s,y0/s,cw,ch,0,0,o.width,o.height);
    try{ src=o.toDataURL(modo==='trans'?'image/png':'image/webp',0.92); }catch(e){ src=''; }
  }
  // Versión sin fondo (franja de Aliados y "Presentado por"): el color liso de la orilla se vuelve transparente,
  // quitando también el halo de las orillas suavizadas. Logos con foto o degradado se quedan como están.
  let key=null;
  try{
    if(modo==='trans'){ key={src:src||'', claro:lumN?lumS/lumN>0.72:false}; }
    else if(modo==='liso' && plano>=0.8){
      const k=Math.min(1,480/Math.max(cw,ch)), o=document.createElement('canvas');
      o.width=Math.max(1,Math.round(cw*k)); o.height=Math.max(1,Math.round(ch*k));
      const ox=o.getContext('2d',{willReadFrequently:true}); ox.drawImage(im,x0/s,y0/s,cw,ch,0,0,o.width,o.height);
      const id=ox.getImageData(0,0,o.width,o.height), q=id.data; let L=0,N=0;
      for(let i=0;i<q.length;i+=4){
        const dist=Math.abs(q[i]-bg[0])+Math.abs(q[i+1]-bg[1])+Math.abs(q[i+2]-bg[2]);
        const a=Math.max(0,Math.min(1,(dist-36)/(110-36)));
        if(a<=0){ q[i+3]=0; continue; }
        if(a<1){ for(let c=0;c<3;c++) q[i+c]=Math.max(0,Math.min(255,(q[i+c]-bg[c]*(1-a))/a)); }
        q[i+3]=Math.round(q[i+3]*a); L+=plLum(q[i],q[i+1],q[i+2])*a; N+=a;
      }
      ox.putImageData(id,0,0);
      key={src:o.toDataURL('image/png'), claro:N?L/N>0.72:false};
    }
  }catch(e){ key=null; }
  return {src, fondo, oscuro, r, modo, deg:modo==='liso'&&plano<0.8, key};
}

function plAnalizar(src){
  if(PL_CACHE.has(src)) return PL_CACHE.get(src);
  const pr=new Promise(res=>{
    const im=new Image();
    if(!/^data:|^blob:/.test(src)) im.crossOrigin='anonymous';
    im.onload=()=>{ try{ res(plMedir(im)); }catch(e){ res(null); } };
    im.onerror=()=>res(null);
    im.src=src;
  });
  PL_CACHE.set(src,pr); return pr;
}

// Aplica el resultado a la tarjeta: color, forma y tamaño según la proporción
function plAplicar(img){
  if(img._pl) return; img._pl=1;
  const src=img.getAttribute('src'); if(!src) return;
  const t=img.closest('.pl-t')||img;
  plAnalizar(src).then(a=>{
    if(!a||!img.isConnected) return;
    const sinFondo=img.closest('.pat-cm-i,.pat-firma') && !img.closest('.est-clasico');
    if(sinFondo && a.key){ if(a.key.src) img.src=a.key.src; t.classList.add('pl-key', a.key.claro?'pl-kclaro':'pl-kosc'); }
    else if(a.src) img.src=a.src;
    const r=Math.max(0.4,Math.min(6,a.r));
    t.style.setProperty('--pl-bg',a.fondo);
    t.style.setProperty('--pl-r',r.toFixed(3));
    t.style.setProperty('--pl-q',(1/Math.sqrt(r)).toFixed(3));   // misma área visual: alto ∝ 1/√proporción
    t.classList.remove('pl-ancho','pl-medio','pl-cuad');
    t.classList.toggle('pl-deg',!!a.deg);
    t.classList.add('pl-ok', 'pl-'+a.modo, a.oscuro?'pl-osc':'pl-cla', r>=2.4?'pl-ancho':r<=1.35?'pl-cuad':'pl-medio');
  });
}

// Marca las tarjetas de logo que pintan js/60 y js/77, y aplica a las nuevas
// Banner al tocar (.pat-vis-i) y premio (.pat-prem-img): el marco toma el color del logo; la foto difuminada solo queda para carteles y fotos.
// En "Presentado por" la tarjeta es la propia imagen (el botón lleva además el texto)
const PL_SEL='.pat-cm-i,.pat-firma,.pat-mini,.pat-lg,.pat-vis-i,.pat-prem-img';
function plMarcar(root){
  (root||document).querySelectorAll(PL_SEL).forEach(t=>{
    const img=t.querySelector(':scope > img:not(.pat-big-bg)'); if(!img||img._pl) return;
    (t.classList.contains('pat-firma')?img:t).classList.add('pl-t'); img.classList.add('pl'); plAplicar(img);
  });
}
// Lista del panel: si solo subieron la imagen grande, se usa como logo (antes salía solo la inicial)
if(typeof patLogoHTML==='function'){
  window.patLogoHTML=patLogoHTML=function(p,cls){
    const f=p&&(p.logo||p.img);
    if(!f) return `<span class="pat-lg pl-t ${cls||''}"><i aria-hidden="true">${esc(String(p.nombre).trim().charAt(0).toUpperCase())}</i><b>${esc(p.nombre)}</b></span>`;
    return `<span class="pat-lg pl-t ${cls||''}"><img class="pl" src="${esc(f)}" alt="" decoding="async"><b>${esc(p.nombre)}</b></span>`;
  };
}
if(typeof patMini==='function'){
  window.patMini=patMini=function(p,cls){
    const f=p&&(p.logo||p.img);
    return `<span class="pat-mini pl-t ${cls||''}">${f?`<img class="pl" src="${esc(f)}" alt="" decoding="async">`:`<i aria-hidden="true">${esc(String(p.nombre).trim().charAt(0).toUpperCase())}</i>`}</span>`;
  };
}

(function(){
  let pend=0;
  const correr=()=>{ pend=0; try{ plMarcar(document); }catch(e){} };
  const ir=()=>{
    correr();
    if('MutationObserver' in window) new MutationObserver(()=>{ if(!pend) pend=requestAnimationFrame(correr); }).observe(document.body,{childList:true,subtree:true});
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ir,{once:true}); else ir();
})();
