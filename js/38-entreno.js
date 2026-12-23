/* ═══ ENTRENO: pestaña Rutina, sesión en curso, resumen y ficha "Cómo se hace" ═══
   Fitness System Pro · módulo cargado por index.html en orden (script clásico: comparte el ámbito global).
   - Rutina: tira de la semana, bloque de progresión y la sesión del día con el peso sugerido.
   - Sesión: un ejercicio a la vez sobre el mismo `sesionTemp` del módulo 15; los ejercicios
     especiales (cardio, rondas, movilidad, isométricos) se registran en su ventana de siempre.
     Al terminar se usa el mismo finalizarSesion(), que guarda igual que antes.
   - Ficha: foto del ejercicio, equipo, músculos, pasos y error común.
   Solo se agregan dos datos opcionales a cada sesión guardada: `sr` (kg y reps de cada serie)
   dentro del detalle, y `sensacion` (cómo se sintió). ═══ */

// ── Pasos y error común por ejercicio (clave: nombre del catálogo en slug). Opcional: si un
//    ejercicio no está aquí, la ficha muestra la nota del entrenador. `e` cambia el equipo mostrado.
const EJ_PASOS = {
  'press-banca-plano':{e:'Barra y banca plana',p:['Acuéstate con los ojos bajo la barra y los pies firmes en el piso.','Junta las escápulas y baja la barra controlada hasta el pecho.','Empuja hacia arriba sin despegar la cadera del banco.'],x:'Rebotar la barra en el pecho o abrir demasiado los codos.'},
  'jalon-al-pecho':{e:'Máquina de jalón (polea alta)',p:['Ajusta el soporte para que las rodillas queden fijas.','Toma la barra un poco más abierta que los hombros.','Lleva la barra a la parte alta del pecho bajando los codos.'],x:'Echarte muy atrás y jalar con impulso.'},
  'press-de-hombro-con-mancuernas':{e:'Mancuernas y banca con respaldo',p:['Siéntate con la espalda pegada al respaldo.','Empieza con las mancuernas a la altura de las orejas.','Empuja hacia arriba sin chocar las mancuernas.'],x:'Arquear la espalda baja para subir más peso.'},
  'remo-en-polea-baja':{e:'Polea baja con agarre en V',p:['Siéntate con las rodillas un poco flexionadas.','Jala el agarre hacia el ombligo con el pecho arriba.','Regresa lento hasta estirar la espalda.'],x:'Mover el torso hacia atrás y adelante para ayudarte.'},
  'elevaciones-laterales':{e:'Mancuernas',p:['De pie, con los codos un poco flexionados.','Sube los brazos a los lados hasta la altura del hombro.','Baja en 2 o 3 segundos.'],x:'Usar impulso del cuerpo o subir más allá del hombro.'},
  'sentadilla-goblet':{e:'Una mancuerna o pesa rusa',p:['Sostén la mancuerna pegada al pecho, pies al ancho de hombros.','Baja entre las piernas con el pecho arriba.','Sube empujando el piso con todo el pie.'],x:'Que las rodillas se vayan hacia adentro.'},
  'sentadilla-libre':{e:'Barra olímpica en rack',p:['Apoya la barra en la parte alta de la espalda, no en el cuello, y sácala del rack con dos pasos.','Pies al ancho de hombros; baja llevando la cadera atrás y abajo, con el pecho arriba.','Llega a muslos paralelos y sube empujando el piso con todo el pie.'],x:'Que los talones se despeguen o las rodillas se vayan hacia adentro.'},
  'peso-muerto-convencional':{e:'Barra olímpica con discos',p:['Pies al ancho de cadera, barra sobre la mitad del pie y manos justo afuera de las piernas.','Espalda recta y pecho arriba; empuja el piso con las piernas llevando la barra pegada al cuerpo.','Termina de pie con la cadera extendida y baja con el mismo control.'],x:'Redondear la espalda o alejar la barra del cuerpo.'},
  'sentadilla-frontal':{e:'Barra olímpica en rack',p:['Apoya la barra al frente de los hombros, con los codos altos apuntando hacia adelante.','Baja con el torso lo más erguido posible hasta que los muslos queden paralelos.','Sube empujando con todo el pie sin dejar caer los codos.'],x:'Bajar los codos: la barra se va hacia adelante.'},
  'desplante':{e:'Mancuernas',p:['De pie con una mancuerna en cada mano a los costados.','Da un paso largo al frente y baja hasta que ambas rodillas queden a 90°.','Empuja con el pie de adelante para regresar a la posición inicial.'],x:'Que la rodilla de adelante se vaya hacia adentro o pase mucho la punta del pie.'},
  'extension-de-cuadriceps':{e:'Máquina de extensión de piernas',p:['Ajusta el respaldo para que la rodilla quede alineada con el eje de la máquina.','Coloca el rodillo sobre la parte baja de las espinillas y sujeta las agarraderas.','Extiende las piernas hasta casi estirarlas y baja lento.'],x:'Dar patadas rápidas o despegar la cadera del asiento.'},
  'puente-de-gluteo':{e:'Tapete (peso corporal)',p:['Acuéstate boca arriba con las rodillas dobladas y los pies apoyados al ancho de cadera.','Aprieta los glúteos y sube la cadera hasta formar una línea de hombros a rodillas.','Sostén un segundo arriba y baja controlado.'],x:'Arquear la espalda baja en lugar de usar los glúteos.'},
  'cruce-de-poleas':{e:'Poleas / cables (estación de cruce)',p:['Coloca las poleas a la altura de los hombros y da un paso al frente.','Con los codos un poco flexionados, junta las manos frente al pecho.','Regresa lento hasta sentir el estiramiento del pecho.'],x:'Doblar y estirar los codos: se vuelve un press.'},
  'dominadas':{e:'Barra de dominadas',p:['Cuélgate con agarre prono un poco más abierto que los hombros.','Jala llevando los codos hacia las costillas hasta que la barbilla pase la barra.','Baja controlado hasta estirar los brazos.'],x:'Balancear el cuerpo o hacer medias repeticiones.'},
  'pullover-en-polea-alta':{e:'Polea alta con barra recta',p:['De frente a la polea, flexiona un poco la cadera y toma la barra con los brazos casi rectos.','Lleva la barra en arco hasta los muslos sin doblar los codos.','Regresa lento hasta sentir el estiramiento del dorsal.'],x:'Doblar los codos: se convierte en un jalón de tríceps.'},
  'curl-alterno-con-mancuernas':{e:'Mancuernas',p:['De pie con una mancuerna en cada mano y los codos pegados al cuerpo.','Sube una mancuerna girando la palma hacia arriba, sin mover el codo.','Baja lento y repite con el otro brazo.'],x:'Balancear el torso para subir el peso.'},
  'plancha-frontal':{e:'Tapete (peso corporal)',p:['Apoya los antebrazos con los codos debajo de los hombros.','Estira las piernas y forma una línea recta de la cabeza a los talones.','Aprieta abdomen y glúteos y sostén sin dejar caer la cadera.'],x:'Dejar caer la cadera o subirla demasiado.'},
  'escaladores':{e:'Tapete (peso corporal)',p:['Ponte en plancha alta con las manos debajo de los hombros.','Lleva una rodilla hacia el pecho y regrésala mientras llevas la otra.','Alterna rápido sin subir ni bajar la cadera.'],x:'Levantar la cadera o apoyar el peso en los pies.'},
  'rueda-abdominal':{e:'Rueda abdominal y tapete',p:['De rodillas sobre el tapete, toma la rueda con las dos manos debajo de los hombros.','Rueda hacia adelante con el abdomen firme hasta donde puedas sin arquear la espalda.','Regresa jalando con el abdomen, no con la cadera.'],x:'Dejar caer la cadera y arquear la espalda baja.'},
  'plancha-lateral':{e:'Tapete (peso corporal)',p:['Recuéstate de lado con el codo debajo del hombro y los pies uno sobre otro.','Sube la cadera hasta formar una línea recta de la cabeza a los pies.','Sostén con el abdomen firme sin dejar caer la cadera.'],x:'Dejar caer la cadera hacia el piso.'},
  'cruce-de-poleas-de-arriba-hacia-abajo':{e:'Poleas / cables (estación de cruce)',p:['Coloca las poleas arriba y da un paso al frente con el torso un poco inclinado.','Con los codos un poco flexionados, baja las manos en arco hasta juntarlas frente a la cadera.','Regresa lento hasta sentir el estiramiento del pecho.'],x:'Doblar y estirar los codos: se vuelve un press.'},
  'prensa-de-piernas':{e:'Máquina de prensa inclinada',p:['Espalda y cadera pegadas al respaldo.','Pies al ancho de cadera, a media plataforma.','Baja hasta 90° y empuja sin bloquear las rodillas.'],x:'Despegar la cadera del asiento al bajar.'},
  'sentadilla-bulgara':{e:'Banca y mancuernas',p:['Apoya el empeine del pie de atrás en la banca.','Baja recto hasta que la rodilla de atrás casi toque el piso.','Sube empujando con el pie de adelante.'],x:'Dar un paso muy corto: la rodilla se adelanta de más.'},
  'curl-femoral-acostado':{e:'Máquina de curl femoral',p:['Acuéstate con el rodillo justo arriba del talón.','Lleva los talones hacia el glúteo.','Baja lento sin soltar la tensión.'],x:'Levantar la cadera del banco.'},
  'peso-muerto-rumano':{e:'Barra olímpica con discos',p:['De pie con la barra en las manos, pies al ancho de cadera y rodillas un poco flexionadas.','Lleva la cadera hacia atrás con la espalda recta y baja la barra pegada a las piernas hasta debajo de las rodillas.','Sube empujando la cadera hacia adelante y aprieta glúteos arriba.'],x:'Redondear la espalda o doblar las rodillas como en una sentadilla.'},
  'remo-con-barra':{e:'Barra olímpica con discos',p:['Inclina el torso unos 45° con la espalda recta y las rodillas un poco flexionadas.','Jala la barra hacia la parte baja de las costillas llevando los codos atrás.','Baja con control hasta estirar los brazos sin mover el torso.'],x:'Levantar el torso con impulso para subir la barra.'},
  'press-militar-con-barra':{e:'Barra olímpica con discos',p:['De pie, barra apoyada al frente de los hombros y manos un poco más abiertas que ellos.','Aprieta glúteos y abdomen y empuja la barra recto hacia arriba pasando la cabeza.','Bloquea arriba con la barra sobre la mitad del pie y baja controlado.'],x:'Arquear la espalda baja para empujar más peso.'},
  'press-landmine':{e:'Barra anclada en el piso (landmine) y un disco',p:['Toma el extremo libre de la barra a la altura del hombro, con un pie adelante.','Empuja la barra hacia arriba y adelante siguiendo su línea, sin bloquear el codo de golpe.','Regresa despacio al hombro con el abdomen firme.'],x:'Empujar recto hacia el techo en lugar de seguir la diagonal de la barra.'},
  'sentadilla-a-la-caja':{e:'Barra olímpica y cajón',p:['Barra en la espalda alta, pies un poco más abiertos que los hombros y el cajón detrás.','Baja llevando la cadera atrás hasta tocar el cajón con suavidad, pecho arriba.','Sube empujando el piso sin rebotar en el cajón.'],x:'Dejarte caer sobre el cajón y perder la tensión.'},
  'peso-muerto-sumo':{e:'Barra olímpica con discos',p:['Pies muy abiertos con las puntas hacia afuera y manos dentro de las rodillas.','Pecho arriba y espalda recta; empuja las rodillas hacia afuera y despega la barra del piso.','Sube hasta quedar de pie con la cadera extendida y baja con el mismo control.'],x:'Dejar que las rodillas se vayan hacia adentro.'},
  'buenos-dias-con-barra':{e:'Barra olímpica con discos',p:['Barra en la espalda alta, pies al ancho de cadera y rodillas un poco flexionadas.','Lleva la cadera atrás e inclina el torso con la espalda recta hasta casi quedar paralelo al piso.','Sube empujando la cadera hacia adelante; usa poco peso.'],x:'Redondear la espalda baja al inclinarte.'},
  'peso-muerto-rumano-con-mancuernas':{e:'Dos mancuernas',p:['De pie con una mancuerna en cada mano frente a los muslos y rodillas un poco flexionadas.','Lleva la cadera atrás con la espalda recta y baja las mancuernas pegadas a las piernas.','Cuando sientas estirar los femorales, sube empujando la cadera hacia adelante.'],x:'Bajar las mancuernas lejos del cuerpo o redondear la espalda.'},
  'press-inclinado-con-mancuernas':{e:'Banca inclinada y mancuernas',p:['Ajusta la banca a unos 30° y siéntate con la espalda pegada al respaldo.','Baja las mancuernas a los lados de la parte alta del pecho.','Empuja hacia arriba sobre el pecho sin chocar las mancuernas.'],x:'Inclinar demasiado la banca y convertirlo en press de hombro.'},
  'press-plano-con-mancuernas':{e:'Banca plana y mancuernas',p:['Acuéstate con la cabeza, la espalda y la cadera en la banca y los pies firmes en el piso.','Baja las mancuernas a los lados del pecho con los codos a unos 45° del cuerpo.','Empuja hacia arriba juntando las mancuernas sobre el pecho.'],x:'Abrir los codos a 90° y forzar los hombros.'},
  'aperturas-con-mancuernas':{e:'Banca plana y mancuernas',p:['Acuéstate en la banca con las mancuernas arriba del pecho y los codos un poco flexionados.','Abre los brazos en arco hacia los lados hasta sentir que se estira el pecho.','Regresa por el mismo arco como si abrazaras un árbol.'],x:'Doblar y estirar los codos: se convierte en press y se pierde el estiramiento.'},
  'pullover-con-mancuerna':{e:'Banca plana y una mancuerna',p:['Acuéstate con la mancuerna sujeta con ambas manos arriba del pecho.','Bájala en arco por detrás de la cabeza con los brazos casi rectos.','Regresa por el mismo arco hasta arriba del pecho.'],x:'Doblar mucho los codos o arquear la espalda baja al bajar.'},
  'remo-con-mancuerna':{e:'Banca plana y una mancuerna',p:['Apoya una rodilla y la mano del mismo lado en la banca, con la espalda recta.','Jala la mancuerna hacia la cadera llevando el codo atrás y pegado al cuerpo.','Baja con control hasta estirar el brazo.'],x:'Girar el torso para subir la mancuerna con impulso.'},
  'elevacion-frontal-ligera':{e:'Dos mancuernas ligeras',p:['De pie con las mancuernas frente a los muslos y el abdomen firme.','Sube los brazos al frente, casi rectos, hasta la altura de los hombros.','Baja despacio sin dejar caer las mancuernas.'],x:'Echarte hacia atrás o balancear el cuerpo para subirlas.'},
  'pajaros-con-mancuerna':{e:'Dos mancuernas ligeras',p:['Inclina el torso casi paralelo al piso con la espalda recta y las rodillas un poco flexionadas.','Abre los brazos hacia los lados hasta la altura de los hombros, con los codos un poco flexionados.','Junta las escápulas arriba y baja con control.'],x:'Subir con impulso del torso o usar demasiado peso.'},
  'encogimientos-con-mancuerna':{e:'Dos mancuernas',p:['De pie con una mancuerna en cada mano a los lados, brazos rectos.','Sube los hombros hacia las orejas lo más alto que puedas.','Sostén un segundo arriba y baja despacio.'],x:'Girar los hombros en círculos o doblar los codos.'},
  'curl-con-barra-z':{e:'Barra Z con discos',p:['De pie, toma la barra en la parte angulada con las palmas hacia arriba.','Sube la barra doblando los codos, pegados a los costados.','Baja despacio hasta estirar los brazos.'],x:'Balancear el cuerpo o adelantar los codos para subir.'},
  'curl-martillo':{e:'Dos mancuernas',p:['De pie con las mancuernas a los lados y las palmas mirándose entre sí.','Sube las mancuernas doblando los codos, sin girar las muñecas.','Baja con control hasta estirar los brazos.'],x:'Separar los codos del cuerpo o subir con impulso.'},
  'extension-de-triceps-sobre-la-cabeza':{e:'Una mancuerna',p:['De pie, sujeta la mancuerna con ambas manos y súbela arriba de la cabeza.','Baja la mancuerna por detrás de la cabeza doblando solo los codos.','Estira los brazos hacia arriba sin mover los codos de lugar.'],x:'Abrir los codos hacia los lados o arquear la espalda.'},
  'farmer-walk':{e:'Dos mancuernas pesadas',p:['Toma una mancuerna pesada en cada mano y párate derecho con los hombros atrás.','Camina con pasos cortos y firmes, sin que las mancuernas se balanceen.','Mantén el abdomen firme todo el recorrido y deja las mancuernas con la espalda recta.'],x:'Encorvar la espalda o dejar caer los hombros.'},
  'caminata-con-peso-unilateral':{e:'Una mancuerna pesada',p:['Toma una mancuerna en una sola mano y párate derecho con los hombros nivelados.','Camina con pasos cortos y firmes sin inclinarte hacia el lado de la mancuerna.','Al terminar el recorrido cambia de mano y repite del otro lado.'],x:'Ladear el torso hacia la mancuerna o subir el hombro del otro lado.'},
  'zancada-reversa-con-mancuernas':{e:'Dos mancuernas',p:['De pie con una mancuerna en cada mano a los lados y el torso derecho.','Da un paso largo hacia atrás y baja hasta que la rodilla de atrás casi toque el piso.','Empuja con el talón de la pierna de adelante para volver a juntar los pies.'],x:'Dejar que la rodilla de adelante se vaya hacia adentro.'},
  'sentadilla-isometrica-con-mancuerna':{e:'Una mancuerna',p:['Sujeta la mancuerna vertical frente al pecho con ambas manos.','Baja en sentadilla hasta que los muslos queden paralelos al piso.','Aguanta abajo el tiempo indicado con el pecho arriba y el abdomen firme.'],x:'Dejar caer el pecho o levantar los talones mientras aguantas.'},
  'sentadilla-sumo-con-mancuerna':{e:'Una mancuerna',p:['Abre los pies más que los hombros con las puntas hacia afuera y sujeta la mancuerna entre las piernas.','Baja la cadera con el torso derecho, llevando las rodillas en la dirección de las puntas.','Sube empujando el piso y aprieta los glúteos arriba.'],x:'Juntar las rodillas hacia adentro al subir.'},
  'desplante-lateral':{e:'Una mancuerna',p:['Sujeta la mancuerna frente al pecho y abre los pies bastante más que los hombros.','Lleva la cadera atrás y hacia un lado doblando esa rodilla, con la otra pierna estirada.','Empuja con la pierna doblada para regresar al centro y alterna lados.'],x:'Levantar el talón de la pierna doblada o redondear la espalda.'},
  'peso-muerto-a-una-pierna-con-mancuerna':{e:'Una o dos mancuernas',p:['Párate en una pierna con la rodilla un poco flexionada y la mancuerna frente al muslo.','Inclina el torso al frente mientras la otra pierna sube estirada hacia atrás.','Cuando sientas estirar el femoral, regresa apretando el glúteo de la pierna de apoyo.'],x:'Abrir la cadera hacia un lado en lugar de mantenerla nivelada.'},
  'peso-muerto-piernas-rigidas-con-mancuernas':{e:'Dos mancuernas',p:['De pie con las mancuernas frente a los muslos y las rodillas casi rectas.','Baja las mancuernas pegadas a las piernas llevando la cadera atrás con la espalda recta.','Sube empujando la cadera al frente hasta quedar derecho.'],x:'Redondear la espalda para bajar más.'},
  'pantorrilla-a-una-pierna-con-mancuerna':{e:'Escalón, una mancuerna y un apoyo',p:['Párate en un pie sobre el borde del escalón con la mancuerna del mismo lado y la otra mano en un apoyo.','Baja el talón hasta sentir el estiramiento de la pantorrilla.','Sube lo más alto que puedas, aguanta 1 segundo y baja despacio.'],x:'Rebotar abajo o hacer el movimiento corto.'},
  'press-declinado-con-mancuernas':{e:'Banca declinada y mancuernas',p:['Acuéstate en la banca declinada con los pies sujetos y las mancuernas a los lados del pecho bajo.','Empuja las mancuernas hacia arriba sobre la parte baja del pecho.','Baja con control hasta que los codos queden un poco abajo de la banca.'],x:'Bajar demasiado rápido o soltar los pies del soporte.'},
  'pec-deck-aperturas-en-maquina':{e:'Máquina pec deck',p:['Ajusta el asiento para que las manijas queden a la altura del pecho y apoya la espalda en el respaldo.','Junta los brazos al frente del pecho con los codos un poco flexionados.','Abre despacio hasta sentir el estiramiento del pecho, sin pasar la línea de los hombros.'],x:'Despegar la espalda del respaldo o dejar que el peso regrese de golpe.'},
  'press-de-pecho-en-maquina':{e:'Máquina de press de pecho',p:['Ajusta el asiento para que las manijas queden a la altura de la parte media del pecho.','Con la espalda pegada al respaldo, empuja las manijas al frente hasta casi estirar los brazos.','Regresa con control hasta sentir el estiramiento del pecho.'],x:'Subir los hombros hacia las orejas o bloquear los codos al estirar.'},
  'press-inclinado-en-maquina':{e:'Máquina de press inclinado',p:['Siéntate con la espalda en el respaldo inclinado y las manijas a la altura de la parte alta del pecho.','Empuja hacia arriba y al frente hasta casi estirar los brazos.','Baja con control hasta que las manos queden cerca de los hombros.'],x:'Arquear la espalda baja para empujar más peso.'},
  'pantorrilla-en-prensa':{e:'Prensa de piernas',p:['Siéntate en la prensa y apoya solo la punta de los pies en la orilla baja de la plataforma, con las piernas casi rectas.','Empuja con la punta de los pies estirando los tobillos lo más que puedas.','Regresa despacio hasta sentir el estiramiento de la pantorrilla.'],x:'Doblar las rodillas para ayudarte o quitar los seguros de la prensa con las piernas sin control.'},
  'curl-femoral-sentado':{e:'Máquina de curl femoral sentado',p:['Siéntate con la espalda en el respaldo, el rodillo bajo los talones y el seguro sobre los muslos.','Dobla las rodillas jalando el rodillo hacia abajo y atrás, lo más que puedas.','Regresa despacio hasta casi estirar las piernas.'],x:'Levantar la cadera del asiento o dejar que el peso regrese de golpe.'},
  'abduccion-de-cadera-en-maquina':{e:'Máquina de abducción de cadera',p:['Siéntate con la espalda en el respaldo y los cojines por fuera de las rodillas.','Abre las piernas empujando los cojines hacia afuera lo más que puedas.','Aguanta 1 segundo y cierra despacio sin dejar que las placas choquen.'],x:'Echar el torso al frente o dejar que el peso cierre las piernas de golpe.'},
  'prensa-con-pies-bajos':{e:'Prensa de piernas',p:['Siéntate con la espalda pegada al respaldo y los pies en la parte baja de la plataforma, al ancho de la cadera.','Baja la plataforma doblando las rodillas hasta donde puedas sin despegar la cadera.','Empuja con todo el pie hasta casi estirar las piernas.'],x:'Levantar los talones o despegar la cadera del asiento al bajar.'},
  'sentadilla-hack':{e:'Máquina de sentadilla hack',p:['Apoya la espalda y los hombros en los cojines con los pies al ancho de los hombros en la plataforma.','Baja doblando las rodillas hasta que los muslos queden paralelos a la plataforma.','Sube empujando con todo el pie sin bloquear las rodillas arriba.'],x:'Dejar que las rodillas se vayan hacia adentro o despegar la cadera del respaldo.'},
  'press-frances-con-mancuernas':{e:'Banca plana y dos mancuernas',p:['Acuéstate en la banca con las mancuernas arriba del pecho y las palmas mirándose entre sí.','Dobla solo los codos y baja las mancuernas a los lados de la cabeza.','Estira los brazos hacia arriba sin mover los codos de lugar.'],x:'Abrir los codos hacia los lados o mover los hombros para ayudarte.'},
  'patada-de-triceps-con-mancuerna':{e:'Banca plana y una mancuerna',p:['Apoya una rodilla y la mano del mismo lado en la banca, con la espalda recta.','Pega el brazo de trabajo al costado con el codo doblado a 90°.','Estira el brazo hacia atrás hasta dejarlo recto, aguanta 1 segundo y regresa despacio.'],x:'Dejar caer el codo o balancear el brazo para subir la mancuerna.'},
  'sentadilla-isometrica-en-pared':{e:'Una pared',p:['Apoya la espalda completa en la pared con los pies un paso adelante.','Baja hasta que los muslos queden paralelos al piso y las rodillas a 90°.','Aguanta el tiempo indicado con las rodillas sobre los tobillos.'],x:'Dejar las rodillas por delante de las puntas o despegar la espalda de la pared.'},
  'isometrico-de-cuadriceps':{e:'Una toalla enrollada',p:['Siéntate con una pierna estirada y la toalla enrollada bajo esa rodilla.','Aprieta el muslo empujando la rodilla contra la toalla y jala las puntas hacia ti.','Aguanta 5 a 10 segundos, relaja y repite.'],x:'Levantar la cadera del piso en lugar de apretar el muslo.'},
  'sentadilla-sissy-asistida':{e:'Un poste o soporte fijo',p:['Sujétate del poste con una mano y súbete a las puntas de los pies.','Lleva las rodillas al frente mientras inclinas el cuerpo atrás en línea recta de rodillas a cabeza.','Baja solo lo que controles y sube empujando con los muslos.'],x:'Doblar la cadera y sentarte atrás: se convierte en sentadilla normal.'},
  'empuje-de-trineo':{e:'Trineo con discos',p:['Toma las barras altas del trineo con los brazos estirados y el cuerpo inclinado unos 45°.','Empuja con pasos cortos y potentes, llevando la rodilla al frente en cada paso.','Mantén la espalda recta y el abdomen firme todo el recorrido.'],x:'Encorvar la espalda o dar pasos largos y lentos.'},
  'cuerdas-de-batalla':{e:'Cuerdas de batalla',p:['Toma una cuerda en cada mano en media sentadilla con el pecho arriba.','Sube y baja los brazos alternando, rápido, para formar ondas en las cuerdas.','Mantén la postura baja y respira constante durante todo el intervalo.'],x:'Mover solo las manos sin usar los hombros o quedarte de pie con las piernas rectas.'},
  'aguante-en-l-l-sit':{e:'Paralelas bajas (parallettes)',p:['Apoya las manos en las paralelas con los brazos rectos y los hombros hacia abajo.','Levanta el cuerpo del piso y sube las piernas rectas hasta dejarlas paralelas al piso.','Aguanta el tiempo indicado sin doblar las rodillas.'],x:'Encoger los hombros hacia las orejas o doblar los codos.'},
  'aguante-isometrico-en-barra-arriba':{e:'Barra de dominadas',p:['Toma la barra con las palmas al frente, un poco más abierto que los hombros.','Sube hasta que la barbilla quede arriba de la barra (puedes saltar o usar un cajón).','Aguanta arriba con los codos pegados y las piernas juntas.'],x:'Dejar caer la barbilla bajo la barra o balancear las piernas.'},
  'dominada-excentrica-negativa':{e:'Barra de dominadas y un cajón',p:['Sube con ayuda del cajón hasta tener la barbilla arriba de la barra.','Quita los pies del cajón y baja lo más lento que puedas, de 3 a 5 segundos.','Al estirar los brazos, vuelve a subir con el cajón y repite.'],x:'Dejarte caer rápido en la segunda mitad de la bajada.'},
  'swing-con-kettlebell':{e:'Una kettlebell',p:['Con los pies al ancho de los hombros, lleva la kettlebell entre las piernas llevando la cadera atrás.','Extiende la cadera con fuerza y aprieta los glúteos para lanzarla al frente hasta el pecho.','Deja que baje sola y repite el movimiento de cadera.'],x:'Subir la kettlebell con los brazos o doblar la espalda en lugar de la cadera.'},
  'elevacion-de-piernas-colgado':{e:'Barra de dominadas',p:['Cuélgate de la barra con los brazos rectos y el cuerpo quieto.','Sube las piernas estiradas al frente hasta la altura de la cadera.','Bájalas despacio sin balancearte.'],x:'Usar impulso o balanceo para subir las piernas.'},
  'remo-invertido-en-trx':{e:'Correas de suspensión (TRX)',p:['Toma las manijas, inclínate atrás con los talones en el piso y el cuerpo recto.','Jala el pecho hacia las manos llevando los codos atrás.','Baja con control hasta estirar los brazos.'],x:'Dejar caer la cadera y perder la línea recta del cuerpo.'},
  'fondos-en-paralelas':{e:'Barras paralelas',p:['Sostente en las paralelas con los brazos rectos y las piernas un poco dobladas.','Baja doblando los codos hasta unos 90°, con el torso un poco inclinado al frente.','Empuja hasta estirar los brazos sin bloquear los codos de golpe.'],x:'Bajar demasiado y forzar el hombro, o encoger los hombros arriba.'},
  'step-up-al-cajon':{e:'Un cajón a la altura de la rodilla',p:['Apoya el pie completo de una pierna sobre el cajón.','Sube empujando con el talón de esa pierna, sin impulsarte con la de abajo.','Baja con control y repite antes de cambiar de pierna.'],x:'Empujar con la pierna de abajo o dejar que la rodilla se vaya hacia adentro.'},
  'aguante-en-hiperextension':{e:'Banco de hiperextensión a 45°',p:['Apoya la cadera en el cojín y asegura los tobillos bajo los rodillos.','Cruza los brazos en el pecho y sube hasta formar una línea recta de cabeza a talones.','Aguanta el tiempo indicado apretando glúteos y espalda baja.'],x:'Arquear la espalda de más pasando la línea recta.'},
  'encogimientos-en-smith':{e:'Máquina Smith',p:['De pie, toma la barra al frente de los muslos con los brazos rectos.','Sube los hombros hacia las orejas lo más alto que puedas.','Sostén un segundo arriba y baja despacio.'],x:'Girar los hombros en círculos o doblar los codos.'},
  'fondos-asistidos-en-maquina':{e:'Máquina asistida de dominadas y fondos',p:['Arrodíllate en el cojín de asistencia y toma las manijas de fondos.','Baja doblando los codos hasta unos 90° con el torso un poco al frente.','Empuja hasta estirar los brazos.'],x:'Abrir los codos hacia los lados o encoger los hombros.'},
  'remo-invertido-en-smith':{e:'Máquina Smith con la barra a la altura de la cadera',p:['Cuélgate bajo la barra con los talones en el piso y el cuerpo recto.','Jala el pecho hasta la barra llevando los codos atrás.','Baja con control hasta estirar los brazos.'],x:'Dejar caer la cadera o jalar con el cuello hacia la barra.'},
  'remo-unilateral-en-maquina':{e:'Máquina de remo unilateral',p:['Siéntate con el pecho en el cojín y toma una manija con una mano.','Jala hacia atrás llevando el codo detrás del cuerpo y junta la escápula.','Regresa con control y cambia de brazo al terminar la serie.'],x:'Girar el torso para ayudarte a jalar.'},
  'pantorrilla-en-smith':{e:'Máquina Smith y un escalón',p:['Coloca la barra sobre la espalda alta y la punta de los pies en el escalón.','Baja los talones hasta sentir el estiramiento de la pantorrilla.','Sube lo más alto que puedas y aguanta 1 segundo.'],x:'Rebotar abajo o doblar las rodillas para ayudarte.'},
  'peso-muerto-rumano-en-smith':{e:'Máquina Smith',p:['De pie con la barra frente a los muslos y las rodillas un poco flexionadas.','Lleva la cadera atrás con la espalda recta y baja la barra hasta debajo de las rodillas.','Sube empujando la cadera al frente y aprieta los glúteos.'],x:'Redondear la espalda o doblar mucho las rodillas como en una sentadilla.'},
  'press-banca-en-smith':{e:'Máquina Smith y banca plana',p:['Acuéstate con la barra sobre la mitad del pecho y los pies firmes en el piso.','Baja la barra al pecho con los codos a unos 45° del cuerpo.','Empuja hasta casi estirar los brazos.'],x:'Colocar la banca de modo que la barra baje al cuello o al abdomen.'},
  'pantorrilla-sentado-en-maquina':{e:'Máquina de pantorrilla sentado',p:['Siéntate con el cojín sobre los muslos y la punta de los pies en la barra.','Baja los talones hasta sentir el estiramiento.','Sube los talones lo más alto que puedas y aguanta 1 segundo.'],x:'Hacer el movimiento corto o rebotar abajo.'},
  'hip-thrust-en-maquina':{e:'Máquina de hip thrust',p:['Apoya la espalda alta en el respaldo, el cinturón sobre la cadera y los pies firmes.','Sube la cadera hasta que torso y muslos queden en línea recta.','Aprieta los glúteos arriba y baja con control.'],x:'Arquear la espalda baja en lugar de extender la cadera.'},
  'sentadilla-en-smith':{e:'Máquina Smith',p:['Coloca la barra sobre la espalda alta con los pies un poco al frente de la barra.','Baja hasta que los muslos queden paralelos al piso con el pecho arriba.','Sube empujando con todo el pie.'],x:'Levantar los talones o dejar que las rodillas se vayan hacia adentro.'},
  'crunch-en-maquina':{e:'Máquina de abdomen',p:['Siéntate y toma las manijas junto a los hombros.','Enrolla el torso al frente llevando las costillas hacia la cadera.','Regresa despacio sin dejar que el peso choque.'],x:'Jalar con los brazos en lugar de contraer el abdomen.'},
  'curl-predicador-en-maquina':{e:'Máquina de curl predicador',p:['Ajusta el asiento para que la parte de atrás de los brazos quede sobre el cojín.','Sube la manija doblando los codos hasta cerca de los hombros.','Baja despacio hasta casi estirar los brazos.'],x:'Despegar los brazos del cojín o bajar de golpe.'},
  'encogimientos-en-maquina':{e:'Máquina de encogimientos',p:['De pie, toma las manijas a los lados con los brazos rectos.','Sube los hombros hacia las orejas lo más alto que puedas.','Sostén un segundo arriba y baja despacio.'],x:'Doblar los codos o girar los hombros.'},
  'reverse-pec-deck':{e:'Máquina pec deck (posición inversa)',p:['Siéntate de frente a la máquina con el pecho en el cojín y toma las manijas.','Abre los brazos hacia atrás hasta la altura de los hombros con los codos un poco flexionados.','Junta las escápulas un segundo y regresa con control.'],x:'Usar impulso del torso o encoger los hombros.'},
  'elevacion-lateral-en-maquina':{e:'Máquina de elevación lateral',p:['Siéntate con los brazos contra los cojines laterales.','Sube los brazos hacia los lados hasta la altura de los hombros.','Baja despacio sin dejar que el peso choque.'],x:'Encoger los hombros hacia las orejas al subir.'},
  'press-de-hombro-en-maquina':{e:'Máquina de press de hombro',p:['Ajusta el asiento para que las manijas queden a la altura de los hombros.','Empuja hacia arriba hasta casi estirar los brazos.','Baja con control hasta la altura de las orejas.'],x:'Arquear la espalda baja para empujar más peso.'},
  'remo-en-maquina-con-apoyo-de-pecho':{e:'Máquina de remo con apoyo de pecho',p:['Siéntate con el pecho pegado al cojín y toma las manijas.','Jala llevando los codos atrás del cuerpo y junta las escápulas.','Regresa con control hasta estirar los brazos.'],x:'Despegar el pecho del cojín para jalar con impulso.'},
  'lagartijas':{e:'Ninguno',p:['Apoya las manos un poco más abiertas que los hombros y el cuerpo recto de cabeza a talones.','Baja el pecho hasta casi tocar el piso con los codos a unos 45° del cuerpo.','Empuja hasta estirar los brazos sin perder la línea del cuerpo.'],x:'Dejar caer la cadera o abrir los codos a 90°.'},
  'curl-nordico-asistido':{e:'Cojín, soporte para tobillos y una banda',p:['Arrodíllate con los tobillos sujetos y el cuerpo recto de rodillas a cabeza.','Inclínate al frente lo más lento que puedas, usando la banda como ayuda.','Cuando ya no puedas frenar, apóyate con las manos y regresa a la posición inicial.'],x:'Doblar la cadera en lugar de mantener el cuerpo recto.'},
  'curl-femoral-en-fitball':{e:'Una pelota de estabilidad (fitball)',p:['Acuéstate boca arriba con los talones sobre la pelota y los brazos en el piso.','Sube la cadera y jala la pelota hacia los glúteos doblando las rodillas.','Estira las piernas despacio sin bajar la cadera.'],x:'Dejar caer la cadera mientras doblas las rodillas.'},
  'caminata-lateral-con-banda':{e:'Una minibanda',p:['Coloca la banda arriba de las rodillas y baja a media sentadilla.','Da pasos cortos hacia un lado manteniendo la banda tensa.','Camina el mismo número de pasos hacia el otro lado.'],x:'Juntar los pies del todo o dejar que las rodillas se vayan hacia adentro.'},
  'pec-deck-inverso':{e:'Máquina pec deck (posición inversa)',p:['Siéntate de frente a la máquina con el pecho en el cojín y toma las manijas.','Abre los brazos hacia atrás hasta la altura de los hombros con los codos un poco flexionados.','Junta las escápulas un segundo y regresa con control.'],x:'Usar impulso del torso o encoger los hombros.'},
  'remo-en-maquina-con-pecho-apoyado':{e:'Máquina de remo con apoyo de pecho',p:['Siéntate con el pecho pegado al cojín y toma las manijas.','Jala llevando los codos atrás del cuerpo y junta las escápulas.','Regresa con control hasta estirar los brazos.'],x:'Despegar el pecho del cojín para jalar con impulso.'},
  'encogimientos-con-mancuernas':{e:'Dos mancuernas',p:['De pie con una mancuerna en cada mano a los lados, brazos rectos.','Sube los hombros hacia las orejas lo más alto que puedas.','Sostén un segundo arriba y baja despacio.'],x:'Girar los hombros en círculos o doblar los codos.'},
  'rotacion-externa-con-banda':{e:'Una banda elástica y un poste',p:['Ancla la banda a la altura del codo y pega el codo al costado, doblado a 90° (puedes poner una toalla enrollada).','Gira el antebrazo hacia afuera, alejándolo del abdomen, sin despegar el codo.','Regresa despacio a la posición inicial.'],x:'Despegar el codo del cuerpo o girar el torso para ayudarte.'},
  'dominada-asistida-en-maquina':{e:'Máquina asistida de dominadas',p:['Elige el peso de ayuda, arrodíllate en el cojín y toma las manijas de arriba.','Jala hasta que la barbilla quede arriba de las manos, llevando los codos hacia abajo y atrás.','Baja con control hasta estirar los brazos.'],x:'Encoger los hombros o bajar de golpe sin controlar.'},
  'prensa-de-piernas-unilateral':{e:'Prensa de piernas',p:['Siéntate con la espalda pegada al respaldo y un pie al centro de la plataforma; el otro pie descansa en el piso.','Baja la plataforma doblando la rodilla hasta unos 90° sin despegar la cadera.','Empuja con todo el pie hasta casi estirar la pierna y cambia de pierna al terminar la serie.'],x:'Dejar que la rodilla se vaya hacia adentro o despegar la cadera del asiento.'},
  'patada-de-gluteo-en-maquina':{e:'Máquina de patada de glúteo',p:['Párate en la plataforma con los antebrazos en el cojín y el pie de trabajo en el soporte.','Empuja la pierna hacia atrás y arriba hasta extender la cadera, con la rodilla un poco flexionada.','Aprieta el glúteo un segundo y regresa con control.'],x:'Arquear la espalda baja para subir más la pierna.'},
  'extension-de-triceps-en-maquina':{e:'Máquina de extensión de tríceps',p:['Ajusta el asiento para que la parte de atrás de los brazos quede sobre el cojín.','Estira los brazos empujando las manijas hacia abajo y al frente.','Regresa despacio sin despegar los brazos del cojín.'],x:'Mover los hombros o despegar los codos para empujar más peso.'},
  'zancadas-alternas':{e:'Ninguno',p:['De pie con los pies al ancho de la cadera y las manos en la cintura.','Da un paso largo al frente y baja hasta que ambas rodillas queden a 90°, con la rodilla de adelante sobre el tobillo.','Empuja con el talón de adelante para regresar y alterna la pierna en cada repetición.'],x:'Dejar que la rodilla de adelante pase de las puntas o se vaya hacia adentro.'},
  'press-pallof':{e:'Polea con agarre a la altura del pecho',p:['Párate de lado a la polea con los pies al ancho de los hombros y el agarre pegado al pecho con ambas manos.','Empuja el agarre al frente hasta estirar los brazos sin dejar que el cuerpo gire hacia la polea.','Regresa el agarre al pecho despacio y cambia de lado al terminar la serie.'],x:'Girar el torso o la cadera hacia la polea.'},
  'burpees':{e:'Ninguno',p:['De pie, baja en cuclillas y apoya las manos en el piso.','Lleva los pies atrás de un salto hasta quedar en plancha y baja el pecho cerca del piso.','Regresa los pies a las manos de un salto y salta hacia arriba con los brazos estirados.'],x:'Dejar caer la cadera en la plancha o aterrizar con las rodillas rígidas.'},
  'pallof-isometrico-sosten-al-frente':{e:'Polea con agarre a la altura del pecho',p:['Párate de lado a la polea con el agarre en ambas manos pegado al pecho.','Estira los brazos al frente y sostén el agarre ahí sin dejar que el cuerpo gire.','Aguanta el tiempo indicado respirando normal y cambia de lado.'],x:'Dejar que la polea te gire el torso o doblar los codos.'},
  'dominada-agarre-neutro':{e:'Barra con manijas paralelas',p:['Toma las manijas paralelas con las palmas mirándose entre sí y cuélgate con los brazos rectos.','Jala hasta que la barbilla pase las manos, llevando los codos hacia abajo y pegados al cuerpo.','Baja con control hasta estirar los brazos.'],x:'Balancear las piernas o subir solo a medias.'},
  'plancha-con-toque-de-hombro':{e:'Ninguno',p:['Colócate en plancha alta con las manos bajo los hombros y los pies un poco abiertos.','Levanta una mano y toca el hombro contrario sin mover la cadera.','Regresa la mano al piso y alterna de lado.'],x:'Girar la cadera o balancear el cuerpo al levantar la mano.'},
  'crunch-abdominal':{e:'Ninguno',p:['Acuéstate boca arriba con las rodillas dobladas y los pies apoyados.','Con las puntas de los dedos detrás de las orejas, despega hombros y espalda alta del piso.','Baja despacio sin dejar caer la cabeza.'],x:'Jalar el cuello con las manos en lugar de usar el abdomen.'},
  'hollow-hold':{e:'Ninguno',p:['Acuéstate boca arriba y pega la espalda baja al piso.','Despega hombros y piernas, con los brazos estirados arriba de la cabeza y las piernas juntas y rectas.','Aguanta el tiempo indicado sin que la espalda baja se despegue.'],x:'Arquear la espalda baja; si pasa, sube un poco las piernas.'},
  'plancha-lateral-con-pierna-elevada':{e:'Ninguno',p:['Apóyate de lado sobre el antebrazo con el codo bajo el hombro y el cuerpo en línea recta.','Sube la pierna de arriba recta hasta unos 45°.','Bájala con control sin dejar caer la cadera y cambia de lado.'],x:'Dejar caer la cadera hacia el piso.'},
  'plancha-alta-brazos-extendidos':{e:'Ninguno',p:['Apoya las manos bajo los hombros con los brazos rectos.','Estira las piernas y forma una línea recta de cabeza a talones.','Aguanta el tiempo indicado apretando abdomen y glúteos.'],x:'Dejar caer la cadera o subirla demasiado.'},
  'rotacion-externa-isometrica-en-pared':{e:'Una pared',p:['Párate de lado junto a la pared con el codo pegado al costado y doblado a 90°.','Empuja el dorso de la muñeca contra la pared, como si quisieras girar el antebrazo hacia afuera.','Aguanta el empuje el tiempo indicado sin despegar el codo y cambia de lado.'],x:'Despegar el codo del cuerpo o encoger el hombro.'},
  'superman':{e:'Ninguno',p:['Acuéstate boca abajo con los brazos estirados al frente.','Levanta a la vez brazos, pecho y piernas unos centímetros del piso.','Sostén un segundo arriba y baja con control.'],x:'Echar la cabeza hacia atrás en lugar de mirar al piso.'},
  'aguante-isometrico-en-lagartija-abajo':{e:'Ninguno',p:['Colócate en posición de lagartija con el cuerpo recto.','Baja hasta que el pecho quede a unos centímetros del piso con los codos a 45°.','Aguanta ahí el tiempo indicado sin dejar caer la cadera.'],x:'Abrir los codos a 90° o hundir la cadera.'},
  'lagartijas-diamante':{e:'Ninguno',p:['Junta las manos bajo el pecho formando un diamante con pulgares e índices.','Baja el pecho hacia las manos con los codos pegados a las costillas.','Empuja hasta estirar los brazos sin perder la línea del cuerpo.'],x:'Abrir los codos hacia los lados.'},
  'lagartijas-declinadas-pies-elevados':{e:'Una banca',p:['Apoya los pies sobre la banca y las manos en el piso, un poco más abiertas que los hombros.','Baja el pecho hacia el piso con el cuerpo recto.','Empuja hasta estirar los brazos.'],x:'Dejar caer la cadera o doblar la cintura.'},
  'presion-isometrica-de-palmas':{e:'Ninguno',p:['De pie, junta las palmas frente al pecho con los dedos hacia arriba.','Sube los codos a la altura del pecho y empuja una palma contra la otra con fuerza.','Aguanta el empuje el tiempo indicado respirando normal.'],x:'Bajar los codos o aguantar la respiración.'},
  'lagartijas-inclinadas-manos-elevadas':{e:'Una banca',p:['Apoya las manos en la orilla de la banca y estira las piernas atrás.','Baja el pecho hacia la banca con el cuerpo en línea recta y los codos a 45°.','Empuja hasta estirar los brazos.'],x:'Dejar caer la cadera o encorvar la espalda.'},
  'aguante-de-pantorrilla-en-punta':{e:'Un poste para equilibrio',p:['Párate derecho y apoya una mano en el poste solo para equilibrio.','Sube a la punta de los pies lo más alto que puedas con las piernas rectas.','Aguanta arriba el tiempo indicado sin bajar los talones.'],x:'Doblar las rodillas o cargar el peso en el poste.'},
  'puente-isometrico-con-talones-elevados':{e:'Una banca',p:['Acuéstate boca arriba con los talones sobre la banca y las rodillas un poco dobladas.','Sube la cadera hasta formar una línea recta de hombros a rodillas.','Aguanta arriba el tiempo indicado apretando glúteos y femorales.'],x:'Arquear la espalda baja en lugar de subir con la cadera.'},
  'puente-de-gluteo-isometrico':{e:'Ninguno',p:['Acuéstate boca arriba con las rodillas dobladas y los pies al ancho de la cadera.','Sube la cadera hasta que rodillas, cadera y hombros queden en línea.','Aguanta arriba el tiempo indicado apretando los glúteos.'],x:'Arquear la espalda baja o abrir las rodillas.'},
  'aguante-de-zancada-split-squat-isometrico':{e:'Ninguno',p:['Da un paso largo y baja hasta que ambas rodillas queden a 90°.','Deja la rodilla de atrás a unos centímetros del piso y el torso derecho.','Aguanta el tiempo indicado y cambia de pierna.'],x:'Dejar que la rodilla de adelante se vaya hacia adentro o inclinar el torso.'},
  'sentadilla-con-salto':{e:'Ninguno',p:['Baja en sentadilla con los pies al ancho de los hombros.','Salta hacia arriba con fuerza estirando todo el cuerpo.','Aterriza suave en la punta de los pies y baja directo a la siguiente sentadilla.'],x:'Aterrizar con las rodillas rígidas o hacia adentro.'},
  'superman-isometrico':{e:'Ninguno',p:['Acuéstate boca abajo con los brazos estirados al frente.','Levanta brazos, pecho y piernas unos centímetros del piso.','Aguanta arriba el tiempo indicado mirando al piso.'],x:'Echar la cabeza hacia atrás o subir de más arqueando la espalda.'},
  'salto-de-cuerda':{e:'Una cuerda para saltar',p:['Toma la cuerda con los codos pegados al cuerpo y las manos a la altura de la cadera.','Gira la cuerda con las muñecas y salta apenas lo necesario para que pase bajo los pies.','Cae suave en la punta de los pies con las rodillas un poco dobladas y mantén un ritmo constante.'],x:'Girar la cuerda con los brazos completos o saltar demasiado alto.'},
  'wall-ball':{e:'Balón medicinal y una pared',p:['Párate a un paso de la pared con el balón al pecho y los pies al ancho de los hombros.','Baja en sentadilla con el pecho arriba y sube con fuerza lanzando el balón a la marca de la pared.','Recibe el balón con los brazos arriba y baja directo a la siguiente sentadilla.'],x:'Lanzar solo con los brazos sin usar las piernas, o recibir el balón con la espalda redonda.'},
  'slam-con-balon-medicinal':{e:'Balón medicinal que no rebota (slam ball)',p:['De pie, sube el balón sobre la cabeza estirando todo el cuerpo.','Azota el balón al piso frente a ti con fuerza, cerrando el abdomen.','Recógelo llevando la cadera atrás con la espalda recta y repite.'],x:'Recoger el balón con la espalda redonda o usar un balón que rebote hacia la cara.'},
  'pase-de-pecho-con-balon-medicinal':{e:'Balón medicinal y una pared',p:['Párate frente a la pared con el balón al pecho y las rodillas un poco flexionadas.','Empuja el balón hacia la pared estirando los brazos lo más rápido que puedas.','Recíbelo con los codos suaves, llévalo al pecho y lanza de nuevo.'],x:'Recibir el balón con los brazos rígidos o arquear la espalda baja al lanzar.'},
  'rotacion-explosiva-con-balon':{e:'Balón medicinal y una pared',p:['Párate de lado a la pared con el balón a la altura de la cadera del lado de afuera.','Gira la cadera y el tronco hacia la pared y lanza el balón con los brazos casi estirados.','Recíbelo, regresa a la posición inicial y repite; luego cambia de lado.'],x:'Girar solo con los brazos o con la espalda baja en lugar de la cadera.'},
  'sprints':{e:'Pista, cancha o pasillo libre',p:['Arranca con el cuerpo inclinado al frente y pasos cortos y potentes.','Acelera hasta tu máxima velocidad con un braceo fuerte, codos a 90°.','Frena poco a poco y regresa caminando para recuperar antes del siguiente.'],x:'Salir sin calentar o frenar de golpe al final.'},
  'escalera-de-agilidad':{e:'Escalera de agilidad en el piso',p:['Párate al inicio de la escalera con las rodillas flexionadas y el peso en la punta de los pies.','Pisa dentro de cada cuadro rápido y preciso, sin pisar las barras.','Mantén los brazos activos y la vista al frente; acelera solo cuando el patrón salga limpio.'],x:'Ver los pies todo el tiempo o pisar con los talones.'},
  'zancada-con-salto':{e:'Ninguno',p:['Empieza en zancada, con las dos rodillas dobladas a 90°.','Salta hacia arriba con fuerza y cambia de pierna en el aire.','Aterriza suave en zancada con la otra pierna al frente y sigue.'],x:'Que la rodilla de adelante se vaya hacia adentro o golpee el piso la de atrás.'},
  'saltos-suaves-en-el-sitio':{e:'Ninguno',p:['De pie, con los pies al ancho de la cadera y las rodillas apenas flexionadas.','Da saltos pequeños y rápidos impulsándote con los tobillos.','Aterriza en la punta de los pies, suave y en silencio, y rebota al siguiente.'],x:'Aterrizar con los talones o con las rodillas rígidas.'},
  'cargada-de-potencia':{e:'Barra olímpica con discos',p:['Barra sobre la mitad del pie, agárrala un poco más abierta que los hombros con la espalda recta.','Sube la barra pegada a las piernas y, al pasar las rodillas, extiende la cadera con fuerza.','Mete los codos al frente rápido y recibe la barra sobre los hombros con las rodillas un poco flexionadas.'],x:'Jalar con los brazos antes de extender la cadera o alejar la barra del cuerpo.'},
  'jumping-jacks':{e:'Ninguno',p:['De pie con los pies juntos y los brazos a los lados.','Salta abriendo las piernas más que los hombros mientras subes los brazos por arriba de la cabeza.','Salta de nuevo para regresar a la posición inicial y repite con ritmo.'],x:'Caer con los talones y las rodillas rígidas.'},
  'tijeras-flutter-kicks':{e:'Ninguno',p:['Acuéstate boca arriba con las manos bajo la cadera y la espalda baja pegada al piso.','Levanta las piernas rectas unos centímetros del piso.','Sube y baja las piernas alternando, con movimientos cortos y rápidos.'],x:'Despegar la espalda baja del piso; si pasa, sube un poco más las piernas.'},
  'crunch-bicicleta':{e:'Ninguno',p:['Acuéstate boca arriba con las puntas de los dedos detrás de las orejas y despega los hombros del piso.','Lleva un codo hacia la rodilla contraria mientras estiras la otra pierna.','Cambia de lado girando el torso, como si pedalearas.'],x:'Mover solo los codos sin girar el torso o jalar el cuello.'},
  'elevacion-de-rodillas-en-banco':{e:'Una banca',p:['Siéntate en la orilla de la banca, inclínate un poco atrás y sujétate de los lados.','Sube las rodillas hacia el pecho contrayendo el abdomen.','Baja las piernas despacio sin tocar el piso y repite.'],x:'Echar el torso atrás de golpe para impulsar las piernas.'},
  'fondos-en-banco':{e:'Una banca',p:['Apoya las dos manos en la orilla de la banca detrás de la cadera, con los dedos hacia el frente.','Estira las piernas al frente y baja doblando los codos hasta unos 90°, con la espalda cerca de la banca.','Empuja hasta estirar los brazos sin bloquear los codos.'],x:'Abrir los codos hacia los lados o alejar la cadera de la banca.'},
  'bird-dog':{e:'Ninguno',p:['Colócate en cuatro puntos con las manos bajo los hombros, las rodillas bajo la cadera y la espalda recta.','Estira un brazo al frente y la pierna contraria atrás hasta dejarlos paralelos al piso.','Sostén un segundo, regresa con control y cambia de lado.'],x:'Girar la cadera o arquear la espalda al subir la pierna.'},
  'patada-de-gluteo-en-polea':{e:'Polea baja con tobillera',p:['Coloca la tobillera, toma la columna con las manos e inclina el tronco al frente.','Lleva la pierna hacia atrás y arriba con la rodilla casi recta, apretando el glúteo al final.','Regresa lento sin dejar que la pesa toque el tope y repite antes de cambiar de pierna.'],x:'Arquear la espalda baja para subir más la pierna; el movimiento termina cuando la cadera ya no se extiende.'},
  'hip-thrust-a-una-pierna':{e:'Banca',p:['Apoya la parte alta de la espalda en la banca, un pie firme en el piso y la otra rodilla hacia el pecho.','Empuja con el talón y sube la cadera hasta alinear rodilla, cadera y hombros.','Aprieta el glúteo un segundo arriba y baja controlado sin que la cadera rote.'],x:'Dejar que la cadera se caiga hacia el lado de la pierna que está en el aire.'},
  'press-frances-con-barra-z':{e:'Barra Z y banca plana',p:['Acuéstate en la banca con la barra Z sobre el pecho, brazos estirados y agarre cerrado.','Dobla solo los codos y baja la barra hacia la frente o un poco detrás de la cabeza.','Extiende los codos para regresar, sin mover los hombros.'],x:'Abrir los codos hacia los lados; deben apuntar al techo todo el recorrido.'},
  'curl-scott-con-barra-z':{e:'Banco Scott y barra Z',p:['Siéntate y apoya la parte de atrás de los brazos completa sobre el cojín.','Sube la barra doblando los codos hasta que los antebrazos queden casi verticales.','Baja lento hasta casi estirar los brazos, sin despegarlos del cojín.'],x:'Soltar la barra de golpe abajo y estirar el codo por completo con peso; baja controlado.'},
  'remo-con-mancuernas-pecho-apoyado':{e:'Banca inclinada y dos mancuernas',p:['Ajusta la banca a unos 30-45° y acuéstate boca abajo con el pecho apoyado.','Con una mancuerna en cada mano, jala los codos hacia atrás pegados al cuerpo.','Junta los omóplatos arriba un segundo y baja hasta estirar los brazos.'],x:'Despegar el pecho de la banca para impulsarse; el pecho se queda apoyado siempre.'},
  'elevacion-lateral-en-polea':{e:'Polea baja con maneral',p:['Párate de lado a la polea y toma el maneral con la mano más lejana; el cable cruza frente a tu cuerpo.','Sube el brazo hacia el lado con el codo ligeramente doblado hasta la altura del hombro.','Baja lento resistiendo el cable, sin dejar que la pesa descanse.'],x:'Encoger el hombro y subir con el trapecio; lleva el movimiento con el codo, no con la mano.'},
  'extension-de-triceps-en-polea':{e:'Polea alta con barra corta',p:['Toma la barra con las palmas hacia abajo y pega los codos a los costados.','Empuja hacia abajo hasta estirar los brazos por completo.','Sube despacio hasta que los antebrazos queden paralelos al piso, sin mover los codos.'],x:'Separar los codos del cuerpo y empujar con los hombros; solo se mueven los antebrazos.'},
  'extension-de-triceps-con-cuerda':{e:'Polea alta con cuerda',p:['Toma la cuerda con las palmas enfrentadas y los codos pegados al cuerpo.','Empuja hacia abajo y al final separa los extremos de la cuerda hacia los lados.','Regresa lento hasta la altura del pecho manteniendo los codos fijos.'],x:'Inclinarse sobre la cuerda y usar el peso del cuerpo para bajarla.'},
  'face-pull':{e:'Polea alta con cuerda',p:['Pon la polea a la altura de la cara y toma la cuerda con las palmas hacia abajo.','Jala la cuerda hacia la cara separando las manos, con los codos altos y abiertos.','Al final rota los brazos hacia atrás, pausa un segundo y regresa lento.'],x:'Bajar los codos y convertirlo en un remo; los codos van a la altura de los hombros.'},
  'curl-en-polea-baja':{e:'Polea baja con barra',p:['Párate frente a la polea y toma la barra con las palmas hacia arriba, codos pegados.','Dobla los codos y sube la barra hasta la altura del pecho.','Baja despacio resistiendo el cable hasta casi estirar los brazos.'],x:'Balancear el torso hacia atrás para subir; el cuerpo se queda quieto.'},
  'jalon-agarre-neutro':{e:'Polea alta con agarre en V (triángulo)',p:['Siéntate con los muslos bajo el soporte y toma el triángulo con las palmas enfrentadas.','Jala hacia la parte alta del pecho llevando los codos hacia abajo y atrás.','Sube lento hasta estirar los brazos, sintiendo cómo se abre la espalda.'],x:'Echarse muy atrás y jalar con los brazos; el tronco se inclina poco y el dorsal hace el trabajo.'},
  'hip-thrust':{e:'Banca y barra con discos',p:['Apoya la parte alta de la espalda en la banca y coloca la barra sobre el pliegue de la cadera.','Con los pies firmes al ancho de la cadera, empuja con los talones y sube hasta alinear rodillas, cadera y hombros.','Aprieta el glúteo un segundo arriba y baja controlado sin tocar el piso.'],x:'Arquear la espalda baja arriba; la cadera termina en línea recta y la barbilla va hacia el pecho.'},
  'elevacion-de-talones-de-pie':{e:'Máquina de pantorrilla de pie',p:['Apoya la punta de los pies en el borde.','Baja el talón hasta sentir el estiramiento.','Sube lo más alto que puedas y aguanta 1 segundo.'],x:'Rebotar abajo y hacer el movimiento corto.'},
  // TRX, disco, landmine y cardio
  'sentadilla-asistida-en-trx':{e:'TRX anclado a una altura firme',p:['Toma las asas con los brazos estirados al frente y los pies al ancho de hombros.','Baja llevando la cadera atrás hasta que los muslos queden paralelos; las correas solo te ayudan a equilibrarte.','Sube empujando el piso con todo el pie sin jalar con los brazos.'],x:'Colgarte de las correas y jalar con los brazos en lugar de empujar con las piernas.'},
  'caminata-con-disco-sobre-la-cabeza':{e:'Un disco con agarraderas',p:['Sube el disco por encima de la cabeza con los brazos completamente estirados.','Aprieta el abdomen y los glúteos para que las costillas no se abran.','Camina con pasos cortos y firmes, sin que el disco se mueva hacia adelante.'],x:'Arquear la espalda baja o dejar que los brazos se doblen y el disco caiga al frente.'},
  'giro-ruso-con-disco':{e:'Un disco y tapete',p:['Siéntate con las rodillas dobladas y el torso inclinado hacia atrás, espalda recta.','Sostén el disco frente al abdomen y levanta los pies si tu nivel lo permite.','Gira el torso de un lado a otro llevando el disco junto a la cadera.'],x:'Mover solo los brazos sin girar el torso, o redondear la espalda.'},
  'plancha-con-disco-en-la-espalda':{e:'Un disco y tapete; pide que te lo coloquen',p:['Apoya los antebrazos con los codos debajo de los hombros y las piernas estiradas.','Pide que te coloquen el disco sobre la espalda media, no sobre la espalda baja.','Sostén una línea recta de la cabeza a los talones apretando abdomen y glúteos.'],x:'Dejar caer la cadera por el peso del disco.'},
  'press-landmine-a-una-mano':{e:'Barra en soporte landmine con discos',p:['Párate de frente al soporte con la punta de la barra a la altura del hombro.','Empuja la barra hacia arriba y adelante hasta estirar el brazo.','Baja controlado hasta el hombro sin girar el torso.'],x:'Inclinar el cuerpo hacia atrás o empujar con el impulso de las piernas.'},
  'encogimientos-con-disco':{e:'Dos discos con agarraderas',p:['De pie con un disco en cada mano a los costados y los brazos estirados.','Sube los hombros hacia las orejas lo más alto posible.','Sostén un segundo arriba y baja lento.'],x:'Girar los hombros en círculos o doblar los codos para ayudarte.'},
  'curl-con-disco':{e:'Un disco con agarraderas',p:['De pie, sostén el disco por los costados con los codos pegados al cuerpo.','Sube el disco hasta la altura del pecho sin mover los codos.','Baja lento hasta estirar los brazos.'],x:'Balancear el torso o despegar los codos del cuerpo.'},
  'extension-de-triceps-con-disco-sobre-la-cabeza':{e:'Un disco',p:['De pie, sostén el disco con ambas manos por encima de la cabeza.','Baja el disco detrás de la cabeza doblando solo los codos.','Estira los brazos de nuevo sin abrir los codos.'],x:'Abrir los codos hacia los lados o arquear la espalda baja.'},
  'curl-femoral-deslizando-con-discos':{e:'Discos deslizantes y piso liso',p:['Acuéstate boca arriba con los talones sobre los discos deslizantes y las rodillas dobladas.','Sube la cadera y mantenla arriba durante toda la serie.','Desliza los pies hacia afuera hasta casi estirar las piernas y regrésalos jalando con los talones.'],x:'Dejar caer la cadera al estirar las piernas.'},
  'hip-thrust-con-disco':{e:'Banca y un disco',p:['Apoya la parte alta de la espalda en la banca y el disco sobre la cadera.','Pies firmes al ancho de cadera, con las rodillas a 90 grados arriba.','Sube la cadera apretando los glúteos y baja controlado.'],x:'Arquear la espalda baja en lugar de terminar con los glúteos.'},
  'sentadilla-landmine':{e:'Barra en soporte landmine con discos',p:['Sostén la punta de la barra con ambas manos frente al pecho.','Baja llevando la cadera atrás y abajo, con el pecho arriba.','Sube empujando el piso con todo el pie.'],x:'Que los talones se despeguen o las rodillas se vayan hacia adentro.'},
  'trote-en-caminadora':{e:'Caminadora',p:['Empieza caminando 2 o 3 minutos y sube la velocidad poco a poco.','Trota erguido, con pasos cortos y apoyando debajo de la cadera.','Mantén el ritmo que te indica tu plan y baja la velocidad 2 minutos al final.'],x:'Sostenerte del tablero o dar zancadas largas golpeando con el talón.'},
  'bicicleta-de-aire':{e:'Bicicleta de aire (air bike)',p:['Ajusta el asiento para que la rodilla quede casi estirada abajo.','Empuja y jala los brazos al mismo tiempo que pedaleas.','Sube o baja la intensidad pedaleando más rápido o más lento.'],x:'Empezar a tope y quedarte sin aire a los pocos segundos.'},
  'esquiadora-ski-erg':{e:'Esquiadora (ski erg)',p:['De pie frente a la máquina, toma las agarraderas con los brazos arriba.','Jala hacia abajo doblando un poco la cadera y las rodillas.','Termina con las manos junto a los muslos y regresa arriba controlado.'],x:'Jalar solo con los brazos, sin usar la cadera.'},
  'sentadilla-con-disco-al-pecho':{e:'Un disco',p:['Sostén el disco pegado al pecho con los pies al ancho de hombros.','Baja con el pecho arriba hasta que los muslos queden paralelos.','Sube empujando el piso con todo el pie.'],x:'Que las rodillas se vayan hacia adentro o los talones se despeguen.'},
  'bicicleta-estatica':{e:'Bicicleta estática',p:['Ajusta el asiento a la altura de la cadera y la rodilla casi estirada abajo.','Pedalea con la espalda recta y los hombros relajados.','Mantén la resistencia y el ritmo que indica tu plan.'],x:'Asiento demasiado bajo: carga la rodilla.'},
  'remo-ergometro':{e:'Remo ergómetro',p:['Asegura los pies y toma el maneral con los brazos estirados.','Empuja primero con las piernas, luego inclina el torso un poco atrás y al final jala con los brazos.','Regresa en orden inverso: brazos, torso y piernas.'],x:'Jalar con los brazos antes de empujar con las piernas.'},
  'eliptica':{e:'Elíptica',p:['Sube a los pedales y toma las agarraderas móviles.','Pedalea con el torso erguido y empujando con todo el pie.','Ajusta la resistencia para mantener el ritmo de tu plan.'],x:'Recargar el peso en las agarraderas o apoyarte solo en las puntas.'},
  'zancada-con-pie-en-trx':{e:'TRX anclado a baja altura',p:['Coloca el empeine del pie de atrás en el asa del TRX y da un paso largo al frente.','Baja hasta que la rodilla de adelante quede a 90 grados con el torso erguido.','Sube empujando con el talón del pie de adelante.'],x:'Que la rodilla de adelante se vaya hacia adentro o pierdas el equilibrio por un paso muy corto.'},
  'remo-t-con-barra-landmine':{e:'Barra en soporte landmine con agarre en V',p:['Párate sobre la barra con las rodillas un poco flexionadas y el torso inclinado, espalda recta.','Jala el agarre hacia el abdomen llevando los codos atrás.','Baja lento hasta estirar los brazos.'],x:'Redondear la espalda o levantar el torso para ayudarte.'},
  // Mancuernas y polea
  'curl-concentrado':{e:'Una mancuerna y banca',p:['Siéntate con las piernas abiertas y apoya la parte de atrás del brazo en el muslo.','Sube la mancuerna hacia el hombro sin despegar el brazo del muslo.','Baja lento hasta casi estirar el brazo.'],x:'Mover el hombro o el torso para subir el peso.'},
  'curl-de-biceps':{e:'Mancuernas',p:['De pie con una mancuerna en cada mano, palmas al frente y codos pegados al cuerpo.','Sube las mancuernas hacia los hombros sin mover los codos.','Baja lento hasta estirar los brazos.'],x:'Balancear el torso o adelantar los codos para subir el peso.'},
  'curl-inclinado-con-mancuernas':{e:'Mancuernas y banca inclinada a 45 grados',p:['Recárgate en la banca con los brazos colgando y las palmas al frente.','Sube las mancuernas sin adelantar los codos.','Baja lento hasta sentir el estiramiento del bíceps.'],x:'Despegar la espalda del respaldo o adelantar los codos.'},
  'rotacion-externa-acostado-con-mancuerna':{e:'Una mancuerna ligera y banca',p:['Acuéstate de lado con el codo de arriba doblado a 90 grados y pegado a la cintura.','Gira el antebrazo hacia arriba sin despegar el codo del cuerpo.','Baja lento; usa poco peso, es un músculo pequeño.'],x:'Despegar el codo del cuerpo o usar demasiado peso.'},
  'lenador-en-polea':{e:'Polea alta con agarre',p:['De lado a la polea, toma el agarre con ambas manos y abre las piernas más que los hombros.','Jala en diagonal, de arriba hacia la cadera contraria, girando el torso.','Regresa controlado sin que el cable te jale.'],x:'Jalar solo con los brazos sin girar el torso.'},
  'aperturas-inclinadas-con-mancuernas':{e:'Mancuernas y banca inclinada a 30 grados',p:['Recárgate en la banca con las mancuernas arriba del pecho y los codos un poco doblados.','Abre los brazos en arco hasta sentir el estiramiento del pecho.','Cierra como abrazando, sin estirar ni doblar más los codos.'],x:'Bajar demasiado o doblar los codos: se vuelve un press.'},
  'remo-al-menton-agarre-ancho':{e:'Mancuernas',p:['De pie con las mancuernas al frente de los muslos y las manos más abiertas que los hombros.','Sube las mancuernas llevando los codos hacia afuera, hasta la altura del pecho.','Baja lento sin encoger los hombros.'],x:'Subir las manos más arriba del pecho o juntar los agarres: lastima el hombro.'},
  'curl-femoral-en-polea-con-tobillera':{e:'Polea baja con tobillera',p:['Colócate la tobillera, ponte de frente a la polea y sujétate de la estructura.','Dobla la rodilla llevando el talón hacia el glúteo sin mover el muslo.','Baja lento hasta estirar la pierna.'],x:'Mover la cadera o adelantar el muslo para ayudarte.'},
  'pull-through-en-polea':{e:'Polea baja con cuerda',p:['De espaldas a la polea, toma la cuerda entre las piernas y da dos pasos al frente.','Lleva la cadera atrás con la espalda recta hasta sentir el estiramiento del femoral.','Empuja la cadera al frente apretando los glúteos hasta quedar de pie.'],x:'Doblar mucho las rodillas o jalar con los brazos.'},
  'abduccion-de-cadera-en-polea':{e:'Polea baja con tobillera',p:['De lado a la polea, con la tobillera en la pierna de afuera, sujétate de la estructura.','Lleva la pierna hacia afuera con la rodilla estirada y el torso derecho.','Regresa lento sin que la pierna cruce frente a la otra.'],x:'Inclinar el torso hacia el lado contrario para subir más la pierna.'},
  'crunch-en-polea':{e:'Polea alta con cuerda',p:['Arrodíllate de frente a la polea y sujeta la cuerda a los lados de la cabeza.','Enrolla el torso llevando los codos hacia los muslos con la fuerza del abdomen.','Regresa lento sin soltar la tensión.'],x:'Sentarte sobre los talones y jalar con los brazos o la cadera.'},
  'cruce-de-poleas-de-abajo-hacia-arriba':{e:'Dos poleas bajas',p:['Párate entre las dos poleas con un agarre en cada mano y un pie un poco adelante.','Sube las manos en arco hasta juntarlas frente al pecho, con los codos un poco doblados.','Baja lento hasta sentir el estiramiento del pecho.'],x:'Doblar los codos y jalar con los bíceps.'},
  'jalon-unilateral-en-polea':{e:'Polea alta con agarre de una mano',p:['Arrodíllate de lado a la polea, una rodilla en el piso, y toma el agarre con el brazo estirado.','Jala llevando el codo hacia la cintura y abajo.','Regresa lento hasta estirar el brazo y sentir el dorsal.'],x:'Girar el torso o jalar con el bíceps en lugar de llevar el codo abajo.'},
  'elevacion-frontal-en-polea':{e:'Polea baja con barra corta',p:['De espaldas o de lado a la polea, toma la barra con los brazos estirados frente a los muslos.','Sube la barra al frente hasta la altura de los hombros con los codos casi estirados.','Baja lento sin balancear el cuerpo.'],x:'Subir más arriba de los hombros o usar el impulso del cuerpo.'},
  'curl-martillo-en-polea-con-cuerda':{e:'Polea baja con cuerda',p:['De frente a la polea, toma la cuerda con las palmas mirándose entre sí.','Sube la cuerda hacia los hombros con los codos pegados al cuerpo.','Baja lento hasta estirar los brazos.'],x:'Adelantar los codos o inclinarte hacia atrás.'},
  'caminata-inclinada':{e:'Caminadora con inclinación',p:['Empieza caminando plano 2 o 3 minutos y sube la inclinación poco a poco.','Camina erguido con pasos firmes, apoyando todo el pie y moviendo los brazos.','Mantén la inclinación y el ritmo de tu plan; baja la inclinación los últimos 2 minutos.'],x:'Sostenerte del tablero o del pasamanos: le quita el trabajo a tus piernas.'},
  // Fotos de octubre 2026: banda, TRX, disco, mancuernas, banco y cardio
  'sentadilla-con-banda-en-rodillas':{e:'Minibanda arriba de las rodillas',p:['Coloca la banda justo arriba de las rodillas, pies al ancho de hombros.','Baja con el pecho arriba empujando las rodillas hacia afuera contra la banda.','Sube sin dejar que las rodillas se cierren.'],x:'Dejar que la banda junte las rodillas al bajar o al subir.'},
  'patada-de-gluteo-con-banda':{e:'Banda larga y tapete',p:['En cuatro apoyos, pasa la banda por la planta de un pie y sujeta los extremos bajo las manos.','Empuja el talón hacia atrás y arriba hasta que el muslo quede en línea con el torso.','Regresa lento sin apoyar la rodilla.'],x:'Arquear la espalda baja para subir más la pierna.'},
  'almeja-con-banda':{e:'Minibanda y tapete',p:['Acuéstate de lado con las rodillas dobladas a 45° y la banda arriba de las rodillas.','Con los pies juntos, abre la rodilla de arriba contra la banda.','Cierra lento sin que la cadera se vaya hacia atrás.'],x:'Girar la cadera hacia atrás para abrir más la rodilla.'},
  'extension-de-rodilla-con-banda':{e:'Banco y banda larga',p:['Siéntate en la orilla del banco y amarra la banda del tobillo a la pata del banco que queda debajo de esa rodilla.','Estira la rodilla hasta dejar la pierna recta, con la punta del pie hacia arriba.','Sostén un segundo apretando el muslo y baja lento.'],x:'Patear rápido y dejar que la banda regrese la pierna de golpe.'},
  'flexion-plantar-con-banda':{e:'Banda larga y tapete',p:['Siéntate con una pierna estirada y pasa la banda por la punta del pie.','Sujeta los extremos con las manos y empuja la punta del pie hacia adelante contra la banda.','Regresa lento hasta que los dedos apunten arriba.'],x:'Doblar la rodilla o mover solo los dedos en lugar del tobillo.'},
  'lagartijas-con-banda':{e:'Banda larga',p:['Pasa la banda por la espalda alta y sujeta cada extremo bajo las manos.','Colócate en plancha con el cuerpo en línea y baja con los codos a 45°.','Empuja hasta estirar los brazos y aprieta el pecho arriba.'],x:'Dejar caer la cadera o subir solo con los hombros.'},
  'press-de-pecho-con-banda':{e:'Banda larga',p:['De pie con un pie adelante, pasa la banda por la espalda alta y sujeta un extremo en cada mano.','Empuja al frente a la altura del pecho hasta estirar los brazos.','Junta las manos al centro y regresa lento.'],x:'Encoger los hombros o arquear la espalda al empujar.'},
  'aperturas-con-banda':{e:'Banda larga anclada atrás a la altura del pecho',p:['De espaldas al ancla, sujeta un extremo en cada mano con los brazos abiertos.','Con los codos un poco flexionados, junta las manos al frente como en un abrazo.','Aprieta el pecho un segundo y abre lento.'],x:'Doblar mucho los codos y convertirlo en un press.'},
  'jalon-con-banda':{e:'Banda larga anclada arriba',p:['Arrodíllate frente al ancla con el torso erguido y una mano en cada extremo.','Jala los codos hacia la cadera hasta que las manos lleguen a los hombros.','Sube los brazos lento sin soltar la tensión.'],x:'Jalar con los brazos echando el cuerpo hacia atrás.'},
  'remo-sentado-con-banda':{e:'Banda larga y tapete',p:['Siéntate con las piernas estiradas y pasa la banda por la planta de los pies.','Jala la banda hacia el abdomen llevando los codos atrás, con el pecho abierto.','Junta las escápulas un segundo y estira los brazos lento.'],x:'Encorvar la espalda o mecer el torso para jalar.'},
  'face-pull-con-banda':{e:'Banda larga anclada a la altura de los ojos',p:['De frente al ancla, sujeta la banda con los brazos estirados.','Jala hacia la cara separando las manos, con los codos altos.','Termina con las manos junto a las orejas y regresa lento.'],x:'Bajar los codos y convertirlo en un remo.'},
  'elevacion-lateral-con-banda':{e:'Banda larga bajo los pies',p:['Pisa la banda al centro y sujeta un extremo en cada mano a los costados.','Sube los brazos a los lados hasta la altura del hombro, codos un poco flexionados.','Baja en 2 o 3 segundos.'],x:'Encoger los hombros hacia las orejas al subir.'},
  'rotacion-interna-con-banda':{e:'Banda anclada a un costado a la altura del codo',p:['De lado al ancla, dobla el codo a 90° y pégalo al costado.','Lleva la mano hacia el abdomen girando solo el antebrazo.','Regresa lento hasta el inicio sin despegar el codo.'],x:'Separar el codo del cuerpo para ayudarte.'},
  'curl-con-banda':{e:'Banda larga bajo los pies',p:['Pisa la banda y sujeta los extremos con las palmas hacia el frente.','Sube las manos hacia los hombros con los codos pegados al cuerpo.','Baja lento hasta estirar los brazos.'],x:'Adelantar los codos o mecer el cuerpo.'},
  'press-pallof-con-banda':{e:'Banda anclada a un costado a la altura del pecho',p:['De lado al ancla, sujeta la banda con ambas manos al centro del pecho.','Empuja al frente hasta estirar los brazos sin dejar que el tronco gire.','Sostén un segundo y regresa las manos al pecho.'],x:'Dejar que la banda te gire el tronco hacia el ancla.'},
  'lenador-con-banda':{e:'Banda anclada alta a un costado',p:['De lado al ancla, sujeta la banda con ambas manos arriba del hombro.','Baja en diagonal hacia la cadera contraria girando el tronco y pivoteando el pie de atrás.','Regresa lento por el mismo camino.'],x:'Mover solo los brazos sin girar el tronco.'},
  'fallout-en-trx':{e:'TRX',p:['De pie de espaldas al ancla, sujeta las asas con los brazos estirados al frente.','Inclínate hacia adelante subiendo los brazos sobre la cabeza, con el cuerpo en línea.','Regresa jalando con el abdomen hasta quedar de pie.'],x:'Dejar caer la cadera y arquear la espalda baja.'},
  'rodillas-al-pecho-en-trx':{e:'TRX',p:['Mete los pies en las asas y colócate en plancha alta con las manos bajo los hombros.','Lleva las rodillas al pecho redondeando un poco la espalda.','Estira las piernas lento hasta volver a la plancha.'],x:'Subir la cadera muy alta o dejarla caer al estirar.'},
  'plancha-lateral-en-trx':{e:'TRX',p:['Mete ambos pies en las asas, uno sobre otro, y apoya un antebrazo bajo el hombro.','Sube la cadera hasta formar una línea de la cabeza a los pies.','Sostén el tiempo indicado y cambia de lado.'],x:'Dejar caer la cadera hacia el piso.'},
  'plancha-en-trx':{e:'TRX',p:['Mete los pies en las asas y apoya los antebrazos con los codos bajo los hombros.','Forma una línea de la cabeza a los talones apretando abdomen y glúteos.','Sostén el tiempo indicado respirando con calma.'],x:'Subir la cadera o hundir la espalda baja.'},
  'extension-de-triceps-en-trx':{e:'TRX',p:['De espaldas al ancla, sujeta las asas con los brazos estirados al frente e inclínate hacia adelante.','Dobla solo los codos hasta llevar las manos cerca de la frente.','Empuja estirando los codos hasta volver al inicio.'],x:'Mover los hombros o dejar caer la cadera.'},
  'curl-en-trx':{e:'TRX',p:['De frente al ancla, sujeta las asas con las palmas hacia arriba e inclínate hacia atrás.','Con los codos a la altura del hombro, dóblalos llevando las manos hacia la frente.','Estira los brazos lento sin dejar caer los codos.'],x:'Jalar con la espalda o bajar los codos al subir.'},
  'aperturas-posteriores-en-trx-t':{e:'TRX',p:['De frente al ancla, sujeta las asas con los brazos estirados e inclínate hacia atrás.','Abre los brazos a los lados en forma de T juntando las escápulas.','Regresa lento con los brazos estirados.'],x:'Doblar los codos y convertirlo en un remo.'},
  'aperturas-en-trx':{e:'TRX',p:['De espaldas al ancla, sujeta las asas con los brazos al frente e inclínate hacia adelante.','Abre los brazos a los lados con los codos un poco flexionados.','Júntalos al frente como en un abrazo apretando el pecho.'],x:'Abrir de más y dejar que los hombros carguen el peso.'},
  'sentadilla-a-una-pierna-asistida-en-trx':{e:'TRX',p:['De frente al ancla, sujeta las asas y levanta una pierna al frente.','Baja lento sobre la otra pierna llevando la cadera atrás, con el pecho arriba.','Sube empujando con todo el pie; usa el TRX solo para equilibrarte.'],x:'Jalar con los brazos en lugar de subir con la pierna.'},
  'curl-femoral-en-trx':{e:'TRX',p:['Acuéstate boca arriba con los talones en las asas y los brazos en el piso.','Sube la cadera y dobla las rodillas llevando los talones hacia los glúteos.','Estira las piernas lento sin bajar la cadera.'],x:'Dejar caer la cadera al doblar las rodillas.'},
  'lagartijas-en-trx':{e:'TRX',p:['De espaldas al ancla, sujeta las asas y colócate en plancha inclinada.','Baja el pecho entre las asas con los codos a 45°.','Empuja hasta estirar los brazos con el abdomen firme.'],x:'Dejar que las asas se abran o que la cadera se hunda.'},
  'rotacion-externa-en-polea':{e:'Polea a la altura del codo con agarre de una mano',p:['De lado a la polea, pon una toalla enrollada entre el codo y el costado y dóblalo a 90°.','Gira el antebrazo hacia afuera alejando la mano del abdomen.','Regresa lento sin despegar el codo de la toalla.'],x:'Separar el codo del cuerpo o girar el torso para ayudarte.'},
  'escaladora-stair-climber':{e:'Escaladora (stair climber)',p:['Sube a la máquina y empieza a una velocidad cómoda, con el torso erguido.','Apoya todo el pie en cada escalón y empuja con el talón para subir.','Usa los barandales solo para equilibrarte y sube el ritmo poco a poco.'],x:'Colgarte de los barandales e inclinarte hacia adelante.'},
  'pantorrilla-unilateral-en-escalon':{e:'Escalón o step',p:['Párate con la punta de un pie en la orilla del escalón y apoya una mano en la pared.','Baja el talón lento por debajo del escalón hasta sentir el estiramiento.','Sube lo más alto que puedas sobre la punta y sostén un segundo.'],x:'Rebotar abajo o doblar la rodilla para impulsarte.'},
  'press-banca-agarre-cerrado':{e:'Barra y banca plana',p:['Acuéstate con los ojos bajo la barra y tómala con las manos al ancho de hombros.','Baja la barra a la parte baja del pecho con los codos pegados a las costillas.','Empuja hasta estirar los brazos sin abrir los codos.'],x:'Juntar demasiado las manos y forzar las muñecas.'},
  'elevacion-frontal-con-disco':{e:'Un disco',p:['De pie, sujeta el disco por los lados como un volante, con los brazos casi estirados.','Súbelo al frente hasta la altura de los hombros.','Baja en 2 o 3 segundos sin balancear el torso.'],x:'Echar la espalda hacia atrás para subir el disco.'},
  'aguante-frontal-con-disco':{e:'Un disco',p:['De pie, sujeta el disco por los lados con los brazos estirados al frente.','Súbelo a la altura del pecho y aprieta el abdomen.','Sostén el tiempo indicado sin arquear la espalda.'],x:'Dejar caer los brazos o echar la cadera hacia adelante.'},
  'hiperextension-45':{e:'Banco de hiperextensión a 45°',p:['Ajusta el soporte para que la cadera quede libre y engancha los tobillos bajo los rodillos.','Baja el torso con la espalda recta hasta sentir el estiramiento en los femorales.','Sube apretando los glúteos hasta quedar en línea recta de la cabeza a los talones.'],x:'Subir de más y arquear la espalda baja.'},
  'press-inclinado-con-barra':{e:'Barra y banca inclinada a 30°',p:['Recárgate en la banca inclinada con los pies firmes y toma la barra un poco más abierta que los hombros.','Baja la barra controlada a la parte alta del pecho con los codos a 45°.','Empuja hacia arriba sin despegar la espalda de la banca.'],x:'Inclinar demasiado la banca y convertirlo en un press de hombro.'},
  'press-de-pecho-con-disco-squeeze-press':{e:'Un disco',p:['De pie, aprieta el disco entre las palmas a la altura del pecho.','Empújalo al frente hasta casi estirar los brazos sin dejar de apretar.','Regrésalo al pecho lento, manteniendo la presión.'],x:'Aflojar las manos: sin la presión el pecho deja de trabajar.'},
  'curl-isometrico-a-90':{e:'Mancuernas',p:['De pie, con los codos pegados al cuerpo y las palmas hacia arriba.','Sube las mancuernas hasta que los codos queden a 90°.','Sostén el tiempo indicado sin balancear el cuerpo.'],x:'Despegar los codos del cuerpo o echar el torso hacia atrás.'},
  'aguante-lateral-isometrico-con-mancuernas':{e:'Mancuernas',p:['De pie, con una mancuerna en cada mano a los costados.','Sube los brazos a los lados hasta la altura del hombro, codos un poco flexionados.','Sostén el tiempo indicado con los hombros relajados y abajo.'],x:'Encoger los hombros hacia las orejas.'},
  'press-en-el-suelo-con-mancuernas':{e:'Mancuernas (en el piso)',p:['Acuéstate en el piso con las rodillas dobladas y una mancuerna en cada mano.','Baja hasta que los codos toquen el piso, a 45° del cuerpo, y pausa un segundo.','Empuja hacia arriba hasta estirar los brazos, apretando el pecho.'],x:'Rebotar los codos en el piso.'},
  'curl-femoral-con-banda':{e:'Banda larga, un ancla baja y tapete',p:['Acuéstate boca abajo con la frente sobre los antebrazos y la banda del tobillo a un ancla baja detrás de los pies.','Lleva el talón hacia el glúteo doblando la rodilla, con la cadera pegada al piso.','Baja lento hasta estirar la pierna sin soltar la tensión.'],x:'Despegar la cadera del piso para subir el talón.'},
  'puente-de-gluteo-con-banda':{e:'Minibanda arriba de las rodillas y tapete',p:['Acuéstate boca arriba con las rodillas dobladas, los pies al ancho de cadera y la banda arriba de las rodillas.','Empuja las rodillas hacia afuera contra la banda y sube la cadera apretando los glúteos.','Sostén un segundo arriba en línea de hombros a rodillas y baja controlado.'],x:'Dejar que las rodillas se cierren o arquear la espalda baja.'},
  'extension-de-triceps-con-banda':{e:'Banda larga anclada arriba',p:['De frente al ancla, sujeta la banda con los codos pegados a las costillas.','Empuja hacia abajo hasta estirar por completo los brazos.','Regresa lento hasta que los antebrazos queden paralelos al piso, sin mover los codos.'],x:'Separar los codos del cuerpo o inclinarte para empujar con el torso.'},
};
// ── Videos en bucle del estilo nuevo (img/ejercicios/<nombre>.webm y .mp4, 4:5, sin audio).
//    Solo se piden los que están en esta lista; los demás ejercicios usan su imagen fija.
const EJ_VIDEOS = new Set(['sentadilla-goblet','peso-muerto-rumano-con-mancuernas','sentadilla-libre']);
function videoEjHTML(ej){
  const n=slugEj(ej&&ej.nm); if(!EJ_VIDEOS.has(n)) return '';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return '';
  // Va encima de la imagen fija: aparece al empezar a reproducirse y, si falla, se quita y queda la imagen.
  return `<video class="en-vid" muted loop playsinline autoplay preload="auto" aria-hidden="true" disablepictureinpicture onplaying="this.classList.add('on')">
    <source src="${IMG_BASE}ejercicios/${n}.webm" type="video/webm">
    <source src="${IMG_BASE}ejercicios/${n}.mp4" type="video/mp4" onerror="this.parentNode.remove()"></video>`;
}
const EN_DIAS_CORTO=['LUN','MAR','MIÉ','JUE','VIE','SÁB','DOM'];
const EN_DIAS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const EN_MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];

