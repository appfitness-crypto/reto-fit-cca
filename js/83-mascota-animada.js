/* ═══ Reto Fit CCA: mascota animada ═══
   Módulo cargado por index.html en orden (script clásico: comparte el ámbito global).
   Da vida a la mascota en 4 lugares: Inicio, "Mi compañero", credencial del Perfil y fin de sesión.
   · Animadas: Colibrí, Lobo, Gorila y Rinoceronte en Cría (etapa 1) y Ajolote en Joven (etapa 2). Para sumar otra: sus poses en js/mascotas/<id>.js
     (herramientas/recortar-poses.py) y sus datos en MASCOTA_ANIM con la llave '<id>-<etapa>'.
   · La imagen fija (img/mascotas) se ve mientras cargan las poses, y se queda si algo falla o si el celular pide
     menos movimiento. Un solo lienzo se muda a la pantalla que se está viendo; fuera de vista se pausa.
   · Boceto con las demás mascotas: propuestas/mascota-animada. ═══ */

/* Datos por mascota, en el lienzo de la pose (460x540, apoyo en 230,500).
   cu: cuello · ca: centro de la cabeza (ondulan las branquias alrededor) · cola: [pivoteX,pivoteY, x0,x1, y0,y1, yFin, ángulo, velocidad] (crece de x0 a x1) · orejas [x,y,radio] · dur: segundos
   brazo [uniónX,uniónY,muñecaX,muñecaY,vaivén,centro] (capa aparte; con manga:1 gira completo por detrás de la manga) · hombro: zona que no sigue a la cabeza · ojos: miran arriba al pensar · lado: cuánto ladea la cabeza · mano [x,y,radio,radio2] · im: usa el cuadro de otra pose
   ejercicio: la pose de su rutina · frases: lo que dice al hacerla · encaje [escala, x, y]: para que quede del tamaño de su imagen fija
   piezas [capa, pivoteX, pivoteY, ancho, alto, giro, acercamiento, desfase, velocidad]: van encima del cuerpo, en orden */
