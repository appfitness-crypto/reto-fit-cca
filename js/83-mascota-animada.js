/* ═══ Reto Fit CCA: mascota animada ═══
   Módulo cargado por index.html en orden (script clásico: comparte el ámbito global).
   Da vida a la mascota en 4 lugares: Inicio, "Mi compañero", credencial del Perfil y fin de sesión.
   · Animadas: las 12 en Cría (etapa 1) y Ajolote también en Joven (etapa 2). Para sumar otra: sus poses en js/mascotas/<id>.js
     (herramientas/recortar-poses.py) y sus datos en MASCOTA_ANIM con la llave '<id>-<etapa>'.
   · La imagen fija (img/mascotas) se ve mientras cargan las poses, y se queda si algo falla o si el celular pide
     menos movimiento. Un solo lienzo se muda a la pantalla que se está viendo; fuera de vista se pausa.
   · Boceto con las demás mascotas: propuestas/mascota-animada. ═══ */

/* Datos por mascota, en el lienzo de la pose (460x540, apoyo en 230,500).
   cu: cuello · ca: centro de la cabeza (ondulan las branquias alrededor) · cola: [pivoteX,pivoteY, x0,x1, y0,y1, yFin, ángulo, velocidad] (crece de x0 a x1) · orejas [x,y,radio] · dur: segundos
   brazo [uniónX,uniónY,muñecaX,muñecaY,vaivén,centro] (capa aparte; con manga:1 gira completo por detrás de la manga) · hombro: zona que no sigue a la cabeza · ojos: miran arriba al pensar · lado: cuánto ladea la cabeza · mano [x,y,radio,radio2] · im: usa el cuadro de otra pose
   ejercicio: la pose de su rutina · frases: lo que dice al hacerla · encaje [escala, x, y]: para que quede del tamaño de su imagen fija
   piezas [capa, pivoteX, pivoteY, ancho, alto, giro, acercamiento, desfase, velocidad]: van encima del cuerpo, en orden
   detras y delante [capa, pivoteX, pivoteY, q=>[dx,dy,giro]]: piezas con su propio movimiento */