// ── Técnica "Así sí / Así no": video de la técnica correcta (líneas verdes) y del error común (líneas rojas) ──
// Archivos en img/ejercicios/tecnica/<slug>-si|no.(webm|mp4|jpg). Los ejercicios sin entrada aquí siguen con imagen, pasos y error.
const EJ_TECNICA={
  'peso-muerto-convencional':{
    si:['Pies al ancho de la cadera y la barra sobre la mitad del pie.','Espalda recta de la cabeza a la cadera durante todo el movimiento.','La barra sube en línea recta, pegada a las piernas.','Cadera y hombros suben al mismo tiempo; termina de pie, cadera extendida.'],
    no:['Espalda redonda: toda la carga se va a la zona lumbar.','La cadera sube antes que los hombros y el pecho se queda abajo.','La barra se aleja de las piernas.']},
};
function tecnicaDe(ej){ const kb=kbBuscar(ej&&ej.nm); const s=[slugEj(ej&&ej.nm), kb&&slugEj(kb.nm)].find(x=>x&&EJ_TECNICA[x]); return s?{slug:s,...EJ_TECNICA[s]}:null; }
function tecnicaVideo(slug,v){
  const b=IMG_BASE+'ejercicios/tecnica/'+slug+'-'+v, quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  return `<video muted loop playsinline ${quieto?'controls':'autoplay'} preload="auto" poster="${b}.jpg" disablepictureinpicture aria-label="${v==='si'?'Técnica correcta':'Error común'}"><source src="${b}.webm" type="video/webm"><source src="${b}.mp4" type="video/mp4"></video>`;
}
function tecnicaHTML(t){
  const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
  return `<div class="tec" data-v="si" data-slug="${t.slug}">
    <div class="tec-seg" role="tablist" aria-label="Técnica">
      <button type="button" class="si" role="tab" aria-selected="true" onclick="tecnicaVer(this,'si')"><span class="m" aria-hidden="true">✓</span>Así sí</button>
      <button type="button" class="no" role="tab" aria-selected="false" onclick="tecnicaVer(this,'no')"><span class="m" aria-hidden="true">✕</span>Así no</button>
    </div>
    <div class="tec-vid">${tecnicaVideo(t.slug,'si')}<span class="tec-tag">Técnica correcta</span></div>
    <ul class="tec-l si">${li(t.si)}</ul><ul class="tec-l no">${li(t.no)}</ul></div>`;
}
function tecnicaVer(btn,v){
  const t=btn.closest('.tec'); if(!t||t.dataset.v===v) return;
  t.dataset.v=v;
  t.querySelectorAll('.tec-seg button').forEach(b=>b.setAttribute('aria-selected',String(b.classList.contains(v))));
  const box=t.querySelector('.tec-vid'), old=box.querySelector('video'); if(old) old.pause();
  box.innerHTML=tecnicaVideo(t.dataset.slug,v)+`<span class="tec-tag">${v==='si'?'Técnica correcta':'Error común'}</span>`;
}