const MASCOTA_ANIM=(()=>{
  // Pasa puntos medidos en la hoja al lienzo de la pose; (ax,ay) es el punto de apoyo que usa recortar-poses.py
  const enHoja=(ax,ay,d)=>{ const X=x=>x-ax+230, Y=y=>y-ay+500, o={...d};
  o.cu=[X(d.cu[0]),Y(d.cu[1])];
  for(const k of ['orejas','ojos']) if(d[k]) o[k]=d[k].map(p=>[X(p[0]),Y(p[1]),...p.slice(2)]);
  if(d.cola) o.cola=d.cola.map(c=>[X(c[0]),Y(c[1]),X(c[2]),X(c[3]),Y(c[4]),Y(c[5]),Y(c[6]),c[7],c[8]]);
  if(d.mano) o.mano=[X(d.mano[0]),Y(d.mano[1]),d.mano[2],d.mano[3]];
  if(d.pelo) o.pelo=Y(d.pelo); return o; };
  const LOBO={cu:[220,285],orejas:[[118,95,36],[262,90,32]],cola:[[104,400,98,55,285,315,440,.13,3.4]]}, RINO={cu:[215,275],orejas:[[88,110,30],[241,72,12]]};
  const COLI={cu:[215,278],pelo:88,alas:[[150,322,.137,1,.92,.15,3]],cola:[[100,425,96,35,365,385,460,.08,2.2]]};
  return {
  'colibri-1':{ archivo:'colibri', ejercicio:'vuela', encaje:[.001988,.032,-.281], frases:['¡A pedalear! Sígueme el vuelo.','¡Mira cómo vuelo!'],
    nm:'Colibrí', sombra:178, z:[385,240], nube:[448,118],
    def:{
      frente:  enHoja(222,472,COLI),
      piensa:  enHoja(222,472,{...COLI,im:'frente',lado:.09,ojos:[[183,165,18],[272,143,12]],dur:5.6}),
      saluda:  {...enHoja(1374,472,{cu:[1368,282],pelo:90,alas:[[160,328,.04,1,.95,.17,6]],cola:[[1250,425,1246,1185,365,385,460,.08,2.2]]}),dur:2.6,manga:1,hombro:[260,276,266,282],brazo:[287,304,320,291,.2,.12]},
      vuela:   enHoja(205,945,{cu:[222,748],pelo:590,alas:[[166,322,0,1,1,.42,36],[288,322,.09,-1,.9,.42,36]],cola:[[120,900,110,50,840,860,945,.1,6]],piezas:[['pie2',255,467,2,10,.07,.05,3.14,11],['pie1',203,445,2,10,-.07,.05,0,11]],dur:6.4}),
      festeja: enHoja(592,945,{cu:[600,750],pelo:590,alas:[[172,332,-.12,1,.97,.32,28],[290,326,.1,-1,.86,.32,28]],dur:3.4}),
      pulgar:  enHoja(990,973,{cu:[985,785],pelo:592,alas:[[146,316,.085,1,.88,.15,4]],cola:[[870,925,862,805,870,890,965,.08,2.2]],mano:[935,792,34,66],dur:2.6}),
      duerme:  enHoja(1377,973,{cu:[1365,778],pelo:605,dur:1e9})
    }},
  'lobo-1':{ archivo:'lobo', ejercicio:'sogas', encaje:[.0019,.05,-.255], frases:['¡Con todo! No sueltes el ritmo.','¡A sacudir las cuerdas!'],
    nm:'Lobo', sombra:178, z:[375,235], nube:[448,118],
    def:{
      frente:  enHoja(220,474,LOBO),
      piensa:  enHoja(220,474,{...LOBO,im:'frente',lado:.1,ojos:[[177,193,16],[255,189,15]],dur:5.6}),
      saluda:  {...enHoja(1372,473,{cu:[1352,288],orejas:[[1268,100,34],[1385,88,30]],cola:[[1260,400,1252,1210,285,315,440,.13,4]]}),dur:2.6,manga:1,hombro:[284,298,284,297],brazo:[287,317,325,303,.18,.14]},
      sogas:   enHoja(229,974,{cu:[232,792],cola:[[140,900,134,90,800,830,935,.13,6]],piezas:[['brazo1',160,326,0,0,-.15,0,0,13],['manga1',160,326,0,0,0,0,0,0],['brazo2',302,354,0,4,.05,0,3.14,13],['manga2',302,354,0,0,0,0,0,0]],dur:6}),
      festeja: enHoja(605,921,{cu:[600,735],cola:[[525,840,515,470,760,790,890,.2,11]],dur:3.4}),
      pulgar:  enHoja(993,974,{cu:[975,785],cola:[[880,900,868,825,785,815,940,.13,4]],mano:[908,800,36,72],dur:2.6}),
      duerme:  enHoja(1378,974,{cu:[1350,795],dur:1e9})
    }},
  'gorila-1':{ archivo:'gorila', ejercicio:'pesa', encaje:[.00217,-.063,-.351], frases:['¡Vamos! Yo cargo contigo.','¡Una más!'],
    nm:'Gorila', sombra:172, z:[330,235], nube:[430,140], 
    def:{
      frente:  {cu:[236,300],orejas:[[124,246,26],[331,201,18]],pelo:125},
      saluda:  {cu:[237,302],pelo:125,dur:2.6,hombro:[166,150,276,290],brazo:[147,331,107,310,.2,-.13]},
      piensa:  {cu:[236,300],im:'frente',lado:.13,ojos:[[218,216,15],[289,206,14]],orejas:[[124,246,26],[331,201,18]],pelo:125,dur:5.6},
      pesa:    {cu:[239,314],baja:'frente',dur:7.6},
      festeja: {cu:[230,276],pelo:120,dur:3.4},
      pulgar:  {cu:[232,310],pelo:125,dur:2.6,mano:[165,335,38,74]},
      duerme:  {cu:[222,315],pelo:130,dur:1e9}
    }},
  'rinoceronte-1':{ archivo:'rinoceronte', ejercicio:'pesa', encaje:[.00214,-.052,-.333], frases:['¡Arriba! Tú puedes con esto.','¡Una más!'],
    nm:'Rinoceronte', sombra:182, z:[385,240], nube:[448,118],
    def:{
      frente:  enHoja(214,464,RINO),
      piensa:  enHoja(214,464,{...RINO,im:'frente',lado:.11,ojos:[[193,158,16]],dur:5.6}),
      saluda:  {...enHoja(1365,467,{cu:[1345,283],orejas:[[1222,110,30]]}),dur:2.6,hombro:[280,294,290,302],brazo:[285,328,320,299,.2,.13]},
      pesa:    enHoja(213,976,{cu:[215,812],baja:'frente',dur:7.6}),
      festeja: enHoja(600,930,{cu:[600,742],orejas:[[468,602,28]],dur:3.4}),
      pulgar:  enHoja(985,976,{cu:[975,772],orejas:[[845,615,28]],mano:[912,785,38,74],dur:2.6}),
      duerme:  enHoja(1370,973,{cu:[1345,768],dur:1e9})
    }},
  'ajolote-2':{ archivo:'ajolote', ejercicio:'cuerda', encaje:[.00195,-.006,-.256], frases:['¡A calentar! Sígueme el ritmo.','¡Salta conmigo!'],
    nm:'Ajolote', sombra:108, z:[345,235], nube:[448,112], 
    def:{
      frente:  {cu:[232,236],ca:[233,155],cola:[[178,365,172,105,300,350,430,.11,2.6]]},
      saluda:  {cu:[247,238],ca:[245,155],cola:[[178,365,172,105,300,350,430,.11,2.6]],dur:2.6,hombro:[200,186,204,217],brazo:[178,238,137,213,.2,-.13]},
      piensa:  {lado:.085,cu:[238,238],ca:[245,150],cola:[[178,365,172,105,300,350,430,.11,2.6]],dur:5.6},
      cuerda:  {cu:[236,236],ca:[236,160],dur:6},
      festeja: {cu:[238,252],ca:[238,180],dur:3.4},
      pulgar:  {cu:[232,232],ca:[230,150],cola:[[178,365,172,105,300,350,430,.11,2.6]],dur:2.6,mano:[156,244,34,72]},
      duerme:  {cu:[230,330],ca:[205,250],dur:1e9}
    }}
  };
})();