const MASCOTA_ANIM=(()=>{
  // Pasa puntos medidos en la hoja al lienzo de la pose; (ax,ay) es el punto de apoyo que usa recortar-poses.py
  const enHoja=(ax,ay,d)=>{ const X=x=>x-ax+230, Y=y=>y-ay+500, o={...d};
  o.cu=[X(d.cu[0]),Y(d.cu[1])];
  for(const k of ['orejas','ojos']) if(d[k]) o[k]=d[k].map(p=>[X(p[0]),Y(p[1]),...p.slice(2)]);
  if(d.cola) o.cola=d.cola.map(c=>[X(c[0]),Y(c[1]),X(c[2]),X(c[3]),Y(c[4]),Y(c[5]),Y(c[6]),c[7],c[8]]);
  if(d.mano) o.mano=[X(d.mano[0]),Y(d.mano[1]),d.mano[2],d.mano[3]];
  if(d.pelo) o.pelo=Y(d.pelo);
  // Segunda tanda: todo en coordenadas de la hoja
    if(d.br) o.brazo=[X(d.br[0]),Y(d.br[1]),0,0,d.br[2],d.br[3]];
    if(d.ho) o.hombro=[X(d.ho[0]),X(d.ho[1]),Y(d.ho[2]),Y(d.ho[3])];
    if(d.cb) o.ca=[X(d.cb[0]),Y(d.cb[1])];
    for(const k of ['detras','delante']) if(d[k]) o[k]=d[k].map(p=>[p[0],X(p[1]),Y(p[2]),p[3]]);
    return o; };
  // Arma una Cría sentada: frente y piensa comparten datos, y el brazo que saluda gira por detrás de la manga
  const cria=(A,f,pi,sa,ej,fe,pu,du)=>({
    frente:enHoja(...A[0],f), piensa:enHoja(...A[0],{...f,im:'frente',dur:5.6,...pi}), saluda:enHoja(...A[1],{dur:2.6,manga:1,...sa}),
    [ej.pose]:enHoja(...A[2],ej), festeja:enHoja(...A[3],{dur:3.4,...fe}), pulgar:enHoja(...A[4],{dur:2.6,...pu}), duerme:enHoja(...A[5],{dur:1e9,...du}) });
  const galope=q=>(1-Math.cos(q*12))/2;   // carrera del xolo: 0 patas estiradas, 1 recogidas
  const abre=q=>(1-Math.cos(q*8))/2;   // saltos de tijera: 0 cerrado, 1 abierto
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
  'ajolote-1':{ archivo:'ajolote1', ejercicio:'cuerda', encaje:[.00223,-.006,-.436], frases:['¡A calentar! Sígueme el ritmo.','¡Salta conmigo!'],
    nm:'Ajolote', sombra:178, z:[385,235], nube:[452,112], cuerda:[187,133],
    def:cria([[237,438],[1372,434],[222,927],[597,921],[998,928],[1388,931]],
      {cu:[232,274],cb:[225,182],cola:[[112,385,115,70,288,306,430,.1,2.6]]}, {lado:.09,ojos:[[180,173,20],[288,160,16]]},
      {cu:[1378,270],cb:[1362,178],ho:[1402,1412,244,254],br:[1424,275,.2,-.02],cola:[[1250,385,1254,1210,295,312,430,.1,3]]},
      {pose:'cuerda',cu:[230,714],cb:[218,620],cola:[[150,835,160,100,785,800,875,.16,9]],dur:6},
      {cu:[600,710],cb:[596,618],cola:[[540,830,545,470,760,775,862,.16,10]]},
      {cu:[1000,760],cb:[988,670],cola:[[880,890,885,830,795,808,922,.1,2.6]],mano:[1085,768,32,58]}, {cu:[1340,786],cb:[1350,680]}) },
  'xolo-1':{ archivo:'xolo', ejercicio:'corre', encaje:[.00199,.039,-.292], frases:['¡A correr! Alcánzame si puedes.','¡Vamos, no pares!'],
    nm:'Xolo', sombra:172, z:[395,235], nube:[456,112],
    def:cria([[242,464],[1344,463],[210,943],[605,955],[977,967],[1358,965]],
      {cu:[240,294],orejas:[[108,110,42],[270,90,36]],cola:[[135,385,140,108,275,292,402,.13,4]]}, {lado:.1,ojos:[[213,203,18],[295,187,14]]},
      {cu:[1355,293],orejas:[[1220,112,42],[1375,88,36]],ho:[1398,1410,268,280],br:[1420,300,.2,-.05],cola:[[1255,385,1260,1228,270,288,402,.15,7]]},
      {pose:'corre',cu:[270,796],ho:[226,212,758,770],orejas:[[140,615,42]],cola:[[125,775,128,92,692,706,800,.22,12],[165,640,196,150,-90,-80,640,.1,12],[272,622,262,285,-90,-80,625,.08,12]],dur:5.6,
        detras:[['pata2',307,850,q=>[0,0,-.1+galope(q)*.85]],['pata3',166,872,q=>[0,0,.12-galope(q-.05)*.85]],['pata4',88,843,q=>[0,0,.08-galope(q)*.66]]],
        delante:[['pata1',232,866,q=>[0,0,-.22+galope(q-.05)*.85]],['manga1',232,858,()=>[0,0,0]]]},
      {cu:[610,726],orejas:[[482,580,42],[620,560,36]],cola:[[550,850,555,510,778,792,868,.2,12]]},
      {cu:[960,792],orejas:[[840,615,42],[1000,590,36]],cola:[[875,885,880,850,775,790,905,.15,7]],mano:[1080,800,32,58]}, {cu:[1345,792]}) },
  'panda-1':{ archivo:'panda', ejercicio:'pesa', encaje:[.00211,-.029,-.352], frases:['¡Arriba esa pesa! Yo te sigo.','¡Una más!'],
    nm:'Panda', sombra:182, z:[380,232], nube:[448,112],
    def:cria([[215,446],[1344,445],[210,980],[600,943],[971,980],[1365,980]],
      {cu:[210,270],orejas:[[92,105,36],[285,84,32]]}, {lado:.1,ojos:[[166,162,18],[262,152,16]]},
      {cu:[1330,269],orejas:[[1208,112,36],[1390,76,32]],ho:[1412,1424,228,240],br:[1432,255,.17,.09]},
      {pose:'pesa',cu:[210,806],sube:.1,baja:'frente',dur:7.6},
      {cu:[612,724],orejas:[[466,592,36],[635,545,30]]}, {cu:[960,806],orejas:[[838,640,36],[1018,598,32]],mano:[1088,785,32,58]}, {cu:[1345,812]}) },
  'jaguar-1':{ archivo:'jaguar', ejercicio:'salta', encaje:[.00201,.009,-.313], frases:['¡HIIT! Treinta segundos y descansas.','¡Arriba, abajo, arriba!'],
    nm:'Jaguar', sombra:178, z:[385,235], nube:[450,112],
    def:cria([[230,457],[1354,457],[228,955],[600,919],[978,958],[1361,958]],
      {cu:[230,263],orejas:[[102,115,38],[302,72,30]],cola:[[116,370,143,112,232,252,388,.12,2.8]]}, {lado:.1,ojos:[[190,157,22],[286,146,18]]},
      {cu:[1350,262],orejas:[[1215,115,38],[1396,72,30]],ho:[1398,1410,234,244],br:[1424,262,.2,-.05],cola:[[1250,370,1276,1246,235,252,384,.13,5]]},
      {pose:'salta',cu:[225,712],baja:14,orejas:[[108,585,34],[290,545,26]],cola:[[140,815,146,105,735,752,836,.16,8]],dur:6.3,
        detras:[['brazo1',155,730,q=>[0,0,-.6+abre(q)*1.25]],['brazo2',299,733,q=>[0,0,.6-abre(q)*1.25]],['pierna1',163,862,q=>[0,0,-.55*(1-abre(q))]],['pierna2',287,862,q=>[0,0,.55*(1-abre(q))]]]},
      {cu:[610,714],orejas:[[472,585,34],[650,535,28]],cola:[[535,805,540,490,735,752,832,.16,10]]},
      {cu:[965,760],orejas:[[840,620,38],[1020,575,30]],cola:[[868,875,880,838,732,748,892,.12,4]],mano:[912,785,30,52]}, {cu:[1345,776]}) },
  'buho-1':{ archivo:'buho', ejercicio:'medita', encaje:[.00203,.064,-.32], frases:['Respira hondo… y suelta.','Un momento de calma.'],
    nm:'Búho', sombra:172, z:[385,240], nube:[450,115],
    def:cria([[238,459],[1371,457],[204,970],[595,935],[995,971],[1356,974]],
      {cu:[215,285],ho:[250,264,246,262],orejas:[[78,95,26]],cola:[[108,415,110,72,350,366,452,.07,2.4]]}, {lado:.08,ojos:[[185,165,26],[280,152,22]]},
      {cu:[1345,283],orejas:[[1200,95,26]],ho:[1408,1420,248,262],br:[1428,282,.16,.1],cola:[[1245,415,1248,1212,348,364,450,.08,4]]},
      {pose:'medita',cu:[195,806],dur:7.5},
      {cu:[600,736]}, {cu:[950,802],orejas:[[830,600,26]],mano:[1085,808,34,60]}, {cu:[1335,798]}) },
  'aguila-1':{ archivo:'aguila', ejercicio:'pesa', encaje:[.00208,.029,-.348], frases:['¡Una más! No bajes los brazos.','¡Vuela alto!'],
    nm:'Águila', sombra:178, z:[385,235], nube:[450,112],
    def:cria([[231,451],[1369,451],[232,970],[597,909],[995,970],[1366,970]],
      {cu:[215,247],pelo:75,cola:[[108,395,112,60,300,318,436,.09,2.4]]}, {lado:.1,ojos:[[204,125,24],[282,112,14]]},
      {cu:[1325,245],pelo:75,ho:[1385,1397,196,208],br:[1407,232,.2,-.08],cola:[[1250,395,1252,1205,305,320,436,.1,5]]},
      {pose:'pesa',cu:[215,748],pelo:575,baja:'frente',cola:[[108,915,112,60,818,834,955,.09,3]],dur:7.6},
      {cu:[600,692],pelo:535,cola:[[545,830,548,490,738,755,866,.12,10]]},
      {cu:[950,746],pelo:585,cola:[[880,915,885,830,820,838,952,.1,4]],mano:[905,775,32,58]}, {cu:[1330,746],pelo:585}) },
  'venado-1':{ archivo:'venado', ejercicio:'pesa', encaje:[.00201,.033,-.307], frases:['¡Espalda derecha y arriba!','¡Con control y sin prisa!'],
    nm:'Venado', sombra:176, z:[390,240], nube:[452,112],
    def:cria([[242,458],[1361,458],[228,976],[575,933],[976,978],[1346,977]],
      {cu:[235,271],orejas:[[98,145,32],[286,125,22]],cola:[[118,385,125,100,325,340,410,.16,5]]}, {lado:.1,ojos:[[210,187,20],[280,180,14]]},
      {cu:[1345,271],orejas:[[1220,140,32],[1408,122,22]],ho:[1386,1398,248,258],br:[1410,274,.2,-.05],cola:[[1250,385,1258,1232,325,340,408,.18,8]]},
      {pose:'pesa',cu:[232,800],baja:'frente',orejas:[[90,690,28]],dur:7.6},
      {cu:[590,716],orejas:[[455,605,30],[645,580,22]]}, {cu:[955,786],orejas:[[825,655,32],[1022,625,22]],mano:[882,790,30,54]}, {cu:[1345,798]}) },
  'leon-1':{ archivo:'leon', ejercicio:'box', encaje:[.00227,.001,-.408], frases:['¡Guardia arriba! Uno, dos.','¡Ruge fuerte!'],
    nm:'León', sombra:172, z:[395,235], nube:[455,112],
    def:cria([[257,446],[1334,446],[205,952],[600,915],[985,952],[1383,952]],
      {cu:[250,253],orejas:[[125,145,32],[295,76,20]],cola:[[140,408,146,100,238,255,425,.1,2.6]]}, {lado:.09,ojos:[[232,152,20],[302,127,14]]},
      {cu:[1335,249],orejas:[[1198,145,32],[1378,76,20]],ho:[1355,1366,234,244],br:[1376,264,.14,0],cola:[[1230,408,1236,1190,240,255,425,.1,4]]},
      {pose:'box',cu:[225,728],orejas:[[80,630,30]],cola:[[108,870,118,80,722,738,884,.1,7]],dur:5.2,detras:[['golpe',255,740,q=>{ const g=mascGolpe(q); return [-46*(1-g),7*(1-g),-.12*(1-g)]; }]]},
      {cu:[620,690],orejas:[[468,588,30]],cola:[[530,835,538,490,725,740,850,.13,10]]},
      {cu:[960,752],orejas:[[822,655,32]],cola:[[860,915,868,815,735,750,932,.1,4]],mano:[1092,690,40,66]}, {cu:[1350,772]}) },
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
// Golpe de box: 0 = guardia, 1 = brazo estirado. Dos rápidos y una pausa.
const mascGolpe=q=>{ const c=q%1.3; let g=0; for(const i of [.12,.5]) if(c>i){ const u=c-i; g=Math.max(g,u<.07?u/.07:Math.exp(-(u-.07)*13)); } return g; };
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
    let alto=0, fase=0, lado=0, giro=0;
    if(pose==='cuerda'){ fase=q*Math.PI*2/.66; alto=fijo?20:Math.max(0,Math.cos(fase)*.62+.38)*40; if(!fijo) sy*=1-.05*Math.max(0,-Math.cos(fase)); }
    if(pose==='vuela'){ const e=paso(0,.7,q)*(1-paso(DEF.vuela.dur-.6,DEF.vuela.dur,q)); alto=fijo?50:e*(62+Math.sin(q*3.4)*20); lado=fijo?0:e*Math.sin(q*1.7)*34; }
    // saltos de tijera: brinca al abrir y al cerrar; con las piernas juntas los pies quedan más abajo
    if(pose==='salta'){ const e=(1-Math.cos(q*8))/2; alto=fijo?16:Math.abs(Math.sin(q*8))*26+(1-e)*DEF.salta.baja; }
    if(pose==='medita'){ const e=paso(.2,1.6,q)*(1-paso(DEF.medita.dur-1,DEF.medita.dur,q)); alto=fijo?30:e*(46+Math.sin(q*1.6)*12); }
    if(pose==='corre'){ const e=(1-Math.cos(q*12))/2; alto=fijo?14:20+(1-e)*34; giro=fijo?0:Math.sin(q*12)*.085; if(!fijo) sy*=.95+e*.09; }
    if(pose==='box'&&!fijo){ const g=mascGolpe(q); lado=g*14-4; giro=g*.035; sy*=1-.02*(1+Math.cos(q*9)); }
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