function enEspecial(e){ return esEjCardio(e)||esEjRondas(e)||esEjMovilidad(e)||esEjIsometrico(e); }
function enListaY(a){ return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1]; }
function enKg(kg){ return kgToDisplay(kg)+' '+unidadPeso; }

// ── Ficha del ejercicio: músculos (el primero es el principal), equipo, pasos y error común ──
function fichaEj(ej){
  const kb=kbBuscar(ej.nm);
  const ms=String(ej.ms||(kb&&kb.ms)||'').split(/\s*[·,\/]\s*|\s+y\s+/).map(x=>sc(x.trim())).filter(Boolean);
  const d=EJ_PASOS[slugEj(ej.nm)]||(kb&&EJ_PASOS[slugEj(kb.nm)])||null;
  return {ms:[...new Set(ms)], eq:(d&&d.e)||(kb&&KB_ZONAS[kb.z])||'', pasos:d?d.p:null, evita:d?d.x:null};
}

// ── Registros anteriores de un ejercicio y peso sugerido para hoy ──
function histEj(s,nm){
  const out=[];
  comoArray(s.logs&&s.logs.sesiones).forEach(x=>comoArray(x&&x.detalle).forEach(d=>{ if(d&&d.n===nm&&!d.alt) out.push(d); }));
  return out;
}
// Si completó todas las series la última vez sube un escalón; si no, repite el peso.
// Sin historial: % de su 1RM estimado si el plan lo pide, o el peso escrito en el plan.
function cargaSugerida(s,ej){
  const c=cargaSugeridaBase(s,ej);
  return c?cargaPorSerie(s,ej,c):c;
}
function cargaSugeridaBase(s,ej){
  if(esEjCardio(ej)||esEjRondas(ej)||esEjMovilidad(ej)) return null;
  // Los registros de una sesión ajustada (descarga o "llego cansado") no cuentan para subir el peso
  const hs=histEjSes(s,ej.nm).filter(x=>+x.d.kg>0), base=hs.filter(x=>!x.d.aj);
  const u=(base.length?base:hs).pop();
  if(u){
    const kg=+u.d.kg, compl=(+u.d.s||0)>=(+u.d.p||1);
    if(!compl||esEjIsometrico(ej)) return {kg, ult:kg, sube:0, sr:u.d.sr};
    const x=progSiguiente(s,ej,u);   // regla de progresión del entrenador (js/40-autorregulacion.js)
    return {kg:x.kg, ult:kg, sube:Math.round((x.kg-kg)*10)/10, sr:u.d.sr, nota:x.nota||''};
  }
  if(esEjIsometrico(ej)) return null;
  const pct=pct1RM(ej.peso), rm=s.logs&&s.logs.rm&&s.logs.rm[prKey(ej.nm)];
  if(pct&&rm) return {kg:pqRedondear(rm*pctPorReps(repsObjetivo(ej.reps),ej.rir!=null?+ej.rir:2)), ult:null, sube:null};
  const fijo=pqParseKg(ej.peso);
  return fijo?{kg:fijo, ult:null, sube:null}:null;
}
// Pirámides y escaleras (reps distintas por serie, ej. 12-10-8-6): cada serie lleva el peso que corresponde
// a SUS repeticiones. Se estima el 1RM (Epley) con las series registradas, el 1RM guardado o el peso sugerido,
// se le aplica la progresión de hoy y se toma el % de cada serie (mismo pctPorReps que el resto de la app).
function cargaPorSerie(s,ej,c){
  if(esEjIsometrico(ej)||!(c.kg>0)) return c;
  const n=parseInt(ej.series)||0; if(n<2) return c;
  const reps=Array.from({length:n},(_,j)=>parseInt(repsDeSerie(ej,j))||0);
  if(!reps.every(r=>r>0) || new Set(reps).size<2) return c;
  const rir=ej.rir!=null?+ej.rir:2, epley=(kg,r)=>kg*(1+r/30);
  let rm=0;
  comoArray(c.sr).forEach(x=>{ const kg=+x[0], r=+x[1]; if(kg>0&&r>0&&r<=15) rm=Math.max(rm,epley(kg,r)); });
  if(rm>0 && c.ult>0 && c.kg>c.ult) rm*=c.kg/c.ult;          // la progresión de hoy sube toda la pirámide
  if(!rm){ const g=s.logs&&s.logs.rm&&+s.logs.rm[prKey(ej.nm)]; if(g>0) rm=g; }
  if(!rm) rm=c.kg/pctPorReps(Math.min(...reps),rir);       // peso escrito en el plan = la serie más pesada
  // Redondeo a lo que se puede cargar: 5 lb si el socio usa libras, discos de 2.5 kg si usa kilos
  const red=kg=>unidadPeso==='lb'?Math.round(kg*KG_A_LB/5)*5/KG_A_LB:pqRedondear(kg);
  const series=reps.map(r=>red(rm*pctPorReps(r,rir)));
  return Object.assign({},c,{series, kg:Math.max(...series), kgMin:Math.min(...series)});
}
// "150-173 lb" cuando la carga cambia por serie; "173 lb" cuando es la misma
function enKgCarga(c){ return c&&c.series&&c.kgMin<c.kg ? kgToDisplay(c.kgMin)+'-'+enKg(c.kg) : enKg(c.kg); }