// ── Motor: deforma cada pose con una malla WebGL y cambia de pose con un rebote ──
function MascotaMotor(cv, conf, alCambiar){
  const W=460, H=540, AN=520, AL=640, PISO=600, N=36, quieto=matchMedia('(prefers-reduced-motion:reduce)');
  const cx=cv.getContext('2d'), gc=document.createElement('canvas'); gc.width=W; gc.height=H;
  const gl=gc.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true});
  let K=2;
  const escala=k=>{ K=k; cv.width=Math.round(AN*k); cv.height=Math.round(AL*k); gc.width=Math.round(W*k); gc.height=Math.round(H*k); if(gl) gl.viewport(0,0,gc.width,gc.height); };
  const paso=(a,b,x)=>{ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };
  let DEF=conf.def;
  let pose='frente', t0=0, prox=null, tp=0, habla=0, parp=2, mira=[0,0], miraT=[0,0], papel=[], ant=0, tex={}, prog, vb;
  if(gl){
    const sh=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); gl.attachShader(prog,o); };
    prog=gl.createProgram();
    sh(gl.VERTEX_SHADER,'attribute vec4 a;varying vec2 u;void main(){u=a.zw;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}');
    sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}');
    gl.linkProgram(prog); gl.useProgram(prog);
    const ix=[]; for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const a=j*(N+1)+i; ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); vb=new Float32Array((N+1)*(N+1)*4);
    const l=gl.getAttribLocation(prog,'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  }
  const carga=async c=>c.tex?0:Promise.all(Object.entries(c.poses).map(async([n,src])=>{
    const im=new Image(); im.src=src; await im.decode(); const T=c.nueva=c.nueva||{}; T[n]={im};
    if(gl){ const t=T[n].t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
      for(const [k,v] of [['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR']]) gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]); }
  })).then(()=>{ c.tex=c.nueva; });
  const listo=carga(conf).then(()=>{ tex=conf.tex; });
  const gira=(p,px,py,a,w)=>{ a*=w; const c=Math.cos(a),s=Math.sin(a),x=p[0]-px,y=p[1]-py; p[0]=px+x*c-y*s; p[1]=py+x*s+y*c; };
  function malla(t,q,cuadro,limpiar){
    const d=DEF[pose], esBrazo=cuadro==='brazo', [nx,ny]=d.cu, dor=pose==='duerme';
    // ángulo de la cabeza según la pose
    let ang=Math.sin(t*1.3)*.025+mira[0]*.07;
    if(pose==='saluda') ang=Math.sin(q*5)*.035;
    // piensa: ladea la cabeza a un lado, se queda, y luego al otro
    const duda=pose==='piensa'?Math.tanh(Math.sin(q*2.1)*3):0; if(duda) ang=duda*d.lado;
    if(pose==='festeja') ang=Math.sin(q*9)*.06;
    if(dor) ang=-.02+Math.sin(q*1.5)*.035;
    if(pose==='pesa') ang=0; if(pose==='sogas') ang=Math.sin(q*13)*.03; if(pose==='vuela') ang=Math.sin(q*3)*.05;
    const sube=pose==='pesa'&&cuadro==='pesa', temb=sube?Math.sin(t*46)*.9:0;
    if(habla>0) ang+=Math.sin(t*6)*.02;
    const aire=pose==='cuerda'||pose==='festeja', amp=aire?7:dor?2:3.6, vel=aire?9:2.1, res=Math.sin(t*(dor?1.5:2.4));
    let k=0;
    for(let j=0;j<=N;j++) for(let i=0;i<=N;i++){
      const x=i/N*W, y=j/N*H, p=[x,y];
      // branquias: solo lo que sale de la cabeza, con desfase para que ondulen
      if(d.ca&&!esBrazo){ const [hx,hy]=d.ca, dx=x-hx, dy=y-hy, r=Math.hypot(dx/96,dy/82), g=paso(1,1.7,r)*(1-paso(ny-14,ny+14,y));
      if(g){ const o=Math.sin(t*vel+Math.atan2(dy,Math.abs(dx))*2.2)*amp*g; p[0]+=-dy/90*o*Math.sign(dx); p[1]+=Math.abs(dx)/90*o; } }
      if(d.orejas) for(const [ox,oy,or] of d.orejas){ const w=1-paso(or,or*1.9,Math.hypot(x-ox,y-oy)); if(w){ const h=Math.sign(ox-nx), mv=Math.max(0,Math.sin(t*1.9)-.55)*Math.sin(t*15)*4; p[0]+=h*mv*w; p[1]-=Math.abs(mv)*.6*w; } }
      if(d.pelo&&!esBrazo&&y<d.pelo){ const w=paso(d.pelo,d.pelo-50,y); p[0]+=Math.sin(t*(aire?9:2.3)+y*.05)*(aire?5:2.2)*w; }
      if(sube){ p[1]-=paso(290,150,y)*(5+Math.sin(q*3)*4); p[0]+=temb*paso(330,120,y); }
      // brazo que saluda: capa aparte; en la unión no se mueve y hacia la mano gira completo
      if(esBrazo){ const b=d.brazo, vx=b[2]-b[0], vy=b[3]-b[1], w=d.manga?1:paso(0,.85,((x-b[0])*vx+(y-b[1])*vy)/(vx*vx+vy*vy)); if(w) gira(p,b[0],b[1],b[5]+Math.sin(q*10)*b[4],w); }
      if(d.ojos&&!esBrazo) for(const [ox,oy,or] of d.ojos){ const w=1-paso(or*.7,or*1.7,Math.hypot(x-ox,y-oy)), e=Math.min(1,q*4); if(w){ p[0]+=duda*4*w*e; p[1]-=6*w*e; } }
      if(d.mano){ const b=d.mano, w=1-paso(b[2],b[3],Math.hypot(x-b[0],y-b[1])), z=Math.max(0,Math.sin(q*6))*.16*Math.exp(-q*.9); p[0]+=(x-b[0])*z*w; p[1]+=(y-b[1]-20)*z*w; }
      if(d.cola&&!esBrazo) for(const [px,py,x0,x1,y0,y1,yf,a,v] of d.cola){ const w=paso(x0,x1,x)*paso(y0,y1,y)*(1-paso(yf-15,yf+10,y)); if(w) gira(p,px,py,Math.sin(t*v)*a,w); }
      const c=esBrazo?0:(1-paso(ny-22,ny+4,y))*(d.hombro?1-paso(d.hombro[0],d.hombro[1],x)*paso(d.hombro[2],d.hombro[3],y):1); if(c){ gira(p,nx,ny,ang,c); p[1]+=(-res*1.6+mira[1]*3)*c; p[0]+=mira[0]*4*c; }
      // respiración: el torso se ensancha apenas
      const tor=paso(ny,ny+30,y)*(1-paso(ny+110,ny+150,y)); p[0]+=(x-nx)*res*(dor?.022:.011)*tor;
      vb[k++]=p[0]/W; vb[k++]=p[1]/H; vb[k++]=x/W; vb[k++]=y/H;
    }
    gl.bufferData(gl.ARRAY_BUFFER,vb,gl.DYNAMIC_DRAW); gl.bindTexture(gl.TEXTURE_2D,tex[cuadro].t);
    if(limpiar){ gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); } gl.drawElements(gl.TRIANGLES,N*N*6,gl.UNSIGNED_SHORT,0);
  }
  function cuerda(fase,alto,frente){
    if((Math.sin(fase)>0)!==frente) return;
    const c=Math.cos(fase), L=c>0?212:262, y=PISO-178-alto;
    cx.beginPath(); for(let i=0;i<=30;i++){ const a=i/30*Math.PI, X=260-(140+Math.sin(a)*Math.abs(Math.sin(fase))*16)*Math.cos(a), Y=y+Math.sin(a)*(c*L+Math.sin(fase)*18); i?cx.lineTo(X,Y):cx.moveTo(X,Y); }
    cx.lineCap='round'; cx.lineWidth=6; cx.strokeStyle='#17294a'; cx.stroke(); cx.lineWidth=1.6; cx.strokeStyle='#4a628c'; cx.stroke();
  }
  // cuerda de batalla: va de la mano al piso y la onda viaja hacia la punta
  function soga(l,q){
    const k=Math.sin(q*13), A=l>0?[342+k*2.4,502-k*4.5]:[126-k*8,374+k*9], B=l>0?[500,594]:[22,594], C=l>0?[440,490]:[24,350], P=[];
    for(let i=0;i<=40;i++){ const u=i/40, v=1-u, o=Math.sin(q*13-u*9+(l>0?Math.PI:0))*(l>0?15:19)*Math.sin(Math.PI*Math.min(1,u*1.05));
      P.push([v*v*A[0]+2*u*v*C[0]+u*u*B[0]+(l<0?o*.55:0), Math.min(596,v*v*A[1]+2*u*v*C[1]+u*u*B[1]+o)]); }
    const linea=(g,c,a=0,b=40)=>{ cx.beginPath(); for(let i=a;i<=b;i++) i>a?cx.lineTo(...P[i]):cx.moveTo(...P[i]); cx.lineWidth=g; cx.strokeStyle=c; cx.stroke(); };
    cx.lineCap='round'; cx.lineJoin='round'; linea(24,'#15233f'); linea(20,'#2b4168');
    cx.lineWidth=3; cx.strokeStyle='#15233f'; for(let i=1;i<40;i+=2){ const [x,y]=P[i], a=Math.atan2(P[i+1][1]-P[i-1][1],P[i+1][0]-P[i-1][0])+.95, c=Math.cos(a)*11, s=Math.sin(a)*11; cx.beginPath(); cx.moveTo(x-c,y-s); cx.lineTo(x+c,y+s); cx.stroke(); }
    linea(24,'#1E7A3C',37,40);
  }
  let vivo=false, pausa=false, ultimo=0;
  function cuadro(ms){
    if(pausa){ vivo=false; return; }
    requestAnimationFrame(cuadro);
    if(pose==='frente'&&!prox&&ms-ultimo<30) return;   // en reposo basta con 30 cuadros por segundo (batería)
    ultimo=ms;
    const t=ms/1000, dt=Math.min(.05,t-ant); ant=t; const fijo=quieto.matches;
    let q=t-t0;
    if(!prox && pose!=='frente' && q>DEF[pose].dur){ prox='frente'; tp=t; }
    // cambio de pose: se agacha (110 ms), cambia y se estira con rebote
    let sy=1;
    if(prox){ const f=(t-tp)/.11; if(f>=1||fijo){ pose=prox; prox=null; t0=t; q=0; alCambiar&&alCambiar(pose); if(pose==='festeja'&&!fijo) lanza(); } else sy=1-.13*f*f; }
    if(!prox&&q<1.2&&!fijo) sy=1-.13*Math.exp(-q*6)*Math.cos(q*19);
    // pesa: alterna mancuerna al pecho y arriba, con un empujón en cada cambio
    let arriba=true;
    if(pose==='pesa'&&!fijo){ const c=(q+.5)%1.5; arriba=c>=.5; const u=arriba?c-.5:c, falta=(arriba?1:0)+.5-u;
      sy=1+(arriba?.07:-.09)*Math.exp(-u*7)*Math.cos(u*17); if(!arriba&&falta<.14) sy-=.1*(1-falta/.14); if(arriba&&falta<.1) sy-=.04*(1-falta/.1); }
    let alto=0, fase=0, lado=0;
    if(pose==='cuerda'){ fase=q*Math.PI*2/.66; alto=fijo?20:Math.max(0,Math.cos(fase)*.62+.38)*40; if(!fijo) sy*=1-.05*Math.max(0,-Math.cos(fase)); }
    if(pose==='vuela'){ const e=paso(0,.7,q)*(1-paso(DEF.vuela.dur-.6,DEF.vuela.dur,q)); alto=fijo?50:e*(62+Math.sin(q*3.4)*20); lado=fijo?0:e*Math.sin(q*1.7)*34; }
    if(pose==='sogas'&&!fijo) sy*=1-.022*(1+Math.cos(q*26));
    if(pose==='festeja'){ const u=(q%.62)/.62; alto=fijo?30:4*u*(1-u)*86; if(!fijo) sy*=1+.05*Math.cos(u*Math.PI*2)*-1; }
    if(pose==='frente'&&!fijo&&brinco>0){ brinco-=dt; const u=1-Math.max(0,brinco)/.42; alto=4*u*(1-u)*42; }
    for(const i of [0,1]) mira[i]+=(miraT[i]-mira[i])*Math.min(1,dt*7);
    // qué cuadro toca: parpadeo o boca, solo en la pose de frente
    let im=DEF[pose].im||(arriba?pose:DEF[pose].baja);
    if(im==='frente'&&pose!=='pesa'){ parp-=dt; if(parp<-.13) parp=1.8+Math.random()*3.2; if(habla>0){ habla-=dt; if(Math.sin(t*17)+Math.sin(t*11.3)*.7>0) im='habla'; } if((parp<0||brinco>0)&&!fijo) im='parpadeo'; }
    cx.setTransform(K,0,0,K,0,0); cx.clearRect(0,0,AN,AL);
    const s=1-alto/170, anc=pose==='duerme'?Math.max(165,conf.sombra):conf.sombra;
    const deg=cx.createRadialGradient(0,0,0,0,0,1); deg.addColorStop(0,'rgba(8,30,20,.42)'); deg.addColorStop(.6,'rgba(8,30,20,.24)'); deg.addColorStop(1,'rgba(8,30,20,0)');
    cx.save(); cx.translate(260+lado,PISO-3); cx.scale(anc*s*1.15,17*s); cx.fillStyle=deg; cx.fillRect(-1,-1,2,2); cx.restore();
    if(pose==='cuerda') cuerda(fase,alto,false);
    if(pose==='sogas') soga(-1,fijo?.3:q);
    cx.save(); cx.translate(260+lado,PISO-alto); if(lado) cx.rotate(Math.cos(q*1.7)*.06); if(pose==='piensa'&&!fijo) cx.rotate(Math.tanh(Math.sin(q*2.1)*3)*.03); cx.scale(1+(1-sy)*.7,sy);
    // alas: piezas aparte detrás del cuerpo; al batir se acortan un poco, como si giraran hacia el fondo
    if(tex.ala) for(const [x,y,g,l,k,a,v] of DEF[pose].alas||[]){ const f=fijo?0:Math.sin(t*v); cx.save(); cx.translate(x-230,y-500); cx.scale(l,1); cx.rotate(g+f*a); cx.scale(k*(1-Math.abs(f)*a*.35),k); cx.drawImage(tex.ala.im,-166,-322); cx.restore(); }
    if(gl){ const T=fijo?0:t, Q=fijo?0:q, B=DEF[pose].brazo, M=DEF[pose].manga;
      if(B&&M) malla(T,Q,'brazo',true); malla(T,Q,im,!(B&&M)); if(B&&!M) malla(T,Q,'brazo'); cx.drawImage(gc,-230,-500,W,H); } else { const B=DEF[pose].brazo, M=DEF[pose].manga; if(B&&M) cx.drawImage(tex.brazo.im,-230,-500); cx.drawImage(tex[im].im,-230,-500); if(B&&!M) cx.drawImage(tex.brazo.im,-230,-500); }
    // piezas sueltas (pies, brazos): giran y se desplazan enteras, sin estirarse
    for(const [n,x,y,ax,ay,a,e,f,v] of DEF[pose].piezas||[]){ const c=fijo?0:Math.cos(q*v+f), k=fijo?0:Math.sin(q*v+f); cx.save(); cx.translate(x-230+ax*c,y-500+ay*k); cx.rotate(a*k); cx.scale(1+e*c,1+e*c); cx.drawImage(tex[n].im,-x,-y); cx.restore(); }
    cx.restore();
    if(pose==='cuerda') cuerda(fase,alto,true);
    if(pose==='sogas') soga(1,fijo?.3:q);
    if(pose==='piensa') nube(fijo?1:q);
    if(pose==='duerme'){ cx.fillStyle='#fff'; cx.strokeStyle='#0A3576'; cx.lineWidth=6; cx.lineJoin='round'; cx.textAlign='center'; for(let i=0;i<3;i++){ const u=fijo?.3+i*.25:((q*.38+i/3)%1); cx.globalAlpha=Math.sin(u*Math.PI); cx.font=`italic 800 ${22+u*26}px "Barlow Condensed",sans-serif`; const zx=conf.z[0]+u*70+Math.sin(u*7)*8, zy=conf.z[1]-u*130; cx.strokeText('Z',zx,zy); cx.fillText('Z',zx,zy); } cx.globalAlpha=1; }
    papel=papel.filter(p=>p.y<AL+20); for(const p of papel){ p.vy+=620*dt; p.vx*=.985; p.x+=p.vx*dt; p.y+=p.vy*dt; p.a+=p.va*dt; cx.save(); cx.translate(p.x,p.y); cx.rotate(p.a); cx.scale(1,Math.cos(p.a*1.7)); cx.fillStyle=p.c; cx.fillRect(-6,-4,12,8); cx.restore(); }
    m.alDibujar&&m.alDibujar(cv);
  }
  // nube de pensamiento: crece desde la cabeza y sus tres puntos brincan por turnos
  function nube(q){
    const [x,y]=conf.nube, sale=(d)=>{ const u=Math.min(1,Math.max(0,(q-d)/.35)); return u<1?1-Math.pow(1-u,3)*Math.cos(u*5):1; };
    const bola=(X,Y,R)=>{ if(R>0){ cx.beginPath(); cx.arc(X,Y,R,0,7); cx.fill(); } };
    cx.fillStyle='#fff'; bola(x-62,y+76,7*sale(.1)); bola(x-44,y+54,11*sale(.2));
    const k=sale(.32), f=Math.sin(q*2)*3; for(const [a,b,R] of [[-34,4,27],[-10,-16,31],[22,-12,30],[40,8,24],[4,14,30]]) bola(x+a*k,y+f+b*k,R*k);
    cx.fillStyle='#0A3576'; for(let i=0;i<3;i++) bola(x-20+i*22,y+f-Math.max(0,Math.sin(q*6-i*.9))*9,6.5*k);
  }
  let brinco=0;
  function lanza(){ const C=['#0A3576','#FFFFFF','#F0607E','#1E7A3C','#E3B54A']; for(let i=0;i<70;i++) papel.push({x:260+(Math.random()-.5)*120,y:330,vx:(Math.random()-.5)*620,vy:-300-Math.random()*420,a:Math.random()*6,va:(Math.random()-.5)*14,c:C[i%5]}); }
  const m={
    escala, pausa(p){ pausa=p; if(!p&&!vivo&&m.lista){ vivo=true; requestAnimationFrame(cuadro); } }, lista:false,
    haz(n){ if(!DEF[n]) return; habla=0; brinco=0; papel=[]; prox=n; tp=performance.now()/1000; },
    async cambia(c){ await carga(c); conf=c; tex=c.tex; DEF=c.def; pose='frente'; prox=null; habla=0; brinco=0; papel=[]; t0=performance.now()/1000; },
    di(s){ if(pose!=='frente'||prox) m.haz('frente'); habla=s; parp=2; },
    brinca(){ if(pose==='frente'&&!prox) brinco=.42; else m.haz('frente'); },
    mira(x,y){ miraT=[x,y]; }, get pose(){ return prox||pose; }, listo
  };
  gc.addEventListener('webglcontextlost',()=>{ pausa=true; m.alPerder&&m.alPerder(); });
  escala(2); listo.then(()=>{ m.lista=true; if(!pausa&&!vivo){ vivo=true; requestAnimationFrame(cuadro); } }).catch(()=>{});
  return m;
}

