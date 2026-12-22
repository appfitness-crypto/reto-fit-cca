/* Motor de animación de mascotas (boceto). Deforma cada pose con una malla WebGL (cabeza, branquias, cola, brazo)
   y cambia de pose con un rebote. Uso: const m = Mascota(canvas, MASCOTAS.gorila); m.haz('saluda'); m.di(segundos); m.cambia(MASCOTAS.ajolote) */
// Golpe de box: 0 = guardia, 1 = brazo estirado. Dos rápidos y una pausa.
const golpe=q=>{ const c=q%1.3; let g=0; for(const i of [.12,.5]) if(c>i){ const u=c-i; g=Math.max(g,u<.07?u/.07:Math.exp(-(u-.07)*13)); } return g; };
function Mascota(cv, conf, alCambiar){
  const W=460, H=540, AN=520, AL=640, PISO=600, N=36, quieto=matchMedia('(prefers-reduced-motion:reduce)');
  const cx=cv.getContext('2d'), gc=document.createElement('canvas'); gc.width=W*2; gc.height=H*2;
  const gl=gc.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true});
  cv.width=AN*2; cv.height=AL*2;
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
    gl.viewport(0,0,W*2,H*2); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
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
    if(pose==='medita') ang=Math.sin(q*1.4)*.03; if(pose==='salta') ang=Math.sin(q*7)*.03; if(pose==='corre') ang=-Math.sin(q*12)*.06; if(pose==='box') ang=0;
    const sube=pose==='pesa'&&cuadro==='pesa', temb=sube?Math.sin(t*46)*.9:0;
    if(habla>0) ang+=Math.sin(t*6)*.02;
    const aire=['cuerda','festeja','salta','corre'].includes(pose), amp=aire?7:dor?2:3.6, vel=aire?9:2.1, res=Math.sin(t*(dor?1.5:2.4));
    let k=0;
    for(let j=0;j<=N;j++) for(let i=0;i<=N;i++){
      const x=i/N*W, y=j/N*H, p=[x,y];
      // branquias: solo lo que sale de la cabeza, con desfase para que ondulen
      if(d.ca&&!esBrazo){ const [hx,hy]=d.ca, dx=x-hx, dy=y-hy, r=Math.hypot(dx/96,dy/82), g=paso(1,1.7,r)*(1-paso(ny-14,ny+14,y));
      if(g){ const o=Math.sin(t*vel+Math.atan2(dy,Math.abs(dx))*2.2)*amp*g; p[0]+=-dy/90*o*Math.sign(dx); p[1]+=Math.abs(dx)/90*o; } }
      if(d.orejas) for(const [ox,oy,or] of d.orejas){ const w=1-paso(or,or*1.9,Math.hypot(x-ox,y-oy)); if(w){ const h=Math.sign(ox-nx), mv=Math.max(0,Math.sin(t*1.9)-.55)*Math.sin(t*15)*4; p[0]+=h*mv*w; p[1]-=Math.abs(mv)*.6*w; } }
      if(d.pelo&&!esBrazo&&y<d.pelo){ const w=paso(d.pelo,d.pelo-50,y); p[0]+=Math.sin(t*(aire?9:2.3)+y*.05)*(aire?5:2.2)*w; }
      if(sube){ p[1]-=paso(290,150,y)*(5+Math.sin(q*3)*4)*(d.sube??1); p[0]+=temb*paso(330,120,y); }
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
  // piezas con movimiento propio: [capa, pivoteX, pivoteY, q=>[dx,dy,giro]]
  function sueltas(l,q,fijo){ for(const [n,x,y,f] of l||[]){ const [dx,dy,a]=fijo?[0,0,0]:f(q); cx.save(); cx.translate(x-230+dx,y-500+dy); cx.rotate(a); cx.drawImage(tex[n].im,-x,-y); cx.restore(); } }
  // líneas de velocidad de la carrera
  function viento(q){ cx.lineCap='round'; cx.strokeStyle='#fff'; for(let i=0;i<4;i++){ const u=(q*1.9+i*.27)%1, y=[372,440,500,556][i], x=150-u*190; cx.globalAlpha=Math.sin(u*Math.PI)*.85; cx.lineWidth=6; cx.beginPath(); cx.moveTo(x,y); cx.lineTo(x+46,y); cx.stroke(); }
    // polvo: sale de las patas en cada zancada
    cx.fillStyle='#fff'; for(let i=0;i<4;i++){ const u=(q*1.91+.1)%1, n=i/4; cx.globalAlpha=(1-u)*.4*Math.min(1,u*8); cx.beginPath(); cx.arc(205-n*58-u*100,593-u*(8+(i%2)*22),4+u*(8+n*10),0,7); cx.fill(); } cx.globalAlpha=1; }
  function cuerda(fase,alto,frente){
    if((Math.sin(fase)>0)!==frente) return;
    const c=Math.cos(fase), L=c>0?212:262, [hm,an]=conf.cuerda||[178,140], y=PISO-hm-alto;
    cx.beginPath(); for(let i=0;i<=30;i++){ const a=i/30*Math.PI, X=260-(an+Math.sin(a)*Math.abs(Math.sin(fase))*16)*Math.cos(a), Y=y+Math.sin(a)*(c*L+Math.sin(fase)*18); i?cx.lineTo(X,Y):cx.moveTo(X,Y); }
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
  function cuadro(ms){
    requestAnimationFrame(cuadro);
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
    let alto=0, fase=0, lado=0, giro=0;
    if(pose==='cuerda'){ fase=q*Math.PI*2/.66; alto=fijo?20:Math.max(0,Math.cos(fase)*.62+.38)*40; if(!fijo) sy*=1-.05*Math.max(0,-Math.cos(fase)); }
    if(pose==='vuela'){ const e=paso(0,.7,q)*(1-paso(DEF.vuela.dur-.6,DEF.vuela.dur,q)); alto=fijo?50:e*(62+Math.sin(q*3.4)*20); lado=fijo?0:e*Math.sin(q*1.7)*34; }
    // saltos de tijera: brinca al abrir y al cerrar; con las piernas juntas los pies quedan más abajo
    if(pose==='salta'){ const e=(1-Math.cos(q*8))/2; alto=fijo?16:Math.abs(Math.sin(q*8))*26+(1-e)*DEF.salta.baja; }
    if(pose==='medita'){ const e=paso(.2,1.6,q)*(1-paso(DEF.medita.dur-1,DEF.medita.dur,q)); alto=fijo?30:e*(46+Math.sin(q*1.6)*12); }
    if(pose==='corre'){ const e=(1-Math.cos(q*12))/2; alto=fijo?14:20+(1-e)*34; giro=fijo?0:Math.sin(q*12)*.085; if(!fijo) sy*=.95+e*.09; }
    if(pose==='box'&&!fijo){ const g=golpe(q); lado=g*14-4; giro=g*.035; sy*=1-.02*(1+Math.cos(q*9)); }
    if(pose==='sogas'&&!fijo) sy*=1-.022*(1+Math.cos(q*26));
    if(pose==='festeja'){ const u=(q%.62)/.62; alto=fijo?30:4*u*(1-u)*86; if(!fijo) sy*=1+.05*Math.cos(u*Math.PI*2)*-1; }
    if(pose==='frente'&&!fijo&&brinco>0){ brinco-=dt; const u=1-Math.max(0,brinco)/.42; alto=4*u*(1-u)*42; }
    for(const i of [0,1]) mira[i]+=(miraT[i]-mira[i])*Math.min(1,dt*7);
    // qué cuadro toca: parpadeo o boca, solo en la pose de frente
    let im=DEF[pose].im||(arriba?pose:DEF[pose].baja);
    if(im==='frente'&&pose!=='pesa'){ parp-=dt; if(parp<-.13) parp=1.8+Math.random()*3.2; if(habla>0){ habla-=dt; if(Math.sin(t*17)+Math.sin(t*11.3)*.7>0) im='habla'; } if((parp<0||brinco>0)&&!fijo) im='parpadeo'; }
    cx.setTransform(2,0,0,2,0,0); cx.clearRect(0,0,AN,AL);
    const s=1-alto/170, anc=pose==='duerme'?Math.max(165,conf.sombra):conf.sombra;
    const deg=cx.createRadialGradient(0,0,0,0,0,1); deg.addColorStop(0,'rgba(8,30,20,.42)'); deg.addColorStop(.6,'rgba(8,30,20,.24)'); deg.addColorStop(1,'rgba(8,30,20,0)');
    cx.save(); cx.translate(260+lado,PISO-3); cx.scale(anc*s*1.15,17*s); cx.fillStyle=deg; cx.fillRect(-1,-1,2,2); cx.restore();
    if(pose==='cuerda') cuerda(fase,alto,false);
    if(pose==='sogas') soga(-1,fijo?.3:q);
    if(pose==='corre'&&!fijo) viento(q);
    cx.save(); cx.translate(260+lado,PISO-alto); if(giro) cx.rotate(giro); else if(lado) cx.rotate(Math.cos(q*1.7)*.06); if(pose==='piensa'&&!fijo) cx.rotate(Math.tanh(Math.sin(q*2.1)*3)*.03); cx.scale(1+(1-sy)*.7,sy);
    // alas: piezas aparte detrás del cuerpo; al batir se acortan un poco, como si giraran hacia el fondo
    if(tex.ala) for(const [x,y,g,l,k,a,v] of DEF[pose].alas||[]){ const f=fijo?0:Math.sin(t*v); cx.save(); cx.translate(x-230,y-500); cx.scale(l,1); cx.rotate(g+f*a); cx.scale(k*(1-Math.abs(f)*a*.35),k); cx.drawImage(tex.ala.im,-166,-322); cx.restore(); }
    sueltas(DEF[pose].detras,q,fijo);
    if(gl){ const T=fijo?0:t, Q=fijo?0:q, B=DEF[pose].brazo, M=DEF[pose].manga;
      if(B&&M) malla(T,Q,'brazo',true); malla(T,Q,im,!(B&&M)); if(B&&!M) malla(T,Q,'brazo'); cx.drawImage(gc,-230,-500,W,H); } else { const B=DEF[pose].brazo, M=DEF[pose].manga; if(B&&M) cx.drawImage(tex.brazo.im,-230,-500); cx.drawImage(tex[im].im,-230,-500); if(B&&!M) cx.drawImage(tex.brazo.im,-230,-500); }
    // piezas sueltas (pies, brazos): giran y se desplazan enteras, sin estirarse
    for(const [n,x,y,ax,ay,a,e,f,v] of DEF[pose].piezas||[]){ const c=fijo?0:Math.cos(q*v+f), k=fijo?0:Math.sin(q*v+f); cx.save(); cx.translate(x-230+ax*c,y-500+ay*k); cx.rotate(a*k); cx.scale(1+e*c,1+e*c); cx.drawImage(tex[n].im,-x,-y); cx.restore(); }
    sueltas(DEF[pose].delante,q,fijo);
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
    haz(n){ if(!DEF[n]) return; habla=0; brinco=0; papel=[]; prox=n; tp=performance.now()/1000; },
    async cambia(c){ await carga(c); conf=c; tex=c.tex; DEF=c.def; pose='frente'; prox=null; habla=0; brinco=0; papel=[]; t0=performance.now()/1000; },
    di(s){ if(pose!=='frente'||prox) m.haz('frente'); habla=s; parp=2; },
    brinca(){ if(pose==='frente'&&!prox) brinco=.42; else m.haz('frente'); },
    mira(x,y){ miraT=[x,y]; }, get pose(){ return prox||pose; }, listo
  };
  listo.then(()=>requestAnimationFrame(cuadro));
  return m;
}
