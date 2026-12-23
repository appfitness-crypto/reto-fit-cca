# Planeador deportivo (propuesta)

App para los entrenadores de las áreas deportivas del club. Prototipo: `docs/maquetas/planeador-deportivo/index.html`.

## Cómo funciona
1. **Alta del grupo en 5 pasos:** deporte, categoría y nivel, alumnos/canchas/días, competencia, filosofía.
2. **Macrociclo:** cuenta las semanas hasta la competencia y las reparte en preparación general, específica, precompetitivo, competitivo y 2 semanas de transición.
3. **Mesociclos y semanas:** bloques de 2 a 6 semanas con ajuste, carga, impacto y recuperación. Aproximación y competencia al final.
4. **Clase:** enfoque (adaptativo, técnico, estratégico, competitivo), habilidad del día, ejercicios, minutos, series, acomodo y material según los alumnos.
5. **El entrenador ajusta:** cambia, edita, fija, mueve o escribe ejercicios; pide otra propuesta; cambia el tipo de semana.
6. **Al terminar:** registra esfuerzo (1 a 10), asistencia y notas.

El motor (`motor.js`) usa reglas y un banco de ejercicios (`banco.js`). No usa IA, así que no tiene costo por uso.

## Qué viene de fuentes y qué es criterio propio
| Regla | Origen |
|---|---|
| Periodos preparatorio, competitivo y de transición; mesociclo de 2 a 8 semanas; microciclo de cerca de una semana | [EFDeportes, citando a Bompa](https://efdeportes.com/efd148/la-planificacion-deportiva-y-sus-componentes.htm) |
| Semanas de ajuste, carga, impacto y recuperación | [Coldeportes](https://www.fedecoltenis.com/userfiles/Capacitacion/2012/SENA/planificacion_entrenamiento.pdf) |
| Carga = minutos × esfuerzo percibido | [Haddad et al., 2017](https://www.frontiersin.org/articles/10.3389/fnins.2017.00612/full) |
| Antes de competir, bajar volumen 41-60% sin bajar intensidad. Solo se aplica a avanzados de 13 años o más; a los demás se les baja 20% (criterio propio) | [Bosquet et al., 2007](https://pubmed.ncbi.nlm.nih.gov/17762369/) |
| Menores: máximo 5 días por semana de un deporte, 1 día de descanso y 2 a 3 meses al año sin él | [AAP 2007, resumen de AAFP](https://www.aafp.org/pubs/afp/issues/2007/1201/p1725.html). Hay versión 2024: falta revisarla |
| Reparto de semanas por periodo, peso de cada habilidad, minutos por bloque, esfuerzo por enfoque, tope de 7/10 en menores de 13 | **Criterio propio. Lo validan los entrenadores del club** |
| Ejercicios del banco | **Redactados para el prototipo. Cada coordinador debe revisar los de su deporte** |

## Para hacerla real
1. Dos o tres entrenadores prueban el prototipo y corrigen el banco de su deporte.
2. Cuentas de entrenador y coordinador, datos en Firebase y uso sin conexión, con la misma base de Reto Fit.
3. Vista del coordinador (qué grupos están planeados y qué clases se dieron) y PDF.
4. Golf, básquetbol, frontenis, squash, gimnasia y taekwondo.

Hoy el prototipo guarda todo solo en el navegador donde se usa.
