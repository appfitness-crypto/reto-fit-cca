/* Datos de cada mascota para motor.js. Coordenadas en el lienzo de la pose (460x540, apoyo en 230,500).
   cu: cuello · ca: centro de la cabeza (ondulan las branquias alrededor) · cola: [pivoteX,pivoteY, x0,x1, y0,y1, yFin, ángulo, velocidad] (crece de x0 a x1) · orejas [x,y,radio] · dur: segundos
   brazo [uniónX,uniónY,muñecaX,muñecaY,vaivén,centro] (capa aparte; con manga:1 gira completo por detrás de la manga) · hombro: zona que no sigue a la cabeza · ojos: miran arriba al pensar · lado: cuánto ladea la cabeza · mano [x,y,radio,radio2] · im: usa el cuadro de otra pose
   piezas [capa, pivoteX, pivoteY, ancho, alto, giro, acercamiento, desfase, velocidad]: van encima del cuerpo, en orden */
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
const LOBO={cu:[220,285],orejas:[[118,95,36],[262,90,32]],cola:[[104,400,98,55,285,315,440,.13,3.4]]},
  RINO={cu:[215,275],orejas:[[88,110,30],[241,72,12]]},
  COLI={cu:[215,278],pelo:88,alas:[[150,322,.137,1,.92,.15,3]],cola:[[100,425,96,35,365,385,460,.08,2.2]]};