// ═════════════ RUTINA ═════════════
let rutDia=null;
function renderRutinaTab(){
  const s=activeSocio; if(!s) return;
  etiquetarCargaSemana(s.rutina,s);
  normalizarEmomRutina(s.rutina);
  actualizarHoy();
  const cont=document.getElementById('dsec-rutina');
  const fechas=fechasSemana(), sem=sesionesSemana(s);
  if(!DIAS_ORDER.includes(rutDia)) rutDia=HOY_KEY;
  const b=pqBloque(s), semA=Math.max(1,Math.min(pqSemanaActual(s),b.semanas));
  const pend=s.status==='pendiente'
    ? `<div class="pend-banner">${ico('clock')}<div>Tu plan está pendiente de revisión por tu entrenador. Puedes consultarlo, pero podría tener ajustes.</div></div>` : '';
  const weeks=Array.from({length:b.semanas},(_,i)=>`<i class="${i<semA-1?'done':i===semA-1?'now':''}"></i>`).join('');
  const strip=DIAS_ORDER.map((k,i)=>{
    const d=s.rutina[k], hoy=k===HOY_KEY, fuera=!sem[i]&&movidaDe(s,k), dentro=movidasA(s,k).some(x=>!sem[DIAS_ORDER.indexOf(x)]);
    const rest=(!d||!d.ejercicios||!d.ejercicios.length)&&!dentro;
    const est=sem[i]?', entrenado':fuera?', movida al '+movTxtDia(fuera):rest?', descanso':dentro?', sesión movida a este día':'';
    return `<button type="button" class="en-dia${sem[i]?' done':''}${rest&&!sem[i]?' rest':''}${fuera?' movida':''}${hoy?' hoy':''}" aria-pressed="${k===rutDia}" onclick="rutElegir('${k}')" aria-label="${EN_DIAS[i]} ${fechas[i]}${est}${hoy?', hoy':''}">
      <small>${EN_DIAS_CORTO[i]}</small><b class="num">${fechas[i]}</b><span class="en-st">${sem[i]?ico('check'):fuera?ico('arrow'):rest?'':'<span class="en-dot"></span>'}</span></button>`;
  }).join('');
  cont.classList.add('pe');
  cont.innerHTML=`
    <div class="app-h pe-h"><div class="app-h-l">${logoMiniHTML()}<div class="app-t">Mi plan</div></div><span class="pe-goal" title="${s.dias} días por semana">${ico('target')}${esc(sc(s.objetivo||'Entrenar'))}</span></div>
    ${pend}
    ${casaChipSocio(s)}
    ${typeof retoCalHTML==='function'?retoCalHTML(s,strip,b,semA):`<div class="en-strip" role="group" aria-label="Días de esta semana">${strip}</div>`}
    <div id="en-dia">${rutDiaHTML(s)}</div>`;
}
// "Pierna B · Día ligero" → nombre y etiqueta por separado (la etiqueta la pone js/51-carga-dia)
function peTipo(tipo){ const t=sc(String(tipo||'')), m=t.split(/\s+·\s+/); return {nm:m[0]||t, tag:m.slice(1).join(' · ')}; }
// Dosis corta para tarjetas: "4 × 15 reps" → "4×15"
function peDosis(e,s){ return limpiarReps(rxTexto(e,s).sr).replace(/\s*[—–].*$/,'').replace(/\s*reps?\b/gi,'').replace(/\s*×\s*/g,'×').trim(); }
// La figura de portada: el primer ejercicio de verdad (no calentamiento ni bloque especial)
function peFigura(ejs){ return ejs.find(e=>!enEspecial(e))||ejs[0]; }
function rutElegir(k){
  rutDia=k; const s=activeSocio; if(!s) return;
  document.querySelectorAll('#dsec-rutina .en-dia').forEach((b,i)=>b.setAttribute('aria-pressed',DIAS_ORDER[i]===k));
  document.getElementById('en-dia').innerHTML=rutDiaHTML(s);
}
function rutDiaHTML(s){
  const k=rutDia, d=s.rutina[k], sem=sesionesSemana(s);
  // Sesiones de otros días que el socio movió a este día (y que aún no hace)
  const movidas=movidasA(s,k).filter(src=>!sem[DIAS_ORDER.indexOf(src)]).map(src=>rutCardHTML(s,src,k));
  const propia=d&&d.ejercicios&&d.ejercicios.length;
  if(!propia){
    return movidas.join('')||`<article class="pe-hoy pe-rest"><div class="pe-hoy-in"><span class="pe-est">${ico('moon')}${k===HOY_KEY?'Hoy':esc(sc(EN_DIAS[DIAS_ORDER.indexOf(k)]))}</span><h3 class="pe-t">Descanso</h3><p class="pe-tag">Recupera para mañana</p><p class="pe-rest-tx">Camina 20 a 30 min, estira y duerme 7 u 8 horas.</p></div></article>`;
  }
  return movidas.join('')+rutCardHTML(s,k,k);
}
// "Hoy toca" sin fotos (ya están en el detalle del día): cuántas series lleva cada músculo y, al tocarlo, sus ejercicios.
// Las partes de un mismo músculo van juntas; el de más series va primero y abierto.
const PE_JUNTO={'deltoides-lateral':'deltoides','deltoides-posterior':'deltoides','gluteo-medio':'gluteo',braquial:'biceps'};
function peMusculos(s,k,ejs){
  const G={};
  ejs.forEach((e,j)=>{
    const ms=sc(String(e.ms||'').split(/[·,\/]/)[0].trim())||'Otros', g=grupoImg(ms), id=PE_JUNTO[g]||g||ms;
    const x=G[id]||(G[id]={nm:g?grupoNom(id):ms,n:0,l:[]});
    x.n+=parseInt(e.series)||0; x.l.push([e,j]);
  });
  const L=Object.values(G).sort((a,b)=>b.n-a.n), max=Math.max(1,L[0].n);
  return `<div class="pe-foco">${L.map((x,i)=>`<details name="pe-foco-${k}"${i?'':' open'}><summary><b>${esc(x.nm)}</b><span class="pe-foco-b" aria-hidden="true"><i style="width:${Math.round(x.n/max*100)}%"></i></span><span class="pe-foco-n"><b class="num">${x.n}</b> ${x.n===1?'serie':'series'}</span>${ico('chev')}</summary>
    <ul>${x.l.map(([e,j])=>{ const c=cargaSugerida(s,e);
      return `<li><button type="button" onclick="verComoDia('${k}',${j})" aria-label="${esc(e.nm)}, ${esc(peDosis(e,s))}: ver cómo se hace"><span>${esc(e.nm)}</span><span class="num">${esc(peDosis(e,s))}${c?`<small>${enKgCarga(c)}</small>`:''}</span></button></li>`; }).join('')}</ul></details>`).join('')}</div>`;
}
// Tarjeta de la sesión del día rk del plan, mostrada en el día vk de la semana (vk≠rk cuando se movió)
function rutCardHTML(s,rk,vk){
  const k=rk, i=DIAS_ORDER.indexOf(rk), vi=DIAS_ORDER.indexOf(vk), d=s.rutina[rk], sem=sesionesSemana(s), fechas=fechasSemana();
  const hoyI=DIAS_ORDER.indexOf(HOY_KEY), esHoy=vk===HOY_KEY, hecho=sem[i], movida=rk!==vk, fuera=!hecho&&!movida&&movidaDe(s,rk);
  const ejs=d.ejercicios;
  const grupos=[...new Set(ejs.map(e=>sc(String(e.ms||'').split(/[·,]/)[0].trim())).filter(Boolean))].slice(0,3);
  const enCurso=esHoy&&sesionTemp&&sesionTemp.diaKey===k&&Object.keys(sesionTemp.ej||{}).length;
  const T=peTipo(d.tipo), fig=peFigura(ejs);
  const icoBtn=(ic,lab,fn)=>`<button type="button" class="pe-ib" onclick="${fn}" aria-label="${lab}" title="${lab}">${ico(ic)}</button>`;
  let cta;
  if(fuera) cta=`<button type="button" class="pe-go soft" onclick="movDeshacer('${k}')">${ico('arrow')}Regresarla a su día</button>`;
  else if(esHoy) cta=`<button type="button" class="pe-go" onclick="iniciarSesion('${k}')">${ico('play')}${enCurso?'Continuar':hecho?'Registrar otra':'Empezar'}</button>${!hecho&&!movida&&!enCurso?icoBtn('calendar','Hoy no puedo, moverla',`moverSesion('${k}')`):''}`;
  else cta=`${!hecho?`<button type="button" class="pe-go" onclick="moverSesion('${k}','${HOY_KEY}')">${ico('play')}Hacerla hoy</button>`:`<button type="button" class="pe-go soft" onclick="openDay('${k}')">${ico('check')}Ver lo que hiciste</button>`}${!hecho&&!movida?icoBtn('calendar','Mover a otro día',`moverSesion('${k}')`):movida?icoBtn('arrow','Regresarla al '+movTxtDia(k),`movDeshacer('${k}')`):''}`;
  const series=ejs.reduce((a,e)=>a+(parseInt(e.series)||0),0);
  const cuando=esHoy?'Hoy':hecho?'Hecha':movida?'Del '+movTxtDia(rk)+', movida':fuera?'Movida al '+movTxtDia(fuera):sc(EN_DIAS[vi])+' '+fechas[vi];
  const tag=T.tag||(grupos.length?enListaY(grupos.slice(0,2)):'');
  return `<article class="pe-hoy${movida?' pe-mov':''}${hecho?' pe-ok':''}">
    <span class="pe-fig" aria-hidden="true">${pic(basesEjercicio(fig),'dumbbell','fill')}</span>
    <div class="pe-hoy-in">
      <span class="pe-est">${ico(hecho?'check':esHoy?'flame':'calendar')}${esc(cuando)}</span>
      <h3 class="pe-t">${esc(T.nm)}</h3>
      ${tag?`<p class="pe-tag">${esc(tag)}</p>`:''}
      <div class="pe-n num"><div><b>~${minutosDia(d,s)}</b><small>${ico('clock')}min</small></div><div><b>${ejs.length}</b><small>${ico('dumbbell')}ejercicios</small></div>${series?`<div><b>${series}</b><small>${ico('layers')}series</small></div>`:''}</div>
      <div class="pe-cta">${cta}</div>
    </div>
  </article>
  <div class="pe-sec"><h3>${hecho?'Hiciste':esHoy?'Hoy toca':'Ejercicios'}</h3><button type="button" onclick="openDay('${k}')">Ver todo${ico('chev')}</button></div>
  ${peMusculos(s,k,ejs)}`;
}
// ═════════════ DETALLE DEL DÍA ═════════════
// Lo que la tarjeta de "Mi plan" no dice: qué músculos trabajas, qué equipo necesitas, cómo se hacen los
// métodos del día y, si ya entrenaste, lo que hiciste en cada ejercicio. Un solo botón: la sesión.
const DD_ZONA={rack:'Rack',banco:'Banco',cardio:'Cardio',corporal:'Peso corporal',disco:'Discos',funcional:'Funcional',liga:'Ligas',mancuernas:'Mancuernas',maquina:'Máquinas',polea:'Poleas',trx:'TRX'};
let ddK=null;
let ddDe={tab:'rutina',y:0};   // pestaña y altura desde donde se abrió el día: ahí regresa
function openDay(key){
  const s=activeSocio; if(!s||!s.rutina[key]) return;
  if(document.getElementById('s-dash').classList.contains('on')) ddDe={tab:tabActiva(),y:window.scrollY};
  ddK=key; activeRutinaKey=key; normalizarEmomRutina(s.rutina);
  document.getElementById('dd').innerHTML=ddHTML(s,key);
  go('s-det'); window.scrollTo(0,0);
}
function ddVolver(){ const {tab,y}=ddDe; go('s-dash'); refreshDash(); dashTab(tab); window.scrollTo(0,y); }
function ddFecha(i){ const d=inicioSemana(new Date()); d.setDate(d.getDate()+i); return d; }
function ddHTML(s,k){
  const i=DIAS_ORDER.indexOf(k), d=s.rutina[k], ejs=(d&&d.ejercicios)||[], esHoy=k===HOY_KEY;
  const f=ddFecha(i), fISO=fechaISO(f), iniS=fechaISO(ddFecha(0)), finS=fechaISO(ddFecha(6));
  const reg=(s.logs&&s.logs.sesiones||[]).filter(x=>x&&(x.diaKey?(x.diaKey===k&&x.fecha>=iniS&&x.fecha<=finS):x.fecha===fISO)).pop();
  const enCurso=esHoy&&sesionTemp&&sesionTemp.diaKey===k&&Object.keys(sesionTemp.ej||{}).length;
  const cuando=EN_DIAS[i].charAt(0).toUpperCase()+EN_DIAS[i].slice(1)+' '+f.getDate()+(esHoy?' · hoy':'');
  const top=`<div class="dd-top"><button type="button" class="en-icon-btn dd-back" onclick="ddVolver()" aria-label="${ddDe.tab==='inicio'?'Volver a Inicio':'Volver a Mi plan'}">${ico('chevl')}</button></div>`;
  if(!ejs.length) return `<div class="pe">${top}<section class="dd-hero pe-dh">${pic(basesSesion('descanso'),'moon','fill')}<div class="pe-dh-tx"><small>${esc(cuando)}</small><h1>Descanso</h1><p>Recupera para mañana</p></div></section>
    <div class="dd-body"><p class="dd-lead">Camina 20 a 30 minutos, estira y duerme 7 u 8 horas.</p></div></div>`;
  const series=ejs.reduce((a,e)=>a+(parseInt(e.series)||0),0);
  // músculos: el principal de cada ejercicio cuenta 1 y los secundarios ½
  const pesoM={};
  ejs.forEach(e=>String(e.ms||'').split(/[·,/]/).map(x=>sc(x.trim())).filter(Boolean).forEach((m,j)=>{ pesoM[m]=(pesoM[m]||0)+(j?.5:1); }));
  const musc=Object.entries(pesoM).sort((a,b)=>b[1]-a[1]).slice(0,6), mMax=musc.length?musc[0][1]:1;
  const zonas=[...new Set(ejs.map(e=>{ const kb=kbBuscar(e.nm); return kb&&DD_ZONA[kb.z]; }).filter(Boolean))];
  const mets=[...new Map(ejs.filter(e=>e.metodo&&KB_METODOS[e.metodo.id]).map(e=>[e.metodo.id,KB_METODOS[e.metodo.id]])).values()];
  const hechoDe=nm=>reg&&(reg.detalle||[]).find(x=>x.n===nm);
  const filas=ejs.map((e,j)=>{
    const r=rxTexto(e,s), c=cargaSugerida(s,e), h=hechoDe(e.nm), dp=descansoPlan(e.descanso);
    const t=x=>x<120?x+' s':Math.round(x/6)/10+' min';
    const des=dp.nada?'':dp.libre?(dp.meta?'~'+t(dp.meta)+' de descanso':'descanso libre'):t(dp.seg)+' de descanso';
    const sub=[limpiarReps(r.sr).replace(/\s*[—–]\s*/g,' '), des].filter(Boolean).join(' · ');
    const met=e.metodo&&KB_METODOS[e.metodo.id]?ddMetCorto(KB_METODOS[e.metodo.id].nm):'';
    const der=h?`<b class="num">${h.kg?enKg(h.kg):h.seg?h.seg+' s':h.fc?h.fc+' lpm':ico('check')}</b><small>${h.s||0} de ${h.p||parseInt(e.series)||0}</small>`
      : c?`<b class="num">${enKgCarga(c)}</b><small>${c.sube>0?'+'+kgToDisplay(c.sube):'sugerido'}</small>`:'';
    const g=e.grupo?String(e.grupo):'', gSig=ejs[j+1]&&ejs[j+1].grupo&&String(ejs[j+1].grupo).charAt(0)===g.charAt(0);
    const desc=dp.nada?'':dp.libre?(dp.meta?'~'+t(dp.meta):'libre'):t(dp.seg);
    return `<li class="dd-ej pe-ej${h?' hecho':''}${g&&gSig?' liga':''}"><button type="button" onclick="verComoDia('${k}',${j})" aria-label="${esc(e.nm)}, ${esc(sub)}: ver cómo se hace">
      <span class="en-th">${pic(basesEjercicioMini(e),'dumbbell','thumb')}<span class="dd-n num" aria-hidden="true">${esc(g||String(j+1))}</span></span>
      <span class="dd-ej-t"><b>${esc(e.nm)}</b><span class="pe-dz"><span class="num">${esc(peDosis(e,s))}</span>${desc?`<small>${ico('timer')}${esc(desc)}</small>`:''}</span>${met?`<em class="dd-tag">${esc(met)}</em>`:''}</span>
      <span class="en-carga">${der}</span></button></li>`;
  }).join('');
  const cta=esHoy&&!movidaDe(s,k)?`<div class="dd-cta"><button type="button" class="en-btn en-btn-p" onclick="iniciarSesion('${k}')">${ico('play')}${enCurso?'Continuar sesión':reg?'Registrar otra sesión':'Empezar sesión'}</button></div>`
    : !reg?`<div class="dd-cta"><button type="button" class="en-btn en-btn-p" onclick="moverSesion('${k}','${HOY_KEY}')" aria-describedby="dd-cta-n">${ico('play')}Hacerla hoy</button><small id="dd-cta-n" class="sr-only">Es la del ${EN_DIAS[i]}: cuenta para esta semana</small></div>`:'';
  const T=peTipo(d.tipo);
  // "Trabajas": figura con el músculo encendido (img/grupos); los demás, como texto
  const conFoto=[], sinFoto=[];
  musc.forEach(([m])=>{ const f=grupoImg(m);
    if(f&&!conFoto.some(x=>x.f===f)) conFoto.push({f,m}); else if(!f) sinFoto.push(m); });
  const trabajas=conFoto.length?`<div class="pe-mus" style="--n:${Math.min(5,conFoto.length)}">${conFoto.slice(0,5).map(x=>`<span><img src="${imgSrc('grupos/'+x.f+'.webp')}" alt="" loading="lazy" decoding="async" onerror="this.remove()"><b>${esc(x.f==='cardiovascular'?'Cardio':x.m)}</b></span>`).join('')}</div>`
    : musc.length?`<div class="dd-mus">${musc.slice(0,4).map(x=>`<span class="p">${esc(x[0])}</span>`).join('')}</div>`:'';
  return `<div class="pe">${top}
  <section class="dd-hero pe-dh">${pic(basesSesion(d.tipo),iconoTipo(d.tipo),'fill')}
    <div class="pe-dh-tx"><small>${reg?ico('check')+'Hecha · ':''}${esc(cuando)}</small><h1>${esc(T.nm)}</h1>${T.tag?`<p>${esc(T.tag)}</p>`:''}</div></section>
  <div class="pe-strip num"><div><b>~${minutosDia(d,s)}</b><small>${ico('clock')}min</small></div><div><b>${ejs.length}</b><small>${ico('dumbbell')}ejercicios</small></div><div><b>${series}</b><small>${ico('layers')}series</small></div>${reg&&reg.volumen?`<div><b>${Math.round(reg.volumen).toLocaleString('es-MX')}</b><small>kg movidos</small></div>`:''}</div>
  <div class="dd-body">
    ${trabajas?`<section class="dd-sec"><div class="dd-h"><h2>Trabajas</h2></div>${trabajas}</section>`:''}
    ${zonas.length?`<p class="dd-need">${ico('dumbbell')}<span>Necesitas <b>${esc(ddFrase(zonas).toLowerCase())}</b></span></p>`:''}
    <section class="dd-sec"><div class="dd-h"><h2>${reg&&ejs.some(e=>hechoDe(e.nm))?'Lo que hiciste':'Ejercicios'}</h2><span>Toca uno para ver cómo</span></div><ol class="dd-ejs">${filas}</ol></section>
    ${mets.length?`<section class="dd-sec"><div class="dd-h"><h2>${mets.length===1?'Método de hoy':'Métodos de hoy'}</h2></div>${mets.map(M=>`<details class="dd-met"><summary><b>${esc(ddMetCorto(M.nm))}</b><span>Cómo se hace</span>${ico('chev')}</summary><p>${esc(sinEmoji(M.como))}</p></details>`).join('')}</section>`:''}
  </div>${cta}</div>`;
}
// Nombre corto del método para la etiqueta del ejercicio: "Drop set (series descendentes)" → "Drop set"
function ddFrase(a){ const t=enListaY(a.map(x=>String(x).toLowerCase())); return t.charAt(0).toUpperCase()+t.slice(1); }
function ddMetCorto(nm){ return String(nm||'').replace(/\s*\(.*\)\s*$/,''); }
function verComoDia(k,j){ const s=activeSocio; const e=s&&s.rutina[k]&&s.rutina[k].ejercicios[j]; if(e) abrirFicha(e); }

