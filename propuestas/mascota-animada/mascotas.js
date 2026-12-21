/* Datos de cada mascota para motor.js. Coordenadas en el lienzo de la pose (460x540, apoyo en 230,500).
   cu: cuello · ca: centro de la cabeza (ondulan las branquias alrededor) · cola · orejas [x,y,radio] · dur: segundos
   brazo [x,y,radio,radio2,codoX,codoY,ángulo] · mano [x,y,radio,radio2] · im: usa el cuadro de otra pose */
window.MASCOTAS={
  gorila:{ nm:'Gorila', etapa:'Cría', tarjeta:['120 de 300 pts para ser Joven',40], sombra:172, z:[330,235], poses:POSES.gorila,
    ejercicio:['pesa','Levanta su mancuerna','¡Vamos! Yo cargo contigo.'],
    def:{
      frente:  {cu:[236,300],orejas:[[124,246,26],[331,201,18]],pelo:125},
      saluda:  {cu:[237,302],pelo:125,dur:2.6,brazo:[84,268,38,78,150,340,.15]},
      piensa:  {cu:[236,300],im:'frente',lado:.075,orejas:[[124,246,26],[331,201,18]],pelo:125,dur:4.2},
      pesa:    {cu:[239,314],baja:'frente',dur:7.6},
      festeja: {cu:[230,276],pelo:120,dur:3.4},
      pulgar:  {cu:[232,310],pelo:125,dur:2.6,mano:[165,335,38,74]},
      duerme:  {cu:[222,315],pelo:130,dur:1e9}
    }},
  ajolote:{ nm:'Ajolote', etapa:'Joven', tarjeta:['190 pts para ser Entrenado',62], sombra:108, z:[345,235], poses:POSES.ajolote,
    ejercicio:['cuerda','Salta la cuerda','¡A calentar! Yo te sigo el ritmo.'],
    def:{
      frente:  {cu:[232,236],ca:[233,155],cola:1},
      saluda:  {cu:[247,238],ca:[245,155],cola:1,dur:2.6,brazo:[126,180,45,95,175,240,.2]},
      piensa:  {cu:[238,238],ca:[245,150],cola:1,dur:4.2},
      cuerda:  {cu:[236,236],ca:[236,160],dur:6},
      festeja: {cu:[238,252],ca:[238,180],dur:3.4},
      pulgar:  {cu:[232,232],ca:[230,150],cola:1,dur:2.6,mano:[156,244,34,72]},
      duerme:  {cu:[230,330],ca:[205,250],dur:1e9}
    }}
};
