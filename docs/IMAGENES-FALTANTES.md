# Imágenes que faltan

Cada ejercicio usa solo su imagen del estilo de la app. Ya no aparece la foto de una persona ni la del grupo muscular: si falta la imagen se ve un ícono.

- **Ninguna sin imagen.** De las 62 que faltaban, 3 ya se ven en la app pero conviene rehacerlas (lista 1).
- **89 con una imagen parecida** (lista 2): el movimiento se reconoce, pero cambia el equipo o un detalle. Menos urgente.

## Cómo generarlas

**Tablero de control:** https://claude.ai/artifact/HTXPSAvKi6Gwuj6icWgQzH (copiar el prompt, marcar hecha y subir la imagen de cada ejercicio de la lista 1).

1. En ChatGPT, adjunta `img/ejercicios/step-up-al-cajon.webp` como referencia y pega este texto, cambiando las dos líneas entre corchetes por las del ejercicio:

```
Use the attached image as a strict style reference: same faceless dark graphite-gray matte figure (cool dark gray skin, never pale, beige or skin-toned), plain black shorts, same black running shoes with gray soles (never barefoot), same flat #0A0E13 background, same lighting, same lime #C8F23A glow treatment. Keep everything identical except the exercise and its equipment: do not copy the box unless the new exercise uses one.

New exercise: [MOVIMIENTO].
Muscles glowing lime: [MÚSCULOS].

Vertical 4:5, 1080x1350, full body visible, centered, even margins. Equipment matte black with a thin cool rim light. No text, letters, logos, watermarks, arrows, diagrams or UI.
```

2. Guarda la imagen con el nombre de la columna "Archivo" y ejecuta `python3 herramientas/preparar-imagenes.py CARPETA`.
3. Si el ejercicio está en la lista 2, quita su renglón de `EJ_IMG_PARECIDA` en `js/08-rutinas-ia-fallback.js`.

## 1. Por corregir

| Ejercicio | Archivo | Movimiento | Músculos |
|---|---|---|---|
| Bajada lenta desde el escalón | `bajada-lenta-desde-el-escalon` | heel-tap step-down, side view facing right: standing on top of a low black step placed on the LEFT, the whole supporting foot flat on the step and that knee clearly bent. The free leg reaches forward to the RIGHT, past the front edge of the step, almost straight, toes pulled up, heel just about to touch the floor in front of the step. Hips pushed slightly back, arms forward for balance. No foot behind the step. It must look like going down, not climbing up | quadriceps of the supporting leg |
| Extensión de tríceps en el piso con peso corporal | `extension-de-triceps-en-el-piso-con-peso-corporal` | bodyweight triceps extension with the hands on a low black bench, side view: straight body from heels to head, leaning toward the bench, both hands gripping its front edge, elbows bent about 90 degrees and pointing forward and down, forehead lowered just in front of the hands and below the edge of the bench. Elbows in the air, forearms not resting on anything. It must not look like a plank or a push-up | triceps |
| Saltos de patinador | `saltos-de-patinador` | skater jump landing, front view: the figure has just landed on one leg, that knee bent, torso leaning slightly forward. The other leg is crossed BEHIND the supporting leg, its foot off the floor on the opposite side, so the legs form an X. The arm opposite to the supporting leg swings across the body toward the supporting foot, the other arm opens out to the side. Lateral movement, not running forward | glutes and quadriceps of the supporting leg |

Los ejercicios de rehabilitación (muñeca, tobillo, cuello…) no están en la lista: el protocolo los muestra solo como texto.

## 2. Con imagen parecida