// ═════════════ FICHA "CÓMO SE HACE" ═════════════
function abrirFicha(ej){
  const dlg=document.getElementById('en-ficha'); if(!dlg||!ej) return;
  const f=fichaEj(ej), tec=tecnicaDe(ej);
  const s=activeSocio, ent=s&&s.entrenadorId&&typeof getEntrenador==='function'?getEntrenador(s.entrenadorId):null;
  const entNm=ent&&ent.nombre?tc(ent.nombre).split(' ')[0]:'';
  const mus=f.ms.length?`<div class="en-f-mus">${f.ms.slice(0,3).map((m,i)=>`<span class="${i?'':'p'}"><i></i>${esc(m)}</span>`).join('')}</div>`:'';
  dlg.innerHTML=`<div class="en-f-in en-f-cine">
    <div class="en-f-top"><span class="en-grab" aria-hidden="true"></span><button type="button" class="en-btn-sm" onclick="cerrarFicha()">Cerrar</button></div>
    ${tec?`<div class="en-f-tec">${tecnicaHTML(tec)}${mus}</div>`:`<div class="en-f-fig">${pic(basesEjercicio(ej),'dumbbell','thumb')}${videoEjHTML(ej)}${mus}</div>`}
    <h3 id="en-f-t">${esc(ej.nm)}</h3>
    ${f.eq?`<div class="en-f-eq">${ico('dumbbell')}<span>${esc(f.eq)}</span></div>`:''}
    ${f.pasos&&!tec?`<ol class="en-pasos">${f.pasos.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`:''}
    ${f.evita&&!tec?`<p class="en-evita"><span class="x">${ico('x')}</span><span>${esc(f.evita)}</span></p>`:''}
    ${ej.tip?`<div class="en-f-coach"><span class="av" aria-hidden="true">${esc(entNm?entNm.charAt(0):'')||ico('user')}</span><p><small>${entNm?esc(entNm)+', tu entrenador':'Tu entrenador'}</small>${esc(sinEmoji(ej.tip))}</p></div>`:''}
    <div class="en-f-b"><button type="button" class="en-btn en-btn-p" onclick="cerrarFicha()">Entendido</button></div></div>`;
  dlg.setAttribute('aria-labelledby','en-f-t');
  dlg.classList.remove('cerrando');
  if(!dlg.open) dlg.showModal();
  dlg.scrollTop=0;
}
function cerrarFicha(){
  const d=document.getElementById('en-ficha'); if(!d||!d.open) return;
  d.querySelectorAll('video').forEach(v=>v.pause());
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ d.close(); return; }
  d.classList.add('cerrando');
  setTimeout(()=>{ d.close(); d.classList.remove('cerrando'); },200);
}

