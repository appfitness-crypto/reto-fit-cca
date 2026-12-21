/* Datos de cada mascota para motor.js. Coordenadas en el lienzo de la pose (460x540, apoyo en 230,500).
   cu: cuello · ca: centro de la cabeza (ondulan las branquias alrededor) · cola: [pivoteX,pivoteY, x0,x1, y0,y1, yFin, ángulo, velocidad] (también alas; crece de x0 a x1) · orejas [x,y,radio] · dur: segundos
   brazo [uniónX,uniónY,muñecaX,muñecaY,vaivén,centro] (capa aparte; con manga:1 gira completo por detrás de la manga) · hombro: zona que no sigue a la cabeza · ojos: miran arriba al pensar · lado: cuánto ladea la cabeza · mano [x,y,radio,radio2] · im: usa el cuadro de otra pose
   mov [x,y,radio,radio2,ancho,alto,desfase,velocidad]: manos y pies que se mueven en círculo · libre: zona que no sigue a la cabeza */
// Pasa puntos medidos en la hoja al lienzo de la pose; (ax,ay) es el punto de apoyo que usa recortar-poses.py
const enHoja=(ax,ay,d)=>{ const X=x=>x-ax+230, Y=y=>y-ay+500, o={...d};
  o.cu=[X(d.cu[0]),Y(d.cu[1])];
  for(const k of ['orejas','ojos','mov']) if(d[k]) o[k]=d[k].map(p=>[X(p[0]),Y(p[1]),...p.slice(2)]);
  if(d.cola) o.cola=d.cola.map(c=>[X(c[0]),Y(c[1]),X(c[2]),X(c[3]),Y(c[4]),Y(c[5]),Y(c[6]),c[7],c[8]]);
  if(d.mano) o.mano=[X(d.mano[0]),Y(d.mano[1]),d.mano[2],d.mano[3]];
  if(d.libre) o.libre=[X(d.libre[0]),X(d.libre[1]),Y(d.libre[2]),Y(d.libre[3])];
  if(d.pelo) o.pelo=Y(d.pelo); return o; };
const LOBO={cu:[220,285],orejas:[[118,95,36],[262,90,32]],cola:[[104,400,98,55,285,315,440,.13,3.4]]},
  RINO={cu:[215,275],orejas:[[88,110,30],[241,72,12]]},
  COLI={cu:[215,278],pelo:88,libre:[106,84,172,198],cola:[[150,275,140,60,150,175,345,.13,3],[100,425,96,35,365,385,460,.08,2.2]]};
window.MASCOTAS={
  lobo:{ nm:'Lobo', etapa:'Cría', tarjeta:['180 pts para ser Joven',40], sombra:178, z:[375,235], nube:[448,118],
    ejercicio:['sogas','Sacude las cuerdas','¡Con todo! No sueltes el ritmo.'],
    def:{
      frente:  enHoja(220,474,LOBO),
      piensa:  enHoja(220,474,{...LOBO,im:'frente',lado:.1,ojos:[[177,193,16],[255,189,15]],dur:5.6}),
      saluda:  {...enHoja(1372,473,{cu:[1352,288],orejas:[[1268,100,34],[1385,88,30]],cola:[[1260,400,1252,1210,285,315,440,.13,4]]}),dur:2.6,manga:1,hombro:[284,298,284,297],brazo:[287,317,325,303,.18,.14]},
      sogas:   enHoja(229,974,{cu:[232,792],cola:[[140,900,134,90,800,830,935,.13,6]],mov:[[99,776,30,64,2,13,0,13],[300,869,28,56,2,8,3.14,13]],dur:6}),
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
      saluda:  {...enHoja(1374,472,{cu:[1368,282],pelo:90,libre:[1255,1232,185,208],cola:[[1300,280,1288,1205,165,190,345,.13,5],[1250,425,1246,1185,365,385,460,.08,2.2]]}),dur:2.6,manga:1,hombro:[260,276,266,282],brazo:[287,304,320,291,.2,.12]},
      vuela:   enHoja(205,945,{cu:[222,748],pelo:590,cola:[[150,765,140,60,630,660,845,.34,34],[262,765,280,350,630,660,845,-.34,34],[120,900,110,50,840,860,945,.1,6]],mov:[[178,892,34,58,11,11,0,11],[230,912,34,58,11,11,3.14,11]],dur:6.4}),
      festeja: enHoja(592,945,{cu:[600,750],pelo:590,cola:[[525,770,512,425,670,700,850,.26,26],[660,770,680,740,700,720,850,-.26,26]],dur:3.4}),
      pulgar:  enHoja(990,973,{cu:[985,785],pelo:592,libre:[880,856,685,706],cola:[[900,790,880,815,665,690,850,.13,4],[870,925,862,805,870,890,965,.08,2.2]],mano:[935,792,34,66],dur:2.6}),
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
  ajolote:{ nm:'Ajolote', etapa:'Joven', tarjeta:['190 pts para ser Entrenado',62], sombra:108, z:[345,235], nube:[448,112], 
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