| Ejercicio | Archivo propio | Imagen que usa hoy |
|---|---|---|
| Sentadilla con peso corporal | `sentadilla-con-peso-corporal` | `sentadilla-profunda` |
| Sentadilla con pausa abajo | `sentadilla-con-pausa-abajo` | `sentadilla-profunda` |
| Sentadilla completa controlada | `sentadilla-completa-controlada` | `sentadilla-profunda` |
| Sentadilla con mochila al pecho | `sentadilla-con-mochila-al-pecho` | `sentadilla-con-disco-al-pecho` |
| sentadilla sumo | `sentadilla-sumo` | `sentadilla-sumo-con-mancuerna` |
| Sentadilla cosaca | `sentadilla-cosaca` | `desplante-lateral` |
| desplante hacia atrás | `desplante-hacia-atras` | `zancadas-alternas` |
| Desplante deslizado con toalla | `desplante-deslizado-con-toalla` | `zancadas-alternas` |
| Zancada lateral en casa | `zancada-lateral-en-casa` | `desplante-lateral` |
| Sentadilla búlgara con apoyo en silla | `sentadilla-bulgara-con-apoyo-en-silla` | `sentadilla-bulgara` |
| Sentadilla búlgara con mochila | `sentadilla-bulgara-con-mochila` | `sentadilla-bulgara` |
| Sentadilla búlgara asistida (rango parcial) | `sentadilla-bulgara-asistida-rango-parcial` | `sentadilla-bulgara` |
| Subida a la silla | `subida-a-la-silla` | `step-up-al-cajon` |
| Subida al escalón con mochila | `subida-al-escalon-con-mochila` | `step-up-al-cajon` |
| Sentadilla en pared con mochila | `sentadilla-en-pared-con-mochila` | `sentadilla-isometrica-en-pared` |
| Sentadilla a una pierna asistida (mini) | `sentadilla-a-una-pierna-asistida-mini` | `sentadilla-a-una-pierna-asistida-en-trx` |
| Sentadilla goblet con kettlebell | `sentadilla-goblet-con-kettlebell` | `sentadilla-goblet` |
| Puente de glúteo con pies en la silla | `puente-de-gluteo-con-pies-en-la-silla` | `puente-isometrico-con-talones-elevados` |
| Curl de femoral con silla | `curl-de-femoral-con-silla` | `puente-isometrico-con-talones-elevados` |
| Hip thrust con espalda en la silla | `hip-thrust-con-espalda-en-la-silla` | `hip-thrust-con-disco` |
| Hip thrust con mochila | `hip-thrust-con-mochila` | `hip-thrust-con-disco` |
| Hip thrust unilateral en silla | `hip-thrust-unilateral-en-silla` | `hip-thrust-a-una-pierna` |
| Patada de glúteo en cuatro apoyos | `patada-de-gluteo-en-cuatro-apoyos` | `patada-de-gluteo-con-banda` |
| Hidrante con liga | `hidrante-con-liga` | `fire-hydrant-en-cuadrupedia` |
| Peso muerto rumano con mochila | `peso-muerto-rumano-con-mochila` | `peso-muerto-rumano-con-mancuernas` |
| Peso muerto rumano ligero | `peso-muerto-rumano-ligero` | `peso-muerto-rumano-con-mancuernas` |
| Peso muerto a una pierna | `peso-muerto-a-una-pierna` | `peso-muerto-a-una-pierna-con-mancuerna` |
| Peso muerto con kettlebell | `peso-muerto-con-kettlebell` | `peso-muerto-rumano-con-mancuernas` |
| Curl de femoral con toalla | `curl-de-femoral-con-toalla` | `curl-femoral-deslizando-con-discos` |
| Puente deslizado a una pierna | `puente-deslizado-a-una-pierna` | `curl-femoral-deslizando-con-discos` |
| Swing con kettlebell a una mano | `swing-con-kettlebell-a-una-mano` | `swing-con-kettlebell` |
| Balanceo de cadera con mochila | `balanceo-de-cadera-con-mochila` | `swing-con-kettlebell` |
| Lagartija con bajada lenta | `lagartija-con-bajada-lenta` | `lagartijas` |
| Lagartija con codos pegados | `lagartija-con-codos-pegados` | `lagartijas-diamante` |
| Lagartija con pausa abajo | `lagartija-con-pausa-abajo` | `aguante-isometrico-en-lagartija-abajo` |
| Lagartija con pies elevados | `lagartija-con-pies-elevados` | `lagartijas-declinadas-pies-elevados` |
| Lagartija con pies en la pared | `lagartija-con-pies-en-la-pared` | `lagartijas-declinadas-pies-elevados` |
| Lagartija inclinada en el borde de la silla | `lagartija-inclinada-en-el-borde-de-la-silla` | `lagartijas-inclinadas-manos-elevadas` |
| Press de pecho en el piso con mochilas | `press-de-pecho-en-el-piso-con-mochilas` | `press-en-el-suelo-con-mancuernas` |
| Press cerrado en el piso con mancuernas | `press-cerrado-en-el-piso-con-mancuernas` | `press-en-el-suelo-con-mancuernas` |
| Fondos en silla con rodillas dobladas | `fondos-en-silla-con-rodillas-dobladas` | `fondos-en-banco` |
| Extensión de tríceps con mochila | `extension-de-triceps-con-mochila` | `extension-de-triceps-con-disco-sobre-la-cabeza` |
| Press de pecho con liga a la espalda | `press-de-pecho-con-liga-a-la-espalda` | `press-de-pecho-con-banda` |
| Press inclinado con liga | `press-inclinado-con-liga` | `press-de-pecho-con-banda` |
| Remo a una mano apoyado en la silla | `remo-a-una-mano-apoyado-en-la-silla` | `remo-con-mancuerna` |
| Remo con kettlebell | `remo-con-kettlebell` | `remo-con-mancuerna` |
| Remo invertido bajo una mesa firme | `remo-invertido-bajo-una-mesa-firme` | `remo-invertido-en-smith` |
| Pullover con mochila | `pullover-con-mochila` | `pullover-con-mancuerna` |
| Superman alterno | `superman-alterno` | `superman` |
| Pájaro con mochila | `pajaro-con-mochila` | `pajaros-con-mancuerna` |
| Jalón a la cara con toalla | `jalon-a-la-cara-con-toalla` | `face-pull-con-banda` |
| Dominada con liga de asistencia | `dominada-con-liga-de-asistencia` | `dominadas` |
| Curl de bíceps con mochila | `curl-de-biceps-con-mochila` | `curl-con-disco` |
| Curl con pausa en 90° | `curl-con-pausa-en-90` | `curl-isometrico-a-90` |
| Curl martillo con garrafón o mochila | `curl-martillo-con-garrafon-o-mochila` | `curl-martillo` |
| Curl con kettlebell | `curl-con-kettlebell` | `curl-de-biceps` |
| Curl con liga pisada | `curl-con-liga-pisada` | `curl-con-banda` |
| Curl martillo con liga | `curl-martillo-con-liga` | `curl-con-banda` |
| Encogimientos con liga pisada | `encogimientos-con-liga-pisada` | `encogimientos-con-mancuernas` |
| Encogimientos con mochila | `encogimientos-con-mochila` | `encogimientos-con-mancuernas` |
| Encogimientos con Barra | `encogimientos-con-barra` | `encogimientos-en-smith` |
| Remo al mentón con liga | `remo-al-menton-con-liga` | `remo-al-menton-agarre-ancho` |
| Press de hombro con kettlebell | `press-de-hombro-con-kettlebell` | `press-de-hombro-con-mancuernas` |
| Press de hombro con mochila | `press-de-hombro-con-mochila` | `press-de-hombro-con-mancuernas` |
| Elevaciones laterales con botellas o garrafones | `elevaciones-laterales-con-botellas-o-garrafones` | `elevaciones-laterales` |
| Plancha con mochila en la espalda | `plancha-con-mochila-en-la-espalda` | `plancha-con-disco-en-la-espalda` |
| Plancha frontal y lateral | `plancha-frontal-y-lateral` | `plancha-frontal` |
| Plancha y anti-rotación | `plancha-y-anti-rotacion` | `plancha-con-toque-de-hombro` |
| Balanceo hollow | `balanceo-hollow` | `hollow-hold` |
| Dead bug con liga | `dead-bug-con-liga` | `dead-bug` |
| Crunch con toalla en las manos | `crunch-con-toalla-en-las-manos` | `crunch-abdominal` |
| Abdominal con mochila al pecho | `abdominal-con-mochila-al-pecho` | `crunch-abdominal` |
| Giro ruso | `giro-ruso` | `giro-ruso-con-disco` |
| Giro ruso con mochila | `giro-ruso-con-mochila` | `giro-ruso-con-disco` |
| Rodillo con toalla | `rodillo-con-toalla` | `rueda-abdominal` |
| Saltos de tijera con zancada | `saltos-de-tijera-con-zancada` | `zancada-con-salto` |
| Escaladores cruzados | `escaladores-cruzados` | `escaladores` |
| Sprint en el lugar | `sprint-en-el-lugar` | `sprints` |
| Trote suave | `trote-suave` | `trote-en-caminadora` |
| Caminata rápida | `caminata-rapida` | `caminata-inclinada` |
| Subir y bajar escaleras | `subir-y-bajar-escaleras` | `escaladora-stair-climber` |
| Elevación de talones con mochila | `elevacion-de-talones-con-mochila` | `aguante-de-pantorrilla-en-punta` |
| Elevación de talones sentado | `elevacion-de-talones-sentado` | `pantorrilla-sentado-en-maquina` |
| Aperturas en el piso con mancuernas | `aperturas-en-el-piso-con-mancuernas` | `aperturas-con-mancuernas` |
| Aperturas en el piso con mochila | `aperturas-en-el-piso-con-mochila` | `aperturas-con-mancuernas` |
| Remo inclinado con mochila | `remo-inclinado-con-mochila` | `remo-con-barra` |
| Círculos de brazos con control | `circulos-de-brazos-con-control` | `circulos-de-hombro` |
| Hip Thrust con Banda | `hip-thrust-con-banda` | `hip-thrust` |
| Puente de glúteo a una pierna | `puente-de-gluteo-a-una-pierna` | `hip-thrust-a-una-pierna` |