// ═════════════ SESIÓN EN CURSO ═════════════
let sesUI={k:null, cur:0, alts:false, borr:{}, aviso:false};
let sesReloj=null;
function iniciarSesion(k){
  const s=activeSocio; if(!s) return;
  const d=s.rutina[k]; if(!d||!d.ejercicios||!d.ejercicios.length) return;
  activeRutinaKey=k;
  normalizarEmomRutina(s.rutina);
  const nueva=!sesionTemp||sesionTemp.diaKey!==k;
  if(nueva) sesionTemp={diaKey:k, ej:{}};
  actualizarHoy();
  if(k!==HOY_KEY){ const m=movSemana(s)[k]; sesionTemp.movida={de:k, a:HOY_KEY, motivo:(m&&m.motivo)||''}; } else delete sesionTemp.movida;   // sesión de otro día hecha hoy
  if(!sesionTemp.t0) sesionTemp.t0=Date.now();
  if(!sesionTemp.aj) sesionTemp.aj=ajusteSesion(s,sesionTemp.hoy);
  // "¿Cómo llegas hoy?" una vez por sesión, si el entrenador definió qué hacer cuando llegas cansado
  if(nueva && progPreguntaHoy(s)) setTimeout(()=>preguntarComoLlegas(s,v=>{ if(!sesionTemp) return; sesionTemp.hoy=v; sesionTemp.aj=ajusteSesion(s,v); sesUI.borr={}; renderSes(); }),250);
  if(sesUI.k!==k) sesUI={k, cur:0, alts:false, borr:{}, aviso:false};
  go('s-ses');
  renderSes();
  clearInterval(sesReloj);
  sesReloj=setInterval(()=>{ const r=document.getElementById('en-reloj'); if(!r){ clearInterval(sesReloj); return; } r.textContent=enMMSS((Date.now()-(sesionTemp&&sesionTemp.t0||Date.now()))/1000); },1000);
}
function enMMSS(seg){ seg=Math.max(0,Math.floor(seg)); const h=Math.floor(seg/3600), m=Math.floor(seg%3600/60), x=seg%60; return (h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(x).padStart(2,'0'); }
function sesEjs(){ const s=activeSocio; return (s&&s.rutina[sesUI.k]&&s.rutina[sesUI.k].ejercicios)||[]; }
function sesReg(i){ if(!sesionTemp.ej[i]) sesionTemp.ej[i]={done:false,sets:[]}; return sesionTemp.ej[i]; }
function sesHechas(i){ const r=sesionTemp&&sesionTemp.ej[i]; if(!r) return 0; return (r.sets||[]).filter(x=>x&&(x.ok||x.seg>0||x.fc>0)).length || (r.done?1e9:0); }
function sesAvance(i,e){ const n=seriesHoy(e,sesionTemp&&sesionTemp.aj)||1; return Math.min(1,sesHechas(i)/n); }
// Valores en pantalla de cada serie (todavía sin marcar): peso sugerido y reps del plan
function sesBorrador(i,e,c){
  if(!sesUI.borr[i]){
    const n=seriesHoy(e,sesionTemp&&sesionTemp.aj)||3;
    sesUI.borr[i]=Array.from({length:n},(_,j)=>({kg:c?(c.series&&c.series[j]!=null?c.series[j]:c.kg):0, r:parseInt(repsDeSerie(e,j))||0}));
  }
  return sesUI.borr[i];
}
function renderSes(){
  const s=activeSocio, cont=document.getElementById('en-ses'); if(!s||!cont||!sesionTemp) return;
  const ejs=sesEjs(), i=Math.min(sesUI.cur,ejs.length-1), e0=ejs[i]; if(!e0) return;
  const alt=ejEjecutado(e0,i), e=alt?Object.assign({},e0,{nm:alt.nm,ms:alt.ms||e0.ms,tip:alt.nota||e0.tip}):e0;
  const aj=sesionTemp.aj, f=fichaEj(e), c=cargaHoy(cargaSugerida(s,alt?e:e0),aj), d=s.rutina[sesUI.k];
  const especial=enEspecial(e0), reg=sesReg(i);
  if(e0.metodo&&e0.metodo.id==='emom') normalizarEmom(e0);
  const esEmom=!!(e0.metodo&&e0.metodo.id==='emom'), w=segTrabajo(e0);
  const M=e0.metodo&&KB_METODOS[e0.metodo.id]&&(!especial||esEmom)?KB_METODOS[e0.metodo.id]:null;
  const des=segundosDescanso(e0.descanso), dPlan=descansoPlan(e0.descanso);
  const btnTiempo=esEmom?`<button type="button" class="en-btn en-btn-l" onclick="sesEmom(${i})">${ico('timer')}Iniciar EMOM ${esc(e0.series)} min</button>`
    : w?`<button type="button" class="en-btn en-btn-l" onclick="sesTrabajo(${i})">${ico('timer')}Temporizador ${w<120?w+' s':Math.round(w/6)/10+' min'}</button>`:'';
  const nSer=seriesHoy(e0,aj)||parseInt(e0.series)||1, big=sesBigTxt(e0,i,especial,w,nSer), dist=sesEsDist(e0);
  const alts=e0.alternativas||[], altSel=reg.alt;
  const prog=ejs.map((x,j)=>{ const p=sesAvance(j,x); return `<button type="button" class="en-rail-i${p>=1?' ok':''}${j===i?' now':''}" onclick="sesIrA(${j})" aria-label="Ejercicio ${j+1}: ${esc(x.nm)}${p>=1?', hecho':''}"${j===i?' aria-current="step"':''}>${pic(basesEjercicioMini(x),'dumbbell','thumb')}<em class="en-rail-n" aria-hidden="true">${j+1}</em></button>`; }).join('');
  const hechosN=ejs.filter((x,j)=>sesAvance(j,x)>=1).length, sig=ejs[i+1];
  let series='';
  if(especial){
    const r=rxTexto(e0,s), n=sesHechas(i);
    // Con tiempo (cardio, plancha, EMOM): un solo botón principal para empezar; registrar queda como opción
    const conTm=!!btnTiempo && !n;
    const goTm=conTm?btnTiempo.replace('en-btn en-btn-l','en-btn en-btn-p en-tm-go').replace(/Temporizador /,'Empezar '):btnTiempo;
    series=`<div class="en-esp${conTm?' con-tm':''}"><p>${esc(r.sr)}${r.carga?' · '+esc(r.carga):''}</p>
      ${goTm}
      <button type="button" class="en-btn ${conTm?'en-btn-txt':'en-btn-p'}" onclick="sesRegistrar(${i})">${ico('check')}${n?'Ver o cambiar registro':conTm?'Ya lo hice: registrarlo':'Registrar'}</button></div>`;
  } else {
    const B=sesBorrador(i,e0,c), prev=c&&c.sr, jc=sesSerieActual(i,B.length);
    const nomS=dist?'Vuelta':'Serie', pasoKg=unidadPeso==='kg'?2.5:5, pasoR=dist?5:1;
    // La serie que toca va grande (controles − / + para no abrir el teclado); las hechas se encogen y las demás quedan tenues
    // Una tarjeta: la serie que toca con controles − / +; las demás son puntos (los verdes se tocan para desmarcar)
    const dots=`<span class="en-dots" role="group" aria-label="${B.length} ${dist?'vueltas':'series'}">${B.map((b,j)=>{ const ok=!!(reg.sets[j]&&reg.sets[j].ok);
      return ok?`<button type="button" class="ok" onclick="sesMarcar(${i},${j})" aria-label="${nomS} ${j+1} hecha: toca para desmarcar"></button>`:`<i class="${j===jc?'now':''}" aria-hidden="true"></i>`; }).join('')}</span>`;
    let card;
    if(jc<0){
      const ult=reg.sets[B.length-1]||{};
      card=`<div class="en-set cur listo" role="group" aria-label="Series terminadas"><div class="en-cur-h"><b>${ico('check')}${B.length} de ${B.length} ${dist?'vueltas':'series'} listas</b>${dots}</div>
        <p class="en-cur-nota">${ult.kg?'Última: '+enKg(ult.kg)+(ult.r?' × '+ult.r+(dist?' m':''):''):'Toca un punto verde si quieres corregir una.'}</p></div>`;
    } else {
      const j=jc, b=B[j], kg=b.kg, rr=b.r;
      const ant=prev&&prev[j]?`${kgToDisplay(prev[j][0])} × ${prev[j][1]||'—'}`:(c&&c.ult!=null?`${kgToDisplay(c.ult)}`:'');
      card=`<div class="en-set cur" role="group" aria-label="${nomS} ${j+1} de ${B.length}" data-j="${j}">
        <div class="en-cur-h"><b>${nomS} ${j+1} <small>de ${B.length}</small></b>${dots}</div>
        ${ant||c?`<p class="en-cur-nota">${ant?'Anterior: '+esc(ant):'Sugerido hoy: '+enKgCarga(c)}</p>`:''}
        <div class="en-steps">
          <div class="en-step${kg?'':' vacio'}"><button type="button" aria-label="Menos peso" onclick="sesPaso(${i},${j},'kg',-${pasoKg})">${ico('minus')}</button>
            <label><input type="number" inputmode="decimal" step="0.5" min="0" data-k="kg" value="${kg?kgToDisplay(kg):''}" placeholder="—" aria-label="${unidadPeso==='kg'?'Kilos':'Libras'} ${nomS.toLowerCase()} ${j+1}" oninput="sesValor(${i},${j},'kg',this.value)"><button type="button" class="en-unit" onclick="sesUnidad()" aria-label="Cambiar a ${unidadPeso==='kg'?'libras':'kilos'}">${'peso en '+unidadPeso}</button></label>
            <button type="button" aria-label="Más peso" onclick="sesPaso(${i},${j},'kg',${pasoKg})">${ico('mas')}</button></div>
          <div class="en-step"><button type="button" aria-label="Menos ${dist?'metros':'repeticiones'}" onclick="sesPaso(${i},${j},'r',-${pasoR})">${ico('minus')}</button>
            <label><input type="number" inputmode="numeric" min="0" data-k="r" value="${rr||''}" placeholder="—" aria-label="${dist?'Metros':'Repeticiones'} ${nomS.toLowerCase()} ${j+1}" oninput="sesValor(${i},${j},'r',this.value)"><small>${dist?'metros':'reps'}</small></label>
            <button type="button" aria-label="Más ${dist?'metros':'repeticiones'}" onclick="sesPaso(${i},${j},'r',${pasoR})">${ico('mas')}</button></div>
        </div>
        ${sesAyudaPeso(s,e0,c,j)}
        <button type="button" class="en-btn en-btn-p en-lista" onclick="sesMarcar(${i},${j})">${ico('check')}Terminé ${dist?'la vuelta':'la serie'} ${j+1}</button>
        <p class="en-luego">${j<B.length-1?(dPlan.nada?'Sigue la '+(j+2)+'ª':'Después descansas '+(dPlan.libre?'lo que necesites':(des<120?des+' s':Math.round(des/60*10)/10+' min'))+' · el cronómetro arranca solo'):(sig?'Es la última: después sigue '+esc(sig.nm):'Es la última serie de tu sesión')}</p>
      </div>`;
    }
    series=`${btnTiempo?`<div class="en-tm-row">${btnTiempo}</div>`:''}<div class="en-sets en-sets-cine">${card}</div>`;
  }
  cont.innerHTML=`
    <div class="en-s-top">
      <button type="button" class="en-icon-btn" aria-label="Salir de la sesión (se guarda lo que llevas)" onclick="sesSalir()">${ico('chevl')}</button>
      <div class="en-s-t"><b>${esc(sc(d.tipo))}</b><span>${ico('clock')}Sesión <span class="num" id="en-reloj">${enMMSS((Date.now()-sesionTemp.t0)/1000)}</span></span></div>
      <button type="button" class="en-crono" aria-label="Cronómetro y temporizador" onclick="tmMenu()">${ico('timer')}<span>Cronómetro</span></button>
      <button type="button" class="en-btn-sm" onclick="sesTerminar()">Terminar</button>
    </div>
    <div class="en-avance"><b>Ejercicio ${i+1} de ${ejs.length}</b><span>${especial?(hechosN?hechosN+' terminado'+(hechosN===1?'':'s'):'Empieza cuando quieras'):sesHechas(i)?'Serie '+Math.min(sesHechas(i)+1,nSer)+' de '+nSer:(hechosN?hechosN+' terminado'+(hechosN===1?'':'s'):'0 terminados')}</span></div>
    <div class="en-rail" role="group" aria-label="Ejercicio ${i+1} de ${ejs.length}">${prog}</div>
    <div class="en-ex">
      <div class="en-stage-w">
        <button type="button" class="en-media" onclick="abrirFicha(sesEjActual())" aria-label="Ver la técnica de ${esc(e.nm)}">
          ${big&&especial?`<span class="en-big${/:/.test(big)?' largo':''}" aria-hidden="true">${big}</span>`:''}${pic(basesEjercicio(e),'dumbbell','thumb')}${videoEjHTML(e)}
          ${!especial&&!histEj(s,e0.nm).length?'<span class="en-new">Primera vez</span>':''}
          <span class="en-media-cta">${ico('play')}Ver técnica</span>
        </button>
        ${alts.length?`<button type="button" class="en-cambia" aria-expanded="${sesUI.alts}" aria-label="¿Área ocupada? Cámbialo solo por hoy" onclick="sesUI.alts=!sesUI.alts;renderSes()">${ico('shuffle')}<span>¿Ocupado? Cambiar</span></button>`:''}
      </div>
      <h3>${esc(e.nm)}</h3>
      ${!especial&&!esEmom?`${f.eq?`<p class="en-eq">${ico('dumbbell')}${esc(f.eq)}</p>`:''}${sesTresHTML(e0,aj,dist,dPlan,des)}`:`<p class="en-data">${esEmom?`<b>EMOM ${esc(e0.series)} min</b> · ${esc(e0.reps)}`:!especial?`<b>${esc(seriesHoy(e0,aj)||e0.series)} × ${esc(limpiarRepsTxt(e0.reps))}</b>`:`<b>${esc(rxTexto(e0,s).sr)}</b>`}${dPlan.nada?'':dPlan.libre?(dPlan.meta?' · descanso ~'+(dPlan.meta<120?dPlan.meta+' s':Math.round(dPlan.meta/6)/10+' min'):''):des?' · descanso '+(des<120?des+' s':Math.round(des/60*10)/10+' min'):''}${M&&!esEmom?' · '+esc(ddMetCorto(M.nm)):''}${f.eq?' · '+esc(f.eq):''}</p>`}
      ${alt?`<div class="en-swap">Solo hoy, en lugar de ${esc(e0.nm)}</div>`:''}
      ${alts.length&&sesUI.alts?`<div class="en-alts">${alts.map((a,ai)=>`<button type="button" class="en-alt" aria-pressed="${altSel===ai}" onclick="sesAlternativa(${i},${ai})"><span><b>${esc(a.nm)}</b><span>${esc(a.nota||a.ms||'')}</span></span><em>${altSel===ai?'Hoy':'Usar'}</em></button>`).join('')}</div>`:''}
      ${((M&&M.como)||e.tip)&&!sesHechas(i)?`<div class="en-como">${ico('bulb')}<div><b>Cómo hacerlo</b><p>${esc(sinEmoji(M&&M.como?M.como:e.tip))}</p><button type="button" onclick="abrirFicha(sesEjActual())">Ver la técnica completa</button></div></div>`:''}
    </div>
    ${aj&&aj.notas.length?`<div class="en-aj" role="status">${ico('spark')}<span>${aj.notas.map(esc).join(' ')}</span></div>`:''}
    ${c&&c.nota&&!especial?`<div class="en-aj soft">${esc(c.nota)}</div>`:''}
    ${series}
    ${sig?`<button type="button" class="en-next" onclick="sesIr(1)"><span class="en-next-th">${pic(basesEjercicioMini(sig),'dumbbell','thumb')}</span><span class="en-next-t"><small>Después</small><b>${esc(sig.nm)}</b></span>${ico('chev')}</button>`:''}
    <div class="en-nav">
      ${i>0?`<button type="button" class="en-btn en-btn-g en-btn-ic" aria-label="Ejercicio anterior" onclick="sesIr(-1)">${ico('chevl')}</button>`:''}
      ${sig?'':`<button type="button" class="en-btn en-btn-p" id="en-sig" data-pend="${sesAvance(i,e0)<1?1:0}" onclick="sesTerminar()">Terminar sesión</button>`}
    </div>`;
  sesRailCentrar(cont);
}
// La tira de miniaturas se desliza de lado: deja a la vista el ejercicio actual sin mover la página
function sesRailCentrar(cont){
  const rail=cont&&cont.querySelector('.en-rail'), now=rail&&rail.querySelector('.now');
  if(!rail||!now||rail.scrollWidth<=rail.clientWidth) return;
  rail.scrollLeft=Math.max(0,now.offsetLeft-rail.offsetLeft-(rail.clientWidth-now.offsetWidth)/2);
}
// Tres datos grandes: series, repeticiones (o metros/segundos) y descanso, sin jerga
function sesTresHTML(e0,aj,dist,dPlan,des){
  const n=seriesHoy(e0,aj)||e0.series, r=String(e0.reps||'').split(/\s[·—]\s/)[0], m=r.match(/\d+(?:\s*[-–a]\s*\d+)?/);   // la unidad sale de la dosis, no del tempo o la pausa del método
  const u=dist?'metros':/min/i.test(r)?'minutos':/seg|\bs\b/i.test(r)?'segundos':(/c\/l|por lado|por pierna|por brazo/i.test(r)?'reps por lado':'repeticiones');
  const dTxt=dPlan.nada?'':dPlan.libre?(dPlan.meta?'~'+(dPlan.meta<120?dPlan.meta+' s':Math.round(dPlan.meta/6)/10+' min'):'libre'):des?(des<120?des+' s':Math.round(des/60*10)/10+' min'):'';
  return `<div class="en-tres"><div><b>${esc(n)}</b><small>series</small></div><div><b>${esc(m?m[0].replace(/\s+/g,''):r)}</b><small>${u}</small></div>${dTxt?`<div><b>${esc(dTxt)}</b><small>de descanso</small></div>`:''}</div>`;
}
// Ayuda para el peso: la primera vez cómo elegirlo; con historial, por qué sube o se repite
function sesAyudaPeso(s,e0,c,j){
  if(j>0) return '';
  const u=typeof unidadPeso!=='undefined'?unidadPeso:'kg';
  if(!c && !histEj(s,e0.nm).length) return `<div class="en-ayuda">${ico('info')}<span><b>Primera vez:</b> elige un peso con el que llegues a las repeticiones con esfuerzo, sin perder la forma. Si te sobran muchas, sube en la siguiente serie.</span></div>`;
  if(c && c.sube>0 && c.ult!=null) return `<div class="en-ayuda sube">${ico('up')}<span><b>Sube ${kgToDisplay(c.sube)} ${u}:</b> la vez pasada completaste todas las series con ${kgToDisplay(c.ult)} ${u}.</span></div>`;
  if(c && c.ult!=null) return `<div class="en-ayuda igual">${ico('refresh')}<span><b>Repite ${kgToDisplay(c.ult)} ${u}:</b> la vez pasada no completaste todas las series; termínalas hoy y la próxima subes.</span></div>`;
  return '';
}
// Cargas y caminatas por distancia ("30 m", "20 metros"): se registran en metros, no en repeticiones
function sesEsDist(e){ const r=String(e&&e.reps||'').toLowerCase(); return /\d\s*(m|mts?|metros?)\b/.test(r) && !/min|seg|\brep/.test(r); }
function sesSerieActual(i,n){ const reg=sesReg(i); for(let k=0;k<n;k++){ if(!(reg.sets[k]&&reg.sets[k].ok)) return k; } return -1; }
// Número gigante detrás de la figura: serie que toca (2/3), metros (30 m) o minutos (20:00)
function sesBigTxt(e,i,especial,w,n){
  if(especial){ const m=String((e.reps||'')+' '+(e.series||'')).match(/(\d+)\s*min/); if(m) return m[1]+':00'; return w?(w<120?w+'<small>s</small>':enMMSS(w)):''; }
  if(sesEsDist(e)){ const m=String(e.reps).match(/(\d+)/); return m?m[1]+'<small>m</small>':''; }
  if(w) return (w<120?w+'<small>s</small>':enMMSS(w));
  const j=sesSerieActual(i,n); return `${j<0?n:j+1}<small>/${n}</small>`;
}
// Controles − / + de la serie actual; si cambia el peso, las series pendientes con el mismo peso lo siguen
function sesPaso(i,j,campo,d){
  const B=sesUI.borr[i]; if(!B||!B[j]) return;
  if(campo==='kg'){
    const viejo=B[j].kg, disp=Math.max(0,Math.round(((B[j].kg?+kgToDisplay(B[j].kg):0)+d)*10)/10);
    B[j].kg=displayToKg(disp);
    const reg=sesReg(i); for(let k=j+1;k<B.length;k++){ if(!(reg.sets[k]&&reg.sets[k].ok) && B[k].kg===viejo) B[k].kg=B[j].kg; }
  } else B[j].r=Math.max(0,(B[j].r||0)+d);
  renderSes();
  const el=document.querySelector(`#en-ses .en-set.cur input[data-k="${campo}"]`); if(el){ el.classList.remove('en-pulse'); void el.offsetWidth; el.classList.add('en-pulse'); }
}
function sesIrA(j){ descansoOcultar(); sesUI.alts=false; sesUI.cur=Math.max(0,Math.min(sesEjs().length-1,j)); renderSes(); window.scrollTo(0,0); }
function sesEjActual(){ const ejs=sesEjs(), i=sesUI.cur, e0=ejs[i]; const a=e0&&ejEjecutado(e0,i); return a?Object.assign({},e0,{nm:a.nm,ms:a.ms||e0.ms,tip:a.nota||e0.tip}):e0; }
function limpiarRepsTxt(r){ return String(r||'').replace(/\s*reps?\b/i,'').trim(); }
function sesValor(i,j,campo,v){
  const B=sesUI.borr[i]; if(!B||!B[j]) return;
  const n=parseFloat(v); const val=isNaN(n)?0:(campo==='kg'?displayToKg(n):Math.round(n));
  B[j][campo]=val;
  const st=sesReg(i).sets[j]; if(st&&st.ok) st[campo]=val;
}
function sesMarcar(i,j,sinDescanso){
  const ejs=sesEjs(), e=ejs[i], reg=sesReg(i), B=sesUI.borr[i]; if(!B) return;
  const on=!(reg.sets[j]&&reg.sets[j].ok);
  // Solo las series marcadas se guardan: así el peso sugerido nunca cuenta como hecho
  reg.sets[j]=on?{kg:B[j].kg||0, r:B[j].r||0, ok:true}:undefined;
  renderSes();   // la serie siguiente pasa al frente
  const bar=document.querySelectorAll('#en-ses .en-prog i')[i];
  if(bar){ const p=sesAvance(i,e); bar.querySelector('b').style.transform=`scaleX(${p})`; bar.classList.toggle('done',p>=1); }
  const sg=document.getElementById('en-sig'); if(sg) sg.dataset.pend=sesAvance(i,e)<1?1:0;
  if(!on) return;
  vibrarToque();
  const n=parseInt(e.series)||B.length, sigSerie=B.findIndex((x,k)=>k>j&&!(reg.sets[k]&&reg.sets[k].ok));
  if(sesHechas(i)>=n) reg.done=true;
  if(sinDescanso) return;
  const dist=sesEsDist(e);
  if(sigSerie>=0) tmDescanso(e,`${dist?'Vuelta':'Serie'} ${sigSerie+1} · ${B[sigSerie].kg?enKg(B[sigSerie].kg)+(B[sigSerie].r?' × ':''):''}${B[sigSerie].r?B[sigSerie].r+(dist?' m':''):''}`);
  else if(ejs[i+1]) tmDescanso(e,ejs[i+1].nm);
  else descansoOcultar();
}
function sesAlternativa(i,ai){
  const reg=sesReg(i); reg.alt=reg.alt===ai?null:ai;
  delete sesUI.borr[i]; reg.sets=(reg.sets||[]).map(()=>undefined);
  renderSes();
}
function sesUnidad(){ unidadPeso=unidadPeso==='kg'?'lb':'kg'; try{ localStorage.setItem('unidadPeso',unidadPeso); }catch(e){} renderSes(); }
// Registro de movilidad, cardio o rondas desde la sesión: el modal lleva su propio botón para seguir al
// siguiente ejercicio (o terminar), así no hay que cerrarlo para avanzar.
function sesRegistrar(i){
  openModal(i);
  const box=document.querySelector('#modal-ej .mbox'); if(!box) return;
  let f=document.getElementById('m-sig'); if(!f){ f=document.createElement('div'); f.id='m-sig'; f.className='m-sig'; box.appendChild(f); }
  const ejs=sesEjs(), sig=ejs[i+1];
  f.innerHTML=sig
    ? `<button type="button" class="sd-pri" onclick="sesRegistroSiguiente()">Siguiente ejercicio${ico('chev')}</button><small>${esc(sig.nm)}</small>`
    : `<button type="button" class="sd-pri" onclick="closeModal();sesTerminar()">Terminar sesión</button>`;
}
function sesRegistroSiguiente(){ closeModal(); sesIr(1); }
function sesIr(d){ descansoOcultar(); sesUI.alts=false; sesUI.cur=Math.max(0,Math.min(sesEjs().length-1,sesUI.cur+d)); renderSes(); window.scrollTo(0,0); }
function sesSalir(){ descansoOcultar(); clearInterval(sesReloj); go('s-dash'); refreshDash(); dashTab('rutina'); }
function sesTerminar(){ descansoOcultar(); finalizarSesion(); }
// La ventana de siempre (cardio, rondas…) avisa al cerrarse para actualizar el avance
function sesRefrescar(){ if(document.getElementById('s-ses').classList.contains('on')) renderSes(); }

// ── Tiempo en la sesión: un solo panel que sale desde abajo ──
//  · descanso: cuenta atrás si el plan da un tiempo fijo ("90 s"); LIBRE (cuenta hacia arriba, con la meta
//    como guía) si da un rango o es autorregulado ("30-45 s", "Autorregulado (~90 s)"); nada si no lleva.
//  · temporizador de trabajo (plancha, isométricos, "45 seg") y EMOM (una ronda por minuto).
//  · el botón del reloj de arriba abre el cronómetro libre o un temporizador en cualquier momento.
const EN_C=2*Math.PI*30; let enD={modo:null,left:0,total:0,t0:0,iv:null,to:null,meta:0,ronda:0,rondas:0,alFin:null,alRonda:null};
function descansoPlan(txt){
  const t=String(txt||'').toLowerCase().trim();
  if(!t) return {libre:true, meta:0};
  if(t==='—'||t==='-'||/sin descanso|resto del minuto/.test(t)) return {nada:true};
  const esMin=/min/.test(t), nums=(t.match(/\d+(?:[.,]\d+)?/g)||[]).map(x=>parseFloat(x.replace(',','.'))*(esMin?60:1));
  if(/autorreg|libre|a tu ritmo|lo que necesites/.test(t) || /\d\s*[-–a]\s*\d/.test(t)) return {libre:true, meta:nums.length?Math.round(Math.max(...nums)):0};
  const seg=segundosDescanso(t);
  return seg?{seg}:{libre:true, meta:0};
}
// Segundos de trabajo de una serie ("45 seg", "30 s por lado", "1 min"); 0 si va por repeticiones
function segTrabajo(e){
  const r=String(e&&e.reps||'').toLowerCase();
  if(/rep/.test(r) && !/seg|min/.test(r)) return 0;
  let m; if((m=r.match(/(\d+(?:[.,]\d+)?)\s*min/))) return Math.round(parseFloat(m[1].replace(',','.'))*60);
  if((m=r.match(/(\d+)\s*(?:s|seg)\b/))) return +m[1];
  return 0;
}
function tmBip(f,ms){ try{ const C=window.AudioContext||window.webkitAudioContext; if(!C) return; const a=tmBip.ctx||(tmBip.ctx=new C()); const o=a.createOscillator(), g=a.createGain();
  o.frequency.value=f||880; g.gain.setValueAtTime(.0001,a.currentTime); g.gain.exponentialRampToValueAtTime(.25,a.currentTime+.02); g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+(ms||180)/1000);
  o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime+(ms||180)/1000+.05); }catch(e){} }