window.MASCOTAS={
  ajolote1:{ nm:'Ajolote', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:178, z:[385,235], nube:[452,112], cuerda:[187,133],
    ejercicio:['cuerda','Salta la cuerda','¡A calentar! Sígueme el ritmo.'],
    def:cria([[237,438],[1372,434],[222,927],[597,921],[998,928],[1388,931]],
      {cu:[232,274],cb:[225,182],cola:[[112,385,115,70,288,306,430,.1,2.6]]}, {lado:.09,ojos:[[180,173,20],[288,160,16]]},
      {cu:[1378,270],cb:[1362,178],ho:[1402,1412,244,254],br:[1424,275,.2,-.02],cola:[[1250,385,1254,1210,295,312,430,.1,3]]},
      {pose:'cuerda',cu:[230,714],cb:[218,620],cola:[[150,835,160,100,785,800,875,.16,9]],dur:6},
      {cu:[600,710],cb:[596,618],cola:[[540,830,545,470,760,775,862,.16,10]]},
      {cu:[1000,760],cb:[988,670],cola:[[880,890,885,830,795,808,922,.1,2.6]],mano:[1085,768,32,58]}, {cu:[1340,786],cb:[1350,680]}) },
  xolo:{ nm:'Xolo', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:172, z:[395,235], nube:[456,112],
    ejercicio:['corre','Corre a toda velocidad','¡A correr! Alcánzame si puedes.'],
    def:cria([[242,464],[1344,463],[210,943],[605,955],[977,967],[1358,965]],
      {cu:[240,294],orejas:[[108,110,42],[270,90,36]],cola:[[135,385,140,108,275,292,402,.13,4]]}, {lado:.1,ojos:[[213,203,18],[295,187,14]]},
      {cu:[1355,293],orejas:[[1220,112,42],[1375,88,36]],ho:[1398,1410,268,280],br:[1420,300,.2,-.05],cola:[[1255,385,1260,1228,270,288,402,.15,7]]},
      {pose:'corre',cu:[270,796],ho:[226,212,758,770],orejas:[[140,615,42]],cola:[[125,775,128,92,692,706,800,.22,12],[165,640,196,150,-90,-80,640,.1,12],[272,622,262,285,-90,-80,625,.08,12]],dur:5.6,
        detras:[['pata2',307,850,q=>[0,0,-.1+galope(q)*.85]],['pata3',166,872,q=>[0,0,.12-galope(q-.05)*.85]],['pata4',88,843,q=>[0,0,.08-galope(q)*.66]]],
        delante:[['pata1',232,866,q=>[0,0,-.22+galope(q-.05)*.85]],['manga1',232,858,()=>[0,0,0]]]},
      {cu:[610,726],orejas:[[482,580,42],[620,560,36]],cola:[[550,850,555,510,778,792,868,.2,12]]},
      {cu:[960,792],orejas:[[840,615,42],[1000,590,36]],cola:[[875,885,880,850,775,790,905,.15,7]],mano:[1080,800,32,58]}, {cu:[1345,792]}) },
  panda:{ nm:'Panda', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:182, z:[380,232], nube:[448,112],
    ejercicio:['pesa','Levanta su pesa rusa','¡Arriba esa pesa! Yo te sigo.'],
    def:cria([[215,446],[1344,445],[210,980],[600,943],[971,980],[1365,980]],
      {cu:[210,270],orejas:[[92,105,36],[285,84,32]]}, {lado:.1,ojos:[[166,162,18],[262,152,16]]},
      {cu:[1330,269],orejas:[[1208,112,36],[1390,76,32]],ho:[1412,1424,228,240],br:[1432,255,.17,.09]},
      {pose:'pesa',cu:[210,806],sube:.1,baja:'frente',dur:7.6},
      {cu:[612,724],orejas:[[466,592,36],[635,545,30]]}, {cu:[960,806],orejas:[[838,640,36],[1018,598,32]],mano:[1088,785,32,58]}, {cu:[1345,812]}) },
  jaguar:{ nm:'Jaguar', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:178, z:[385,235], nube:[450,112],
    ejercicio:['salta','Hace saltos de tijera','¡HIIT! Treinta segundos y descansas.'],
    def:cria([[230,457],[1354,457],[228,955],[600,919],[978,958],[1361,958]],
      {cu:[230,263],orejas:[[102,115,38],[302,72,30]],cola:[[116,370,143,112,232,252,388,.12,2.8]]}, {lado:.1,ojos:[[190,157,22],[286,146,18]]},
      {cu:[1350,262],orejas:[[1215,115,38],[1396,72,30]],ho:[1398,1410,234,244],br:[1424,262,.2,-.05],cola:[[1250,370,1276,1246,235,252,384,.13,5]]},
      {pose:'salta',cu:[225,712],baja:14,orejas:[[108,585,34],[290,545,26]],cola:[[140,815,146,105,735,752,836,.16,8]],dur:6.3,
        detras:[['brazo1',155,730,q=>[0,0,-.6+abre(q)*1.25]],['brazo2',299,733,q=>[0,0,.6-abre(q)*1.25]],['pierna1',163,862,q=>[0,0,-.55*(1-abre(q))]],['pierna2',287,862,q=>[0,0,.55*(1-abre(q))]]]},
      {cu:[610,714],orejas:[[472,585,34],[650,535,28]],cola:[[535,805,540,490,735,752,832,.16,10]]},
      {cu:[965,760],orejas:[[840,620,38],[1020,575,30]],cola:[[868,875,880,838,732,748,892,.12,4]],mano:[912,785,30,52]}, {cu:[1345,776]}) },
  buho:{ nm:'Búho', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:172, z:[385,240], nube:[450,115],
    ejercicio:['medita','Medita y flota','Respira hondo… y suelta.'],
    def:cria([[238,459],[1371,457],[204,970],[595,935],[995,971],[1356,974]],
      {cu:[215,285],ho:[250,264,246,262],orejas:[[78,95,26]],cola:[[108,415,110,72,350,366,452,.07,2.4]]}, {lado:.08,ojos:[[185,165,26],[280,152,22]]},
      {cu:[1345,283],orejas:[[1200,95,26]],ho:[1408,1420,248,262],br:[1428,282,.16,.1],cola:[[1245,415,1248,1212,348,364,450,.08,4]]},
      {pose:'medita',cu:[195,806],dur:7.5},
      {cu:[600,736]}, {cu:[950,802],orejas:[[830,600,26]],mano:[1085,808,34,60]}, {cu:[1335,798]}) },
  aguila:{ nm:'Águila', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:178, z:[385,235], nube:[450,112],
    ejercicio:['pesa','Levanta sus mancuernas','¡Una más! No bajes los brazos.'],
    def:cria([[231,451],[1369,451],[232,970],[597,909],[995,970],[1366,970]],
      {cu:[215,247],pelo:75,cola:[[108,395,112,60,300,318,436,.09,2.4]]}, {lado:.1,ojos:[[204,125,24],[282,112,14]]},
      {cu:[1325,245],pelo:75,ho:[1385,1397,196,208],br:[1407,232,.2,-.08],cola:[[1250,395,1252,1205,305,320,436,.1,5]]},
      {pose:'pesa',cu:[215,748],pelo:575,baja:'frente',cola:[[108,915,112,60,818,834,955,.09,3]],dur:7.6},
      {cu:[600,692],pelo:535,cola:[[545,830,548,490,738,755,866,.12,10]]},
      {cu:[950,746],pelo:585,cola:[[880,915,885,830,820,838,952,.1,4]],mano:[905,775,32,58]}, {cu:[1330,746],pelo:585}) },
  venado:{ nm:'Venado', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:176, z:[390,240], nube:[452,112],
    ejercicio:['pesa','Levanta su pelota','¡Espalda derecha y arriba!'],
    def:cria([[242,458],[1361,458],[228,976],[575,933],[976,978],[1346,977]],
      {cu:[235,271],orejas:[[98,145,32],[286,125,22]],cola:[[118,385,125,100,325,340,410,.16,5]]}, {lado:.1,ojos:[[210,187,20],[280,180,14]]},
      {cu:[1345,271],orejas:[[1220,140,32],[1408,122,22]],ho:[1386,1398,248,258],br:[1410,274,.2,-.05],cola:[[1250,385,1258,1232,325,340,408,.18,8]]},
      {pose:'pesa',cu:[232,800],baja:'frente',orejas:[[90,690,28]],dur:7.6},
      {cu:[590,716],orejas:[[455,605,30],[645,580,22]]}, {cu:[955,786],orejas:[[825,655,32],[1022,625,22]],mano:[882,790,30,54]}, {cu:[1345,798]}) },
  leon:{ nm:'León', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:172, z:[395,235], nube:[455,112],
    ejercicio:['box','Tira golpes de box','¡Guardia arriba! Uno, dos.'],
    def:cria([[257,446],[1334,446],[205,952],[600,915],[985,952],[1383,952]],
      {cu:[250,253],orejas:[[125,145,32],[295,76,20]],cola:[[140,408,146,100,238,255,425,.1,2.6]]}, {lado:.09,ojos:[[232,152,20],[302,127,14]]},
      {cu:[1335,249],orejas:[[1198,145,32],[1378,76,20]],ho:[1355,1366,234,244],br:[1376,264,.14,0],cola:[[1230,408,1236,1190,240,255,425,.1,4]]},
      {pose:'box',cu:[225,728],orejas:[[80,630,30]],cola:[[108,870,118,80,722,738,884,.1,7]],dur:5.2,detras:[['golpe',255,740,q=>{ const g=golpe(q); return [-46*(1-g),7*(1-g),-.12*(1-g)]; }]]},
      {cu:[620,690],orejas:[[468,588,30]],cola:[[530,835,538,490,725,740,850,.13,10]]},
      {cu:[960,752],orejas:[[822,655,32]],cola:[[860,915,868,815,735,750,932,.1,4]],mano:[1092,690,40,66]}, {cu:[1350,772]}) },
  lobo:{ nm:'Lobo', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:178, z:[375,235], nube:[448,118],
    ejercicio:['sogas','Sacude las cuerdas','¡Con todo! No sueltes el ritmo.'],
    def:{
      frente:  enHoja(220,474,LOBO),
      piensa:  enHoja(220,474,{...LOBO,im:'frente',lado:.1,ojos:[[177,193,16],[255,189,15]],dur:5.6}),
      saluda:  {...enHoja(1372,473,{cu:[1352,288],orejas:[[1268,100,34],[1385,88,30]],cola:[[1260,400,1252,1210,285,315,440,.13,4]]}),dur:2.6,manga:1,hombro:[284,298,284,297],brazo:[287,317,325,303,.18,.14]},
      sogas:   enHoja(229,974,{cu:[232,792],cola:[[140,900,134,90,800,830,935,.13,6]],piezas:[['brazo1',160,326,0,0,-.15,0,0,13],['manga1',160,326,0,0,0,0,0,0],['brazo2',302,354,0,4,.05,0,3.14,13],['manga2',302,354,0,0,0,0,0,0]],dur:6}),
      festeja: enHoja(605,921,{cu:[600,735],cola:[[525,840,515,470,760,790,890,.2,11]],dur:3.4}),
      pulgar:  enHoja(993,974,{cu:[975,785],cola:[[880,900,868,825,785,815,940,.13,4]],mano:[908,800,36,72],dur:2.6}),
      duerme:  enHoja(1378,974,{cu:[1350,795],dur:1e9})
    }},
  rinoceronte:{ nm:'Rinoceronte', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:182, z:[385,240], nube:[448,118],
    ejercicio:['pesa','Levanta su balón','¡Arriba! Tú puedes con esto.'],
    def:{
      frente:  enHoja(214,464,RINO),
      piensa:  enHoja(214,464,{...RINO,im:'frente',lado:.11,ojos:[[193,158,16]],dur:5.6}),
      saluda:  {...enHoja(1365,467,{cu:[1345,283],orejas:[[1222,110,30]]}),dur:2.6,hombro:[280,294,290,302],brazo:[285,328,320,299,.2,.13]},
      pesa:    enHoja(213,976,{cu:[215,812],baja:'frente',dur:7.6}),
      festeja: enHoja(600,930,{cu:[600,742],orejas:[[468,602,28]],dur:3.4}),
      pulgar:  enHoja(985,976,{cu:[975,772],orejas:[[845,615,28]],mano:[912,785,38,74],dur:2.6}),
      duerme:  enHoja(1370,973,{cu:[1345,768],dur:1e9})
    }},
  colibri:{ nm:'Colibrí', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:178, z:[385,240], nube:[448,118],
    ejercicio:['vuela','Vuela y pedalea','¡A pedalear! Sígueme el vuelo.'],
    def:{
      frente:  enHoja(222,472,COLI),
      piensa:  enHoja(222,472,{...COLI,im:'frente',lado:.09,ojos:[[183,165,18],[272,143,12]],dur:5.6}),
      saluda:  {...enHoja(1374,472,{cu:[1368,282],pelo:90,alas:[[160,328,.04,1,.95,.17,6]],cola:[[1250,425,1246,1185,365,385,460,.08,2.2]]}),dur:2.6,manga:1,hombro:[260,276,266,282],brazo:[287,304,320,291,.2,.12]},
      vuela:   enHoja(205,945,{cu:[222,748],pelo:590,alas:[[166,322,0,1,1,.42,36],[288,322,.09,-1,.9,.42,36]],cola:[[120,900,110,50,840,860,945,.1,6]],piezas:[['pie2',255,467,2,10,.07,.05,3.14,11],['pie1',203,445,2,10,-.07,.05,0,11]],dur:6.4}),
      festeja: enHoja(592,945,{cu:[600,750],pelo:590,alas:[[172,332,-.12,1,.97,.32,28],[290,326,.1,-1,.86,.32,28]],dur:3.4}),
      pulgar:  enHoja(990,973,{cu:[985,785],pelo:592,alas:[[146,316,.085,1,.88,.15,4]],cola:[[870,925,862,805,870,890,965,.08,2.2]],mano:[935,792,34,66],dur:2.6}),
      duerme:  enHoja(1377,973,{cu:[1365,778],pelo:605,dur:1e9})
    }},
  gorila:{ nm:'Gorila', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:172, z:[330,235], nube:[430,140], 
    ejercicio:['pesa','Levanta su mancuerna','¡Vamos! Yo cargo contigo.'],
    def:{
      frente:  {cu:[236,300],orejas:[[124,246,26],[331,201,18]],pelo:125},
      saluda:  {cu:[237,302],pelo:125,dur:2.6,hombro:[166,150,276,290],brazo:[147,331,107,310,.2,-.13]},
      piensa:  {cu:[236,300],im:'frente',lado:.13,ojos:[[218,216,15],[289,206,14]],orejas:[[124,246,26],[331,201,18]],pelo:125,dur:5.6},
      pesa:    {cu:[239,314],baja:'frente',dur:7.6},
      festeja: {cu:[230,276],pelo:120,dur:3.4},
      pulgar:  {cu:[232,310],pelo:125,dur:2.6,mano:[165,335,38,74]},
      duerme:  {cu:[222,315],pelo:130,dur:1e9}
    }},
  ajolote:{ nm:'Ajolote joven', etapa:'Joven', tarjeta:['190 pts para ser Entrenado',62], sombra:108, z:[345,235], nube:[448,112], 
    ejercicio:['cuerda','Salta la cuerda','¡A calentar! Yo te sigo el ritmo.'],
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
