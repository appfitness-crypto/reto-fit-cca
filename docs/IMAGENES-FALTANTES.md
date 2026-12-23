# Imágenes que faltan

Cada ejercicio usa solo su imagen del estilo de la app. Ya no aparece la foto de una persona ni la del grupo muscular: si falta la imagen se ve un ícono.

- **27 sin imagen** (lista 1): en pantalla se ve el ícono.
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

## 1. Sin imagen

| Ejercicio | Archivo | Movimiento | Músculos |
|---|---|---|---|
| Bajada lenta desde el escalón | `bajada-lenta-desde-el-escalon` | slow eccentric step-down, side view: one foot flat on top of a low black step with that knee clearly bent, the other leg reaching forward and down off the step, its heel just above the floor, hands on hips, torso upright. The black step must be clearly visible; not walking, not on tiptoes | quadriceps |
| Rodillas altas en el lugar | `rodillas-altas-en-el-lugar` | running in place with high knees, one knee above hip height, opposite arm forward | hip flexors, quadriceps and calves |
| Talones al glúteo en el lugar | `talones-al-gluteo-en-el-lugar` | butt kicks running in place, one heel touching the glute | hamstrings and calves |
| Saltos de patinador | `saltos-de-patinador` | skater jump: landing sideways on one bent leg, other leg crossed behind, opposite arm forward | glutes and quadriceps |
| Paso lateral con brazos | `paso-lateral-con-brazos` | side step with both arms opened out to shoulder height, light aerobic movement | shoulders and legs, soft glow |
| Marcha rápida en el lugar | `marcha-rapida-en-el-lugar` | brisk marching in place, one knee at hip height, elbows bent | quadriceps and calves, soft glow |
| Sombra de box | `sombra-de-box` | shadow boxing: guard stance, one arm throwing a straight punch, other hand at the chin, bare hands | shoulders, core and calves |
| Burpee sin salto | `burpee-sin-salto` | no-jump burpee: high plank position in front, a semi-transparent darker ghost of the same figure standing tall behind | chest, core and quadriceps |
| Desplazamientos laterales en cuclillas | `desplazamientos-laterales-en-cuclillas` | lateral shuffle in a low athletic squat stance, one foot stepping sideways, hands ready in front | quadriceps and glutes |
| Baile cardio libre | `baile-cardio-libre` | dance cardio: dynamic step with one arm up and hips turned, joyful athletic pose | legs and core, soft glow |
| Thruster con mochila | `thruster-con-mochila` | thruster with a black backpack: standing tall pressing it overhead, a semi-transparent darker ghost in a squat holding it at the chest | quadriceps, glutes and shoulders |
| Cargada y press con kettlebell | `cargada-y-press-con-kettlebell` | kettlebell clean and press: one kettlebell pressed overhead, a darker ghost holding it in the rack position | shoulders, glutes and core |
| Halo con kettlebell | `halo-con-kettlebell` | kettlebell halo: standing, holding a kettlebell by the horns and circling it behind the head | shoulders and core |
| Molino con kettlebell | `molino-con-kettlebell` | kettlebell windmill: one kettlebell locked out overhead, hips pushed to the side, other hand reaching to the foot | obliques and shoulders |
| Levantada turca sin peso | `levantada-turca-sin-peso` | Turkish get-up without weight: half-kneeling transition, one hand on the floor, other fist straight up to the ceiling | core and shoulders |
| Caminata del oso | `caminata-del-oso` | bear crawl on hands and toes, knees hovering just above the floor, opposite hand and foot moving forward | shoulders, core and quadriceps |
| Gusano (inchworm) | `gusano-inchworm` | inchworm: legs straight, hips high, hands walking forward on the floor | hamstrings, core and shoulders |
| Arrastre del oso con toallas | `arrastre-del-oso-con-toallas` | bear drag: bear crawl position with each foot on a small towel sliding on the floor | core and shoulders |
| Salto al cajón | `salto-al-cajon` | box jump: both feet in the air just above a black plyo box, knees bent, arms forward | quadriceps, glutes and calves |
| Equilibrio en un pie | `equilibrio-en-un-pie` | single-leg balance, other knee raised to hip height, arms slightly out | calf and glute of the standing leg |
| Fortalecimiento de muñeca | `fortalecimiento-de-antebrazo-y-muneca` | seated wrist curl on a bench, forearm resting on the thigh, a light dumbbell in the hand | forearms |
| Split activo | `split-activo` | active front split close to the floor, torso tall, hands lightly on the floor | hip flexors, hamstrings and adductors |
| Aterrizaje controlado (drop jump) | `aterrizaje-controlado-drop-jump` | soft drop landing: feet just touching the floor in front of a low black box, knees bent and aligned, arms back | quadriceps, glutes and calves |
| Split-step reactivo | `split-step-reactivo` | split step: small hop on the balls of both feet, knees soft, hands ready in front, no racket | calves and quadriceps |
| Ejercicio de reacción (pelota) | `ejercicio-de-reaccion-pelota` | reaction drill: low athletic stance, one hand reaching out to catch a small falling ball | quadriceps and forearm |
| Patada controlada con banda | `patada-controlada-con-banda` | standing controlled front kick with a resistance band around the ankle anchored behind | hip flexors and quadriceps |
| Salto con giro controlado | `salto-con-giro-controlado` | half-turn jump: figure in the air rotating, arms close, knees soft | quadriceps, calves and core |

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