// Pinta el panel (una vez por arranque); cada segundo solo cambian el número y el anillo
function tmPanel(o){
  clearInterval(enD.iv); clearTimeout(enD.to);
  const el=document.getElementById('en-desc'); if(!el) return null;
  el.classList.remove('fin');
  let fig=''; try{ if(document.getElementById('s-ses')?.classList.contains('on') && sesionTemp){ const ej=sesEjActual(); if(ej) fig=`<div class="en-desc-fig" aria-hidden="true">${pic(basesEjercicio(ej),'dumbbell','thumb')}</div>`; } }catch(_){}
  el.innerHTML=`<div class="en-desc-in">
    ${fig}<div class="en-drain" aria-hidden="true"><i id="en-drain" style="transform:scaleX(${o.lleno?1:0})"></i></div>
    <div class="en-ring"><svg viewBox="0 0 72 72" aria-hidden="true"><circle class="bgc" cx="36" cy="36" r="30"/><circle class="fg" cx="36" cy="36" r="30" stroke-dasharray="${EN_C}" stroke-dashoffset="${o.lleno?0:EN_C}"/></svg><b class="num" id="en-d-t">${o.t}</b></div>
    <div class="en-desc-t"><b id="en-d-h">${esc(o.h)}</b><span id="en-d-s">${esc(o.s||'')}</span></div>
    <div class="en-desc-a${o.ops?' ops':''}">${o.botones}</div></div>`;
  el.setAttribute('aria-hidden','false'); el.inert=false;
  requestAnimationFrame(()=>{ if(el.getAttribute('aria-hidden')==='false') el.classList.add('on'); });
  return el;
}
function tmAnillo(frac){ const f=Math.max(0,Math.min(1,frac)); const fg=document.querySelector('#en-desc .fg'); if(fg) fg.setAttribute('stroke-dashoffset',EN_C*(1-f)); const dr=document.getElementById('en-drain'); if(dr) dr.style.transform=`scaleX(${f})`; }
function tmTexto(id,v){ const t=document.getElementById(id); if(t) t.textContent=v; }
// Cuenta atrás (descanso fijo o trabajo)
function tmCuenta(seg,h,sub,alFin,trabajo){
  enD=Object.assign(enD,{modo:trabajo?'trabajo':'cuenta',left:seg,total:seg,alFin:alFin||null});
  tmPanel({t:enMMSS(seg), h, s:sub, lleno:true, botones:`<button type="button" onclick="descansoAjustar(-15)" aria-label="Quitar 15 segundos">−15 s</button><button type="button" onclick="descansoAjustar(15)" aria-label="Agregar 15 segundos">+15 s</button><button type="button" class="skip" onclick="${trabajo?'tmTerminar()':'descansoOcultar()'}">${trabajo?'Listo':'Saltar'}</button>`});
  enD.iv=setInterval(()=>{ enD.left=Math.max(0,enD.left-1); descansoPintar(); if(enD.left<=3&&enD.left>0) tmBip(660,90); if(enD.left===0) descansoListo(); },1000);
}
// Cronómetro libre (cuenta hacia arriba); con meta, el anillo se llena hacia ella y avisa al llegar
function tmLibre(h,sub,meta){
  enD=Object.assign(enD,{modo:'libre',t0:Date.now(),meta:meta||0,avisado:false,alFin:null});
  tmPanel({t:'00:00', h, s:sub, botones:`<button type="button" onclick="tmLibre(${JSON.stringify(h).replace(/"/g,'&quot;')},${JSON.stringify(sub||'').replace(/"/g,'&quot;')},${meta||0})" aria-label="Reiniciar en cero">Reiniciar</button><button type="button" class="skip" onclick="descansoOcultar()">Listo</button>`});
  enD.iv=setInterval(()=>{ const t=(Date.now()-enD.t0)/1000; tmTexto('en-d-t',enMMSS(t));
    if(enD.meta){ tmAnillo(t/enD.meta); if(!enD.avisado && t>=enD.meta){ enD.avisado=true; document.getElementById('en-desc')?.classList.add('fin'); tmTexto('en-d-h','Meta cumplida · sigue cuando estés listo'); vibrarToque([80,60,80]); tmBip(880,200); } }
    else tmAnillo((t%60)/60); },250);
}
// EMOM: una ronda por minuto; avisa al empezar cada minuto
function tmEmom(min,nm,alRonda,alFin){
  enD=Object.assign(enD,{modo:'emom',t0:Date.now(),rondas:min,ronda:1,alRonda:alRonda||null,alFin:alFin||null});
  tmPanel({t:'01:00', h:'Ronda 1 de '+min, s:nm+' · haz tus reps y descansa lo que sobre', lleno:true, botones:`<button type="button" class="skip" onclick="tmTerminar()">Terminar EMOM</button>`});
  tmBip(880,220); vibrarToque([60,40,60]);
  enD.iv=setInterval(()=>{
    const t=(Date.now()-enD.t0)/1000, r=Math.floor(t/60)+1, quedan=60-(t%60);
    if(r>enD.ronda){ if(enD.alRonda) enD.alRonda(enD.ronda); enD.ronda=r;
      if(r>enD.rondas){ tmTerminar(); return; }
      tmTexto('en-d-h','Ronda '+r+' de '+enD.rondas); tmBip(880,220); vibrarToque([60,40,60]); }
    tmTexto('en-d-t',enMMSS(Math.ceil(quedan))); tmAnillo(quedan/60);
    if(quedan<=3.2 && quedan>2.8 || quedan<=2.2 && quedan>1.8 || quedan<=1.2 && quedan>.8) tmBip(660,80);
  },200);
}
function tmTerminar(){
  const fin=enD.alFin, modo=enD.modo; enD.alFin=null;
  if(modo==='emom' && enD.alRonda && enD.ronda<=enD.rondas && (Date.now()-enD.t0)/1000>=enD.ronda*60-1) enD.alRonda(enD.ronda);
  clearInterval(enD.iv);
  const el=document.getElementById('en-desc');
  if(el){ el.classList.add('fin'); tmTexto('en-d-h',modo==='emom'?'¡EMOM terminado!':'¡Serie lista!'); tmTexto('en-d-t','✓'); tmAnillo(1); }
  vibrarToque([80,60,80]); tmBip(990,260);
  enD.to=setTimeout(()=>{ descansoOcultar(); if(fin) fin(); },1100);
}
// Compatibilidad: descanso fijo de siempre
function descansoIniciar(seg,sig){ tmCuenta(seg,'Descansa','Sigue: '+sig); }
// Descanso según el plan del ejercicio
function tmDescanso(e,sig){
  const p=descansoPlan(e&&e.descanso);
  if(p.nada){ descansoOcultar(); return; }
  if(p.libre) tmLibre('Descanso libre'+(p.meta?' · meta ~'+(p.meta<120?p.meta+' s':Math.round(p.meta/6)/10+' min'):''),'Sigue: '+sig,p.meta);
  else tmCuenta(p.seg,'Descansa','Sigue: '+sig);
}
function descansoPintar(){ tmTexto('en-d-t',enMMSS(enD.left)); tmAnillo(enD.left/enD.total); }
function descansoAjustar(d){ enD.left=Math.max(0,enD.left+d); enD.total=Math.max(enD.total,enD.left); descansoPintar(); if(enD.left===0) descansoListo(); }
function descansoListo(){
  if(enD.modo==='trabajo'){ tmTerminar(); return; }
  clearInterval(enD.iv);
  const el=document.getElementById('en-desc'); if(!el) return;
  el.classList.add('fin'); tmTexto('en-d-h','¡A darle!');
  vibrarToque([80,60,80]); tmBip(990,260);
  enD.to=setTimeout(descansoOcultar,2600);
}
function descansoOcultar(){
  clearInterval(enD.iv); clearTimeout(enD.to); enD.modo=null;
  const el=document.getElementById('en-desc'); if(!el) return;
  el.classList.remove('on'); el.setAttribute('aria-hidden','true'); el.inert=true;
}
// Botón del reloj (arriba): cronómetro libre o temporizador rápido, en cualquier momento de la sesión
function tmMenu(){
  if(enD.modo){ descansoOcultar(); return; }
  const e=sesEjs()[sesUI.cur], w=segTrabajo(e), emom=e&&e.metodo&&e.metodo.id==='emom';
  const op=(txt,fn)=>`<button type="button" onclick="${fn}">${txt}</button>`;
  tmPanel({t:'⏱', h:'Cronómetro', s:'Elige cómo quieres medir', lleno:true, ops:true, botones:`<div class="en-tm-ops">
    ${emom?op('EMOM '+e.series+' min',`sesEmom(${sesUI.cur})`):''}${w?op('Trabajo '+(w<120?w+' s':Math.round(w/6)/10+' min'),`sesTrabajo(${sesUI.cur})`):''}
    ${op('Libre','tmLibre(\'Cronómetro libre\',\'Cuenta hacia arriba\',0)')}${[30,45,60,90,120].map(x=>op(x<120?x+' s':'2 min',`tmCuenta(${x},'Temporizador','${x<120?x+' segundos':'2 minutos'}')`)).join('')}
    <button type="button" class="skip" onclick="descansoOcultar()">Cerrar</button></div>`});
}
// Temporizador de trabajo de la siguiente serie (plancha, isométricos, "45 seg")
function sesTrabajo(i){
  const ejs=sesEjs(), e=ejs[i]; if(!e) return;
  const w=segTrabajo(e); if(!w) return;
  const especial=enEspecial(e), n=parseInt(e.series)||1, reg=sesReg(i);
  let j=0; if(!especial){ j=Array.from({length:n},(_,k)=>k).find(k=>!(reg.sets[k]&&reg.sets[k].ok)); if(j==null) j=n-1; }
  else { sesUI.tmSerie=sesUI.tmSerie||{}; j=Math.min(n-1,sesUI.tmSerie[i]||0); }
  tmCuenta(w,'Serie '+(j+1)+' de '+n+' · ¡aguanta!',e.nm,()=>{
    if(!especial){ if(!(reg.sets[j]&&reg.sets[j].ok)) sesMarcar(i,j); }
    else { sesUI.tmSerie[i]=j+1;
      if(j+1>=n){ sesRegistrar(i); return; }   // terminó el tiempo: se abre el registro
      tmDescanso(e,'Serie '+(j+2)); showToast('Serie '+(j+1)+' lista. Regístrala al terminar el ejercicio'); }
  },true);
}
// EMOM: cada minuto que termina cuenta como una ronda hecha
function sesEmom(i){
  const ejs=sesEjs(), e=ejs[i]; if(!e) return;
  normalizarEmom(e);
  const especial=enEspecial(e), n=parseInt(e.series)||EMOM_MIN;
  tmEmom(n,e.nm,r=>{ if(!especial){ const reg=sesReg(i); if(!(reg.sets[r-1]&&reg.sets[r-1].ok)) sesMarcar(i,r-1,true); } },
    ()=>{ if(especial) sesRegistrar(i); });
}