// ── En la app ──
const MASC_FRASES={
  festeja:['¡Así se hace!','¡Vamos con todo!'],
  pulgar:['¡Tú puedes!','¡Buen trabajo!'], saluda:['¡Qué gusto verte!','¿Entrenamos hoy?']
};
const mascViva=(()=>{
  const LUGARES=[['fin','#en-fin img.fn-pet'],['mia','#ms-pet img'],['inicio','#dsec-inicio .ih-compa img'],['perfil','#dsec-perfil img.cred-pet']];
  let motor=null, cv=null, img=null, lugar='', clave='', turno=0, gesto=0, fallas=0, raf=0, visto=null, ocupado=null;
  const cargas={};
  const traePoses=c=>cargas[c.archivo]=cargas[c.archivo]||new Promise((ok,no)=>{
    const e=document.createElement('script'); e.src='js/mascotas/'+c.archivo+'.js';
    e.onload=()=>{ c.poses=(window.POSES||{})[c.archivo]; c.poses?ok():no(); };
    e.onerror=()=>{ delete cargas[c.archivo]; e.remove(); no(); };
    document.body.append(e); });
  // La mascota de la pantalla que se está viendo (solo hay una a la vez)
  const busca=()=>{ for(const [l,sel] of LUGARES) for(const i of document.querySelectorAll(sel)) if(MASCOTA_ANIM[i.dataset.masc] && i.getClientRects().length) return [l,i]; return null; };
  const suelta=()=>{ clearTimeout(gesto); if(img) img.classList.remove('masc-fija'); if(cv) cv.remove(); if(visto) visto.disconnect(); if(motor) motor.pausa(true); img=null; lugar=''; };
  const dormida=()=>!!(img&&img.closest('.cansada')) || !!(typeof activeSocio!=='undefined'&&activeSocio&&(mascotaEstado(activeSocio)||{}).cansada&&lugar!=='fin');
  // La figura del lienzo queda del mismo tamaño y en el mismo piso que la imagen fija (512x512, contain)
  const acomoda=()=>{
    if(!img||!cv) return; const w=img.offsetWidth, h=img.offsetHeight, S=Math.min(w,h); if(!S) return;
    const abajo=/100%$/.test(getComputedStyle(img).objectPosition), y=img.offsetTop+(abajo?h-S:(h-S)/2), x=img.offsetLeft+(w-S)/2, [u,dx,dy]=MASCOTA_ANIM[img.dataset.masc].encaje, an=S*u*520;
    cv.style.cssText=`left:${x+S*dx}px;top:${y+S*dy}px;width:${an}px;height:${an*640/520}px`;
    motor.escala(Math.min(2,Math.max(.6,an*Math.min(3,devicePixelRatio||1)/520)));
  };
  // De vez en cuando hace algo por su cuenta
  const siguiente=()=>{ clearTimeout(gesto); gesto=setTimeout(()=>{ if(!img) return; if(motor.pose==='frente'&&!document.hidden) motor.haz([MASCOTA_ANIM[clave].ejercicio,'saluda','pulgar'][turno++%3]); siguiente(); }, 11000+Math.random()*6000); };
  const entra=()=>{
    if(dormida()){ motor.haz('duerme'); return; }
    motor.haz(lugar==='fin'?(document.querySelector('#en-fin .fn-nombre')?'pulgar':'festeja'):'saluda'); siguiente();
  };
  async function revisa(){
    if(CINE_POCO_MOV()||fallas>2){ if(img) suelta(); return; }
    const b=busca(); if(b&&b[1]===img&&(ocupado===img||(cv&&cv.isConnected))) return;
    if(!b){ if(img) suelta(); return; }
    suelta(); const [l,i]=b, k=i.dataset.masc, c=MASCOTA_ANIM[k]; img=ocupado=i; lugar=l;
    try{
      await traePoses(c); if(img!==i) return;
      if(!motor){
        cv=document.createElement('canvas'); cv.className='masc-viva'; cv.setAttribute('aria-hidden','true');
        motor=MascotaMotor(cv,c); clave=k;
        motor.alPerder=()=>{ fallas++; suelta(); for(const n in MASCOTA_ANIM) delete MASCOTA_ANIM[n].tex; motor=null; cv=null; setTimeout(revisa,1500); };
        await motor.listo;
      } else if(clave!==k){ clave=k; await motor.cambia(c); }
      if(img!==i||!i.isConnected||!motor) return;
      motor.alDibujar=()=>{ motor.alDibujar=null; if(img===i) i.classList.add('masc-fija'); };   // la fija se quita cuando ya hay dibujo
      i.after(cv); acomoda(); motor.pausa(false); entra();
      visto=new IntersectionObserver(e=>{ if(motor) motor.pausa(!e[e.length-1].isIntersecting); }); visto.observe(cv);
    }catch(e){ if(img===i) suelta(); fallas++; console.warn('mascota animada',e); }
    finally{ if(ocupado===i) ocupado=null; }
  }
  const pide=()=>{ if(!raf) raf=requestAnimationFrame(()=>{ raf=0; revisa(); }); };
  new MutationObserver(pide).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-tab']});
  addEventListener('resize',()=>{ pide(); acomoda(); });
  // En "Mi compañero" sigue el dedo con la mirada
  addEventListener('pointermove',e=>{ if(lugar!=='mia'||!cv||!motor) return; const r=cv.getBoundingClientRect(), l=v=>Math.max(-1,Math.min(1,v)); motor.mira(l((e.clientX-r.left-r.width/2)/220),l((e.clientY-r.top-r.height*.35)/220)); },{passive:true});
  const TOQUES=['festeja','ejercicio','pulgar','piensa','saluda'];
  let toque=0;
  return { pide,
    // Al tocarla en "Mi compañero": cada toque hace algo distinto. Devuelve false si no está animada.
    toca(){
      if(lugar!=='mia'||!cv||!cv.isConnected||!motor) return false;
      const b=document.getElementById('ms-bubble');
      const c=MASCOTA_ANIM[clave], g=motor.pose==='duerme'?'saluda':TOQUES[toque++%TOQUES.length], ej=g==='ejercicio', n=ej?c.ejercicio:g, f=ej?c.frases:MASC_FRASES[g];
      motor.haz(n); siguiente(); clearTimeout(_msBt);
      if(b){ b.classList.toggle('on',!!f); if(f){ b.textContent=f[Math.floor(Math.random()*f.length)]; _msBt=setTimeout(()=>b.classList.remove('on'),2600); } }
      return true;
    } };
})();
if(typeof mascotaSaltar==='function'){
  const _msal=mascotaSaltar;
  window.mascotaSaltar=mascotaSaltar=function(){ if(!mascViva.toca()) return _msal.apply(this,arguments); };
}
