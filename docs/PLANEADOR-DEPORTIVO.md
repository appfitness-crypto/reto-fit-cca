# Planeador deportivo (propuesta, enfocada en fútbol)

App para los entrenadores de las áreas deportivas del club. Prototipo: `docs/maquetas/planeador-deportivo/index.html`.

## Qué tiene
- **Temporada siempre a la vista:** una cinta arriba de cada pantalla marca la semana, el periodo y lo que falta para competir.
- **Macrociclo:** tabla por semanas con periodo, mesociclo, intensidad, volumen, cargas, capacidades, prioridades, habilidades, clases, partidos y evaluaciones. Sale del plan real, no es un dibujo. PDF en una hoja.
- **Semana por día de partido:** fuerza a 4 días, resistencia a 3, velocidad a 2 y activación en la víspera. Con una o dos clases por semana, fuerza y resistencia se alternan.
- **Ficha de clase:** datos, objetivos, criterio de logro, material, diagrama táctico y tabla de series, pausas, carga y espacio. Todo editable. PDF y texto para WhatsApp.
- **Por qué esta clase:** periodo, días al partido, habilidad, carga y variedad que la explican.
- **Revisión del plan:** siete reglas que se vuelven a calcular con cada cambio del entrenador.
- **Jugadores:** siete pruebas de campo y cuatro observaciones, una vez por mesociclo. Líneas de todo el grupo y perfil de cada quien, con asistencia, carga, notas y en qué enfocarse.
- **Ajuste con lo real:** si dos clases seguidas salen 1.5 puntos más fuertes o suaves de lo planeado, propone cambiar la siguiente.

## Archivos
`banco.js` 47 ejercicios de fútbol con su diagrama en texto · `motor.js` reglas · `graficas.js` pizarra, gráficas y PDF · `app.js` pantallas · `prueba-motor.js` pruebas (`node prueba-motor.js 1`, `2` y `3` en paralelo) · `banco-otros.js` tenis, pádel y natación en pausa. No usa IA, así que no tiene costo por uso.

## Qué viene de fuentes y qué es criterio propio
| Regla | Origen |
|---|---|
| Periodos preparatorio, competitivo y de transición; mesociclo de 2 a 8 semanas; microciclo de cerca de una semana | [EFDeportes, citando a Bompa](https://efdeportes.com/efd148/la-planificacion-deportiva-y-sus-componentes.htm) |
| Semanas de ajuste, carga, impacto y recuperación | [Coldeportes](https://www.fedecoltenis.com/userfiles/Capacitacion/2012/SENA/planificacion_entrenamiento.pdf) |
| La carga sube 4 y 3 días antes del partido y baja los últimos dos | [Encuesta en academias francesas](https://www.termedia.pl/Typical-weekly-physical-periodization-in-French-academy-soccer-teams-a-survey,78,47941,1,1.html) |
| Los nombres fuerza, resistencia y velocidad para esos días | Práctica de entrenadores ([ejemplo](https://maloneperform.substack.com/p/how-to-implement-tactical-periodisation)), no estudios que los comparen |
| Carga = minutos × esfuerzo percibido | [Haddad et al., 2017](https://www.frontiersin.org/articles/10.3389/fnins.2017.00612/full) |
| Antes de competir, bajar volumen 41-60% sin bajar intensidad. Se aplica completo a avanzados de 13 años o más; a los demás se les baja menos (criterio propio) | [Bosquet et al., 2007](https://pubmed.ncbi.nlm.nih.gov/17762369/) |
| Mejora real desde 5% en velocidad y agilidad, y 11.5% en salto y Yo-Yo | [Enright et al., juveniles de élite](https://researchonline.ljmu.ac.uk/id/eprint/6717/). En niños de club puede variar más |
| Más espacio por jugador suele subir la intensidad. La evidencia es mixta | [Revisión](https://pmc.ncbi.nlm.nih.gov/articles/PMC12418178) |
| Menores: máximo 5 días por semana de un deporte, 1 día de descanso y 2 a 3 meses al año sin él | [AAP 2007, resumen de AAFP](https://www.aafp.org/pubs/afp/issues/2007/1201/p1725.html). Hay versión 2024: falta revisarla |
| Metros por jugador (45 fuerza, 90 resistencia, 110 velocidad), peso de cada habilidad, minutos por bloque, tope de 7/10 hasta los 12 años, umbrales de las pruebas con balón | **Criterio propio. Lo validan los entrenadores del club** |
| Ejercicios y diagramas | **Redactados para el prototipo. El coordinador de fútbol debe revisarlos** |

## Fotografías
Son provisionales, de Unsplash (licencia gratuita). Para usar las del club, reemplaza el archivo en `fotos/` con el mismo nombre, en webp horizontal de 1100 × 720. Para poner foto a un ejercicio, súbela como `fotos/<id>.webp` y agrega su id a `FOTOS_PROPIAS` en `banco.js`.

| Archivo | Dónde sale | Foto en Unsplash |
|---|---|---|
| `conduccion.webp` | clases de esa habilidad | `photo-1600679472829-3044539ce8ed` |
| `pase.webp` | clases de esa habilidad | `photo-1574629810360-7efbbe195018` |
| `uno.webp` | clases de esa habilidad | `photo-1553778263-73a83bab9b0c` |
| `tiro.webp` | clases de esa habilidad | `photo-1560272564-c83b66b1ad12` |
| `posesion.webp` | clases de esa habilidad | `photo-1606925797300-0b35e9d1794e` |
| `presion.webp` | clases de esa habilidad | `photo-1543326727-cf6c39e8f84c` |
| `transicion.webp` | clases de esa habilidad | `photo-1626248801379-51a0748a5f96` |
| `salida.webp` | clases de esa habilidad | `photo-1510051640316-cee39563ddab` |
| `partido.webp` | día de partido | `photo-1431324155629-1a6deb1dec8d` |

## Para hacerla real
1. El coordinador y dos o tres entrenadores de fútbol revisan los 47 ejercicios y prueban dos semanas.
2. Fotos propias del club, con permiso firmado de quienes salgan.
3. Cuentas de entrenador y coordinador, y datos en Firebase con uso sin conexión, con la misma base de Reto Fit.
4. Aviso de privacidad y consentimiento de madres, padres o tutores antes de guardar nombres, fotos o resultados de menores.
5. Vista del coordinador y, cuando fútbol funcione, los demás deportes.

Hoy el prototipo guarda todo solo en el navegador donde se usa. Los grupos de ejemplo son inventados.
