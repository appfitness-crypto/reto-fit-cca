/* ═══ Reto Fit CCA · PDF del plan de comida del socio ═══
   Botón "Generar PDF" al final de "Tu día" (pestaña Nutrición del socio y la vista del staff "Vista de…").
   El PDF se parece a la pantalla: encabezado con la marca, meta del día en tarjetas, nota del nutriólogo
   y una tarjeta por comida con su foto, hora, platillo, porciones, equivalentes, preparación y recomendación.
   Usa jsPDF local (vendor/jspdf, cargado bajo demanda por js/09) y las fotos de img/menu. ═══ */
(function(){
  // Colores de la pantalla
  const C={tx:[23,35,31], tx2:[85,98,93], tx3:[124,135,130], card:[238,243,240], line:[216,225,220],
    or:[214,98,38], verde:[38,84,62], pet:[20,86,120], ok:[46,107,54], bg:[247,249,248]};

  // Foto recortada como en la tarjeta (cubre el recuadro, esquinas redondeadas sobre el color de la tarjeta)
  function fotoJPG(src,wpx,hpx,r,bg){
    return new Promise(res=>{
      if(!src) return res(null);
      const im=new Image(); im.decoding='async';
      im.onload=()=>{ try{
        const cv=document.createElement('canvas'); cv.width=wpx; cv.height=hpx; const g=cv.getContext('2d');
        g.fillStyle='rgb('+bg.join(',')+')'; g.fillRect(0,0,wpx,hpx);
        g.save(); g.beginPath(); if(g.roundRect) g.roundRect(0,0,wpx,hpx,r); else g.rect(0,0,wpx,hpx); g.clip();
        const s=Math.max(wpx/im.naturalWidth,hpx/im.naturalHeight), w=im.naturalWidth*s, h=im.naturalHeight*s;
        g.drawImage(im,(wpx-w)/2,(hpx-h)/2,w,h); g.restore();
        res(cv.toDataURL('image/jpeg',0.86)); }catch(e){ res(null); } };
      im.onerror=()=>res(null); im.src=src;
    });
  }
  const slug=t=>String(t||'socio').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

  // Arma el PDF del plan con el formato de la pantalla del socio. Lo usan el socio (nxPDF) y el nutriólogo (pnPDF, js/70).
  // cfg: {s, nut:{kcal,prot,carbs,grasas,agua}, items:[{nombre,hora,rol,p,comps,k,P,C,G,nota}], menor,
  //       sub (línea bajo el título), nota, notaTit, diaTxt, extras:[{titulo, tipo:'nota'|'dias'|'grupos', texto|filas}], archivo}
  window.pdfPlanComida=async function(cfg){
    const {s,nut,items,menor}=cfg;
    const [,logo,...fotos]=await Promise.all([cargarJsPDF(),pdfLogo(),...items.map(m=>{ const f=menuFotoId(m.p.id); return fotoJPG(f?menuFotoSrc(f):'',440,550,28,C.card); })]);
    const {jsPDF}=window.jspdf, doc=new jsPDF({unit:'mm',format:'letter'});
    const W=216, H=279, X=14, AN=W-2*X, PIE=266;
    const F=(sz,st,col)=>{ doc.setFont('helvetica',st||'normal'); doc.setFontSize(sz); doc.setTextColor(...(col||C.tx)); };
    const T=t=>pdfTxt(t);
    const caja=(x,y,w,h,r,col)=>{ doc.setFillColor(...col); doc.roundedRect(x,y,w,h,r,r,'F'); };
    const lineas=(t,w,sz,st)=>{ F(sz,st); return doc.splitTextToSize(T(t),w); };
    const alto=(n,sz)=>n*sz*0.42;
    const titulo=(t,sub)=>{ F(15,'bold',C.tx); doc.text(T(t),X,y+4); if(sub){ F(9,'normal',C.tx2); doc.text(T(sub),X+doc.getTextWidth(T(t))*15/9+4,y+4); } y+=9; };
    const notaCaja=(tit,texto)=>{
      const ls=lineas(texto,AN-12,9.5); const h=alto(ls.length,9.5)+11;
      if(y+h>PIE){ doc.addPage(); y=16; }
      caja(X,y,AN,h,3,[232,240,235]); doc.setFillColor(...C.verde); doc.rect(X,y+2,1.2,h-4,'F');
      F(8,'bold',C.verde); doc.text(T(tit).toUpperCase(),X+6,y+6);
      F(9.5,'normal',C.tx); doc.text(ls,X+6,y+11.5); y+=h+6; };

    // ── Encabezado ──
    let y=14;
    caja(X,y,AN,30,4,C.verde);
    if(logo) try{ doc.addImage(logo,'PNG',X+5,y+5,20,20); }catch(e){}
    F(8,'bold',[190,214,200]); doc.text(T((window.GYM&&GYM.nombre)||'Reto Fit CCA').toUpperCase(),X+30,y+9);
    F(17,'bold',[255,255,255]); doc.text('Plan de alimentación',X+30,y+16.5);
    F(9.5,'normal',[220,234,226]); doc.text(T(cfg.sub||tc(s.nombre)+' · '+fmtFecha(fechaISO(new Date()))),X+30,y+23);
    if(!menor){ F(22,'bold',[255,255,255]); doc.text(nxNum(nut.kcal),X+AN-6,y+16,{align:'right'}); F(8.5,'normal',[220,234,226]); doc.text('kcal al día',X+AN-6,y+22,{align:'right'}); }
    y+=36;

    // ── Meta del día en tarjetas ──
    const tiles=menor?[['Comidas',String(items.length),'al día'],['Agua',String(nut.agua),'litros al día']]
      :[['Proteína',nut.prot+' g',''],['Carbohidratos',nut.carbs+' g',''],['Grasas',nut.grasas+' g',''],['Agua',nut.agua+' L','al día']];
    const tw=(AN-(tiles.length-1)*4)/tiles.length;
    tiles.forEach(([lb,v,sub],i)=>{ const x=X+i*(tw+4); caja(x,y,tw,17,3,C.card);
      F(7.5,'bold',C.tx3); doc.text(T(lb).toUpperCase(),x+4,y+5.5);
      F(14,'bold',C.tx); doc.text(T(v),x+4,y+12.5); if(sub){ F(8,'normal',C.tx2); doc.text(T(sub),x+4+doc.getTextWidth(T(v))*14/8+2,y+12.5); } });
    y+=23;

    // ── Nota del nutriólogo o entrenador ──
    if(cfg.nota) notaCaja(cfg.notaTit||'Recomendaciones',cfg.nota);

    // ── Tu día ──
    titulo('Tu día',cfg.diaTxt||items.length+' comidas');

    const FW=40, FH=50, P=5, TX=X+P+FW+6, TW=AN-(P+FW+6)-P;
    items.forEach((m,i)=>{
      const hora=nxHora12(m.hora), rol=m.rol==='pre'?' · Antes de entrenar':m.rol==='post'?' · Después de entrenar':'';
      const tit=lineas(String(m.p.n).toUpperCase(),TW,13,'bolditalic');
      const ing=m.comps.map(x=>'•  '+menuPorcion(x.f,x.q));
      const ingL=ing.flatMap(t=>lineas(t,TW,9.2));
      let eq=''; try{ eq=menuEquivTxt({comps:m.comps.filter(x=>x.q>0)}); }catch(e){}
      const eqL=eq?lineas('Equivalentes: '+eq,TW,8):[];
      const prepL=m.p.prep?lineas(m.p.prep,AN-2*P,9):[];
      const notaL=m.nota?lineas(m.nota,AN-2*P-8,9):[];
      const hDer=6+alto(tit.length,13)+2+(menor?0:6)+5+alto(ingL.length,9.2)+(eqL.length?1.5+alto(eqL.length,8):0);
      let h=P+Math.max(FH,hDer)+P;
      if(prepL.length) h+=6+alto(prepL.length,9)+1;
      if(notaL.length) h+=4+alto(notaL.length,9)+6;
      if(y+h>PIE){ doc.addPage(); y=16; }
      caja(X,y,AN,h,4,C.card);
      if(fotos[i]) try{ doc.addImage(fotos[i],'JPEG',X+P,y+P,FW,FH); }catch(e){}
      else { caja(X+P,y+P,FW,FH,3,C.line); }
      let ty=y+P+4;
      F(8,'bold',C.or); doc.text(T(m.nombre.toUpperCase()+(hora?' · '+hora.toUpperCase():'')+rol.toUpperCase()),TX,ty); ty+=5.5;
      F(13,'bolditalic',C.tx); doc.text(tit,TX,ty); ty+=alto(tit.length,13)+1.5;
      if(!menor){ F(9,'normal',C.tx2); doc.text(T(nxNum(m.k)+' kcal · '+nxNum(m.P)+' g proteína · '+nxNum(m.C)+' g carbohidratos · '+nxNum(m.G)+' g grasa'),TX,ty); ty+=6; }
      F(7.5,'bold',C.tx3); doc.text('INGREDIENTES',TX,ty); ty+=4.2;
      F(9.2,'normal',C.tx); doc.text(ingL,TX,ty); ty+=alto(ingL.length,9.2);
      if(eqL.length){ ty+=1.5; F(8,'normal',C.tx3); doc.text(eqL,TX,ty); ty+=alto(eqL.length,8); }
      let by=Math.max(ty,y+P+FH)+2;
      if(prepL.length){ by+=3; F(7.5,'bold',C.tx3); doc.text('PREPARACIÓN',X+P,by); by+=4.2; F(9,'normal',C.tx2); doc.text(prepL,X+P,by); by+=alto(prepL.length,9); }
      if(notaL.length){ by+=2; const nh=alto(notaL.length,9)+5; caja(X+P,by,AN-2*P,nh,2,[226,236,230]); F(9,'normal',C.verde); doc.text(notaL,X+P+4,by+4.6); }
      y+=h+5;
    });

    // ── Suplementación (si está activada y el socio no es menor) ──
    const sup=cfg.suple&&cfg.suple.on&&!menor?comoArray(cfg.suple.items).filter(Boolean):[];
    if(sup.length){
      const fs=await Promise.all(sup.map(x=>x.foto&&typeof supFotoCargar==='function'?supFotoCargar(x.id).then(f=>f?fotoJPG(f,240,240,24,C.card):null):Promise.resolve(null)));
      if(y+40>PIE){ doc.addPage(); y=16; }
      y+=2; titulo('Suplementación','indicada por tu nutriólogo');
      const CW=(AN-5)/2, PP=4, IM=16;
      const ms=sup.map((x,i)=>{ const tw=CW-2*PP-IM-4, tit=lineas(x.n+(x.marca?' · '+x.marca:''),tw,10,'bold'), ls=lineas(x.dosis+(x.nota?' · '+x.nota:''),tw,9);
        return {x, f:fs[i], tit, ls, h:Math.max(IM+2*PP, PP+3+4.5+alto(tit.length,10)+alto(ls.length,9)+PP)}; });
      for(let i=0;i<ms.length;i+=2){
        const par=ms.slice(i,i+2), h=Math.max(...par.map(m=>m.h));
        if(y+h>PIE){ doc.addPage(); y=16; }
        par.forEach((m,j)=>{ const x0=X+j*(CW+5), tx=x0+PP+IM+4; caja(x0,y,CW,h,3,C.card);
          if(m.f) try{ doc.addImage(m.f,'JPEG',x0+PP,y+PP,IM,IM); }catch(e){} else caja(x0+PP,y+PP,IM,IM,2,C.line);
          let ty=y+PP+3; F(8,'bold',C.or); doc.text(T((typeof supCuandoTxt==='function'?supCuandoTxt(m.x.cuando):'')+(m.x.dias&&m.x.dias!=='todos'&&typeof supDiasTxt==='function'?' · '+supDiasTxt(m.x.dias):'')).toUpperCase(),tx,ty);
          ty+=4.5; F(10,'bold',C.tx); doc.text(m.tit,tx,ty); ty+=alto(m.tit.length,10);
          F(9,'normal',C.tx2); doc.text(m.ls,tx,ty); });
        y+=h+4;
      }
      const nt=lineas((cfg.suple.nota?cfg.suple.nota+' ':'')+'Si tienes alguna condición médica, estás embarazada o tomas medicamentos, consúltalo con tu médico antes de tomarlos.',AN,8.5);
      if(y+alto(nt.length,8.5)+4>PIE){ doc.addPage(); y=16; }
      F(8.5,'normal',C.tx3); doc.text(nt,X,y+2); y+=alto(nt.length,8.5)+5;
    }

    // ── Secciones extra (del nutriólogo): semana, recomendaciones, lista de súper ──
    (cfg.extras||[]).forEach(ex=>{
      if(ex.tipo==='nota'){ y+=2; if(y+30>PIE){ doc.addPage(); y=16; } notaCaja(ex.titulo,ex.texto); return; }
      if(y+40>PIE){ doc.addPage(); y=16; }
      y+=2; titulo(ex.titulo,ex.sub);
      // tarjetas de dos columnas: cada fila {t (encabezado naranja), items:[texto]}
      const CW=(AN-5)/2, PP=4;
      const medir=f=>{ const ls=f.items.flatMap(t=>lineas(t,CW-2*PP,9)); return {f, ls, h:PP+4+(f.t2?4.2:0)+1.5+alto(ls.length,9)+PP}; };
      const ms=ex.filas.map(medir);
      for(let i=0;i<ms.length;i+=2){
        const par=ms.slice(i,i+2), h=Math.max(...par.map(m=>m.h));
        if(y+h>PIE){ doc.addPage(); y=16; }
        par.forEach((m,j)=>{ const x=X+j*(CW+5); caja(x,y,CW,h,3,C.card);
          let ty=y+PP+3; F(8,'bold',C.or); doc.text(T(m.f.t).toUpperCase(),x+PP,ty);
          if(m.f.t2){ ty+=4.2; F(8,'normal',C.tx3); doc.text(T(m.f.t2),x+PP,ty); }
          ty+=5; F(9,'normal',C.tx); doc.text(m.ls,x+PP,ty); });
        y+=h+4;
      }
    });

    // ── Pie: aviso y páginas ──
    const n=doc.getNumberOfPages();
    for(let pg=1;pg<=n;pg++){ doc.setPage(pg);
      doc.setDrawColor(...C.line); doc.setLineWidth(0.2); doc.line(X,PIE+2,X+AN,PIE+2);
      F(7,'normal',C.tx3);
      doc.text(doc.splitTextToSize('Sugerencia educativa con equivalentes del Sistema Mexicano de Alimentos Equivalentes. No sustituye la consulta médica: si tienes alguna condición médica, alergia o tomas medicamentos, coméntalo con tu nutriólogo.',AN-30),X,PIE+6);
      doc.text('Página '+pg+' de '+n,X+AN,PIE+6,{align:'right'}); }
    doc.save(cfg.archivo||'plan-de-comida-'+slug(s.nombre)+'.pdf');
  };

  window.nxPDF=async function(){
    const s=activeSocio; if(!s) return;
    const btn=document.getElementById('nx-pdf-b'); const txt=btn?btn.innerHTML:'';
    if(btn){ btn.disabled=true; btn.innerHTML=ico('refresh')+'Generando PDF…'; }
    try{
      const nut=nutricionFinal(s), d=nxComidas(s,nut), items=d.items.filter(m=>m.p);
      if(!items.length){ showToast('Todavía no hay comidas en tu plan'); return; }
      const edad=parseInt(s.edad)||0, menor=edad>0&&edad<18;
      const o=s.nutricion||{}, plan=d.plan, quien=plan&&plan.tipo!=='nutri'?'entrenador':'nutriólogo';
      await pdfPlanComida({s, nut, items, menor,
        sub:tc(s.nombre)+' · '+fmtFecha(fechaISO(new Date()))+(plan?' · Armado por '+(plan.por||'tu '+quien):''),
        nota:o.nota||'', notaTit:plan?'Recomendaciones de tu '+quien:'Recomendaciones',
        diaTxt:items.length+' comidas'+(plan?' · armado por '+(plan.por||'tu '+quien):' · menú sugerido por la app'), suple:s.suple});
    }catch(e){ console.warn('nxPDF',e); showToast('No se pudo generar el PDF. Intenta de nuevo.'); }
    finally{ if(btn){ btn.disabled=false; btn.innerHTML=txt; } }
  };

  // Botón al final de "Tu día" (solo cuando hay menú con platillos)
  if(typeof nutTabHTML==='function'){
    const o=nutTabHTML;
    window.nutTabHTML=nutTabHTML=function(s){
      const h=o.apply(this,arguments);
      if(typeof h!=='string'||h.indexOf('nx-lista')<0||h.indexOf('<h4>')<0) return h;
      const b=`<div class="nx-pdf"><button type="button" class="nx-pdf-b" id="nx-pdf-b" onclick="nxPDF()">${ico('download')}Generar PDF</button>
        <small>Tu plan con fotos, porciones y preparación, listo para imprimir o guardar.</small></div>`;
      const k=h.lastIndexOf('</section>'); return k<0?h+b:h.slice(0,k)+b+h.slice(k);
    };
  }
})();