// ═════════════ RESUMEN AL TERMINAR ═════════════
let enFin=null;
function mostrarResumenSesion(info){
  enFin=info; clearInterval(sesReloj); descansoOcultar();
  sesUI={k:null, cur:0, alts:false, borr:{}, aviso:false};
  const s=activeSocio, x=info.reg, cont=document.getElementById('en-fin'); if(!s||!cont) return;
  const ev=calcEvolucion(s);
  const min=info.t0?Math.max(1,Math.round((x.ts-info.t0)/60000)):null;
  const tot=x.sp||comoArray(x.detalle).reduce((a,d)=>a+(+d.p||0),0), ok=x.sp?(x.sh||0):comoArray(x.detalle).reduce((a,d)=>a+Math.min(+d.s||0,+d.p||0),0);
  const est=sesEstado(x);
  const estTit={completa:'Sesión completa', parcial:'Sesión parcial', incompleta:'Sesión incompleta'}[est];
  const estNota=est==='incompleta'?'Hiciste menos de la mitad de las series: tus pesos y récords se guardan, pero esta sesión no cuenta para tu meta de la semana ni tu racha.'
    :est==='parcial'?'Cuenta para tu semana. La próxima vez intenta completar todas las series.':'';
  const pct=info.prevVol>0&&x.volumen>0?Math.round((x.volumen-info.prevVol)/info.prevVol*100):null, mx=Math.max(x.volumen,info.prevVol||0)||1;
  const hoyI=DIAS_ORDER.indexOf(HOY_KEY);
  const prox=DIAS_ORDER.map((k,i)=>({k,i})).filter(o=>o.i>hoyI&&s.rutina[o.k]&&(s.rutina[o.k].ejercicios||[]).length)[0];
  const meta=Math.max(1,parseInt(s.dias)||3), hechas=Math.min(ev.estaSemana,meta);
  const fmt=n=>Math.round(n).toLocaleString('es-MX');
  const fechaTxt=`${esc(sc(x.tipo))} · ${EN_DIAS[hoyI]} ${new Date(x.ts).getDate()} de ${['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][new Date(x.ts).getMonth()]}`;
  const cine=finCine(s, info, est);
  cont.innerHTML=`
    ${cine?cine.stage:''}
    <div class="en-fin-hero${cine?' con-cine':''}">
      ${cine?'':`<div class="en-fin-ck${est==='completa'?'':' '+est}">${ico(est==='incompleta'?'info':'check')}</div>`}
      <h2>${estTit}</h2>
      <p>${fechaTxt}</p>
      ${cine?cine.chips:''}
    </div>
    ${typeof patFinHTML==='function'?patFinHTML(s,est):''}
    ${estNota?`<p class="en-fin-nota">${estNota}</p>`:''}
    <div class="en-fin-stats"><div><b class="num">${min!=null?min:'—'}</b><span>minutos</span></div><div><b class="num">${x.volumen>0?fmt(x.volumen):'—'}</b><span>kg de volumen</span></div><div><b class="num">${tot?ok+'/'+tot:x.ejercicios}</b><span>${tot?'series':'ejercicios'}</span></div></div>
    ${info.prs.length?`<section class="en-sec"><div class="en-sec-h"><h3>${info.prs.length===1?'Récord nuevo':info.prs.length+' récords nuevos'}</h3></div>
      <div class="en-prs en-stag">${info.prs.map(p=>`<div class="en-pr"><div class="en-pr-ic">${ico('trophy')}</div><div><b>${esc(p.n)}</b><span>Antes ${enKg(p.antes)}</span></div><strong class="en-up num">+${kgToDisplay(Math.round((p.kg-p.antes)*10)/10)}</strong></div>`).join('')}</div></section>`:''}
    ${pct!=null?`<section class="en-sec"><div class="en-sec-h"><h3>Contra tu último ${esc(sc(x.tipo))}</h3><span class="${pct>=0?'en-up':''}">${pct>=0?'+':''}${pct}% de volumen</span></div>
      <div class="en-cmp">
        <div class="en-cmp-r"><span>${esc(fmtFecha(info.prevFecha))}</span><div class="en-bar"><i class="prev" style="width:${info.prevVol/mx*100}%"></i></div><b class="num">${fmt(info.prevVol)}</b></div>
        <div class="en-cmp-r"><span>Hoy</span><div class="en-bar"><i style="width:${x.volumen/mx*100}%"></i></div><b class="num">${fmt(x.volumen)}</b></div>
      </div></section>`:''}
    <div class="en-goal">
      <div class="en-goal-top"><div><h3>Vas <span>${ev.estaSemana}</span> de ${meta}</h3><p>${ev.estaSemana>=meta?'¡Semana cumplida!':prox?'Próxima: '+esc(sc(s.rutina[prox.k].tipo))+', '+EN_DIAS[prox.i]+'.':'Te faltan '+(meta-ev.estaSemana)+' esta semana.'}</p></div>
        <div class="en-racha" aria-label="Racha de ${ev.racha} semanas">${ico('flame')}<b class="num">${ev.racha}</b><small>${ev.racha===1?'semana':'semanas'}</small></div></div>
      <div class="en-slots" aria-hidden="true">${Array.from({length:meta},(_,i)=>`<i class="${i<hechas?(i===hechas-1&&est!=='incompleta'?'ok nueva':'ok'):''}"></i>`).join('')}</div>
    </div>
    <section class="en-sec"><div class="en-sec-h"><h3>¿Cómo te sentiste?</h3><span>Ayuda a ajustar tu plan</span></div>
      <div class="en-feel" role="group" aria-label="Cómo te sentiste">${['Fácil','Bien','Duro','Al límite'].map(f=>`<button type="button" aria-pressed="${x.sensacion===f}" onclick="finSentir(this,'${f}')">${f}</button>`).join('')}</div></section>
    ${dolorHTML(x)}
    <button type="button" class="en-btn en-btn-p" onclick="finListo()">${ico('check')}Listo</button>`;
  go('s-fin');
  cont.classList.toggle('con-cine',!!cine);
  if(typeof cineReproducir==='function'){ cineReproducir(cont); cineContar(cont); }
}
// Escena "cine" del resumen (css/cine.css): los puntos ganados en grande con la mascota encima.
// Solo aparece si la sesión suma puntos. Antes del arranque del reto muestra lo que valdrá y avisa cuándo empieza a contar.
function finCine(s, info, est){
  if(typeof socioPuntos!=='function') return null;
  let pd=null; try{ pd=socioPuntos(s); }catch(_){ return null; }
  if(!pd) return null;
  const P=pd.P||{}, pa=info.ptsAntes, chips=[];
  let gan=0, total=null, desde=null;
  if(!pd.antes && pa && !pa.antes){
    gan=Math.max(0,pd.r.puntos-pa.r.puntos); total=pd.r.puntos; desde=pa.r.puntos;
    const dSes=pd.r.sesiones-pa.r.sesiones, dSem=pd.r.semanasOk-pa.r.semanasOk, dMed=pd.r.mediciones-pa.r.mediciones, dProg=pd.r.ptsProg-pa.r.ptsProg;
    // Lo que queda de la constancia después de sesiones, semanas y medidas son las sesiones completas
    const dCompl=P.completa?Math.round((pd.r.ptsConst-pa.r.ptsConst-dSes*P.sesion-dSem*P.semana-dMed*P.medicion)/P.completa):0;
    if(dSes>0) chips.push([P.sesion*dSes,'por registrarla']);
    if(dCompl>0) chips.push([P.completa*dCompl,'por completarla']);
    if(dSem>0) chips.push([P.semana*dSem,'semana cumplida']);
    if(dProg>0) chips.push([dProg,'por tu progreso']);
  } else if(pd.antes && est!=='incompleta'){
    gan=(+P.sesion||0)+(est==='completa'?(+P.completa||0):0);
    chips.push([P.sesion,'por registrarla']); if(est==='completa') chips.push([P.completa,'por completarla']);
  }
  // Mascota en su etapa actual; si con esta sesión subió de etapa, se avisa
  let pet='', subio='';
  const m=(typeof mascotaEstado==='function' && !s.mascotaOculta)?mascotaEstado(s):null;
  // Sin puntos (sesión incompleta): la mascota con su nombre gigante detrás, como en su pantalla, y una frase de ánimo
  if(!(gan>0)){
    if(!m) return null;
    const frase=est==='incompleta'?'¡La próxima la terminamos juntos!':pd.antes?'Ya entrenamos. Mis puntos cuentan desde el arranque.':'¡Buen trabajo hoy!';
    return {stage:`<div class="fn-stage fn-nombre">
      <p class="rt-title fn-name" aria-hidden="true"><span class="ci-ln"><span data-fit="0.9" style="--i:0">${esc(m.nombre)}</span></span></p>
      <div class="fn-light"></div><div class="fn-ring"></div><div class="fn-pulse"></div><div class="fn-sh"></div>
      <p class="fn-bubble">${esc(frase)}</p>
      ${mascotaImgHTML(m.m, m.etapa.n, 'fn-pet')}
    </div>`, chips:''};
  }
  if(m){
    pet=mascotaImgHTML(m.m, m.etapa.n, 'fn-pet');
    if(desde!=null && typeof mascotaEtapas==='function'){
      let i0=0; mascotaEtapas().forEach((e,k)=>{ if(desde>=e.pts) i0=k; });
      if(m.etapa.n>i0+1) subio=`<span class="fn-sube">${ico('spark')}${esc(m.nombre)} subió a ${esc(m.etapa.nm)}</span>`;
    }
  }
  const e=pd.e, cuando=pd.antes&&e&&typeof retoFechaTxt==='function'?retoFechaTxt(e.inicio):'';
  const stage=`<div class="fn-stage${pet?'':' sin-pet'}">
      ${total!=null?`<span class="fn-tot">${ico('spark')}Total <b data-count="${total}" data-from="${desde}" data-delay="1500">${total.toLocaleString('es-MX')}</b> pts</span>`:''}
      <div class="fn-light"></div>
      <p class="fn-num" aria-label="Ganaste ${gan} puntos"><b><span class="fn-mas">+</span><span data-count="${gan}" data-delay="200">${gan}</span></b><small>pts</small></p>
      <div class="fn-ring"></div><div class="fn-pulse"></div><div class="fn-sh"></div>
      ${pet}
    </div>`;
  const chipsHTML=`<div class="fn-why">${chips.map(c=>`<span><b>+${(+c[0]||0).toLocaleString('es-MX')}</b> ${c[1]}</span>`).join('')}${subio}</div>
      ${pd.antes?`<p class="fn-nota">Tus puntos empiezan a contar${cuando?' el '+esc(cuando):' cuando arranque el reto'}.</p>`:''}`;
  return {stage, chips:chipsHTML};
}
function finSentir(btn,f){
  if(!enFin) return; const s=activeSocio;
  enFin.reg.sensacion=enFin.reg.sensacion===f?null:f;
  if(!enFin.reg.sensacion) delete enFin.reg.sensacion;
  btn.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===enFin.reg.sensacion));
  if(s) dbSave(s.code);
}
function finListo(){ enFin=null; go('s-dash'); refreshDash(); dashTab('progreso'); }

// ═════════════ PROGRESO ═════════════
function renderProgresoTab(){
  miCuerpoDestruir();
  const s=activeSocio; if(!s) return;
  asegurarLogs(s);
  const ev=calcEvolucion(s), ses=comoArray(s.logs.sesiones).filter(Boolean);
  const pesos=s.logs.pesoCorporal||[], pesoNow=pesoActual(s), prs=s.logs.prs||{};
  const meta=Math.max(1,parseInt(s.dias)||3), hechas=Math.min(ev.estaSemana,meta), falta=Math.max(0,meta-ev.estaSemana);
  const sem=sesionesSemana(s), hoyI=DIAS_ORDER.indexOf(HOY_KEY);
  const tocan=DIAS_ORDER.map((k,i)=>({k,i})).filter(o=>o.i>=hoyI&&!sem[o.i]&&s.rutina[o.k]&&(s.rutina[o.k].ejercicios||[]).length).map(o=>EN_DIAS[o.i]).slice(0,falta);
  const goalTxt=ev.estaSemana>=meta?'¡Semana cumplida! Lo que sumes ahora es extra.'
    :`Te ${falta===1?'falta 1 sesión':'faltan '+falta+' sesiones'} para cerrar la semana.${tocan.length?' Te toca'+(tocan.length>1?'n ':' ')+enListaY(tocan)+'.':''}`;
  const desde=s.fechaRegistro||(ses[0]&&ses[0].fecha);
  const sesRev=ses.slice().reverse().slice(0,8);
  const prKeys=Object.keys(prs).sort((a,b)=>prs[b].kg-prs[a].kg).slice(0,6);
  // Progreso en tres pestañas: Semana (meta, constancia, sesiones) · Cuerpo (mapa muscular, peso, equilibrio) · Fuerza (récords, curva, rendimiento)
  const v=EN_PROG_VISTAS.some(x=>x[0]===enProgVista)?enProgVista:'semana';
  const vistas={
    semana:()=>`
    <div class="en-goal">
      <div class="en-goal-top"><div><h3>Vas <span>${ev.estaSemana}</span> de ${meta}</h3><p>${goalTxt}</p></div>
        <div class="en-racha" aria-label="Racha de ${ev.racha} semanas">${ico('flame')}<b class="num">${ev.racha}</b><small>${ev.racha===1?'semana':'semanas'}</small></div></div>
      <div class="en-slots" aria-hidden="true">${Array.from({length:meta},(_,i)=>`<i class="${i<hechas?'ok':''}"></i>`).join('')}</div>
    </div>

    <section class="en-sec"><div class="en-sec-h"><h3>Constancia</h3><span>${ev.total} ${ev.total===1?'sesión':'sesiones'} · ${ev.adherencia}% en 4 semanas</span></div>
      ${enHeatHTML(s,ses)}</section>

    <section class="en-sec"><div class="en-sec-h"><h3>Últimas sesiones</h3>${sesRev.length?'<span>Toca una para borrarla</span>':''}</div>
      ${sesRev.length?`<div class="en-hist${sesRev.length>3?' corta':''}" id="en-hist">${sesRev.map(x=>{ const f=new Date((x.fecha||'')+'T12:00:00'); const ok=!isNaN(f), est=sesEstado(x), v=enSesMedida(x);
        const ejTxt=x.ejPlan?`${x.ejercicios||0} de ${x.ejPlan} ejercicios`:`${x.ejercicios||0} ejercicios`;
        return `<div class="en-h-row" role="button" tabindex="0" onclick="sesBorrarPreg(${+x.ts||0},'${esc(x.fecha||'')}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}" aria-label="${esc(sc(x.tipo||'Sesión'))}, ${ok?f.getDate()+' de '+EN_MESES[f.getMonth()]:''}, ${EN_EST_TXT[est]}. Toca para borrarla">
        <div class="en-h-d"><b class="num">${ok?f.getDate():'—'}</b><small>${ok?EN_MESES[f.getMonth()].toUpperCase():''}</small></div>
        <div class="en-h-t"><b>${esc(sc(x.tipo||'Sesión'))}</b><span>${ejTxt} · <em class="en-est ${est}">${EN_EST_TXT[est]}</em>${x.sensacion?' · '+esc(x.sensacion):''}${x.movida?' · '+esc(movEtiqueta(x)):''}</span></div>
        <div class="en-h-v num">${v.v}${v.u?`<small>${v.u}</small>`:''}</div></div>`; }).join('')}</div>
      ${sesRev.length>3?`<button type="button" class="en-h-mas" onclick="const h=document.getElementById('en-hist');h.classList.toggle('corta');this.textContent=h.classList.contains('corta')?'Ver las ${sesRev.length}':'Ver menos'">Ver las ${sesRev.length}</button>`:''}
      ${sesRev.some(x=>sesEstado(x)==='incompleta')?'<p class="en-h-nota">Las sesiones incompletas (menos de la mitad de las series) guardan tus pesos, pero no cuentan para tu meta de la semana, tu racha ni tu constancia.</p>':''}`
      :'<div class="empty-msg">Aún no hay sesiones registradas.<br>Al terminar tu primera sesión aparecerá aquí.</div>'}</section>

`,
    cuerpo:()=>`
    <div id="cuerpo-contenido"></div>
    <section class="en-sec"><div class="en-sec-h"><h3>Peso corporal</h3>${ev.deltaPeso!==null?`<span class="${ev.deltaPeso<=0?'en-up':''}">${ev.deltaPeso>0?'+':''}${ev.deltaPeso} kg desde tu registro</span>`:''}</div>
      <div class="en-peso">
        <div class="en-peso-top"><b class="num">${pesoNow}<small> kg</small></b></div>
        ${enPesoSVG(pesos)}
        <div class="en-peso-mini">
          <label for="peso-nuevo">Peso de hoy</label>
          <div><input type="number" id="peso-nuevo" placeholder="${pesoNow}" step="0.1" min="30" max="250" inputmode="decimal" onkeydown="if(event.key==='Enter')guardarPeso()"><span>kg</span></div>
          <button type="button" onclick="guardarPeso()">Guardar</button>
        </div>
      </div></section>

    <div id="cuerpo-mapas">${mapasHTML(s,'equilibrio')}</div>`,
    fuerza:()=>`
    ${prKeys.length?`<section class="en-sec"><div class="en-sec-h"><h3>Récords personales</h3></div>
      <div class="en-list">${prKeys.map(nm=>`<div class="en-li"><span>${esc(nm)}</span><b class="num">${enKg(prs[nm].kg)}</b><small>${fmtFecha(prs[nm].fecha)}</small></div>`).join('')}</div></section>`:''}

    <section class="en-sec"><div class="en-sec-h"><h3>Tus ejercicios principales</h3><span>Mejor peso de cada mes</span></div>
      ${enFuerzaHTML(s,ses)}</section>
    ${mapasHTML(s,'rendimiento')}`
  };
  document.getElementById('dsec-progreso').innerHTML=`
    ${appHead('Mi progreso',desde?'Desde el '+fmtFecha(desde):'Tu esfuerzo se ve en los resultados.')}
    <div class="en-ptabs" role="tablist" aria-label="Secciones de tu progreso">${EN_PROG_VISTAS.map(([k,n])=>`<button type="button" role="tab" id="en-pt-${k}" aria-selected="${k===v}" aria-controls="en-pv" onclick="enVerProg('${k}')">${n}</button>`).join('')}</div>
    <div id="en-pv" role="tabpanel" aria-labelledby="en-pt-${v}">${vistas[v]()}</div>`;
  if(v==='cuerpo') renderCuerpo();
}
const EN_PROG_VISTAS=[['semana','Semana'],['cuerpo','Cuerpo'],['fuerza','Fuerza']];
let enProgVista='semana';
function enVerProg(v){
  if(v===enProgVista) return;
  enProgVista=v; renderProgresoTab();
  // si la barra de pestañas quedó pegada arriba, la vista nueva empieza desde su inicio
  const t=document.querySelector('#dsec-progreso .en-ptabs'); if(t && t.getBoundingClientRect().top<=1) t.scrollIntoView({block:'start'});
}
const EN_EST_TXT={completa:'Completa', parcial:'Parcial', incompleta:'Incompleta'};
// Lo que se muestra a la derecha de cada sesión: kilos si los hubo; si no, cardio, isométricos o series
function enSesMedida(x){
  if(x.volumen>0) return {v:Math.round(x.volumen).toLocaleString('es-MX'), u:'kg'};
  if(x.cardioMin>0) return {v:x.cardioMin, u:'min cardio'};
  if(x.tut>=20) return {v:fmtTut(x.tut), u:'isométricos'};
  if(x.sp) return {v:`${x.sh||0}/${x.sp}`, u:'series'};
  return {v:'—', u:''};
}
function sesBorrarPreg(ts,fecha){
  const s=activeSocio; if(!s) return;
  const ses=comoArray(s.logs&&s.logs.sesiones);
  const x=ses.find(o=>o&&(ts?o.ts===ts:o.fecha===fecha)); if(!x) return;
  uiConfirm(`¿Eliminar la sesión de ${sc(x.tipo||'tu rutina')} del ${fmtFecha(x.fecha)}?\n\nDeja de contar en tu progreso. Los récords que marcaste ese día se recalculan con tus otras sesiones.`,
    ()=>sesBorrar(x), {label:'Eliminar sesión', danger:true});
}
function sesBorrar(x){
  const s=activeSocio; if(!s) return;
  // Se anota como borrada: así Firebase (o el otro celular) no la vuelve a traer al sincronizar
  const llave=LOG_LLAVES.sesiones(x);
  s.logs.sesBorradas=[...new Set(comoArray(s.logs.sesBorradas).concat(llave))].slice(-400);
  s.logs.sesiones=comoArray(s.logs.sesiones).filter(o=>o!==x && !(o && LOG_LLAVES.sesiones(o)===llave));
  // Récords que salieron de ese día: se recalculan con lo que queda (o se quitan si no hay otro registro)
  const prs=s.logs.prs||{};
  Object.keys(prs).forEach(k=>{
    if(!prs[k]||prs[k].fecha!==x.fecha) return;
    let mejor=null;
    s.logs.sesiones.forEach(o=>comoArray(o&&o.detalle).forEach(d=>{
      if(!d||!(+d.kg>0)||prKey(d.alt||d.n)!==k) return;
      if(!mejor||+d.kg>mejor.kg) mejor={kg:+d.kg, fecha:o.fecha};
    }));
    if(mejor) prs[k]=mejor; else delete prs[k];
  });
  dbSave(s.code);
  showToast('Sesión eliminada');
  refreshDash(); dashTab('progreso');
}
// Mapa de 12 semanas (filas lunes a domingo): completa si hizo al menos el 80% de las series
function enHeatHTML(s,ses){
  // 12 semanas siempre; la primera columna es la semana de su primer entrenamiento y se van pintando hacia la derecha.
  // Si ya pasaron más de 12 semanas, se ven las últimas 12.
  const semanas=12, lunes=inicioSemana(new Date()), t0=ses.reduce((m,x)=>x&&x.ts&&x.ts<m?x.ts:m, Infinity);
  const yaVan=isFinite(t0)?Math.floor((lunes.getTime()-inicioSemana(new Date(t0)).getTime())/(7*86400000)+.5)+1:1;
  const ini=new Date(lunes); ini.setDate(ini.getDate()-(Math.min(yaVan,semanas)-1)*7);
  const hoy=new Date(); hoy.setHours(23,59,59,999);
  const nivel=(t0)=>{ const t1=t0+86400000; const est=ses.filter(x=>x.ts>=t0&&x.ts<t1).map(sesEstado);
    return est.includes('completa')?2:est.includes('parcial')?1:0; };
  let h='';
  for(let d=0;d<7;d++){
    h+=`<span class="en-hl">${'LMXJVSD'[d]}</span>`;
    for(let w=0;w<semanas;w++){
      const f=new Date(ini); f.setDate(ini.getDate()+w*7+d);
      const fut=f>hoy, esHoy=fechaISO(f)===fechaISO(new Date()), v=fut?0:nivel(f.getTime());
      h+=`<span class="en-cell${v===2?' c2':v===1?' c1':''}${fut?' fut':''}${esHoy?' hoy':''}"></span>`;
    }
  }
  const desde=!isFinite(t0)?'Tu primer entrenamiento cuenta aquí':yaVan>semanas?'Hace 12 semanas':'Desde tu primer entrenamiento';
  return `<div class="en-heat-w"><div class="en-heat" role="img" aria-label="Mapa de entrenamientos: ${yaVan>semanas?'últimas 12 semanas':'12 semanas desde tu primer entrenamiento'}">${h}</div>
    <div class="en-heat-leg"><span>${desde}</span><span><i class="c0"></i>Nada<i class="c1"></i>Parcial<i class="c2"></i>Completa</span></div></div>`;
}
// Ejercicios con más registros: mejor peso de cada mes (hasta 6 meses)
// Ejercicios de referencia que el entrenador usa para medir la fuerza: van primero en la gráfica
function enRef(s,nm){ const e=entSocio(s), C=evalCoach(e&&e.filosofia); return C.ref.length?evalRefDe(nm,C.ref):null; }
function enFuerzaHTML(s,ses){
  const por={};
  ses.forEach(x=>comoArray(x.detalle).forEach(d=>{ if(!d||d.alt||!(+d.kg>0)||!x.fecha) return;
    const m=x.fecha.slice(0,7); (por[d.n]=por[d.n]||{})[m]=Math.max((por[d.n]||{})[m]||0,+d.kg); }));
  const lifts=Object.keys(por).map(n=>{ const ms=Object.keys(por[n]).sort().slice(-6); return {n, ms, v:ms.map(m=>por[n][m])}; })
    .filter(l=>l.v.length>=2).sort((a,b)=>(!!enRef(s,b.n)-!!enRef(s,a.n))||(b.v[b.v.length-1]-b.v[0])-(a.v[a.v.length-1]-a.v[0])).slice(0,4);
  if(!lifts.length) return '<div class="empty-msg">Registra el peso de tus series durante al menos dos meses y aquí verás cuánto subes en cada ejercicio.</div>';
  return `<div class="en-lifts">${lifts.map(l=>{ const a=l.v[0], b=l.v[l.v.length-1], dif=Math.round((b-a)*10)/10, pc=a>0?Math.round(dif/a*100):0;
    const mes=m=>EN_MESES[+m.slice(5,7)-1];
    return `<button type="button" class="en-lift" aria-expanded="false" onclick="this.setAttribute('aria-expanded',this.getAttribute('aria-expanded')!=='true')">
      <span class="en-lift-n">${esc(l.n)}${enRef(s,l.n)?'<small class="en-ref">Referencia</small>':''}</span>${enSpark(l.v)}
      <span class="en-lift-v"><b class="num">${enKg(b)}</b><span class="${dif>0?'en-up':''}">${dif>0?'+':''}${kgToDisplay(dif)} · ${dif>0?'+':''}${pc}%</span></span>
      <span class="en-lift-det">${l.ms.map((m,i)=>mes(m)+' '+kgToDisplay(l.v[i])).join(' · ')} ${unidadPeso}</span></button>`; }).join('')}</div>`;
}
function enSpark(v){
  const W=112,H=44,p=4,mn=Math.min(...v),mx=Math.max(...v);
  const pt=v.map((y,i)=>[p+i*(W-2*p)/(v.length-1),H-p-(y-mn)/((mx-mn)||1)*(H-2*p)]);
  const d=pt.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' '), l=pt[pt.length-1];
  return `<svg class="en-spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="a" d="${d} L${l[0]} ${H} L${p} ${H}Z"/><path class="l" d="${d}"/><circle cx="${l[0]}" cy="${l[1]}" r="3.5"/></svg>`;
}
function enPesoSVG(pesos){
  if(pesos.length<2) return '<div class="empty-msg">Registra tu peso al menos 2 veces para ver la curva.</div>';
  const v=pesos.slice(-24).map(p=>+p.kg), fs=pesos.slice(-24).map(p=>p.fecha);
  let mn=Math.min(...v), mx=Math.max(...v); const rg=Math.max(1,mx-mn); mn=Math.floor((mn-rg*.15)*2)/2; mx=Math.ceil((mx+rg*.15)*2)/2;
  const X0=36,X1=312,Y0=10,Y1=112, x=i=>X0+i*(X1-X0)/(v.length-1), y=k=>Y1-(k-mn)/(mx-mn)*(Y1-Y0);
  let s='';
  [mn,(mn+mx)/2,mx].forEach(k=>{ s+=`<line class="g" x1="${X0}" x2="${X1}" y1="${y(k)}" y2="${y(k)}"/><text x="${X0-6}" y="${y(k)+4}" text-anchor="end">${Math.round(k*10)/10}</text>`; });
  s+=`<path class="l" d="${v.map((k,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(k).toFixed(1)).join(' ')}"/>`;
  s+=`<circle class="ini" cx="${x(0)}" cy="${y(v[0])}" r="4"/><circle class="fin" cx="${x(v.length-1)}" cy="${y(v[v.length-1])}" r="4"/>`;
  s+=`<text x="${X0}" y="132" text-anchor="start">${esc(fmtFecha(fs[0]))}</text><text x="${X1}" y="132" text-anchor="end">${esc(fmtFecha(fs[fs.length-1]))}</text>`;
  return `<svg class="en-peso-svg" viewBox="0 0 320 138" role="img" aria-label="Peso de ${v[0]} a ${v[v.length-1]} kilos">${s}</svg>`;
}
