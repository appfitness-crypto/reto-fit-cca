/* ═══ rutinas ia fallback ═══
   Fitness System Pro · módulo cargado por index.html en orden (script clásico: comparte el ámbito global).
   No cambia la lógica: es el mismo código que antes vivía dentro de index.html. ═══ */
// ═════════════════════════════════════════
// GENERACIÓN DE RUTINA (IA + fallback)
// Filosofía del entrenador intacta
// ═════════════════════════════════════════
// ── Traduce la filosofía del entrenador elegido en instrucciones concretas para la IA ──
// Si el socio no eligió entrenador o ese entrenador aún no llenó su filosofía,
// se usa la base clínica del club (comportamiento histórico, sin cambios).
function detalleFilosofiaAvanzada(ph,objetivo){
  const L=[];
  const per={lineal:'lineal (subir carga bloque a bloque)',ondulante:'ondulante (días pesados, medios y ligeros en la misma semana)',bloques:'por bloques (acumulación → intensificación → descarga)',conjugada:'conjugada (fuerza máxima y velocidad en la misma semana)'}[ph.structure&&ph.structure.periodization];
  if(per) L.push('Periodización: '+per+'.');
  const d=ph.dosis||{};
  if(d.fuerza||d.hipertrofia||d.resistencia) L.push(`Rangos de reps del entrenador: fuerza ${d.fuerza||'3-6'}, hipertrofia ${d.hipertrofia||'8-12'}, resistencia ${d.resistencia||'15-20'}.`);
  const NM={F:'fuerza',H:'hipertrofia',R:'resistencia',P:'potencia'};
  const tab=['F','H','R','P'].map(k=>{ const x=[(d.series||{})[k]&&d.series[k]+' series',(d.desc||{})[k]&&'descanso '+d.desc[k],(d.pct||{})[k]&&d.pct[k]+'% 1RM'].filter(Boolean); return x.length?NM[k]+': '+x.join(', '):''; }).filter(Boolean);
  if(tab.length) L.push('Dosis del entrenador — '+tab.join('; ')+'.');
  const st=ph.structure||{}, ses0=ph.sesion||{};
  if(st.frecuencia) L.push('Frecuencia por músculo: '+st.frecuencia+' vez/veces por semana.');
  if(ses0.duracion||ses0.ejercicios) L.push('Sesión: '+[ses0.duracion&&ses0.duracion+' min',ses0.ejercicios&&ses0.ejercicios+' ejercicios de trabajo'].filter(Boolean).join(', ')+' (sin contar calentamiento).');
  if(ses0.seguidos) L.push('Días seguidos: '+{nunca:'nunca el mismo músculo dos días seguidos',ligero:'el segundo día va ligero',si:'se permite sin ajuste'}[ses0.seguidos]+'.');
  const m=ph.metodos||{};
  if((m.favoritos||[]).length) L.push('Métodos FAVORITOS (úsalos con prioridad cuando el nivel lo permita): '+m.favoritos.map(id=>KB_METODOS[id]?KB_METODOS[id].nm:id).join(', ')+'.');
  if((m.evita||[]).length) L.push('Métodos que este entrenador NO usa: '+m.evita.map(id=>KB_METODOS[id]?KB_METODOS[id].nm:id).join(', ')+'.');
  if(m.frecuencia) L.push('Densidad de métodos: '+['','casi rutinas limpias','pocos métodos','moderada','muchos métodos','método en casi cada ejercicio'][m.frecuencia]+'.');
  if(m.principiantes) L.push('Con principiantes: '+{no:'sin métodos, técnica primero',basicos:'solo tempo, pausas y superserie antagonista',si:'también métodos intermedios si hay buena técnica'}[m.principiantes]+'.');
  const se=ph.seleccion||{};
  if(se.libreVsMaquina) L.push('Equipo preferido: '+(se.libreVsMaquina>=4?'peso libre':se.libreVsMaquina<=2?'máquinas y poleas':'mezcla de peso libre y máquinas')+'. Trabajo unilateral: '+(se.unilateral>=4?'mucho':se.unilateral<=2?'poco':'moderado')+'.');
  if(se.firma) L.push('Ejercicios firma (inclúyelos cuando encajen): '+se.firma);
  const PAT={sentadilla:'sentadilla',bisagra:'bisagra de cadera',empujeH:'empuje horizontal',empujeV:'empuje vertical',jalonH:'remo',jalonV:'jalón vertical',unilateral:'zancada/unilateral',cargar:'cargar (farmer)',antirrotacion:'antirrotación',rotacion:'rotación'};
  const pats=(Array.isArray(se.patrones)?se.patrones:Object.values(se.patrones||{})).filter(x=>PAT[x]);
  if(pats.length) L.push('Patrones OBLIGATORIOS en la semana: '+pats.map(x=>PAT[x]).join(', ')+'.');
  if(se.halterofilia) L.push('Halterofilia: '+{no:'no la usa',variantes:'solo variantes (swing, jalón alto)',avanzados:'movimientos completos solo con avanzados'}[se.halterofilia]+'.');
  if(se.pliometria) L.push('Pliometría: '+{no:'no la usa',deportistas:'solo con deportistas',intermedio:'desde nivel intermedio',todos:'con todos en baja intensidad'}[se.pliometria]+'.');
  if(se.nunca) L.push('NUNCA programar: '+se.nunca);
  const ss=ph.sesion||{};
  // El calentamiento ya no va aquí: lo define el bloque "Cómo inicias tu sesión" (js/78-calentamiento-coach.js)
  const txt={orden:{compuesto:'compuesto pesado primero y aislamiento al final',preagot:'a veces pre-agotamiento antes del compuesto',prioridad:'primero lo que el socio más necesita'},
    tempo:{controlado:'bajada lenta y controlada siempre',explosivo:'bajada controlada y subida explosiva',fase:'según la fase'},
    core:{diario:'algo de core en cada sesión',semanal:'2-3 bloques de core por semana',integrado:'core integrado en los compuestos'},
    cardio:{dias:'días propios de cardio',final:'bloque corto de zona 2 al final',intervalos:'intervalos y circuitos metabólicos',objetivo:'según el objetivo del socio'}};
  const ses=Object.keys(txt).filter(k=>ss[k]&&txt[k][ss[k]]).map(k=>k+': '+txt[k][ss[k]]);
  if(ses.length) L.push('Estructura de sesión — '+ses.join('; ')+'.');
  const hp=ph.horaPico||{};
  if(hp.sustitucion) L.push('Opciones por área ocupada: prefiere '+{maquina:'máquina o polea con el mismo enfoque',mancuernas:'mancuernas o zona funcional',corporal:'peso corporal y bandas',metodo:'cambiar el método con el equipo disponible'}[hp.sustitucion]+'.'+(hp.nota?' Mensaje al socio: '+hp.nota:''));
  if(typeof progIA==='function') L.push(...progIA(ph,objetivo));
  if(typeof cuidadoIA==='function') L.push(...cuidadoIA(ph));
  if(ph.sampleRoutineNote) L.push('SESIÓN TÍPICA DE ESTE ENTRENADOR (imita su estilo): '+ph.sampleRoutineNote);
  if(typeof filoModeloIA==='function'){ const mi=filoModeloIA(ph,objetivo); if(mi) L.push(mi.replace(/^   - /,'')); }   // su rutina modelo para el objetivo de este socio
  return L.map(x=>'   - '+x).join('\n');
}
function construirFilosofiaEntrenador(){
  const ent = entRutina(qAnswers.entrenadorId);
  const ph = ent && ent.filosofia;
  const BASE = `1. DIAGNÓSTICO ANTES QUE RUTINA
   Leer el perfil completo antes de prescribir cualquier ejercicio. Las limitaciones físicas no son obstáculos, son variables de diseño.

2. PROPIOCEPCIÓN NEUROSENSITIVA
   Cada ejercicio DEBE incluir una nota de dónde sentir el estímulo: qué músculo, en qué ángulo, hacia dónde dirigir la sensación. No es solo "haz el movimiento", es "siente este músculo en esta dirección". El campo "tip" de cada ejercicio DEBE ser una instrucción propioceptiva, no solo técnica genérica.
   Ejemplo correcto: "En el jalón al pecho, lleva los codos hacia las caderas mientras sientes la contracción del dorsal ancho justo debajo de la axila. Varía el ángulo del tronco para sentir diferente zona del dorsal."
   Ejemplo incorrecto: "Mantén la espalda recta."

3. SECUENCIA DE FASES (RESPETAR SIEMPRE)
   Fuerza → Resistencia → Hipertrofia
   No saltarse fases. El músculo debe poder aguantar antes de crecer. Los tendones y ligamentos necesitan adaptarse antes de trabajar en volumen.

4. LESIONES = SUSTITUCIÓN, NO ELIMINACIÓN
   Si hay lesión en rodilla: no sentadilla, PERO sí trabajar cuádriceps con prensa en rango parcial, extensión de rodilla controlada, isométricos de cuádriceps en camilla, step-ups bajos. Nunca eliminar el grupo muscular.
   Si hay lesión en hombro: no press militar, PERO sí elevaciones frontales con mancuerna ligera, trabajo de manguito rotador, cables en ángulos bajos.
   Si hay lesión lumbar: no peso muerto convencional, PERO sí peso muerto rumano con poco peso, extensiones en máquina, bird-dog, puentes de glúteo.

5. CARDIO = FUNCIÓN CARDIOVASCULAR
   El cardio no va al final como "quema de grasa". Es trabajo cardiovascular-respiratorio integrado. El déficit calórico se genera incrementando la actividad total, no con cardio de castigo. Las sesiones de cardio son sesiones de entrenamiento cardiovascular con propósito.

6. CRITERIO DE AJUSTE ANTE ESTANCAMIENTO
   Reevaluar técnica y estímulo antes de aumentar cargas.`;

  if(!ph || !ph.tagline) return BASE;

  const NOMBRES_PRIORIDAD={fuerza:'fuerza máxima',hipertrofia:'hipertrofia / estética',movilidad:'movilidad y prevención',rendimiento:'rendimiento deportivo',funcional:'entrenamiento funcional'};
  const pr = ph.priorities||{};
  const top = Object.entries(pr).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k])=>NOMBRES_PRIORIDAD[k]||k);
  const metodoTxt = {rpe:'RPE (esfuerzo percibido)',rir:'RIR (repeticiones en reserva)',porcentajes:'porcentajes de 1RM',fallo:'series al fallo'}[ph.structure?.method] || 'el criterio del entrenador según la sesión';
  const progresoTxt = {numeros:'números concretos: peso, reps y cargas',calidad:'calidad de movimiento antes que números',mixto:'una mezcla de números y calidad de movimiento'}[ph.progressStyle] || 'una combinación de números y técnica';
  const variedadAlta = (ph.exerciseStyle && ph.exerciseStyle.variety || 3) >= 4;
  const variedadTxt = variedadAlta
    ? 'Prioriza ALTA VARIEDAD de ejercicios — evita repetir los mismos movimientos semana a semana, busca estímulos distintos que mantengan al cuerpo adaptándose.'
    : 'Prioriza POCOS MOVIMIENTOS DOMINADOS — repite los ejercicios base de la semana y progresa sobre ellos en vez de rotar constantemente.';
  const descansoTxt = (ph.exerciseStyle && ph.exerciseStyle.restStyle==='autorregulado')
    ? 'El descanso entre series es autorregulado (según sensación de recuperación del socio), no un tiempo fijo.'
    : 'El descanso entre series es un tiempo fijo y consistente entre sets.';

  return `1. ESTA ES LA FILOSOFÍA PERSONAL DEL ENTRENADOR ELEGIDO — NO USES UN ENFOQUE GENÉRICO
   Frase que la resume: "${ph.tagline}"
   Prioriza especialmente: ${top.join(' y ')}.
   Mide el progreso del socio principalmente con: ${progresoTxt}.

2. ESTRUCTURA Y MÉTODO DE ESTE ENTRENADOR
   ${ph.structure && ph.structure.split ? 'Forma de organizar la semana que suele usar: '+ph.structure.split : 'Organiza la semana según el split recomendado más abajo.'}
   Dosifica la intensidad con: ${metodoTxt}.
   ${variedadTxt}
   ${descansoTxt}

2b. DETALLE DEL ESTILO DE ESTE ENTRENADOR
${detalleFilosofiaAvanzada(ph,qAnswers.objetivo)||'   (sin detalle adicional)'}

3. PROPIOCEPCIÓN NEUROSENSITIVA (se mantiene siempre, sin importar el entrenador)
   Cada ejercicio DEBE incluir una nota de dónde sentir el estímulo: qué músculo, en qué ángulo, hacia dónde dirigir la sensación. El campo "tip" DEBE ser instrucción propioceptiva específica, no técnica genérica.

4. LESIONES = SUSTITUCIÓN, NO ELIMINACIÓN
   Si hay lesión en rodilla: no sentadilla, PERO sí prensa en rango parcial, extensión controlada, isométricos, step-ups bajos. Nunca eliminar el grupo muscular.
   Si hay lesión en hombro: no press militar, PERO sí elevaciones frontales ligeras, manguito rotador, cables en ángulos bajos.
   Si hay lesión lumbar: no peso muerto convencional, PERO sí peso muerto rumano ligero, extensiones en máquina, bird-dog, puentes de glúteo.

5. CARDIO = FUNCIÓN CARDIOVASCULAR
   El cardio no es "quema de grasa" al final. Es entrenamiento cardiovascular con propósito propio, integrado a la semana.

6. CRITERIO DE ESTE ENTRENADOR ANTE UN ESTANCAMIENTO
   ${ph.adjustmentPhilosophy || 'Reevaluar técnica y estímulo antes de aumentar cargas.'}`;
}

// ── Endpoint del proxy de IA (Cloudflare Worker). Vacío = usar plantillas. ──
const AI_ENDPOINT = (typeof GYM!=='undefined' && GYM.aiEndpoint) || '';   // se configura en js/config.js (aiEndpoint)

async function generarRutina(){
  qAnswers.dias = parseInt(document.getElementById('qr-dias').value);
  qAnswers.edad = parseInt(document.getElementById('qr-edad').value);
  qAnswers.peso = parseInt(document.getElementById('qr-peso').value);
  qAnswers.estatura = parseInt(document.getElementById('qr-est').value);
  { const c=parseInt((document.getElementById('qi-cintura')||{}).value), m=qAnswers.estatura/100; qAnswers.cintura=cinturaValida(c,qAnswers.estatura,m?qAnswers.peso/(m*m):0); }
  const q11sel=document.querySelector('#qq11 .opt.sel');
  if(q11sel) qAnswers.cardio=q11sel.querySelector('.ol').textContent.trim();
  registroPrepararGeneracion();   // lesión primero → plan de rehabilitación (js/46-registro-objetivo.js)

  go('s-loading');

  // Deporte en casa: rutina con el motor de casa y el equipo que tiene
  if(qAnswers.objetivo==='RENDIMIENTO DEPORTIVO' && qAnswers.entorno==='casa'){
    setTimeout(()=>mostrarPreview(planCasaRegistro()||buildFallback()), 600);
    return;
  }

  // Rehabilitación, rendimiento deportivo y flexibilidad usan planes estructurados
  // (no dependen del modelo de IA para garantizar la base clínica/deportiva)
  if(['REHABILITACIÓN','RENDIMIENTO DEPORTIVO','FLEXIBILIDAD'].includes(qAnswers.objetivo)){
    setTimeout(()=>mostrarPreview(buildFallback()), 600);
    return;
  }

  try{
    const edad=qAnswers.edad;
    const limitaciones=qAnswers.limitaciones.join(', ')||'Ninguna';
    const zonas=qAnswers.zonas.join(', ')||'General';
    const dias=qAnswers.dias, nivel=qAnswers.nivel, objetivo=qAnswers.objetivo;
    const tieneEdadJoven = edad<=35;
    const tieneLesion = limitaciones!=='Ninguna' && !limitaciones.includes('Sin limitaciones');

    // Cruce días × clases grupales: solo estos días "puro" llevan el split completo de abajo
    const deriv=derivarDiasEntrenamiento();
    const nFull=deriv.puro.length;
    const splitMap={
      0:'Sin sesión completa de gimnasio esta semana — toda la carga fuerte la cubren sus clases grupales; solo agrega sesiones ligeras en los días marcados como complemento en el mapa de abajo.',
      1:'Full Body (1 sesión completa a la semana)',
      2:'Full Body A / Full Body B',
      3:'Full Body (3 sesiones variadas)',
      4:'Torso / Pierna (2+2)',
      5:'Torso / Pierna + 1 sesión de accesorios',
      6:'División por grupos musculares (Push/Pull/Legs o similar)',
    };
    const entIA=entRutina(qAnswers.entrenadorId), spIA=nFull?metSplitTipos(entIA&&entIA.filosofia, nFull, nivelNum(qAnswers.nivel)):null;
    const splitRecomendado=spIA ? 'Split del entrenador: '+splitRecuperacion(deriv.puro, spIA.tipos, entIA.filosofia.sesion&&entIA.filosofia.sesion.seguidos).map(x=>x[0]).join(' / ')
      : splitMap[nFull]!==undefined?splitMap[nFull]:splitMap[4];

    let faseInicial='';
    if(tieneLesion){
      faseInicial='FASE 1 — REHABILITACIÓN Y FUERZA BASE: El socio tiene limitación física. OBLIGATORIO: iniciar con ejercicios isométricos de baja carga en la zona afectada, sustituir movimientos que impliquen carga directa sobre la lesión (NO eliminar el grupo muscular, SUSTITUIR con ejercicios alternativos que trabajen los mismos músculos sin agravar la zona). Secuencia: Fuerza isométrica → Resistencia → Hipertrofia.';
    } else if(objetivo==='GANAR MÚSCULO' && tieneEdadJoven){
      faseInicial='FASE INICIAL — HIPERTROFIA CON BASE DE FUERZA: Socio joven sin lesiones. Tendones y articulaciones en buen estado. Puede entrar directamente a rangos de hipertrofia (8-12 reps) combinando con trabajo de fuerza (4-6 reps en ejercicios compuestos). Recuperación rápida permite mayor volumen. Nutrición: superávit calórico natural, sin restricción, aumentar ingesta conforme aumente el gasto.';
    } else if(objetivo==='GANAR MÚSCULO' && !tieneEdadJoven){
      faseInicial='FASE INICIAL — FUERZA PRIMERO: Socio adulto (+35 años). Las fibras musculares existen pero están subutilizadas. Empezar con rangos de fuerza (5-6 reps, peso moderado-alto, buena técnica) para activar fibras sin sobrecargar articulaciones. Progresar a resistencia y luego hipertrofia. Recuperación más lenta: respetar descansos entre sesiones.';
    } else if(objetivo==='RECOMPOSICIÓN CORPORAL'){
      faseInicial='FASE INICIAL — RECOMPOSICIÓN: Bajar grasa y ganar músculo a la vez. Entrenamiento de fuerza e hipertrofia como base (compuestos 6-10 reps, accesorios 10-15), cardio moderado 2-3 veces por semana. Calorías cerca del mantenimiento con proteína alta. El progreso se mide en fuerza, medidas y fotos más que en la báscula.';
    } else if(objetivo==='PERDER PESO'){
      faseInicial='FASE INICIAL — FUERZA Y ACTIVIDAD: El cardio NO es para quemar calorías al final: es trabajo cardiovascular-respiratorio. El déficit calórico se genera incrementando la actividad física total. Aumentar el gasto calórico progresivamente mediante el entrenamiento. Indicar al socio que sentirá más hambre: debe controlarla sin restricción extrema. Empezar con fuerza base y resistencia muscular para preservar masa magra.';
    } else if(objetivo==='FUERZA PURA'){
      faseInicial='FASE INICIAL — FUERZA MÁXIMA: Trabajo en rangos de 3-6 reps con pesos altos. Movimientos compuestos como eje. Si el socio ya tiene experiencia, romper el patrón anterior cambiando el split o la metodología (si venía haciendo por grupos musculares → pasar a torso/pierna o full body, y viceversa). Introducir métodos como piramidal o series descendentes si el socio ya los conoce.';
    } else {
      faseInicial='FASE INICIAL — RESISTENCIA Y BASE FUNCIONAL: Mezcla de trabajo funcional y pesos libres. Progresión desde estímulos básicos hacia mayor intensidad.';
    }

    const cambioMetodologia = nivel==='AVANZADO'
      ? 'IMPORTANTE — SOCIO EXPERIMENTADO: Sacar al socio de su rutina habitual para crear nuevo estímulo. Si venía haciendo por grupos musculares → usar Torso/Pierna o Full Body. Si venía haciendo Full Body → dividir en grupos. El objetivo es que el cuerpo reciba un estímulo diferente al que estaba acostumbrado. Puedes introducir métodos avanzados: piramidal, series descendentes, rest-pause, superseries.'
      : '';

    const filosofiaEntBlock = construirFilosofiaEntrenador();
    const conocimientoBlock = bloqueConocimientoIA(ctxQuiz());
    const diasSemanaTexto = (qAnswers.diasSemana&&qAnswers.diasSemana.length===dias)
      ? qAnswers.diasSemana.map(k=>DIAS_NAMES[k]).join(', ')
      : '';
    const mapaDiasBlock = bloqueMapaDias();
    const clasesBlock = bloqueClasesGrupales();

    const prompt = `Eres el sistema de generación de rutinas de ${GYM.nombre}. Tu trabajo es generar rutinas que reflejen EXACTAMENTE la filosofía y metodología del entrenador a cargo — NO una plantilla genérica.

═══════════════════════════════════════════
FILOSOFÍA DEL ENTRENADOR (SEGUIR AL PIE DE LA LETRA)
═══════════════════════════════════════════

${filosofiaEntBlock}

7. SPLIT POR DÍAS DE ENTRENAMIENTO
   ${splitRecomendado}
   Este split se reparte ÚNICAMENTE entre los días marcados "GIMNASIO COMPLETO" en el mapa de días de abajo. NO lo repartas en los demás días.

7b. MAPA DE DÍAS DE LA SEMANA (obligatorio — cruza los días que el socio puede entrenar con sus clases grupales; no lo cambies ni lo reinterpretes)
${mapaDiasBlock}
   Regla de carga: en los días de GIMNASIO LIGERO / COMPLEMENTARIO la sesión debe ser notablemente MÁS CORTA (2-4 ejercicios, series bajas, lejos del fallo) que en un día de GIMNASIO COMPLETO — el socio ya entrenó fuerte en su clase ese día; la meta es complementar, nunca sumar dos entrenamientos completos en un solo día.

8. FASE INICIAL PARA ESTE PERFIL
   ${faseInicial}

${cambioMetodologia ? '9. '+cambioMetodologia : ''}
${clasesBlock}
═══════════════════════════════════════════
BASE DE CONOCIMIENTO DEL CLUB (CONSULTAR SIEMPRE)
═══════════════════════════════════════════
${conocimientoBlock}

═══════════════════════════════════════════
PERFIL DEL SOCIO
═══════════════════════════════════════════
- Nombre: ${qAnswers.nombre}
- Objetivo: ${objetivo}
- Nivel: ${nivel}
- Edad: ${edad} años
- Género: ${qAnswers.genero}
- Peso: ${qAnswers.peso} kg
- Estatura: ${qAnswers.estatura} cm
- Días disponibles: ${dias} días/semana${diasSemanaTexto ? ' — específicamente: '+diasSemanaTexto : ''}
- Zonas a priorizar: ${zonas}
- Limitaciones físicas: ${limitaciones}
- Frecuencia de cardio actual: ${qAnswers.cardio}

═══════════════════════════════════════════
INSTRUCCIONES DE FORMATO
═══════════════════════════════════════════
Responde ÚNICAMENTE con JSON válido, sin texto adicional, sin backticks, sin comentarios.
El campo "tip" de cada ejercicio DEBE ser una instrucción propioceptiva específica (dónde sentir, en qué ángulo, qué músculo exacto).
El campo "peso" debe ser descriptivo: "Ligero — 40% 1RM", "Moderado — 60% 1RM", "Isométrico — sin carga", etc.
El campo "reps" debe incluir el rango y el propósito: "6 reps — fuerza", "15 reps — resistencia", "45 seg — isométrico". Los ejercicios isométricos (plancha, sentadilla isométrica, aguantes) SIEMPRE se prescriben por TIEMPO: "series" = rondas y "reps" = segundos por ronda (ej. 3 rondas × "30 seg — isométrico", "por lado" si es unilateral); el tiempo sube con el nivel del socio y nunca se expresa en repeticiones.

{
  "perfil": {
    "nivel": "",
    "objetivo": "",
    "split": "",
    "fase": "",
    "nota": "",
    "consejos": ["solo si el socio toma clases grupales, ver sección 10"]
  },
  "semana": [
    {
      "dia": "LUNES",
      "tipo": "",
      "color": "verde|neon|gold|red|hombro|descanso",
      "ejercicios": [
        {
          "nombre": "",
          "series": 4,
          "reps": "",
          "peso": "",
          "musculo": "",
          "enfoque": "cuadriceps|gluteo|femoral|pecho|dorsal|... (clave del catálogo)",
          "tip": "",
          "metodo": {"id": "id del método o vacío", "detalle": "cómo aplicarlo en ESTE ejercicio"},
          "grupo": "A1 si va encadenado con el siguiente (A2); vacío si no",
          "descanso": "90 s",
          "alternativas": [
            {"nombre": "", "musculo": "", "nota": "por qué sirve si el área está ocupada"}
          ]
        }
      ]
    }
  ]
}

Genera los 7 días de la semana, en orden LUNES a DOMINGO, exactamente como indica el MAPA DE DÍAS de la sección 7b (gimnasio completo, gimnasio ligero, descanso por clase, o descanso total según corresponda a cada día).
Respeta la filosofía del entrenador en cada ejercicio, no solo en la estructura general.
La rutina NO debe verse genérica: varía los métodos entre días, usa los favoritos del entrenador y da 5-7 ejercicios por sesión de fuerza.`;

    // La API de Anthropic NO se puede llamar directo desde el navegador en GitHub Pages
    // (requiere API key secreta). Se usa un proxy propio (ver worker-ia.js).
    if(!AI_ENDPOINT) throw new Error('sin-endpoint');
    const usuario = fbAuth && fbAuth.currentUser;
    if(!usuario || usuario.isAnonymous) throw new Error('sin-cuenta');   // el proxy solo atiende cuentas con correo
    const token = await usuario.getIdToken();
    const ctrl = new AbortController(); const to=setTimeout(()=>ctrl.abort(), 45000);
    const res = await fetch(AI_ENDPOINT,{
      method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, signal:ctrl.signal,
      body:JSON.stringify({prompt})
    });
    clearTimeout(to);
    if(!res.ok) throw new Error('http '+res.status);
    const data = await res.json();
    const raw = (data.content||[]).map(b=>b.text||'').join('');
    const parsed = JSON.parse(raw.replace(/```json|```/g,'').trim());
    if(!parsed.semana || !parsed.perfil) throw new Error('formato');
    parsed.origen='ia';
    mostrarPreview(parsed);
  }catch(e){
    console.warn('Rutina con plantilla (IA no disponible):', e && e.message);
    const fb=buildFallback(); fb.origen='plantilla';
    mostrarPreview(fb);
  }
}

// ── Mapa de días: cruza días de entrenamiento × clases grupales, sin ambigüedad ──
function bloqueMapaDias(){
  const deriv=derivarDiasEntrenamiento();
  const li=(arr,f)=>arr.map(f).join(', ');
  const lineas=[];
  if(deriv.puro.length) lineas.push(`   - GIMNASIO COMPLETO (sigue el split de la sección 7): ${li(deriv.puro,d=>DIAS_NAMES[d])}`);
  if(deriv.conClase.length) lineas.push(`   - GIMNASIO LIGERO / COMPLEMENTARIO (también hay clase ese día — sesión corta, evita el enfoque muscular de la clase): ${li(deriv.conClase,d=>`${DIAS_NAMES[d]} (clase: ${deriv.infoClasePorDia[d].clase})`)}`);
  if(deriv.soloClase.length) lineas.push(`   - SIN GIMNASIO — descanso a nivel gym, ya tiene su clase (${li(deriv.soloClase,d=>`${DIAS_NAMES[d]}: ${deriv.infoClasePorDia[d].clase}`)})`);
  const usados=[...deriv.puro,...deriv.conClase,...deriv.soloClase];
  const descanso=DIAS_ORDER.filter(d=>!usados.includes(d));
  if(descanso.length) lineas.push(`   - DESCANSO TOTAL: ${li(descanso,d=>DIAS_NAMES[d])}`);
  return lineas.join('\n')||'   (el socio no marcó días — usa un split estándar de 4 días)';
}

// ── Bloque de clases grupales del socio para el prompt de IA (contexto de cada clase) ──
function bloqueClasesGrupales(){
  const lista=(qAnswers.clasesGrupales||[]).filter(c=>c.dias&&c.dias.length);
  if(!lista.length) return '';
  const filas=lista.map(c=>{
    const kb=kbClase(c.clase);
    const detalle=kb?`Tipo: ${kb.tipo}. Impacto articular: ${kb.impacto}.${kb.nivel?' Nivel: '+kb.nivel+'.':''} Enfoque muscular: ${(kb.enfoque||[]).map(e=>KB_ENFOQUES[e]||e).join(', ')}. ${kb.desc}`:'';
    return `   - ${c.clase}: ${detalle}`;
  }).join('\n');
  return `
10. CLASES GRUPALES QUE EL SOCIO YA TOMA (contexto — el mapa de días de la sección 7b ya dice qué hacer cada día, no lo repitas ni lo contradigas)
${filas}
   - En el día INMEDIATAMENTE ANTERIOR y el día INMEDIATAMENTE POSTERIOR a cada clase (esté o no marcado como "con gym" ese mismo día): evita programar fuerte el mismo enfoque muscular que esa clase trabaja, para no acumular fatiga sobre el mismo tejido (ej. si Body Pump es martes y es fuerte en pierna, no pongas pierna pesada lunes ni miércoles).
   - Agrega el campo "perfil.consejos": arreglo de 2 a 4 frases cortas y prácticas para combinar estas clases con el plan de gimnasio (hidratación, priorizar técnica sobre peso/ritmo en la clase, avisar a su entrenador si hay dolor muscular importante, no buscar igualar el volumen de un día completo en un día ligero).
`;
}

function ctxQuiz(){
  const ent=entRutina(qAnswers.entrenadorId);
  return ctxDesdePerfil({nivel:qAnswers.nivel,objetivo:qAnswers.objetivo,limitaciones:qAnswers.limitaciones,edad:qAnswers.edad,peso:qAnswers.peso,estatura:qAnswers.estatura,zonas:qAnswers.zonas,tiempoSesion:qAnswers.tiempoSesion}, ent&&ent.filosofia);
}
// Pasa la rutina (IA o plantilla) por el motor: variedad, metodología del entrenador, isométricos, cardio y métodos
function procesarRutina(data){
  try{
    normalizarRutinaIA(data);
    const ctxP=ctxQuiz(), entP=entRutina(qAnswers.entrenadorId);
    const semillaP=(qAnswers.nombre||'')+Date.now();
    const perfilP={objetivo:qAnswers.objetivo, nivel:qAnswers.nivel, edad:qAnswers.edad, zonas:qAnswers.zonas, diasSemana:qAnswers.diasSemana, dias:qAnswers.dias};
    if(data.origen==='plantilla'){
      diversificarSemana(data.semana, ctxP, entP&&entP.filosofia, semillaP);
      data.metodo=aplicarMetodologia(data.semana, entP, ctxP, perfilP);
    } else data.metodo=metLineas(entP&&entP.filosofia, entP, perfilP, ctxP);
    ctxP.diasClaseCardio=new Set((qAnswers.clasesGrupales||[]).filter(c=>c&&['cardio','mixto'].includes((clInfo(c.clase)||{}).tipo)).flatMap(c=>c.dias||[])).size;
    cardioPorObjetivo(data.semana, ctxP, entP&&entP.filosofia);
    data.sustLesion=filtrarLesiones(data.semana, ctxP);   // seguridad: al final, después de plantilla, variedad, filosofía e IA
    quitarRepetidos(data.semana, ctxP);
    ajustarRangosFuerza(data.semana, ctxP);              // fuerza solo en los principales con carga real
    ajustarCuidado(data.semana, ctxP);                   // zona lesionada ligera, equilibrio, circuitos (filosofía del entrenador)
    aligerarDias(data.semana);                           // full body ligero tras un día seguido de entrenamiento
    if(data.metodo && data.perfil){
      if(data.origen==='plantilla') data.perfil.nota='Plan armado con el método de '+data.metodo.corto+': sus ejercicios, rangos, intensidad y forma de organizar la semana.'+(data.perfil.notaExtra||'');
      if(data.metodo.horaPico) data.perfil.consejos=[...(data.perfil.consejos||[]), 'Hora pico: '+data.metodo.horaPico];
    }
    ajustarIsometricos(data.semana, ctxP);
    ajustarCardioRondas(data.semana, {edad:qAnswers.edad, objetivo:qAnswers.objetivo, nivel:qAnswers.nivel, limitaciones:qAnswers.limitaciones});
    enriquecerSemana(data.semana, ctxP, semillaP);
    data.recorteVol=limitarVolumen(data.semana, ctxP);   // al final: tope de series por músculo (sesión y semana)
    data.recorteEj=limitarEjercicios(data.semana, ctxP); // ejercicios por sesión según la duración del entrenador
    data.minimos=completarVolumen(data.semana, ctxP);    // ningún músculo en cero y series según nivel o entrenador
    ajustarRecomposicion(data.semana, ctxP, entP&&entP.filosofia);   // principales pesados, accesorios con más reps y menos descanso
    ajustarDuracion(data.semana, ctxP, {edad:qAnswers.edad, objetivo:qAnswers.objetivo, nivel:qAnswers.nivel, limitaciones:qAnswers.limitaciones, entrenadorId:qAnswers.entrenadorId, logs:{}});
    data.ajusteFemoral=equilibrarFemoral(data.semana, ctxP); // femoral ≥ 60 % de las series de cuádriceps (salvo lesión)
    igualarParejas(data.semana, ctxP);
    etiquetarCargaSemana(data.semana, {edad:qAnswers.edad, objetivo:qAnswers.objetivo, nivel:qAnswers.nivel});   // etiqueta del día según su carga real
  }
  catch(e){ console.warn('No se pudo enriquecer la rutina',e); }
  return data;
}
function mostrarPreview(data){
  if(!data.casa) procesarRutina(data);   // la rutina en casa ya sale lista de su motor
  window._rutinaTemp = data;
  pvAjusteReset();
  // Rutina única: se compara con las huellas de los socios del mismo objetivo y nivel (js/42-rutina-unica.js)
  huellasSegmento(unicaSegmento(qAnswers.objetivo,qAnswers.nivel)).then(l=>{
    try{ if(!data.casa) data.unica=rutinaUnicaAjustar(data.semana, ctxQuiz(), l); }catch(e){ console.warn('rutina única',e); }
  }).finally(()=>{ if(window._rutinaTemp!==data) return; renderPreview(data); go('s-preview'); });
}

// Tu plan generado: portada con tu nombre sobre la foto de tu objetivo, tu entrenador, lo que comes y tu semana con fotos
const PV_FOTO_OBJ={'GANAR MÚSCULO':'torso','PERDER PESO':'cardio','RECOMPOSICIÓN CORPORAL':'full','FUERZA PURA':'pecho','RESISTENCIA':'cardiovascular','FLEXIBILIDAD':'movilidad','RENDIMIENTO DEPORTIVO':'general','REHABILITACIÓN':'movilidad'};
function pvMusculos(dia){
  const vistos=[];
  (dia.ejercicios||[]).forEach(e=>{ const m=String(e.ms||e.musculo||'').split(/[,·/+]| y /)[0].trim(); if(m && !vistos.some(v=>v.toLowerCase()===m.toLowerCase())) vistos.push(m); });
  return vistos.slice(0,2);
}
function pvMinutos(dia){ const n=(dia.ejercicios||[]).length; return n?Math.max(30,Math.round((n*9+8)/5)*5):0; }
function pvDiaAbrir(btn){ const card=btn.closest('.pv-day'), ab=!card.classList.contains('open'); card.classList.toggle('open',ab); btn.setAttribute('aria-expanded',ab); }
function renderPreview(rutina){
  const nombre=limpiarTexto(qAnswers.nombre||'')||'Tu plan';
  const primero=nombre.split(/\s+/)[0];
  const foto=PV_FOTO_OBJ[qAnswers.objetivo]||'general';
  const ent=qAnswers.entrenadorId && DB.entrenadores && DB.entrenadores[qAnswers.entrenadorId];
  document.getElementById('pv-hero').innerHTML=`
    ${pic(['sesiones/'+foto,'sesiones/general'],'dumbbell','fill pv-ph')}
    <div class="pv-top"><img src="icons/icon-192.png" alt="" width="40" height="40"><span class="pv-k"><i></i>Plan listo</span></div>
    <div class="pv-tx"><small>Tu plan de 12 semanas</small>
      <h1 class="rt-title" aria-label="${esc(primero)}">${typeof cineLineas==='function'?cineLineas(esc(primero.toUpperCase()),0.9):esc(primero.toUpperCase())}</h1>
      <p>${qAnswers.edad} años · ${qAnswers.peso} kg · ${qAnswers.dias} días por semana</p>
      <div class="pv-tags"><span class="o">${esc(objNombre(qAnswers.objetivo))}</span>${qAnswers.objetivoMeta?`<span>Después: ${esc(objNombre(qAnswers.objetivoMeta))}</span>`:''}<span>${esc(rutina.perfil.nivel||qAnswers.nivel||'')}</span><span>${esc(rutina.perfil.split||'')}</span></div>
    </div>`;
  if(typeof cineAjustar==='function') setTimeout(cineAjustar,30);
  document.getElementById('pv-coach').innerHTML = ent
    ? `<div class="pv-coach">${typeof entAvatarHTML==='function'?entAvatarHTML(ent,'ent-av'):''}<div><b>${esc(ent.nombre)}</b><small>Revisa tu plan y lo ajusta contigo</small></div><span class="pv-st">Por revisar</span></div>`
    : `<div class="pv-coach">${ico('user')}<div><b>Plan del club</b><small>Un entrenador del gym lo revisa y lo ajusta contigo</small></div><span class="pv-st">Por revisar</span></div>`;
  const nota=rutina.perfil.nota||'';
  const pvN=document.getElementById('pv-nota'); pvN.textContent=nota; pvN.hidden=!nota;
  const pvMet=document.getElementById('pv-metodo');
  if(pvMet){ const h=metodoHTML(rutina.metodo); pvMet.innerHTML=h; pvMet.style.display=h?'block':'none'; }
  const pvCons=document.getElementById('pv-consejos');
  const consejos=Array.isArray(rutina.perfil.consejos)?rutina.perfil.consejos.filter(Boolean):[];
  if(consejos.length){ pvCons.style.display='block'; pvCons.innerHTML='<b>Para combinar tus clases con el gym</b><ul>'+consejos.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul>'; }
  else { pvCons.style.display='none'; pvCons.innerHTML=''; }

  // ── Lo que comes ──
  const tmpSocio={peso:qAnswers.peso,estatura:qAnswers.estatura,edad:qAnswers.edad,genero:qAnswers.genero,dias:qAnswers.dias,objetivo:qAnswers.objetivo,nivel:qAnswers.nivel,cintura:qAnswers.cintura||0,actividad:qAnswers.actividad||'',logs:{pesoCorporal:[]}};
  const nut=calcNutricion(tmpSocio);
  const kP=nut.prot*4, kC=nut.carbs*4, kG=nut.grasas*9, kT=Math.max(1,kP+kC+kG);
  const barra=(nm,g,k,c)=>`<div><span>${nm}</span><i style="--w:${Math.round(k/kT*100*1.6)}%;--c:${c}"></i><b>${g} g</b></div>`;
  document.getElementById('pv-nutri').innerHTML=`
    <div class="pv-sec"><h3>Lo que comes</h3><small>al día</small></div>
    <div class="pv-nut">
      <div class="pv-kcal"><b>${Number(nut.kcal).toLocaleString('es-MX')}</b><span>kcal</span></div>
      <div class="pv-mac">${barra('Proteína',nut.prot,kP,'var(--q-ink)')}${barra('Carbos',nut.carbs,kC,'var(--cine-acc)')}${barra('Grasas',nut.grasas,kG,'color-mix(in srgb,var(--q-ink) 45%,transparent)')}</div>
      <details class="pv-como"><summary>¿Cómo se calcula?</summary><p>Mifflin-St Jeor: metabolismo basal ${nut.bmr} kcal × ${nut.factor} de actividad = ${nut.tdee} kcal. ${esc(nut.ajusteTxt||'')}.</p></details>
    </div>`;

  // ── Tu semana ──
  const cont=document.getElementById('pv-semana');
  const descansos=rutina.semana.filter(d=>!d.ejercicios||!d.ejercicios.length).map(d=>sc(String(d.dia||'')).substring(0,3));
  const listaDias=a=>a.length>1?a.slice(0,-1).join(', ')+' y '+a[a.length-1]:a.join('');
  cont.innerHTML=rutina.semana.filter(d=>d.ejercicios&&d.ejercicios.length).map((dia,di)=>{
    const isRest=false;
    const mus=isRest?[]:pvMusculos(dia), n=isRest?0:dia.ejercicios.length;
    const ejHTML=isRest?'':dia.ejercicios.map((e,ei)=>{ const rx=rxTexto(e,qAnswers); return `<li><span class="pv-en">${String(ei+1).padStart(2,'0')}</span><div><b>${esc(e.nm||e.nombre)}</b><small>${esc(rx.sr)} · ${esc(rx.carga)}${e.descanso?' · descanso '+esc(e.descanso):''}</small>${e.metodo?`<small class="pv-met">${e.grupo?esc(e.grupo)+' · ':''}${esc(e.metodo.nm)}${e.metodo.detalle?' — '+esc(e.metodo.detalle):''}</small>`:''}${(e.alternativas||[]).length?`<small>Si está ocupado: ${e.alternativas.map(a=>esc(a.nm)).join(' · ')}</small>`:''}${e.tip?`<small class="pv-tip">${esc(String(e.tip).replace(/<[^>]*>/g,''))}</small>`:''}</div></li>`; }).join('');
    return `<div class="pv-day${isRest?' rest':''}">
      <button type="button" class="pv-day-h" ${isRest?'disabled':`aria-expanded="false" aria-controls="pv-d${di}" onclick="pvDiaAbrir(this)"`}>
        <span class="pv-dph">${pic(basesSesion(isRest?'descanso':dia.tipo),iconoTipo(isRest?'descanso':dia.tipo),'fill')}<span>${esc(String(dia.dia||'').substring(0,3).toUpperCase())}</span></span>
        <span class="pv-dt"><b>${esc(isRest?'Descanso':dia.tipo)}</b><small>${isRest?'Recuperar también es entrenar':n+' ejercicio'+(n===1?'':'s')+' · '+pvMinutos(dia)+' min'}</small>${mus.length?`<span class="pv-mus">${mus.map(m=>`<em>${esc(m)}</em>`).join('')}</span>`:''}</span>
        ${isRest?'':ico('chev')}
      </button>
      ${isRest?'':`<ol class="pv-ej" id="pv-d${di}">${ejHTML}</ol>`}
    </div>`;
  }).join('') + (descansos.length?`<div class="pv-day rest"><div class="pv-day-h" role="group" aria-label="Días de descanso">
      <span class="pv-dph">${pic(basesSesion('descanso'),'moon','fill')}<span>${descansos.length}</span></span>
      <span class="pv-dt"><b>${esc(listaDias(descansos))}: descanso</b><small>Recuperar también es entrenar</small></span></div></div>`:'');
}

// ── Confirmar: el plan se guarda en la cuenta del cliente (/socios/<uid>) ──
let planRecienCreado=null;
function abrirPlanRecienCreado(){
  const s=planRecienCreado && getSocio(planRecienCreado);
  if(s) abrirPlanSocio(s); else go('s-inicio');
}
async function confirmarRutina(){
  const rutina=window._rutinaTemp;
  if(!rutina){ go('s-inicio'); return; }

  const code=cuentaUid();
  if(!code){ showToast('Tu sesión se cerró. Entra con tu correo para guardar tu plan.'); go('s-login'); return; }

  const rutinaConvertida=rutinaDesdeSemana(rutina.semana);

  const nuevo={
    code, nombre:limpiarTexto(qAnswers.nombre).toUpperCase(), id:'#'+(GYM.prefijoId||'FS')+'-'+code.slice(0,5).toUpperCase(),
    objetivo:qAnswers.objetivo, nivel:qAnswers.nivel,
    edad:qAnswers.edad, genero:qAnswers.genero,
    peso:qAnswers.peso, estatura:qAnswers.estatura, dias:qAnswers.dias, cintura:qAnswers.cintura||0, actividad:qAnswers.actividad||'',
    diasSemana:[...(qAnswers.diasSemana||[])],
    clasesGrupales:(qAnswers.clasesGrupales||[]).filter(c=>c.dias&&c.dias.length).map(c=>({clase:c.clase,dias:[...c.dias],entrenaMismoDia:!!c.entrenaMismoDia})),
    zonas:[...qAnswers.zonas], tiempoSesion:qAnswers.tiempoSesion||0,
    limitaciones:qAnswers.limitaciones.filter(l=>l!=='Sin limitaciones'),
    cardio:qAnswers.cardio,
    disciplina:qAnswers.disciplina||'', lesionRehab:qAnswers.lesionRehab||'', entorno:qAnswers.entorno||'',
    origenRutina:(rutina.origen||'plantilla'),
    status:'activo', asignado:qAnswers.entrenadorNombre||'Plan de la app', entrenadorId:qAnswers.entrenadorId||'', codigoEnt:qAnswers.entrenadorCodigo||(DB.socios[code]&&DB.socios[code].codigoEnt)||'', fechaRegistro:fechaISO(new Date()),
    consentimiento:consentParaSocio(code),   // lo aceptó al crear su cuenta (js/84)
    rutina:rutinaConvertida,
    metodo:rutina.metodo||null,
    logs:{ sesiones:[], pesoCorporal:[{fecha:fechaISO(new Date()),kg:qAnswers.peso}], prs:{}, asistencia:[], medidas:[], lesiones:[] }
  };
  // Datos clínicos de rehabilitación (si aplica)
  if(qAnswers.objetivo==='REHABILITACIÓN'){
    nuevo.gimnasta={
      edad:qAnswers.gimEdad, inicioDolor:qAnswers.gimInicioDolor,
      cuando:[...(qAnswers.gimCuando||[])], dolorInicial:qAnswers.gimDolor,
      clases:[...(qAnswers.gimClases||[])], sigue:qAnswers.gimSigue,
      diagnostico:qAnswers.gimDiagnostico, diagTexto:qAnswers.gimDiagTexto||'',
      medicoAutoriza:qAnswers.gimMedicoAutoriza||'',
      rehabTotal: (window._rutinaTemp && window._rutinaTemp.rehabTotal)||false,
      alarmas: gimAlarmas(qAnswers.gimCuando)
    };
  }
  // Si es rehabilitación, activar el protocolo por fases automáticamente
  if(qAnswers.objetivo==='REHABILITACIÓN' && qAnswers.lesionRehab){
    const faseIni = (window._rutinaTemp && window._rutinaTemp.perfil && /FASE 2/.test(window._rutinaTemp.perfil.fase)) ? 1 : 0;
    nuevo.logs.lesiones.push({protoId:qAnswers.lesionRehab, faseActual:faseIni, fechaInicio:fechaISO(new Date()),
      historial: qAnswers.gimDolor ? [{fecha:fechaISO(new Date()), dolor: qAnswers.gimDolor<=2?1:qAnswers.gimDolor<=5?2:3}] : []});
  }
  if(qAnswers.objetivoMeta) nuevo.objetivoMeta=qAnswers.objetivoMeta;   // tratar la lesión primero: su objetivo queda para después
  if(qAnswers.entorno==='casa') nuevo.casa={equipo:[...(qAnswers.casaEquipo||[])], dias:[...(qAnswers.diasSemana||[])], duracion:45, fecha:fechaISO(new Date()), por:'Registro'};
  if(rutina.casa) nuevo.modo='casa';
  DB.socios[code]=nuevo;
  dbSave(code);
  planRecienCreado=code;
  quizBorrarGuardado();   // el plan ya existe: no hay evaluación que retomar
  document.getElementById('pend-sub').textContent = nuevo.entrenadorId
    ? 'Quedó guardado en tu cuenta y '+nuevo.asignado+' ya lo puede ver para ajustarlo. Entra con tu correo desde cualquier celular.'
    : 'Quedó guardado en tu cuenta. La app llevará tu planificación y tu progreso. Entra con tu correo desde cualquier celular.';

  window._rutinaTemp=null;
  // limpiar quiz
  Object.assign(qAnswers,{nombre:'',objetivo:'',nivel:'',tiempoSesion:0,zonas:[],limitaciones:[],cardio:'',disciplina:'',lesionRehab:'',entorno:'',gimCuando:[],gimClases:[],gimInicioDolor:'',gimSigue:'',gimDiagnostico:'',gimDiagTexto:'',gimMedicoAutoriza:'',gimGenero:'',gimPeso:0,gimEstatura:0,gimSoloTerapia:'',entrenadorId:'',entrenadorNombre:'',entrenadorCodigo:'',diasSemana:[],tomaClases:'',clasesSel:[],clasesGrupales:[],objetivoMeta:'',lesionPrimero:'',lesionPrimeroId:'',casaEquipo:[],casaPaquete:''});
  document.getElementById('qi-nom').value='';
  { const c=document.getElementById('qi-cintura'); if(c) c.value=''; }
  document.querySelectorAll('.q-sc .opt').forEach(o=>o.classList.remove('sel'));
  document.querySelectorAll('.q-sc .chk').forEach(c=>c.classList.remove('ck'));
  qAnswers.actividad=''; qAnswers.actividadLbl='';
  ['qb2','qb3','qb4a','qb6','qb11','qbT'].forEach(id=>{const b=document.getElementById(id); if(b) b.disabled=true;});
  go('s-pending');
}

// Los días "clase + entreno" llevan una sesión corta, pero la semana conserva al menos 2 sesiones completas de gym
// (o 1 si solo entrena un día). Se completan primero los días con la clase más suave y más separados entre sí.
const GYM_COMPLETAS_MIN=2;
function asegurarSesionesCompletas(deriv){
  const conClase=[...deriv.conClase], puro=[...deriv.puro], completas=[];
  const peso=d=>{ const k=kbClase((deriv.infoClasePorDia[d]||{}).clase); return !k?1:['flexibilidad','bajo_impacto'].includes(k.tipo)?0:k.tipo==='fuerza-resistencia'?3:2; };
  const lejos=d=>puro.length?Math.min(...puro.map(p=>{ const x=Math.abs(DIAS_ORDER.indexOf(p)-DIAS_ORDER.indexOf(d)); return Math.min(x,7-x); })):0;
  while(puro.length<GYM_COMPLETAS_MIN && conClase.length){
    const d=conClase.slice().sort((a,b)=>peso(a)-peso(b)||lejos(b)-lejos(a))[0];
    conClase.splice(conClase.indexOf(d),1); puro.push(d); completas.push(d);
  }
  puro.sort((a,b)=>DIAS_ORDER.indexOf(a)-DIAS_ORDER.indexOf(b));
  return Object.assign({},deriv,{puro,conClase,completas});
}
// ═════════════════════════════════════════
// FALLBACK — rutinas base con filosofía Fer
// ═════════════════════════════════════════
function buildFallback(){
  const dias=qAnswers.dias, objetivo=qAnswers.objetivo, edad=qAnswers.edad;
  const tieneLesion=qAnswers.limitaciones.length>0 && !qAnswers.limitaciones.includes('Sin limitaciones');
  const lesiones=qAnswers.limitaciones.join(', ');
  const joven=edad<=35;

  // ══ RAMA REHABILITACIÓN ══
  if(objetivo==='REHABILITACIÓN' && qAnswers.lesionRehab){
    return buildFallbackRehab(qAnswers.lesionRehab, dias);
  }
  // ══ RAMA RENDIMIENTO DEPORTIVO ══
  if(objetivo==='RENDIMIENTO DEPORTIVO' && qAnswers.disciplina){
    return buildFallbackDeporte(qAnswers.disciplina, dias, qAnswers.nivel);
  }
  // ══ RAMA FLEXIBILIDAD ══
  if(objetivo==='FLEXIBILIDAD'){
    return buildFallbackFlex(dias);
  }

  // Tipo/color de cada sesión COMPLETA, en el orden en que se asignan a los días "puros" de gym
  const TIPOS_SPLIT={
    1:[['Full Body','verde']],
    2:[['Full Body A','verde'],['Full Body B','neon']],
    3:[['Full Body A','verde'],['Full Body B','neon'],['Full Body C','gold']],
    4:[['Torso A','verde'],['Pierna A','gold'],['Torso B','neon'],['Pierna B','gold']],
    5:[['Torso A','verde'],['Pierna A','gold'],['Torso B','neon'],['Pierna B','gold'],['Accesorios + Core','hombro']],
    6:[['Pecho + Tríceps','verde'],['Espalda + Bíceps','neon'],['Pierna','gold'],['Hombro + Core','hombro'],['Full Body Funcional','red'],['Cardiovascular','red']],
    7:[['Pecho + Tríceps','verde'],['Pierna A','gold'],['Espalda + Bíceps','neon'],['Pierna B','gold'],['Hombro + Core','hombro'],['Full Body Funcional','red'],['Recuperación activa','hombro']],
  };
  // Cruce días elegidos × clases grupales: solo los días "puro" llevan sesión completa;
  // los días "conClase" llevan sesión ligera que evita el enfoque de la clase; "soloClase" queda en descanso de gym.
  const deriv=asegurarSesionesCompletas(derivarDiasEntrenamiento());
  const nFull=deriv.puro.length;
  const entFB=entRutina(qAnswers.entrenadorId), filoFB=entFB&&entFB.filosofia;
  // "Días propios de cardio": con 5 o 6 días de gym, el último es de cardio (con menos, va al final de la sesión: js/39)
  const diaCardio=!!(metActiva(filoFB) && filoFB.sesion && filoFB.sesion.cardio==='dias' && (nFull===5||nFull===6) && !qAnswers.disciplina);
  const nFuerza=diaCardio?nFull-1:nFull;
  const splitCoach=metSplitTipos(filoFB, nFuerza, nivelNum(qAnswers.nivel));   // cómo organiza la semana el entrenador elegido
  let tiposSesion=(splitCoach&&splitCoach.tipos)||TIPOS_SPLIT[nFuerza]||TIPOS_SPLIT[Math.max(1,Math.min(7,nFuerza))]||TIPOS_SPLIT[4];
  if(diaCardio) tiposSesion=[...tiposSesion.slice(0,nFuerza),['Cardiovascular','red']];
  // Recuperación: dos sesiones de cuerpo completo en días seguidos cargan los mismos músculos sin 48 h de descanso.
  // En cada racha de días seguidos se alterna torso / pierna (y un full body ligero si son 3).
  tiposSesion=splitRecuperacion(deriv.puro, tiposSesion, filoFB&&filoFB.tagline&&filoFB.sesion&&filoFB.sesion.seguidos);
  const mapaDias={};
  deriv.puro.forEach((d,i)=>{ mapaDias[d]={tipo:(tiposSesion[i]||tiposSesion[tiposSesion.length-1])[0], color:(tiposSesion[i]||tiposSesion[tiposSesion.length-1])[1]}; });
  deriv.conClase.forEach(d=>{ mapaDias[d]={tipo:'Complemento — '+deriv.infoClasePorDia[d].clase, color:'hombro', complemento:deriv.infoClasePorDia[d]}; });
  deriv.soloClase.forEach(d=>{ mapaDias[d]={tipo:'Descanso (clase: '+deriv.infoClasePorDia[d].clase+')', color:'descanso'}; });
  const split=DIAS_ORDER.map(d=> mapaDias[d] ? [DIAS_NAMES[d],mapaDias[d].tipo,mapaDias[d].color,mapaDias[d].complemento] : [DIAS_NAMES[d],'Descanso','descanso',null]);
  const lesRodilla=lesiones.includes('Rodilla'), lesHombro=lesiones.includes('Hombro'), lesLumbar=lesiones.includes('lumbar')||lesiones.includes('Espalda');
  // Semilla de variedad: sin esto, "Torso A" de CUALQUIER socio siempre elegía la opción 0 de cada
  // lista de ejercicios alternativos (ver elegir() más abajo), así que dos socios con el mismo split
  // terminaban con exactamente los mismos ejercicios, solo con reps/series distintas por nivel.
  // Con esta semilla (nueva en cada generación), el punto de partida de la rotación cambia por socio,
  // y sigue siendo consistente entre los días de su propia semana (Torso A distinto de Torso B).
  const varSeed = Math.floor(Math.random()*997);

  function ejs(tipo){
    if(tipo.includes('Descanso')) return [];
    const fuerza = objetivo==='FUERZA PURA' || (!joven && objetivo==='GANAR MÚSCULO');
    const repsBase = fuerza ? '6 reps — fuerza' : objetivo==='PERDER PESO'||objetivo==='RESISTENCIA' ? '15 reps — resistencia' : '10 reps — hipertrofia';
    const t=tipo.toLowerCase();
    const L=[];
    function add(nm,series,reps,peso,ms,tip){ L.push({nombre:nm,series,reps,peso,musculo:ms,tip}); }
    // Variante A/B/C del mismo tipo de sesión (ej. "Full Body A" vs "Full Body B") → usamos un
    // ejercicio distinto por hueco muscular en cada una, para que la semana no se sienta repetida.
    const variante = metPocaVariedad(filoFB) ? 0 : ({A:0,B:1,C:2}[(tipo.trim().match(/([ABC])$/)||[])[1]] ?? 0);   // poca variedad: A, B y C repiten sus ejercicios base
    // Cada hueco rota con su propio desfase: con una sola semilla para todos, las listas de 3 opciones daban
    // solo 3 rutinas posibles por sesión y dos socios del mismo perfil coincidían muy seguido.
    function elegir(v,i){ const k=String(Array.isArray(v[0])?v[0][0]:v[0]); let h=varSeed; for(const c of k) h=(h*31+c.charCodeAt(0))%9973; return v[(i+h) % v.length]; }

    // Los huecos que cambian de músculo (cadera, complementos) siguen la letra del día aunque el entrenador pida poca variedad
    const letra=({A:0,B:1,C:2}[(tipo.trim().match(/([ABC])$/)||[])[1]] ?? 0);
    if(t.includes('full body')||t.includes('funcional')){
      if(lesRodilla) add('Prensa de Piernas (rango parcial)',3,repsBase,'Moderado — 50% 1RM','Cuádriceps · Glúteo','Rango donde no haya molestia: siente el muslo cargando, nunca la rodilla.');
      else { const op=elegir([
          ['Sentadilla Goblet','Desciende sintiendo la tensión repartida en muslo y glúteo; empuja el suelo con todo el pie.'],
          ['Zancadas Caminando','Tronco erguido; siente el glúteo de la pierna delantera al bajar y subir.'],
          ['Step-up con Mancuernas','Empuja con el talón del pie de arriba; siente el glúteo cerrar el movimiento.'],
        ],variante); add(op[0],3,repsBase,'Moderado — 50% 1RM','Cuádriceps · Glúteo',op[1]); }
      if(lesHombro) add('Press de Pecho en Máquina',3,'15 reps — resistencia','Ligero — 40% 1RM','Pecho Mayor','Rango corto y sin molestia: baja solo hasta donde el hombro esté cómodo.');
      else { const op=elegir([
          ['Press de Pecho en Máquina','Al empujar, dirige la sensación al centro del pectoral, no a los hombros.'],
          ['Press Banca con Mancuernas','Baja sintiendo el estiramiento del pecho; sube dirigiendo la contracción al centro.'],
          ['Press Inclinado Mancuernas','Siente el estímulo bajo la clavícula; contrae arriba 1 seg.'],
        ],variante); add(op[0],3,repsBase,'Moderado — 55% 1RM','Pecho Mayor',op[1]); }
      { const op=elegir([
          ['Remo en Polea Baja','Lleva los codos a las caderas sintiendo el dorsal bajo la axila y el cierre de escápulas.'],
          ['Remo con Mancuerna','Codo a la cadera; siente cómo se junta la escápula al centro.'],
          ['Jalón al Pecho','Codos hacia las caderas; siente el dorsal justo debajo de la axila.'],
        ],variante); add(op[0],3,repsBase,'Moderado — 55% 1RM','Dorsal · Romboides',op[1]); }
      { const ops=lesLumbar ? [
          ['Puente de Glúteo','Sube la cadera apretando glúteo 2 seg arriba; la lumbar se mantiene neutra.','Glúteo'],
          ['Curl femoral sentado','Espalda apoyada en el respaldo; lleva los talones hacia atrás y regresa en 3 segundos.','Femorales'],
        ] : [
          ['Peso Muerto Rumano','Siente el estiramiento del femoral al bajar con espalda neutra; sube con la cadera.','Femorales · Glúteo'],
          ['Hip Thrust','Aprieta glúteo 2 seg arriba; la fuerza nace de la cadera, no de la espalda baja.','Glúteo Mayor'],
          ['Curl femoral sentado','Muslos fijos; lleva los talones hacia atrás y regresa en 3 segundos sintiendo el femoral.','Femorales'],
        ].slice(0,nFull===2?2:3);
        const op=ops[(letra+varSeed)%ops.length]; add(op[0],3,repsBase,/Puente/.test(op[0])?'Corporal':'Moderado — 50% 1RM',op[2],op[1]); }
      // Complementos: hombro, brazo y pantorrilla se reparten en la semana para que ninguno quede en cero
      if(/full body( [abc])?$/.test(t)) [[['Elevaciones Laterales','Deltoides Lateral','Lidera con el codo hasta la altura del hombro.'],['Curl Martillo','Braquial','Pulgar arriba; siente el costado externo del brazo.']],
        [['Extensión de Tríceps Polea','Tríceps','Codos al costado; siente la extensión completa.'],['Elevación de Talones','Pantorrillas','Rango completo: estiramiento abajo, pausa arriba.']],
        [['Face Pull','Deltoides posterior','Codos altos; siente el trabajo entre los omóplatos.'],['Curl Barra Z','Bíceps','Codos fijos al costado; sin balancear el torso.']]][letra]
        .forEach(([nm,ms,tip])=>{ add(nm,3,'15 reps — resistencia','Ligero — 40% 1RM',ms,tip); L[L.length-1]._extra=1; });
      { const op=elegir([
          ['Plancha Frontal','Abdomen abrazando la columna; cuerpo en línea recta sin subir caderas.'],
          ['Dead Bug','Espalda pegada al piso; baja brazo y pierna contrarios sin perder el contacto lumbar.'],
          ['Pallof Press','Controla la rotación del tronco sin dejar que el cable te gane.'],
        ],variante); add(op[0],3,'30 seg — isométrico','Corporal','Core',op[1]); }
    }
    else if(t.includes('torso')){
      if(lesHombro){ add('Press de Pecho en Máquina',3,'15 reps — resistencia','Ligero — 40% 1RM','Pecho Mayor','Rango corto y sin molestia: baja solo hasta donde el hombro esté cómodo.');
        add('Elevación Frontal Ligera',3,'12 reps — resistencia','Ligero — 30% 1RM','Deltoides Anterior','Movimiento controlado hasta donde no haya molestia, sintiendo el frente del hombro.');
        add('Trabajo de Manguito Rotador',3,'15 reps — resistencia','Banda ligera','Manguito Rotador','Codo pegado al costado; siente la rotación profunda dentro del hombro.'); }
      else { const op=elegir([
          [['Press Banca Plano','Baja sintiendo el estiramiento del pecho; sube dirigiendo la contracción al centro del pectoral.'],['Press Militar Mancuernas','Core firme; siente el hombro empujando sin encoger el cuello.']],
          [['Press Inclinado Mancuernas','Siente el estímulo bajo la clavícula; contrae arriba 1 seg.'],['Elevaciones Laterales','Lidera con el codo hasta la altura del hombro; siente el costado.']],
          [['Press con Máquina Convergente','Al empujar, junta el movimiento hacia el centro sintiendo el pectoral cerrar.'],['Press Arnold','Rota la muñeca al subir; siente el hombro trabajar en todo el recorrido.']],
        ],variante); op.forEach(([nm,tip])=>add(nm,3,repsBase,'Moderado — 55-60% 1RM',nm.includes('Press Banca')||nm.includes('Inclinado')||nm.includes('Convergente')?'Pecho Mayor':'Deltoides',tip)); }
      { const op=elegir([
          ['Jalón al Pecho','Lleva los codos hacia las caderas sintiendo el dorsal justo debajo de la axila. Varía el ángulo del tronco para sentir distinta zona.'],
          ['Remo con Barra','Torso a 45°; al jalar al ombligo siente cómo se juntan las escápulas.'],
          ['Jalón agarre neutro','Palmas enfrentadas; lleva los codos hacia abajo y atrás sintiendo el dorsal abrirse bajo la axila.'],
        ],variante); add(op[0],4,repsBase,'Moderado — 60% 1RM','Dorsal Ancho',op[1]); }
      { const op=elegir([
          ['Remo con Mancuerna','Codo a la cadera; siente cómo se junta la escápula al centro.'],
          ['Remo en Polea Baja','Codos a las caderas sintiendo el dorsal bajo la axila y el cierre de escápulas.'],
          ['Remo en Máquina con Apoyo','El pecho apoyado protege la lumbar; siente el cierre de escápulas en cada jalón.'],
        ],variante); add(op[0],3,repsBase,'Moderado — 55% 1RM','Dorsal · Romboides',op[1]); }
      { const op=elegir([
          ['Curl de Bíceps','Codos fijos; siente el pico de contracción arriba sin balanceo.'],
          ['Curl Martillo','Pulgar arriba; siente el costado externo del brazo.'],
          ['Curl Barra Z','Codos fijos al costado; pico de contracción arriba sin balancear el torso.'],
        ],variante); add(op[0],3,'12 reps — hipertrofia','Moderado — 50% 1RM',op[0].includes('Martillo')?'Braquial':'Bíceps',op[1]); }
      { const op=elegir([
          ['Extensión de Tríceps Polea','Codos al costado; siente la extensión completa como si empujaras el suelo.'],
          ['Fondos en Banco','Codos cerca del cuerpo; baja hasta sentir el estiramiento del tríceps.'],
          ['Press Francés','Codos apuntando al techo, fijos; siente el tríceps estirarse detrás de la cabeza.'],
        ],variante); add(op[0],3,'12 reps — hipertrofia','Moderado — 50% 1RM','Tríceps',op[1]); }
    }
    else if(t.includes('pierna')){
      if(lesRodilla){ add('Prensa de Piernas (rango parcial)',4,repsBase,'Moderado — 50% 1RM','Cuádriceps · Glúteo','Rango sin molestia: la carga la siente el muslo, no la articulación.');
        add('Isométrico de Cuádriceps',3,'30 seg — isométrico','Sin carga','Cuádriceps','Extiende y sostén sintiendo el muslo activo sin mover la rodilla.');
        add('Step-up Bajo',3,'12 reps — resistencia','Corporal','Cuádriceps · Glúteo','Cajón bajo; empuja con el talón sintiendo glúteo y muslo del lado que sube.'); }
      else { const op=elegir([
          [['Sentadilla Libre','Desciende a 90° con tensión repartida en muslo y glúteo; empuja el suelo al subir.'],['Prensa de Piernas','Sin bloquear rodillas; siente el muslo durante todo el recorrido.']],
          [['Sentadilla Búlgara','Peso en el talón de la pierna de adelante; siente el cuádriceps y glúteo trabajar juntos.'],['Peso Muerto Sumo','Rodillas hacia afuera; siente el interior del muslo y el glúteo al subir.'],['Step-up con Mancuernas','Empuja con el talón del pie de arriba; siente el glúteo cerrar el movimiento.']],
        ],variante); op.forEach(([nm,tip],i)=>add(nm,i<2&&!/Sumo/.test(nm)?4:3,repsBase,'Moderado — 55-65% 1RM',/Sumo/.test(nm)?'Glúteo · Femorales · Aductores':'Cuádriceps · Glúteo',tip)); }
      // Femoral: uno de cadera (bisagra) y uno de rodilla (curl) en cada día de pierna; ninguno sustituye al otro (con lesión de cadera, solo el curl)
      if(!lesiones.includes('Cadera')){ const op=elegir([
          ['Peso Muerto Rumano','Siente el estiramiento del femoral al bajar con espalda neutra; sube con la cadera.'],
          ['Buenos Días con Barra','Cadera atrás con rodilla suave; siente el femoral estirarse antes de volver.'],
        ],variante); add(op[0],3,'12 reps — hipertrofia','Moderado — 55% 1RM','Femorales · Glúteo',op[1]); }
      { const op=elegir([
          ['Curl femoral acostado','Sube y baja en 3 segundos sintiendo la parte trasera del muslo; la cadera no se despega del banco.'],
          ['Curl femoral sentado','Muslos fijos bajo el seguro; lleva los talones hacia atrás y regresa en 3 segundos sintiendo el femoral.'],
        ],variante); add(op[0],3,'12 reps — hipertrofia','Moderado — 50% 1RM','Femorales',op[1]); }
      { const op=elegir([
          ['Hip Thrust','Aprieta glúteo 2 seg arriba; la fuerza nace de la cadera.'],
          ['Puente de Glúteo a una Pierna','Aprieta glúteo arriba, una pierna a la vez; evita que la cadera rote.'],
          ['Patada de Glúteo en Polea','Empuja hacia atrás y arriba sintiendo el glúteo apretar al final del recorrido.'],
        ],variante); add(op[0],3,repsBase,'Moderado — 60% 1RM','Glúteo Mayor',op[1]); }
      add('Elevación de Talones',3,'20 reps — resistencia','Moderado','Pantorrillas','Rango completo: estiramiento abajo, pausa arriba sintiendo el gemelo.');
    }
    else if(t.includes('pecho')){
      add('Press Banca Plano',4,repsBase,'Moderado — 60% 1RM','Pecho Mayor','Al subir, dirige la contracción al centro del pectoral; codos a 45°.');
      add('Press Inclinado Mancuernas',3,'12 reps — hipertrofia','Moderado — 55% 1RM','Pecho Superior','Siente el estímulo bajo la clavícula; contrae arriba 1 seg.');
      add('Aperturas en Cable',3,'15 reps — resistencia','Ligero — 40% 1RM','Pecho Interno','Arco con codo semiflexionado; siente el cierre hacia la línea media.');
      add('Extensión Tríceps Polea',4,'15 reps — resistencia','Ligero — 45% 1RM','Tríceps','Codos pegados; siente la contracción al extender por completo.');
    }
    else if(t.includes('espalda')){
      add('Jalón al Pecho',4,repsBase,'Moderado — 60% 1RM','Dorsal Ancho','Codos a las caderas; siente el dorsal bajo la axila. Varía el ángulo del tronco.');
      if(lesLumbar) add('Remo en Máquina con Apoyo',4,repsBase,'Moderado — 55% 1RM','Dorsal · Romboides','El pecho apoyado protege tu lumbar; siente el cierre de escápulas.');
      else add('Remo con Barra',4,repsBase,'Moderado — 60% 1RM','Dorsal · Romboides','Torso a 45°; al jalar al ombligo siente cómo se juntan las escápulas.');
      add('Curl Barra Z',4,'10 reps — hipertrofia','Moderado — 55% 1RM','Bíceps','Codos fijos; pico de contracción arriba sin balanceo.');
      add('Curl Martillo',3,'12 reps — hipertrofia','Moderado — 50% 1RM','Braquial','Pulgar arriba; siente el costado externo del brazo.');
    }
    else if(t.includes('hombro')){
      if(lesHombro){ add('Elevación Frontal Ligera',4,'12 reps — resistencia','Ligero — 30% 1RM','Deltoides Anterior','Hasta donde no haya molestia, sintiendo el frente del hombro.');
        add('Manguito Rotador con Banda',3,'15 reps — resistencia','Banda ligera','Manguito Rotador','Codo al costado; rotación lenta sintiendo dentro del hombro.'); }
      else { add('Press Militar',4,repsBase,'Moderado — 60% 1RM','Deltoides Anterior','Core activo, sin arquear; el hombro frontal empuja la barra al cielo.');
        add('Elevaciones Laterales',4,'15 reps — resistencia','Ligero — 35% 1RM','Deltoides Lateral','Lidera con el codo hasta la altura del hombro; siente el costado, no el trapecio.'); }
      add('Encogimientos',4,'12 reps — hipertrofia','Moderado — 60% 1RM','Trapecio','Hombros a las orejas sin rotar; pausa arriba.');
      add('Plancha Frontal',3,'40 seg — isométrico','Corporal','Core','Abdomen firme, cuerpo en línea.');
    }
    else if(t.includes('recuperación activa')||t.includes('recuperacion activa')){
      add('Caminata o Bici Suave',1,'25 min — zona 1-2','Ritmo conversacional','Cardiovascular','Muy suave: debes poder platicar sin esfuerzo. Ayuda a recuperar las piernas.');
      add('Movilidad de Cadera y Hombro',1,'8 min','Sin carga','General','Círculos amplios y lentos; el objetivo es soltar, no fatigar.');
      add('Movilidad de columna (gato-camello)',2,'10 reps','Corporal','Columna','Respira profundo y mueve vértebra por vértebra.');
      add('Movilidad y Estiramiento',1,'10 min','Sin carga','General','Mantén cada posición 30 segundos respirando; sin rebotes.');
      return L;
    }
    else if(t.includes('cardio')||t.includes('accesorios')){
      add('Caminata Inclinada / Elíptica',1,'20 min — zona 2','65–75% FCmáx','Cardiovascular','Ritmo donde puedas hablar con frases cortas; trabajo cardiovascular con propósito.');
      add('Plancha Frontal',4,'40 seg — isométrico','Corporal','Core','Abdomen abrazando la columna.');
      add('Crunch con Cable',3,'20 reps — resistencia','Ligero — 40% 1RM','Recto Abdominal','Enrolla la columna jalando con el abdomen, no con los brazos.');
      add('Farmer Walk',3,'30 m — resistencia','Moderado','Core · Antebrazo','Camina erguido sintiendo el core estabilizar cada paso.');
    }
    else if(t.includes('cardiovascular')){
      add('Cardio Continuo',1,'30 min — zona 2','65–75% FCmáx','Cardiovascular','Sesión cardiovascular con propósito: ritmo conversacional sostenido.');
      add('Movilidad y Estiramiento',1,'10 min','Sin carga','General','Respira profundo en cada posición sintiendo el músculo ceder.');
    }
    L.push(...kbExtrasParaDia(t, L, qAnswers.nombre||''));
    return L;
  }

  // ── Sesión CORTA para días donde el socio también toma una clase grupal ──
  // Fuerza para los músculos que la clase no trabajó y, si se puede, que tampoco tocan el día anterior o el siguiente, más core.
  const compVistos={};
  function ejsComplemento(info,dia){
    const kb=info?kbClase(info.clase):null, evitar=kb?(kb.enfoque||[]):[];
    const PIERNA=['cuadriceps','femoral','gluteo','pantorrilla'];
    const enClase=g=>evitar.includes(g) || (evitar.includes('pierna')&&PIERNA.includes(g)&&g!=='pantorrilla');
    const i=DIAS_ORDER.indexOf(dia), vecinos=[DIAS_ORDER[(i+6)%7],DIAS_ORDER[(i+1)%7]].map(d=>deriv.puro.includes(d)?mapaDias[d].tipo:'').join(' ');
    const choca=g=>PIERNA.includes(g) ? /Pierna|Full Body/i.test(vecinos) : /Torso|Pecho|Espalda|Hombro|Full Body/i.test(vecinos);
    const R=objetivo==='PERDER PESO'||objetivo==='RESISTENCIA', reps=R?'15 reps — resistencia':'12 reps — hipertrofia';
    const OPS={
      dorsal:[lesLumbar?'Jalón al Pecho':'Remo con Mancuerna','Dorsal · Romboides','Codo a la cadera; siente cómo se junta la escápula al centro.'],
      pecho:['Press de Pecho en Máquina','Pecho Mayor','Al empujar, dirige la sensación al centro del pectoral, no a los hombros.'],
      cuadriceps:[lesRodilla?'Prensa de Piernas (rango parcial)':'Prensa de Piernas','Cuádriceps · Glúteo','Sin bloquear rodillas; siente el muslo durante todo el recorrido.'],
      femoral:['Curl femoral sentado','Femorales','Lleva los talones hacia atrás y regresa en 3 segundos sintiendo el femoral.'],
      deltoide:['Face Pull','Deltoides posterior','Codos altos; siente el trabajo entre los omóplatos, sin cargar el cuello.'],
      gluteo:['Puente de Glúteo','Glúteo','Sube la cadera apretando glúteo 2 seg arriba.'],
      biceps:['Curl Martillo','Braquial','Pulgar arriba; siente el costado externo del brazo.'],
      triceps:['Extensión de Tríceps Polea','Tríceps','Codos al costado; siente la extensión completa.'],
      pantorrilla:['Elevación de Talones','Pantorrillas','Rango completo, ritmo controlado, sin prisa.'],
    };
    const orden=Object.keys(OPS), elegidos=orden.filter(g=>!enClase(g)).sort((a,b)=>(compVistos[a]||0)-(compVistos[b]||0)||choca(a)-choca(b)||orden.indexOf(a)-orden.indexOf(b)).slice(0,4);
    const L=[];
    elegidos.forEach(g=>{ compVistos[g]=(compVistos[g]||0)+1; const [nm,ms,tip]=OPS[g]; L.push({nombre:nm,series:3,reps,peso:/Puente/.test(nm)?'Corporal':'Moderado — 50% 1RM',musculo:ms,tip}); });
    if(!evitar.includes('core')) L.push({nombre:'Pallof Press',series:3,reps:'12 reps — resistencia',peso:'Ligero',musculo:'Core antirrotación',tip:'Controla la rotación del tronco sin dejar que el cable te gane; movimiento lento.'});
    if(L[0]) L[0].tip=`Sesión corta: ${kb?kb.nm:'tu clase'} ya trabajó otros músculos, así que aquí van los que faltaron. `+L[0].tip;
    return L;
  }

  const fase = tieneLesion ? 'Fase 1 — Rehabilitación y fuerza base'
    : objetivo==='GANAR MÚSCULO' && joven ? 'Hipertrofia con base de fuerza'
    : objetivo==='GANAR MÚSCULO' ? 'Fuerza primero (+35)'
    : objetivo==='PERDER PESO' ? 'Fuerza y actividad total'
    : objetivo==='RECOMPOSICIÓN CORPORAL' ? 'Recomposición: fuerza e hipertrofia'
    : objetivo==='FUERZA PURA' ? 'Fuerza máxima' : 'Resistencia y base funcional';

  const clasesLista=(qAnswers.clasesGrupales||[]).filter(c=>c.dias&&c.dias.length);
  let notaClases='';
  if(clasesLista.length){
    notaClases=' Además toma: '+clasesLista.map(c=>`${c.clase} (${c.dias.map(d=>DIAS_NAMES[d]).join('/')}${c.entrenaMismoDia?', + gym ese día':''})`).join(', ')+'.';
    if(deriv.conClase.length) notaClases+=` Los días que combinas clase + gym (${deriv.conClase.map(d=>DIAS_NAMES[d]).join(', ')}) llevan una sesión CORTA con los músculos que la clase no trabajó, para no sobrecargar en un solo día.`;
    if(deriv.completas.length) notaClases+=` ${deriv.completas.map(d=>DIAS_NAMES[d]).join(' y ')}: ese día sí va tu sesión completa de gym además de la clase, para que tengas al menos ${GYM_COMPLETAS_MIN} por semana. Si puedes, sepárala varias horas de la clase.`;
    if(deriv.soloClase.length) notaClases+=` Los días de clase sin gym aparte (${deriv.soloClase.map(d=>DIAS_NAMES[d]).join(', ')}) quedan como descanso de gimnasio: la clase ya es el estímulo de ese día.`;
  }

  const tiposTxt=tiposSesion.map(x=>x[0]).join(' ');
  const splitRec=splitCoach&&splitCoach.clave==='hibrido' ? 'Híbrido: Torso/Pierna + Full Body'
    : /Torso|Pierna/.test(tiposTxt) && /Full Body/.test(tiposTxt) ? 'Torso/Pierna + Full Body ligero'
    : (!/Full Body/.test(tiposTxt) && /Torso/.test(tiposTxt) && ((splitCoach&&splitCoach.clave==='full') || nFull<=3)) ? 'Torso/Pierna' : '';
  const splitLabelBase=splitRec||(splitCoach&&{full:'Full Body '+nFull+'x',torso:'Torso/Pierna',ppl:'Empuje/Jalón/Pierna',grupos:'Por grupos musculares'}[splitCoach.clave])
    ||{1:'Full Body 1x',2:'Full Body 2x',3:'Full Body 3x',4:'Torso/Pierna',5:'Torso/Pierna + Accesorios',6:'Por grupos musculares'}[nFull]||(nFull>6?'Por grupos musculares':'Sin sesión completa esta semana');
  const splitLabel = splitLabelBase + (deriv.conClase.length?' + complemento en días de clase':'');

  return {
    perfil:{
      nivel:qAnswers.nivel, objetivo,
      split: splitLabel,
      fase,
      nota: (tieneLesion
        ? `Detectamos: ${lesiones}. Sustituimos ejercicios de impacto directo por alternativas seguras — nunca eliminamos el grupo muscular. Secuencia: fuerza isométrica → resistencia → hipertrofia.`
        : `Plan ${fase.toLowerCase()} siguiendo la secuencia Fuerza → Resistencia → Hipertrofia. Cada ejercicio incluye su nota propioceptiva: dónde y cómo sentir el estímulo.`) + notaClases,
      notaExtra: (tieneLesion ? ` Detectamos: ${lesiones}; sustituimos los ejercicios de impacto directo sin eliminar el grupo muscular.` : '') + notaClases,
      consejos: clasesLista.length ? [
        'Hidrátate bien en los días que combinas clase y gym.',
        'En la clase grupal prioriza la técnica sobre el peso o el ritmo.',
        deriv.conClase.length ? 'Los días de clase + gym son sesiones cortas a propósito — no busques igualar el volumen de tus días completos.' : 'Si sientes dolor muscular importante, avisa a tu entrenador antes de la siguiente sesión.'
      ] : []
    },
    semana: split.map(([dia,tipo,color,complemento])=>({dia,tipo,color,ejercicios: complemento ? ejsComplemento(complemento,(DIAS_ORDER.find(d=>DIAS_NAMES[d]===dia))) : ejs(tipo)}))
  };
}

// ══ BUILDER: RENDIMIENTO DEPORTIVO ══
// seguidos (cuestionario del entrenador): 'si' = no se ajusta · 'nunca' = sin día ligero, solo torso/pierna · otro = día ligero
function splitRecuperacion(puro,tipos,seguidos){
  const t=puro.map((d,i)=>(tipos[i]||tipos[tipos.length-1]).slice());
  if(!t.length || seguidos==='si') return t;
  const idx=puro.map(d=>DIAS_ORDER.indexOf(d));
  if(!t.every(x=>/full body/i.test(x[0]))){
    // Split mixto (híbrido): dos full body en días seguidos → el segundo va ligero (o solo torso si nunca se repite)
    for(let i=1;i<t.length;i++) if(idx[i]-idx[i-1]===1 && /full body/i.test(t[i][0]) && /full body/i.test(t[i-1][0]) && !/Ligero/.test(t[i-1][0]))
      t[i]=seguidos==='nunca'?['Torso B','neon']:['Full Body Ligero','neon'];
    return t;
  }
  for(let i=0;i<idx.length;){
    let j=i; while(j+1<idx.length && idx[j+1]-idx[j]===1) j++;
    const n=j-i+1;
    if(n===2){ t[i]=['Torso A','verde']; t[i+1]=['Pierna A','gold']; }
    else if(n===3){ t[i]=['Torso A','verde']; t[i+1]=['Pierna A','gold']; t[i+2]=seguidos==='nunca'?['Torso B','neon']:['Full Body Ligero','neon']; }
    else if(n>3){ for(let k=0;k<n;k++) t[i+k]= k%2 ? ['Pierna '+(Math.floor(k/2)%2?'B':'A'),'gold'] : ['Torso '+(Math.floor(k/2)%2?'B':'A'),'verde']; }
    i=j+1;
  }
  return t;
}
// Días de la semana con sesión (S) o descanso (D): siempre los que marcó el socio en el cuestionario.
// Solo si no hay días marcados (planes antiguos) se usa el patrón de respaldo.
function patronDiasSocio(defecto){
  const sel=(qAnswers.diasSemana||[]).filter(d=>DIAS_ORDER.includes(d));
  return sel.length ? DIAS_ORDER.map(d=>sel.includes(d)?'S':'D') : defecto;
}
// ── Plantilla de deporte por temas ──
// slots: g = grupo del banco de la disciplina que puede ocupar el lugar (se usa cada movimiento del banco una vez por semana);
// kb = ejercicios del catálogo para completar (en entorno funcional se prefieren los que no piden aparatos).
const DEP_TEMAS={
  inferior:{fuerza:true, nm:'Fuerza tren inferior', color:'verde', pierna:true, slots:[
    {g:'pierna', kb:['sentadilla','frontal','goblet','sentadilla_disco']},
    {kb:['pm_rumano','pm_rumano_mancuerna','peso_muerto','pm_unilateral']},
    {g:'pierna', kb:['bulgara','zancada_reversa','step_up']},
    {kb:['hip_thrust','desplante_lateral','puente']},
    {g:'core', kb:['pallof','dead_bug','pallof_liga']}]},
  superior:{fuerza:true, nm:'Fuerza tren superior', color:'neon', slots:[
    {g:'empuje', kb:['press_banca','press_mancuerna','lagartija']},
    {g:'traccion', kb:['remo_barra','remo_mancuerna','remo_trx','remo_liga']},
    {kb:['press_hombro_mancuerna','press_militar','landmine_press','press_liga']},
    {kb:['dominadas','jalon','jalon_liga']},
    {g:'prevencion', kb:['face_pull','banda_rotacion']}]},
  total:{fuerza:true, nm:'Fuerza total', color:'verde', pierna:true, slots:[
    {g:'pierna', kb:['sentadilla','goblet','sentadilla_disco']},
    {g:'empuje', kb:['press_banca','press_mancuerna','lagartija']},
    {g:'traccion', kb:['remo_barra','remo_mancuerna','remo_trx']},
    {kb:['pm_rumano','hip_thrust','puente']},
    {g:'core', kb:['pallof','plancha_lateral','dead_bug']}]},
  potencia:{nm:'Potencia y agilidad', color:'gold', pierna:true, slots:[
    {g:'potencia', kb:['sentadilla_salto','kb_swing']},
    {g:'potencia', kb:['kb_swing','sentadilla_salto','step_up']},
    {kb:['landmine_press','lagartija']},
    {g:'rotacion', kb:['woodchop_polea','woodchop_liga','giro_ruso_disco']},
    {g:'agilidad', kb:['cuerda_salto','escaladores']}]},
  resistencia:{nm:'Resistencia metabólica', color:'red', slots:[
    {g:'metab', kb:['burpee','escaladores']},
    {kb:['goblet','zancada_reversa','sentadilla_disco']},
    {kb:['lagartija','press_liga']},
    {g:'metab', kb:['cuerdas_batalla','cuerda_salto','escaladores']},
    {kb:['remo_trx','remo_mancuerna','remo_liga']}]},
  core:{nm:'Core y movilidad', color:'hombro', slots:[
    {g:'mov', kb:[]},
    {g:'core', kb:['dead_bug','bird_dog']},
    {kb:['pallof','plancha_lateral','pallof_liga']},
    {kb:['farmer','bird_dog']},
    {g:'prevencion', kb:['banda_rotacion','face_pull']}]},
};
DEP_TEMAS.circuito=Object.assign({},DEP_TEMAS.resistencia,{nm:'Circuito integral', color:'verde'});
const DEP_SEMANAS={
  2:['total','potencia'],
  3:['total','potencia','resistencia'],
  4:['inferior','superior','potencia','resistencia'],
  5:['inferior','superior','resistencia','potencia','core'],
  6:['inferior','superior','resistencia','potencia','core','circuito'],
};
// Dos temas de pierna en días seguidos → el segundo se cambia por el siguiente tema que no cargue pierna
function depSepararPierna(plan,idxS){
  for(let k=1;k<plan.length && k<idxS.length;k++){
    if(idxS[k]-idxS[k-1]!==1 || !DEP_TEMAS[plan[k]].pierna || !DEP_TEMAS[plan[k-1]].pierna) continue;
    const j=plan.findIndex((t,m)=>m>k && !DEP_TEMAS[t].pierna);
    if(j>k){ const t=plan[k]; plan[k]=plan[j]; plan[j]=t; }
  }
}
// Grupo de un movimiento del banco de la disciplina (por su nombre y el músculo que indica)
function depGrupo(b){ return depGrupoTxt(kbNorm(b.nm||'')) || depGrupoTxt(kbNorm(b.ms||'')); }   // primero el nombre, luego el músculo
function depGrupoTxt(t){
  if(/movilidad|estiramiento|flexibilidad/.test(t)) return 'mov';
  if(/burpee|cardio|cuerpo completo|cuerda|jumping|escalador/.test(t)) return 'metab';
  if(/salto|explosiv|lanzamiento|pliometr|swing|sprint|potencia/.test(t)) return 'potencia';
  if(/agilidad|desplazamiento|escalera|cono/.test(t)) return 'agilidad';
  if(/rotacion de tronco|rotacional|lenador|giro/.test(t)) return 'rotacion';
  if(/manguito|rotacion externa|rotacion interna|face pull/.test(t)) return 'prevencion';
  if(/plancha|core|abdomen|hollow|pallof|dead bug/.test(t)) return 'core';
  if(/remo|jalon|dominada|espalda|dorsal/.test(t)) return 'traccion';
  if(/press|flexion|lagartija|pecho|empuje|fondos/.test(t)) return 'empuje';
  if(/sentadilla|zancada|desplante|pierna|cuadriceps|gluteo|femoral|isquio|pantorrilla|talon|cadera|step/.test(t)) return 'pierna';
  return '';
}
const DEP_Z_FUNCIONAL=['corporal','liga','trx','mancuernas','funcional','disco'];
function depElegir(sl,banco,bancoUsado,usados,ejerc,entorno,rnd,principal){
  const enDia=nm=>ejerc.some(e=>kbNorm(e.nombre)===kbNorm(nm));
  if(sl.g){
    // en el lugar de un ejercicio principal de fuerza solo entra un compuesto (un puente de glúteo no abre el día)
    const b=banco.find(x=>!bancoUsado.has(x.nm) && depGrupo(x)===sl.g && !enDia(x.nm) && (!principal || datosEj({nm:x.nm}).tipo==='c'));
    if(b){ bancoUsado.add(b.nm); usados.add(kbNorm(b.nm)); return b; }
  }
  let c=(sl.kb||[]).map(id=>KB_IDX[id]).filter(x=>x && !usados.has(kbNorm(x.nm)) && !enDia(x.nm));
  if(entorno!=='gimnasio'){ const f=c.filter(x=>DEP_Z_FUNCIONAL.includes(x.z)); if(f.length) c=f; }
  if(!c.length) c=(sl.kb||[]).map(id=>KB_IDX[id]).filter(x=>x && !enDia(x.nm));   // se puede repetir en la semana antes que dejar el hueco
  if(!c.length && sl.g==='mov') return {nm:'Movilidad articular dinámica', ms:'Movilidad · Articulaciones', tip:'Círculos de hombro, cadera y tobillo, amplios y sin prisa.'};
  if(!c.length) return null;
  const x=c[Math.floor(rnd()*Math.min(2,c.length))];
  usados.add(kbNorm(x.nm)); return x;
}
// Dosis según el tema del día, el lugar del ejercicio (k: 0-1 principales) y el nivel
function depDosis(tema,k,x,nivel){
  const kb=kbBuscar(x.nm), nv=nivel==='AVANZADO'?3:nivel==='PRINCIPIANTE'?1:2;
  const libre=kb?['corporal','liga','trx'].includes(kb.z):/peso corporal|banda|flexion|plancha/i.test(x.nm);
  const pesoTxt=t=>libre?(kb&&kb.z==='liga'?'Banda — resistencia media':'Corporal'):t;
  const g=depGrupo(x);
  if(g==='mov' || (typeof esEjMovilidad==='function' && esEjMovilidad({nm:x.nm,nombre:x.nm})))
    return {series:2, reps:'8-10 reps por movimiento', peso:'Sin carga', descanso:'—'};
  if(kb && kb.rondas) return {series:nv>=3?4:3, reps:'40 seg', peso:'', descanso:tema==='potencia'?'60-90 s':'30-45 s'};
  if(kb && kb.iso) return {series:3, reps:'30-40 seg — isométrico', peso:pesoTxt('Corporal'), descanso:'45 s'};
  if(kb && kb.id==='farmer') return {series:3, reps:'30 m — resistencia', peso:'Pesado — que la postura aguante', descanso:'60-90 s'};
  if(tema==='potencia'){
    if(g==='agilidad') return {series:nv>=3?4:3, reps:'20 seg — potencia', peso:'Sin carga', descanso:'60 s', potencia:true};
    const r=nv===3?'3-5':nv===2?'5':'6';
    return {series:nv>=2?4:3, reps:r+' reps'+(kb&&kb.lado||/lenador|rotacion|landmine/i.test(x.nm)?' por lado':'')+' — potencia',
      peso:libre?'Corporal':'Ligero-moderado — máxima velocidad', descanso:'2 min', potencia:true,
      esfuerzo:'Cada repetición lo más rápido posible; si la velocidad baja, termina la serie', rir:3};
  }
  if(tema==='resistencia' || tema==='circuito')
    return {series:nv>=3?4:3, reps:(nv===1?'12':'12-15')+' reps — resistencia', peso:pesoTxt('Moderado — 50-60% 1RM'), descanso:nv>=3?'45 s':'60 s'};
  if(tema==='core' || g==='core' || g==='prevencion')
    return {series:3, reps:(kb&&kb.lado||/pallof|lateral|bird|dead bug/i.test(x.nm)?'10-12 reps por lado':'12-15 reps')+' — resistencia', peso:pesoTxt('Ligero'), descanso:'45 s'};
  // Fuerza: los dos primeros son los principales del día; los demás, accesorios en hipertrofia
  const comp=(kb?kb.t:datosEj({nm:x.nm}).tipo)==='c';
  if(k<2 && comp && !libre){
    if(nv===3) return {series:4, reps:'4-6 reps — fuerza', peso:'Pesado — 80-85% 1RM', descanso:'2-3 min'};
    if(nv===2) return {series:4, reps:'6-8 reps — fuerza', peso:'Pesado — 75-80% 1RM', descanso:'2 min'};
    return {series:3, reps:'10-12 reps — hipertrofia', peso:'Moderado — técnica primero', descanso:'90 s'};
  }
  return {series:3, reps:(nv===1?'12':nv===2?'10-12':'8-10')+' reps — hipertrofia', peso:pesoTxt('Moderado — 65-70% 1RM'), descanso:'90 s'};
}
function buildFallbackDeporte(discId, dias, nivel){
  const dep=deporteById(discId)||DEPORTES[0];
  const entorno=qAnswers.entorno||'funcional';
  // Adaptación al entorno: en gimnasio, sustituimos por versiones con aparato/carga cuando aplica
  const GYM_SWAP={
    'Rotación de tronco en polea/banda':{nm:'Rotación de tronco en polea (cable)',ms:'Core rotacional',tip:'De pie junto a la polea alta, gira el tronco llevando el cable en diagonal. Carga progresiva para la potencia del golpe.'},
    'Desplazamiento lateral con banda':{nm:'Sentadilla lateral en máquina Smith',ms:'Cadera · Glúteo',tip:'Pasos laterales con barra guiada o carga. Fortalece el desplazamiento lateral.'},
    'Zancada lateral':{nm:'Zancada lateral con mancuernas',ms:'Cuádriceps · Aductores',tip:'Con mancuernas en las manos, paso amplio al lado. Añade carga al gesto de salida.'},
    'Rotación externa de hombro (banda)':{nm:'Rotación externa en polea baja',ms:'Manguito rotador',tip:'Codo al costado, gira el antebrazo con el cable. Carga controlada para el hombro.'},
    'Salto al cajón':{nm:'Sentadilla con barra + salto al cajón',ms:'Potencia de pierna',tip:'Combina fuerza con barra y salto pliométrico. Potencia máxima del primer paso.'},
    'Swing con balón medicinal':{nm:'Swing con mancuerna / kettlebell',ms:'Core rotacional · Cadera',tip:'Impulso de cadera con kettlebell. Potencia el gesto del swing con carga.'},
    'Puente de glúteo':{nm:'Hip thrust con barra',ms:'Glúteo · Cadera',tip:'Espalda apoyada en banco, empuja la barra con el glúteo. Máxima activación de cadera.'},
    'Jalón dorsal / Pull-up asistido':{nm:'Jalón al pecho en polea',ms:'Dorsal ancho',tip:'Codos abajo y atrás, siente la espalda ancha. Ajusta la carga a tu nivel.'},
    'Remo en banda o polea':{nm:'Remo sentado en polea',ms:'Espalda media',tip:'Junta las escápulas jalando el cable al abdomen. Carga progresiva.'},
    'Sentadilla':{nm:'Sentadilla con barra',ms:'Cuádriceps · Glúteo',tip:'Barra en la espalda alta, baja con control. Base de fuerza con carga.'},
    'Sentadilla con peso corporal':{nm:'Sentadilla con barra o goblet',ms:'Piernas · Glúteo',tip:'Añade carga con mancuerna al pecho o barra. Progresión de fuerza.'},
    'Zancada con salto':{nm:'Zancada con mancuernas',ms:'Potencia unilateral',tip:'Con mancuernas, alterna piernas. Fuerza unilateral con carga.'},
    'Nórdico de isquiotibiales':{nm:'Curl femoral en máquina',ms:'Isquiotibiales',tip:'Flexiona la rodilla contra la resistencia de la máquina. Aísla el femoral.'},
    'Elevación de talones':{nm:'Elevación de talones en máquina',ms:'Tobillo · Pantorrilla',tip:'Con carga en hombros o máquina, sube a puntas lento.'},
    'Flexiones (push-ups)':{nm:'Press de banca / mancuernas',ms:'Pecho · Hombro',tip:'Empuja la carga controlando la bajada. Fuerza de empuje con progresión.'},
    'Remo con banda':{nm:'Remo con mancuerna',ms:'Espalda',tip:'Apoyado en banco, jala la mancuerna al costado juntando la escápula.'},
    'Zancada búlgara':{nm:'Zancada búlgara con mancuernas',ms:'Pierna unilateral',tip:'Pie atrás en banco, mancuernas en mano. Fuerza unilateral con carga.'},
    'Elevación de rodilla explosiva':{nm:'Rodilla a la polea (cable)',ms:'Flexores de cadera',tip:'Con tobillera de cable, sube la rodilla explosiva. Carga la base de la patada.'},
  };
  const banco=dep.banco.map(b=>{
    if(entorno==='gimnasio' && GYM_SWAP[b.nm]){
      const g=GYM_SWAP[b.nm]; return {nm:g.nm, ms:g.ms, tip:g.tip};
    }
    return b;
  });
  // Semana por TEMAS: cada día tiene un propósito y su propia dosis (fuerza 4-6 reps, potencia 3-5 explosivas,
  // resistencia 12-15 con poco descanso, core y movilidad sin carga pesada). El orden reparte la carga:
  // los días que castigan pierna (fuerza inferior, potencia, fuerza total) no van en días seguidos.
  const plan=(DEP_SEMANAS[dias]||DEP_SEMANAS[4]).slice();
  const patron=patronDiasSocio({
    2:['S','D','D','S','D','D','D'], 3:['S','D','S','D','S','D','D'],
    4:['S','S','D','S','S','D','D'], 5:['S','S','S','D','S','D','S'],
    6:['S','S','S','D','S','S','S'],
  }[dias]||['S','S','D','S','S','D','D']);
  const diasNom=['LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES','SÁBADO','DOMINGO'];
  const idxS=patron.map((t,i)=>t==='S'?i:-1).filter(i=>i>=0);
  depSepararPierna(plan,idxS);
  const usados=new Set(), bancoUsado=new Set();
  let si=0;
  const semana=patron.map((tipo,i)=>{
    if(tipo==='D') return {dia:diasNom[i], tipo:'Descanso / recuperación', color:'descanso', ejercicios:[]};
    const tema=plan[si % plan.length], T=DEP_TEMAS[tema];
    const rnd=prng('deporte|'+dep.id+'|'+i+'|'+tema);
    const ejerc=[];
    T.slots.forEach((sl,k)=>{
      const x=depElegir(sl,banco,bancoUsado,usados,ejerc,entorno,rnd,k<2&&!!T.fuerza); if(!x) return;
      ejerc.push(Object.assign({nombre:x.nm, musculo:x.ms, tip:x.tip||('Siente el músculo objetivo ('+x.ms+') durante todo el recorrido.')}, depDosis(tema,k,x,nivel)));
    });
    si++;
    return {dia:diasNom[i], tipo:T.nm, tema, color:T.color, ejercicios:ejerc};
  });
  const entTxt = entorno==='gimnasio' ? '🏋️ Adaptado a GIMNASIO (aparatos y carga progresiva).' : '🤸 Adaptado a entrenamiento FUNCIONAL (peso corporal y bandas, sin equipo).';
  return {
    perfil:{
      nivel:qAnswers.nivel, objetivo:'RENDIMIENTO · '+dep.nm,
      split:dep.emoji+' Plan específico de '+dep.nm,
      fase:'Acondicionamiento para '+dep.nm,
      nota:`${dep.emoji} Plan orientado a ${dep.nm}. ${entTxt} ${dep.resumen} Focos: ${dep.focos.join(', ')}. Combínalo siempre con tu práctica técnica de la disciplina.`
    },
    semana
  };
}

// ══ BUILDER: REHABILITACIÓN (protocolo por fases como rutina) ══
// ══ QUÉ PUEDE ENTRENAR CON SEGURIDAD SEGÚN LA LESIÓN ══
// En rehabilitación: los otros días puede fortalecer zonas que NO cargan la lesión.
const GIM_SEGURO = {
  osgood:{
    puede:['Core y abdomen (planchas, hollow)','Tren superior (brazos, hombros)','Flexibilidad de cadera y espalda','Equilibrio en un pie (sin dolor)'],
    evitar:['Saltos e impacto','Sentadillas profundas','Arrodillarse','Aterrizajes fuertes'],
    banco:[
      {nombre:'Hollow hold',series:3,reps:'15-20 seg',musculo:'Core',tip:'Boca arriba, brazos y piernas elevados, espalda pegada al piso. No carga la rodilla.'},
      {nombre:'Plancha frontal',series:3,reps:'20-30 seg',musculo:'Core',tip:'Cuerpo en línea, abdomen firme. Fortalece sin impacto en la rodilla.'},
      {nombre:'Fortalecimiento de hombros (banda)',series:3,reps:'12 reps',musculo:'Hombro',tip:'Trabaja el tren superior mientras la rodilla descansa.'},
      {nombre:'Movilidad de columna (gato-camello)',series:3,reps:'10 reps',musculo:'Columna',tip:'Mantén la flexibilidad de espalda sin cargar la pierna.'},
      {nombre:'Estiramiento suave de cuádriceps',series:3,reps:'30 seg',musculo:'Cuádriceps',tip:'Reduce la tensión sobre la rodilla, sin forzar.'},
    ]
  },
  tobillo:{
    puede:['Core y abdomen','Tren superior completo','Fuerza de cadera y muslo (sentada)','Flexibilidad de espalda'],
    evitar:['Saltos y aterrizajes','Giros sobre el pie','Trabajo en puntas','Correr'],
    banco:[
      {nombre:'Plancha frontal',series:3,reps:'20-30 seg',musculo:'Core',tip:'Estabilidad sin apoyar el peso en el tobillo.'},
      {nombre:'Puente de glúteo',series:3,reps:'12 reps',musculo:'Glúteo',tip:'Fortalece cadera sin cargar el tobillo.'},
      {nombre:'Fortalecimiento de brazos y hombros',series:3,reps:'12 reps',musculo:'Tren superior',tip:'Trabaja arriba mientras el tobillo sana.'},
      {nombre:'Hollow hold',series:3,reps:'15 seg',musculo:'Core',tip:'Control de core sin impacto.'},
    ]
  },
  plantar:{
    puede:['Core','Tren superior','Fuerza de cadera y pierna sin impacto','Flexibilidad'],
    evitar:['Saltos','Trabajo en puntas y media punta','Correr','Impacto en el talón'],
    banco:[
      {nombre:'Plancha frontal',series:3,reps:'20-30 seg',musculo:'Core',tip:'Sin cargar el pie.'},
      {nombre:'Puente de glúteo',series:3,reps:'12 reps',musculo:'Glúteo',tip:'Fuerza de cadera sin apoyar el pie con impacto.'},
      {nombre:'Fortalecimiento de tren superior',series:3,reps:'12 reps',musculo:'Brazos · Hombros',tip:'Trabaja arriba mientras el pie descansa.'},
      {nombre:'Rodar pelota bajo el arco',series:2,reps:'1-2 min',musculo:'Pie',tip:'Masaje suave que relaja la fascia, sin impacto.'},
    ]
  },
  muneca:{
    puede:['Piernas y core completo','Cardio de piernas','Flexibilidad de cadera y espalda','Equilibrio'],
    evitar:['Apoyos de manos (pino, rueda, vuelta)','Cargar peso en muñeca','Empujar con la muñeca'],
    banco:[
      {nombre:'Sentadilla con peso corporal',series:3,reps:'12 reps',musculo:'Piernas',tip:'Fortalece piernas sin usar las manos.'},
      {nombre:'Puente de glúteo',series:3,reps:'12 reps',musculo:'Glúteo',tip:'Cadera fuerte sin apoyar la muñeca.'},
      {nombre:'Plancha sobre antebrazos',series:3,reps:'20-30 seg',musculo:'Core',tip:'Apoya el antebrazo, NO la muñeca. Core sin cargar la articulación.'},
      {nombre:'Split activo',series:3,reps:'20-30 seg',musculo:'Flexibilidad',tip:'Trabaja la flexibilidad mientras la muñeca sana.'},
    ]
  },
  cadera:{
    puede:['Core y abdomen','Tren superior','Fortalecimiento de glúteo controlado','Trabajo de tobillo y pie'],
    evitar:['Splits forzados','Patadas altas','Rangos extremos de cadera','Aperturas con dolor'],
    banco:[
      {nombre:'Plancha frontal y lateral',series:3,reps:'20-30 seg',musculo:'Core',tip:'Un core fuerte protege la cadera.'},
      {nombre:'Almeja (clamshell) con banda',series:3,reps:'12-15 reps',musculo:'Glúteo',tip:'Fortalece el glúteo en rango cómodo, sin forzar la apertura.'},
      {nombre:'Fortalecimiento de tren superior',series:3,reps:'12 reps',musculo:'Brazos · Hombros',tip:'Trabaja arriba mientras la cadera descansa.'},
      {nombre:'Elevación de talones',series:3,reps:'15 reps',musculo:'Tobillo',tip:'Fortalece el tobillo sin cargar la cadera.'},
    ]
  },
  espalda:{
    puede:['Core anti-extensión (planchas)','Tren superior','Fuerza de pierna sin arco','Flexibilidad de cadera'],
    evitar:['Puentes y arcos','Hiperextensiones','Inclinarse hacia atrás','Torsiones forzadas'],
    banco:[
      {nombre:'Plancha frontal',series:3,reps:'20-40 seg',musculo:'Core',tip:'Fortalece el core en posición neutra, sin arquear la espalda.'},
      {nombre:'Bird-dog',series:3,reps:'8 por lado',musculo:'Core · Espalda',tip:'Control de columna sin hiperextensión.'},
      {nombre:'Dead bug',series:3,reps:'8 por lado',musculo:'Core',tip:'Boca arriba, la espalda baja pegada al piso todo el tiempo; sin arquear.'},
      {nombre:'Fortalecimiento de tren superior',series:3,reps:'12 reps',musculo:'Brazos · Hombros',tip:'Trabaja arriba manteniendo la espalda neutra.'},
    ]
  },
  hombro:{
    puede:['Piernas completo','Core','Cardio de piernas','Movilidad de cuello y cadera'],
    evitar:['Empujes por encima de la cabeza','Cargar peso con el brazo extendido','Colgarte de una barra','Dormir de ese lado con peso'],
    banco:[
      {nombre:'Sentadilla con peso corporal',series:3,reps:'12 reps',musculo:'Piernas',tip:'Fortalece piernas sin cargar el hombro.'},
      {nombre:'Puente de glúteo',series:3,reps:'12 reps',musculo:'Glúteo',tip:'Trabaja cadera y piernas mientras el hombro descansa.'},
      {nombre:'Dead bug',series:3,reps:'8 por lado',musculo:'Core',tip:'Boca arriba, mueve solo las piernas si subir el brazo molesta el hombro. Core sin cargar el hombro.'},
      {nombre:'Zancadas',series:3,reps:'10 por lado',musculo:'Piernas',tip:'Sin cargar mancuernas si eso irrita el hombro; usa solo tu peso.'},
    ]
  },
  cuello:{
    puede:['Piernas completo','Core anti-extensión','Cardio de piernas','Movilidad de cadera'],
    evitar:['Carga por encima de la cabeza','Encogimientos de hombro con peso','Posturas prolongadas con el cuello adelantado','Impacto directo o contacto'],
    banco:[
      {nombre:'Sentadilla con peso corporal',series:3,reps:'12 reps',musculo:'Piernas',tip:'Fortalece piernas sin involucrar el cuello.'},
      {nombre:'Puente de glúteo',series:3,reps:'12 reps',musculo:'Glúteo',tip:'Cadera fuerte sin tensionar el cuello.'},
      {nombre:'Plancha frontal (cuello neutro)',series:3,reps:'20-30 seg',musculo:'Core',tip:'Mira al piso, cuello alineado con la columna, sin dejarlo caer.'},
      {nombre:'Zancadas',series:3,reps:'10 por lado',musculo:'Piernas',tip:'Mantén la mirada al frente, sin adelantar la cabeza.'},
    ]
  },
};

// Señales de alarma entre lo que le molesta: no se entrena la zona hasta una valoración médica
function gimAlarmas(cuando){ return (cuando||[]).filter(c=>/hormigueo|dolor de cabeza/i.test(c)); }
// Ajuste por edad: menores sin carga externa; mayores sin ejercicios de equilibrio exigente
const REHAB_MAYOR={
  'Zancadas':{nombre:'Sentarse y pararse de una silla',tip:'Baja despacio hasta tocar la silla y levántate sin impulso; apóyate si lo necesitas.'},
  'Sentadilla con peso corporal':{nombre:'Sentadilla a una silla',tip:'Toca la silla con la cadera y sube; ten una pared cerca para equilibrarte.'},
  'Split activo':{nombre:'Elevación de talones con apoyo',tip:'Sujétate de una silla o pared; sube y baja despacio.'},
};
function rehabPorEdad(semana,edad){
  (semana||[]).forEach(d=>(d.ejercicios||[]).forEach(e=>{
    if(!e.nombre || e.series==='—') return;
    if(edad<15){ e.peso='Solo su peso corporal'; e.tip=(e.tip||'')+' Sin pesas ni ligas pesadas; con un adulto supervisando.'; }
    else if(edad>=60 && REHAB_MAYOR[e.nombre]) Object.assign(e,REHAB_MAYOR[e.nombre]);
  }));
}

// ══ GENERADOR DE PLAN DE REHABILITACIÓN (cualquier socio, no solo gimnastas) ══
function generarRutinaGim(){
  go('s-loading');
  setTimeout(()=>{
    const p=protoById(qAnswers.lesionRehab)||REHAB_PROTOCOLOS[0];
    let faseIdx=0;
    if(qAnswers.gimDolor<=2 && qAnswers.gimInicioDolor==='Desde hace meses') faseIdx=1;
    const fase=p.fases[faseIdx];
    const seguro=GIM_SEGURO[qAnswers.lesionRehab]||GIM_SEGURO.osgood;
    const soloTerapia = qAnswers.gimSoloTerapia==='si';
    const terapiaEj = p.fases[0].ejercicios; // Fase 1 (Calmar): la más suave, enfocada en la propia zona
    const colores={red:'red',gold:'gold',neon:'neon'};
    const diasNom=['LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES','SÁBADO','DOMINGO'];
    const diasKey=['lun','mar','mie','jue','vie','sab','dom'];
    const clases=qAnswers.gimClases||[];

    // ── DECISIÓN CLAVE: ¿modo rehabilitación total? ──
    // Se activa si: NO hay diagnóstico Y hay dolor (≥3), O el médico indicó pausa.
    const sinDiag = qAnswers.gimDiagnostico==='no';
    const medicoPausa = qAnswers.gimDiagnostico==='si' && qAnswers.gimMedicoAutoriza==='No, indicó pausa';
    const conDolor = qAnswers.gimDolor>=3;
    const alarmas = gimAlarmas(qAnswers.gimCuando);   // hormigueo, dolor de cabeza: siempre requieren valoración médica
    const rehabTotal = (sinDiag && conDolor) || medicoPausa || alarmas.length>0;

    let semana;
    if(rehabTotal){
      // TODOS los días son rehabilitación / fortalecimiento seguro suave. Las clases se BLOQUEAN.
      let toggle=true;
      semana=diasKey.map((k,i)=>{
        const tieneClase=clases.includes(k);
        // Un día de descanso real a mitad de semana y domingo
        if(i===3 || i===6){
          return {dia:diasNom[i], tipo:'DESCANSO / RECUPERACIÓN', color:'descanso',
            ejercicios:[{nombre:'Descanso activo',series:'—',reps:'Reposo',peso:'',musculo:'',tip:'Día de recuperación. Aplica hielo si hay molestia y evita el impacto.'}]};
        }
        if(toggle){
          toggle=false;
          return {dia:diasNom[i], tipo:p.zona+' · REHABILITACIÓN', color:colores[fase.color]||'red',
            ejercicios: fase.ejercicios.map(e=>({nombre:e.nm,series:e.series,reps:e.reps,peso:'Sin dolor',musculo:p.zona,
              tip:e.tip+(tieneClase?' · (Hoy tocaba entrenamiento, pero está en pausa hasta la valoración médica.)':'')}))};
        } else {
          toggle=true;
          return soloTerapia
            ? {dia:diasNom[i], tipo:'TERAPIA Y MOVILIDAD ('+p.zona+')', color:'neon',
                ejercicios: terapiaEj.map(e=>({nombre:e.nm,series:e.series,reps:e.reps,peso:'Sin dolor',musculo:p.zona,
                  tip:e.tip+(tieneClase?' · (Día de entrenamiento en pausa por ahora.)':'')}))}
            : {dia:diasNom[i], tipo:'FORTALECIMIENTO SEGURO (suave)', color:'verde',
                ejercicios: seguro.banco.map(e=>({...e, peso:'Muy ligero · sin dolor',
                  tip:e.tip+(tieneClase?' · (Día de entrenamiento en pausa por ahora.)':'')}))};
        }
      });
    } else {
      // Modo normal: alterna rehab + seguro, respeta días de entrenamiento
      let toggleRehab=true;
      semana=diasKey.map((k,i)=>{
        const tieneClase=clases.includes(k);
        if(tieneClase){
          return {dia:diasNom[i], tipo:'ENTRENAMIENTO REGULAR', color:'descanso',
            ejercicios:[{nombre:'Día de tu disciplina',series:'—',reps:qAnswers.gimSigue==='No, está en pausa'?'En pausa por la lesión':'Con adaptaciones',peso:'',musculo:'',
              tip: qAnswers.gimSigue==='No, está en pausa'
                ? 'Está en pausa. Cuando regreses, evita: '+seguro.evitar.slice(0,3).join(', ')+'.'
                : 'Puedes asistir evitando lo que te duele: '+seguro.evitar.slice(0,3).join(', ')+'. Avisa a tu entrenador(a) de la molestia.'}]};
        }
        if(toggleRehab){
          toggleRehab=false;
          return {dia:diasNom[i], tipo:p.zona+' · REHABILITACIÓN', color:colores[fase.color]||'red',
            ejercicios: fase.ejercicios.map(e=>({nombre:e.nm,series:e.series,reps:e.reps,peso:'Sin dolor',musculo:p.zona,tip:e.tip}))};
        } else {
          toggleRehab=true;
          return soloTerapia
            ? {dia:diasNom[i], tipo:'TERAPIA Y MOVILIDAD ('+p.zona+')', color:'neon',
                ejercicios: terapiaEj.map(e=>({nombre:e.nm,series:e.series,reps:e.reps,peso:'Sin dolor',musculo:p.zona,tip:e.tip}))}
            : {dia:diasNom[i], tipo:'FORTALECIMIENTO SEGURO', color:'verde',
                ejercicios: seguro.banco.map(e=>({...e, peso:'Ligero · sin dolor'}))};
        }
      });
      const hayRehab=semana.some(d=>d.tipo.includes('REHABILITACIÓN'));
      if(!hayRehab){
        semana[0]={dia:diasNom[0],tipo:p.zona+' · REHABILITACIÓN',color:colores[fase.color]||'red',
          ejercicios:fase.ejercicios.map(e=>({nombre:e.nm,series:e.series,reps:e.reps,peso:'Sin dolor',musculo:p.zona,tip:e.tip}))};
      }
    }

    rehabPorEdad(semana, qAnswers.gimEdad);

    const cuandoTxt=qAnswers.gimCuando.length?qAnswers.gimCuando.join(', '):'No especificado';
    let nota;
    if(rehabTotal){
      nota=`${p.emoji} ${p.nombre} · Socio de ${qAnswers.gimEdad} años. Dolor ${qAnswers.gimDolor}/10, ${qAnswers.gimInicioDolor.toLowerCase()}. Le molesta: ${cuandoTxt}. `+
        `🚫 MODO REHABILITACIÓN TOTAL: `+
        (alarmas.length
          ? `hay una señal de alarma, así que el entrenamiento queda en pausa hasta la valoración médica. `
          : medicoPausa
          ? `el médico indicó pausar el entrenamiento. `
          : `no hay diagnóstico médico y hay dolor, por lo que se pausa el entrenamiento hasta que un doctor o fisioterapeuta lo valore. Entrenar con dolor sin diagnóstico puede empeorar la lesión. `)+
        `El plan se enfoca solo en recuperar la zona y en fortalecimiento muy suave de lo que NO duele. `+
        `✅ Puede trabajar: ${seguro.puede.join(', ')}. ⛔ Evita: ${seguro.evitar.join(', ')}. `+
        `⚠️ Guía de apoyo, NO diagnóstico. En cuanto tenga el diagnóstico, actualiza el registro para reactivar el plan completo. Todo SIN dolor.`;
    } else {
      const conDiag = qAnswers.gimDiagnostico==='si';
      nota=`${p.emoji} ${p.nombre} · Socio de ${qAnswers.gimEdad} años. Dolor ${qAnswers.gimDolor}/10, ${qAnswers.gimInicioDolor.toLowerCase()}. Le molesta: ${cuandoTxt}. `+
        (conDiag && qAnswers.gimDiagTexto ? `📋 Diagnóstico médico: "${qAnswers.gimDiagTexto}". ` : conDiag ? `📋 Valorado por médico, autorizado para entrenar con cuidado. ` : ``)+
        `Este plan alterna días de REHABILITACIÓN con días de FORTALECIMIENTO SEGURO (lo que SÍ puede entrenar sin afectar la lesión), respetando sus días de entrenamiento habitual. `+
        `✅ Puede trabajar: ${seguro.puede.join(', ')}. ⛔ Debe evitar por ahora: ${seguro.evitar.join(', ')}. `+
        `⚠️ Guía de apoyo, NO diagnóstico médico. Todo SIN dolor. `+
        (qAnswers.gimDolor>=6 ? 'Con este nivel de dolor, vigila de cerca y consulta si no mejora.' : 'Si el dolor aumenta o no mejora en 2-3 semanas, acude al médico.');
    }
    if(alarmas.length) nota=`🚨 SEÑAL DE ALARMA (${alarmas.join(', ').toLowerCase()}): acude al médico antes de entrenar esa zona. `+nota;
    if(qAnswers.gimEdad<15) nota+=' 👦 Menor de 15 años: todo con su propio peso, sin cargas externas y con un adulto o entrenador supervisando.';
    else if(qAnswers.gimEdad>=60) nota+=' 🧓 60 años o más: ejercicios con apoyo y bajo impacto; ten una silla o pared cerca para equilibrarte.';

    const plan={
      perfil:{
        nivel:qAnswers.gimEdad+' años',
        objetivo:'REHABILITACIÓN · '+p.zona,
        split:p.emoji+(rehabTotal?' Rehabilitación total':' Plan de rehabilitación'),
        fase:fase.f,
        nota
      },
      semana,
      esRehab:true, protoId:p.id, rehabTotal, alarmas,
      gimSeguro:seguro
    };
    mostrarPreview(plan);
  }, 700);
}

function buildFallbackRehab(protoId, dias){
  const p=protoById(protoId)||REHAB_PROTOCOLOS[0];
  // La rutina refleja la FASE 1 del protocolo repartida en la semana; el socio avanza fases desde el plan
  const fase=p.fases[0];
  const colores={red:'red',gold:'gold',neon:'neon'};
  const patron=patronDiasSocio({
    2:['S','D','D','S','D','D','D'], 3:['S','D','S','D','S','D','D'],
    4:['S','S','D','S','S','D','D'], 5:['S','S','D','S','S','D','D'],
    6:['S','S','D','S','S','S','D'],
  }[dias]||['S','D','S','D','S','D','D']);
  const diasNom=['LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES','SÁBADO','DOMINGO'];
  const semana=patron.map((t,i)=>{
    if(t==='D') return {dia:diasNom[i], tipo:'Descanso / recuperación', color:'descanso', ejercicios:[]};
    return {
      dia:diasNom[i], tipo:p.zona+' · '+fase.f.split('·')[1]?.trim()||'Rehabilitación', color:colores[fase.color]||'red',
      ejercicios: fase.ejercicios.map(e=>({nombre:e.nm, series:e.series, reps:e.reps, peso:'Sin dolor', musculo:p.zona, tip:e.tip}))
    };
  });
  return {
    perfil:{
      nivel:qAnswers.nivel, objetivo:'REHABILITACIÓN · '+p.zona,
      split:p.emoji+' Protocolo de recuperación',
      fase:fase.f,
      nota:`${p.emoji} ${p.nombre}. ${p.contexto} ⚠️ Esta es una guía de apoyo, NO un diagnóstico médico. Todos los ejercicios se hacen SIN dolor. Si el dolor persiste, hincha o hay señales de alerta, acude al médico o fisioterapeuta.`
    },
    semana,
    esRehab:true, protoId:p.id
  };
}

// ══ BUILDER: FLEXIBILIDAD ══
function buildFallbackFlex(dias){
  const bloques=[
    {nombre:'Movilidad de cadera',ms:'Cadera',tip:'Aperturas y círculos de cadera con control. Gana rango de forma activa, sin rebotes.'},
    {nombre:'Estiramiento de isquiotibiales',ms:'Femorales',tip:'Sentada o de pie, lleva el pecho al muslo con espalda recta. Sostén sin dolor.'},
    {nombre:'Movilidad de columna torácica',ms:'Espalda alta',tip:'Rotaciones de la espalda alta en cuadrupedia. Libera el giro del tronco.'},
    {nombre:'Estiramiento de flexores de cadera',ms:'Psoas',tip:'En zancada baja, empuja la cadera al frente. Estira el frente de la cadera.'},
    {nombre:'Movilidad de hombro con banda',ms:'Hombro',tip:'Pasa la banda por encima con brazos rectos. Amplía el rango del hombro.'},
    {nombre:'Estiramiento de aductores',ms:'Aductores',tip:'Abre las piernas con control buscando rango. Base para splits.'},
    {nombre:'Gato-camello',ms:'Columna',tip:'Redondea y arquea la espalda lento. Moviliza toda la columna.'},
    {nombre:'Estiramiento activo de tobillo',ms:'Tobillo',tip:'Flexiona y extiende el tobillo en rango completo. Movilidad para el apoyo.'},
  ];
  const patron=patronDiasSocio({2:['S','D','D','S','D','D','D'],3:['S','D','S','D','S','D','D'],4:['S','D','S','D','S','D','D'],5:['S','S','D','S','S','D','D'],6:['S','S','D','S','S','S','D']}[dias]||['S','D','S','D','S','D','D']);
  const diasNom=['LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES','SÁBADO','DOMINGO'];
  let idx=0;
  const semana=patron.map((t,i)=>{
    if(t==='D') return {dia:diasNom[i],tipo:'Descanso',color:'descanso',ejercicios:[]};
    const ej=[];
    for(let k=0;k<5;k++){ const b=bloques[(idx*2+k)%bloques.length]; ej.push({nombre:b.nombre,series:3,reps:'30 seg sostenido',peso:'Rango indoloro',musculo:b.ms,tip:b.tip}); }
    idx++;
    return {dia:diasNom[i],tipo:'Movilidad y flexibilidad',color:'neon',ejercicios:ej};
  });
  return {
    perfil:{nivel:qAnswers.nivel,objetivo:'FLEXIBILIDAD',split:'🧘 Plan de movilidad y elasticidad',fase:'Flexibilidad activa',
      nota:'🧘 Plan de movilidad. Trabaja el rango de forma ACTIVA (con control muscular), no forzando con el peso. Nunca estires hasta el dolor: busca tensión moderada. La flexibilidad mejora con constancia.'},
    semana
  };
}

// ═════════════════════════════════════════
const COLOR_CHIP = {verde:'cp',neon:'cp',gold:'cpi',red:'cc',hombro:'ch',descanso:'cd'};

// Ayudas de presentación: los datos se guardan en MAYÚSCULAS, aquí se muestran legibles
function sc(s){ s=String(s==null?'':s); if(s!==s.toUpperCase()) return s; s=s.toLowerCase(); return s.charAt(0).toUpperCase()+s.slice(1); }
function tc(s){ return String(s==null?'':s).toLowerCase().replace(/(^|[\s\-'])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()); }
function ico(n,cls){ return `<svg class="ico ${cls||''}" aria-hidden="true"><use href="#i-${n}"/></svg>`; }
function it(n,cls){ return `<span class="it ${cls||''}">${ico(n)}</span>`; }
function contarHasta(el,to,dur){
  if(!el) return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!isFinite(to)){ el.textContent=to; return; }
  const t0=performance.now();
  (function paso(t){ const p=Math.min(1,(t-t0)/dur); el.textContent=Math.round(to*(1-Math.pow(1-p,3))); if(p<1) requestAnimationFrame(paso); })(t0);
}

// ── Banco de imágenes ──────────────────────────────────────────
// Las fotos viven en la carpeta /img (ver img/LEEME.md). Si un archivo no existe,
// se muestra un fondo con ícono; nunca queda un hueco roto.
const IMG_BASE='img/', IMG_EXT=['webp','jpg'];
function slugImg(s){ return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''); }
function imgCands(bases){ const o=[]; bases.filter(Boolean).forEach(b=>IMG_EXT.forEach(x=>o.push(b+'.'+x))); return o; }
function imgSrc(p){ const D=window.IMG_DATA; return (D&&D.k[p]!=null)?D.u[D.k[p]]:IMG_BASE+p; }
// Portada de Inicio: foto fija (img/hero/inicio.webp, o la que suba el director en Apariencia), grande y detrás de la
// tarjeta de vidrio "Entrenamiento de hoy". Reto Fit CCA: reemplaza al video en bucle de la app original.
function heroVideoHTML(){
  return `<div class="pic fill hero-pv"><img src="${imgSrc('hero/inicio.webp')}" alt="" aria-hidden="true" decoding="async" style="object-position:70% 40%"></div>`;
}
const heroObs=('IntersectionObserver' in window)?new IntersectionObserver(ents=>ents.forEach(en=>{
  const v=en.target; if(!v.dataset.auto) return;
  if(en.isIntersecting){ const p=v.play(); if(p&&p.catch) p.catch(()=>{}); } else v.pause();
}),{threshold:.15}):null;
function heroVideoVigilar(){ if(!heroObs) return; document.querySelectorAll('.hero-pv video[data-auto]').forEach(v=>{ if(!v._obs){ v._obs=1; heroObs.observe(v); } }); }
function pic(bases,icon,cls){
  const c=imgCands(bases);
  // Las fotos de portada ('fill') se ven al abrir: cargarlas de inmediato y con prioridad.
  const carga=/\bfill\b/.test(cls||'')?'loading="eager" fetchpriority="high"':'loading="lazy" decoding="async"';
  return `<div class="pic ${cls||''}"><span class="pic-ph">${ico(icon||'dumbbell')}</span>${c.length?`<img alt="" ${carga} src="${imgSrc(c[0])}" data-c="${c.slice(1).join('|')}" onerror="imgErr(this)">`:''}</div>`;
}
function imgErr(el){
  const r=(el.dataset.c||'').split('|').filter(Boolean);
  if(r.length){ el.dataset.c=r.slice(1).join('|'); el.src=imgSrc(r[0]); } else { el.remove(); }
}
function iconoTipo(t){ t=slugImg(t); if(/cardio|hiit|resist/.test(t)) return 'heart'; if(/movil|yoga|flex|estir|core/.test(t)) return 'stretch'; if(/descanso|recuper/.test(t)) return 'moon'; return 'dumbbell'; }
// "Hombros", "Glúteos"…: el plural usa la foto del singular (hombro.webp)
// Tipos de día sin portada propia que usan la de otro (Core → el atleta de abdomen de Descanso/Torso)
const SESION_ALIAS={core:'descanso',abdomen:'descanso',abs:'descanso'};
function basesSesion(tipo){ const t=slugImg(tipo), p=t.split('-')[0], s=p.replace(/s$/,''), a=SESION_ALIAS[p]||SESION_ALIAS[s]; return [...new Set(['sesiones/'+t,'sesiones/'+p,'sesiones/'+s,...(a?['sesiones/'+a]:[]),'sesiones/general'])]; }
// Nombres de ejercicio que usan la foto (y la ficha) de otro: en "X o Y" y "X / Y" va la del
// primero, y una nota entre paréntesis no cambia el ejercicio.
const EJ_ALIAS={
  'sentadilla-con-barra-o-goblet':'sentadilla-libre',
  'swing-con-mancuerna-kettlebell':'swing-con-kettlebell',
  'jalon-dorsal-pull-up-asistido':'jalon-al-pecho',
  'flexiones-push-ups':'lagartijas',
  'burpee-a-tu-ritmo':'burpees',
  'isometrico-de-cuadriceps-pierna-recta':'isometrico-de-cuadriceps',
  'prensa-de-piernas-rango-parcial':'prensa-de-piernas',
  'press-pallof-anti-rotacion':'press-pallof',
  'rotacion-externa-con-banda-codo-fijo':'rotacion-externa-con-banda',
  'movilidad-de-columna-gato-camello':'gato-camello',
  // Movilidad y estiramiento: rutinas completas y sus movimientos usan la imagen de su postura principal
  'sentadilla-profunda-con-pausa':'sentadilla-profunda',
  'movilidad-de-cadera-y-hombro':'estocada-con-rotacion-toracica',
  'zancada-baja-con-rotacion-de-torso':'estocada-con-rotacion-toracica',
  'movilidad-y-estiramiento':'estiramiento-de-flexores-de-cadera-con-brazo-arriba',
  'flexor-de-cadera-en-zancada-baja':'estiramiento-de-flexores-de-cadera-con-brazo-arriba',
  'flexor-de-cadera-en-media-rodilla':'estiramiento-de-flexores-de-cadera',
  'circulos-de-cadera-hidrante':'fire-hydrant-en-cuadrupedia',
  'rotacion-de-espalda-alta-en-cuatro-apoyos':'movilidad-de-columna-toracica',
  'paso-de-banda-o-palo-sobre-la-cabeza':'movilidad-de-hombro-con-banda',
  'deslizamiento-en-pared':'deslizamientos-en-pared',
  'postura-del-nino-con-brazos-al-frente':'postura-del-nino',
  'isquiotibiales-sentado':'estiramiento-de-isquiotibiales',
  'aductores-en-mariposa':'estiramiento-mariposa',
  'apertura-de-pecho-en-marco-de-puerta':'estiramiento-de-pecho-en-marco-de-puerta',
  'torsion-acostado':'rotacion-de-columna-acostado',
  'caminata-inclinada-eliptica':'caminata-inclinada',
  'curl-barra-z':'curl-con-barra-z',
  'curl-femoral-en-maquina':'curl-femoral-sentado',
  'curl-femoral':'curl-femoral-acostado',
  'aperturas-en-cable':'cruce-de-poleas',
  'curl-femoral-tumbado':'curl-femoral-acostado',
  'hip-thrust-con-barra':'hip-thrust',
  'elevacion-de-talones':'elevacion-de-talones-de-pie',
  // Potencia y acondicionamiento: variantes que se ven igual que su movimiento base
  'saltos-de-bajo-impacto-aterrizaje-suave':'saltos-suaves-en-el-sitio',
  'swing-con-balon-medicinal':'rotacion-explosiva-con-balon',
  'intervalos-hiit-sprint-descanso':'sprints',
  'lubricacion-articular':'movilidad-articular-dinamica',   // paso fijo de la preparación (js/78)
  // El mismo ejercicio escrito de otra forma (rutinas automáticas, casa, deportes, rehabilitación)
  'pallof-press':'press-pallof',
  'zancadas-caminando':'desplante',
  'zancadas-controladas':'desplante',
  'zancada-con-mancuernas':'desplante',
  'zancada-profunda':'desplante',
  'zancada-lateral':'desplante-lateral',
  'zancada-lateral-controlada':'desplante-lateral',
  'zancada-lateral-con-mancuernas':'desplante-lateral',
  'zancada-bulgara':'sentadilla-bulgara',
  'zancada-bulgara-con-mancuernas':'sentadilla-bulgara',
  'sentadilla':'sentadilla-libre',
  'sentadilla-profunda-con-control':'sentadilla-profunda',
  'rotacion-externa-de-hombro':'rotacion-externa-con-banda',
  'rotacion-externa-de-hombro-banda':'rotacion-externa-con-banda',
  'rotacion-externa-con-liga':'rotacion-externa-con-banda',
  'rotacion-externa-en-polea-baja':'rotacion-externa-en-polea',
  'rotacion-toracica-en-cuadrupedia':'movilidad-de-columna-toracica',
  'rotacion-de-tronco-con-banda':'lenador-con-banda',
  'rotacion-de-tronco-en-polea-banda':'lenador-en-polea',
  'rotacion-de-tronco-en-polea-cable':'lenador-en-polea',
  'desplazamiento-lateral-con-banda':'caminata-lateral-con-banda',
  'caminata-lateral-con-liga':'caminata-lateral-con-banda',
  'activacion-de-gluteo-medio-banda':'caminata-lateral-con-banda',
  'almeja-clamshell-con-banda':'almeja-con-banda',
  'movilidad-de-cadera-90-90':'movilidad-de-cadera',
  'cadera-90-90':'movilidad-de-cadera',
  'movilidad-de-cadera-activa':'movilidad-de-cadera',
  'remo-con-banda':'remo-sentado-con-banda',
  'remo-en-banda-o-polea':'remo-en-polea-baja',
  'remo-con-banda-postura':'remo-sentado-con-banda',
  'remo-con-banda-a-la-cara':'face-pull-con-banda',
  'plancha-lateral-con-elevacion':'plancha-lateral-con-pierna-elevada',
  'plancha-en-antebrazos':'plancha-frontal',
  'plancha-sobre-antebrazos':'plancha-frontal',
  'plancha-con-toque-al-hombro-contrario':'plancha-con-toque-de-hombro',
  'nordico-de-isquiotibiales':'curl-nordico-asistido',
  'estiramiento-activo-de-aductores':'estiramiento-de-aductores',
  'puente-progresivo':'puente-de-gluteo',
  'extension-lumbar-controlada':'superman',
  'gato-camello-suave':'gato-camello',
  'elevacion-de-pierna-recta':'isometrico-de-cuadriceps',
  'extension-de-pierna-controlada':'isometrico-de-cuadriceps',
  'press-hombro-mancuernas-sentada':'press-de-hombro-con-mancuernas',
  'press-con-mancuerna-ligera':'press-de-hombro-con-mancuernas',
  'press-por-encima-de-la-cabeza-controlado':'press-de-hombro-con-mancuernas',
  'press-banca-con-mancuernas':'press-plano-con-mancuernas',
  'press-de-banca-mancuernas':'press-plano-con-mancuernas',
  'carga-progresiva-en-press-rango-parcial':'press-plano-con-mancuernas',
  'elevacion-lateral-hasta-90':'elevaciones-laterales',
  'step-up-con-mancuernas':'step-up-al-cajon',
  'step-up-a-escalon-bajo':'step-up-al-cajon',
  'remo-sentado-en-polea':'remo-en-polea-baja',
  'jalon-polea-alta':'jalon-al-pecho',
  'elevacion-de-talones-en-maquina':'elevacion-de-talones-de-pie',
  'elevacion-de-talon-a-una-pierna':'pantorrilla-unilateral-en-escalon',
  'elevacion-de-talones-a-una-pierna':'pantorrilla-unilateral-en-escalon',
  'elevacion-a-media-punta':'aguante-de-pantorrilla-en-punta',
  'equilibrio-en-releve-media-punta':'aguante-de-pantorrilla-en-punta',
  'movilidad-de-tobillo-en-pared-dorsiflexion':'estiramiento-activo-de-tobillo',
  'bombeo-de-tobillo-punta-talon':'circulos-de-tobillo',
  'movilidad-dibujar-el-abecedario':'circulos-de-tobillo',
  'estiramiento-suave-de-flexor-de-cadera':'estiramiento-de-flexores-de-cadera',
  'deslizamiento-escapular-en-pared':'deslizamientos-en-pared',
  'peso-muerto-rumano-a-una-pierna-asistido':'peso-muerto-a-una-pierna-con-mancuerna',
  'peso-muerto-o-carga-con-tecnica-revisada':'peso-muerto-convencional',
  'caminata-o-bici-suave':'bicicleta-estatica',
  'caminata-eliptica':'eliptica',
  'caminadora-eliptica-o-bici':'caminata-inclinada',
  'cardio-continuo':'trote-en-caminadora',
  'trote-suave-en-superficie-blanda':'trote-en-caminadora',
  'sentadillas-con-salto':'sentadilla-con-salto',
  'salto-de-cuerda-continuo':'salto-de-cuerda',
  'patada-de-gluteo-con-liga':'patada-de-gluteo-con-banda',
  'hidrante-circulo-de-cadera':'fire-hydrant-en-cuadrupedia',
  'pata-de-perro-bird-dog-con-pausa':'bird-dog',
  'bird-dog-perro-de-muestra':'bird-dog',
  'superman-extension-dorsal':'superman',
  'press-anti-rotacion-con-liga':'press-pallof-con-banda',
  'aperturas-de-abajo-hacia-arriba-con-liga':'aperturas-con-banda',
  'elevacion-de-rodillas-sentado-en-la-silla':'elevacion-de-rodillas-en-banco',
  'caminata-de-maleta':'caminata-con-peso-unilateral',
  'movilidad-activa-completa':'movilidad-articular-dinamica',
  'manguito-rotador-con-banda':'rotacion-externa-con-banda',
  'trabajo-de-manguito-rotador':'rotacion-externa-con-banda',
  'fortalecimiento-de-hombros-banda':'elevacion-lateral-con-banda',
  'elevacion-de-talones-gemelos':'elevacion-de-talones-de-pie',
  'elevacion-de-talones-lenta':'elevacion-de-talones-de-pie',
  'sentadilla-con-barra-salto-al-cajon':'sentadilla-libre',
  'plancha-sobre-punos-apoyo-neutro':'plancha-alta-brazos-extendidos',
  'plancha-con-protraccion-escapular':'plancha-alta-brazos-extendidos',
  'plancha-con-doble-menton-activo':'plancha-frontal',
  // Comparten una imagen que todavía falta (docs/IMAGENES-EJERCICIOS.md): al subirla, la usan todos
  'boxeo-de-sombra-continuo':'sombra-de-box',
  'baile-continuo':'baile-cardio-libre',
  'marcha-continua-en-casa':'marcha-rapida-en-el-lugar',
  'desplazamiento-lateral':'desplazamientos-laterales-en-cuclillas',
  'desplazamiento-lateral-en-cono':'desplazamientos-laterales-en-cuclillas',
  'desplazamiento-lateral-controlado':'desplazamientos-laterales-en-cuclillas',
  'desplazamiento-en-estrella':'desplazamientos-laterales-en-cuclillas',
  'movilidad-de-cadera-en-figura-4':'figura-4-acostado',
  'abduccion-de-cadera-acostada':'elevacion-lateral-de-pierna-acostado',
  'apoyo-progresivo-en-pared':'lagartija-en-pared',
  'lagartijas-en-pared':'lagartija-en-pared',
  'sentadilla-a-media-altura-silla':'sentadilla-a-la-silla',
  'aterrizaje-controlado-drop-landing':'aterrizaje-controlado-drop-jump',
  'giros-con-aterrizaje-controlado':'salto-con-giro-controlado',
  'elevacion-de-rodilla-explosiva':'rodillas-altas-en-el-lugar',
  'fortalecimiento-de-muneca':'fortalecimiento-de-antebrazo-y-muneca',
  'flexo-extension-con-peso-ligero':'fortalecimiento-de-antebrazo-y-muneca',
  'rotacion-externa-con-toalla-isometrico':'rotacion-externa-con-toalla',
  'split-progresivo-activo':'split-activo',
  'caminar-en-puntas-y-talones':'caminata-en-puntas',
  'equilibrio-en-superficie-inestable':'equilibrio-en-un-pie'
};
// Solo la imagen: mismo movimiento con otro equipo o una variante chica. Los pasos NO se comparten.
// Cuando el ejercicio tenga su propia imagen, quita aquí su renglón.
const EJ_IMG_PARECIDA={
  'sentadilla-con-peso-corporal':'sentadilla-profunda',
  'sentadilla-con-pausa-abajo':'sentadilla-profunda',
  'sentadilla-completa-controlada':'sentadilla-profunda',
  'sentadilla-con-mochila-al-pecho':'sentadilla-con-disco-al-pecho',
  'sentadilla-sumo':'sentadilla-sumo-con-mancuerna',
  'sentadilla-cosaca':'desplante-lateral',
  'desplante-hacia-atras':'zancadas-alternas',
  'desplante-deslizado-con-toalla':'zancadas-alternas',
  'zancada-lateral-en-casa':'desplante-lateral',
  'sentadilla-bulgara-con-apoyo-en-silla':'sentadilla-bulgara',
  'sentadilla-bulgara-con-mochila':'sentadilla-bulgara',
  'sentadilla-bulgara-asistida-rango-parcial':'sentadilla-bulgara',
  'subida-a-la-silla':'step-up-al-cajon',
  'subida-al-escalon-con-mochila':'step-up-al-cajon',
  'sentadilla-en-pared-con-mochila':'sentadilla-isometrica-en-pared',
  'sentadilla-a-una-pierna-asistida-mini':'sentadilla-a-una-pierna-asistida-en-trx',
  'sentadilla-goblet-con-kettlebell':'sentadilla-goblet',
  'puente-de-gluteo-con-pies-en-la-silla':'puente-isometrico-con-talones-elevados',
  'curl-de-femoral-con-silla':'puente-isometrico-con-talones-elevados',
  'hip-thrust-con-espalda-en-la-silla':'hip-thrust-con-disco',
  'hip-thrust-con-mochila':'hip-thrust-con-disco',
  'hip-thrust-unilateral-en-silla':'hip-thrust-a-una-pierna',
  'patada-de-gluteo-en-cuatro-apoyos':'patada-de-gluteo-con-banda',
  'hidrante-con-liga':'fire-hydrant-en-cuadrupedia',
  'peso-muerto-rumano-con-mochila':'peso-muerto-rumano-con-mancuernas',
  'peso-muerto-rumano-ligero':'peso-muerto-rumano-con-mancuernas',
  'peso-muerto-a-una-pierna':'peso-muerto-a-una-pierna-con-mancuerna',
  'peso-muerto-con-kettlebell':'peso-muerto-rumano-con-mancuernas',
  'curl-de-femoral-con-toalla':'curl-femoral-deslizando-con-discos',
  'puente-deslizado-a-una-pierna':'curl-femoral-deslizando-con-discos',
  'swing-con-kettlebell-a-una-mano':'swing-con-kettlebell',
  'balanceo-de-cadera-con-mochila':'swing-con-kettlebell',
  'lagartija-con-bajada-lenta':'lagartijas',
  'lagartija-con-codos-pegados':'lagartijas-diamante',
  'lagartija-con-pausa-abajo':'aguante-isometrico-en-lagartija-abajo',
  'lagartija-con-pies-elevados':'lagartijas-declinadas-pies-elevados',
  'lagartija-con-pies-en-la-pared':'lagartijas-declinadas-pies-elevados',
  'lagartija-inclinada-en-el-borde-de-la-silla':'lagartijas-inclinadas-manos-elevadas',
  'press-de-pecho-en-el-piso-con-mochilas':'press-en-el-suelo-con-mancuernas',
  'press-cerrado-en-el-piso-con-mancuernas':'press-en-el-suelo-con-mancuernas',
  'fondos-en-silla-con-rodillas-dobladas':'fondos-en-banco',
  'extension-de-triceps-con-mochila':'extension-de-triceps-con-disco-sobre-la-cabeza',
  'press-de-pecho-con-liga-a-la-espalda':'press-de-pecho-con-banda',
  'press-inclinado-con-liga':'press-de-pecho-con-banda',
  'remo-a-una-mano-apoyado-en-la-silla':'remo-con-mancuerna',
  'remo-con-kettlebell':'remo-con-mancuerna',
  'remo-invertido-bajo-una-mesa-firme':'remo-invertido-en-smith',
  'pullover-con-mochila':'pullover-con-mancuerna',
  'superman-alterno':'superman',
  'pajaro-con-mochila':'pajaros-con-mancuerna',
  'jalon-a-la-cara-con-toalla':'face-pull-con-banda',
  'dominada-con-liga-de-asistencia':'dominadas',
  'curl-de-biceps-con-mochila':'curl-con-disco',
  'curl-con-pausa-en-90':'curl-isometrico-a-90',
  'curl-martillo-con-garrafon-o-mochila':'curl-martillo',
  'curl-con-kettlebell':'curl-de-biceps',
  'curl-con-liga-pisada':'curl-con-banda',
  'curl-martillo-con-liga':'curl-con-banda',
  'encogimientos-con-liga-pisada':'encogimientos-con-mancuernas',
  'encogimientos-con-mochila':'encogimientos-con-mancuernas',
  'encogimientos-con-barra':'encogimientos-en-smith',
  'remo-al-menton-con-liga':'remo-al-menton-agarre-ancho',
  'press-de-hombro-con-kettlebell':'press-de-hombro-con-mancuernas',
  'press-de-hombro-con-mochila':'press-de-hombro-con-mancuernas',
  'elevaciones-laterales-con-botellas-o-garrafones':'elevaciones-laterales',
  'plancha-con-mochila-en-la-espalda':'plancha-con-disco-en-la-espalda',
  'plancha-frontal-y-lateral':'plancha-frontal',
  'plancha-y-anti-rotacion':'plancha-con-toque-de-hombro',
  'balanceo-hollow':'hollow-hold',
  'dead-bug-con-liga':'dead-bug',
  'crunch-con-toalla-en-las-manos':'crunch-abdominal',
  'abdominal-con-mochila-al-pecho':'crunch-abdominal',
  'giro-ruso':'giro-ruso-con-disco',
  'giro-ruso-con-mochila':'giro-ruso-con-disco',
  'rodillo-con-toalla':'rueda-abdominal',
  'saltos-de-tijera-con-zancada':'zancada-con-salto',
  'escaladores-cruzados':'escaladores',
  'sprint-en-el-lugar':'sprints',
  'trote-suave':'trote-en-caminadora',
  'caminata-rapida':'caminata-inclinada',
  'subir-y-bajar-escaleras':'escaladora-stair-climber',
  'elevacion-de-talones-con-mochila':'aguante-de-pantorrilla-en-punta',
  'elevacion-de-talones-sentado':'pantorrilla-sentado-en-maquina',
  'aperturas-en-el-piso-con-mancuernas':'aperturas-con-mancuernas',
  'aperturas-en-el-piso-con-mochila':'aperturas-con-mancuernas',
  'remo-inclinado-con-mochila':'remo-con-barra',
  'circulos-de-brazos-con-control':'circulos-de-hombro',
  'hip-thrust-con-banda':'hip-thrust',
  'puente-de-gluteo-a-una-pierna':'hip-thrust-a-una-pierna'
};
// Otros nombres del catálogo ("dips" → fondos en paralelas). Un ejercicio con nombre propio nunca se toma por alias.
let _ejAka=null;
function ejAka(n){
  if(!_ejAka){
    _ejAka={}; const casa=typeof KB_CASA!=='undefined'?KB_CASA:[], todos=[...KB_EJERCICIOS,...casa];
    todos.forEach(e=>(e.aka||[]).forEach(a=>{ const k=slugImg(a); if(!_ejAka[k]) _ejAka[k]=slugImg(e.nm); }));
    todos.forEach(e=>{ delete _ejAka[slugImg(e.nm)]; });
  }
  return _ejAka[n];
}
function slugEj(nm){ const n=slugImg(nm); if(EJ_ALIAS[n]) return EJ_ALIAS[n]; const a=ejAka(n); return a?(EJ_ALIAS[a]||a):n; }
// Archivo de imagen: el propio, el de su parecido o, si el entrenador o la IA alargaron el nombre
// ("Press Pallof de pie"), el del ejercicio del gimnasio con el que empieza.
const _ejImg={};
function imgEj(nm){
  const n=slugEj(nm); if(_ejImg[n]) return _ejImg[n];
  let r=EJ_IMG_PARECIDA[n];
  if(!r && !(typeof KB_CASA!=='undefined' && KB_CASA.some(e=>slugImg(e.nm)===n))){
    KB_EJERCICIOS.forEach(e=>{ const k=slugImg(e.nm); if(n.startsWith(k+'-') && (!r||k.length>r.length)) r=k; });
    if(r) r=EJ_ALIAS[r]||r;
  }
  return _ejImg[n]=r||n;
}
// Círculos de "Trabajas" (js/38 y js/63): imagen de img/grupos que toca a cada músculo ("Deltoides lateral", "Espalda baja").
// Gana la primera regla que coincide: lo específico va antes que lo general. Sin coincidencia ("Movilidad") no hay imagen.
const GRUPO_REGLAS=[
  ['deltoides-lateral',/^deltoides?-lateral/],['deltoides-posterior',/^deltoides?-posterior/],['deltoides',/^(deltoide|hombro)/],
  ['manguito',/^manguito/],['romboides',/^(romboide|espalda-media)/],['erectores',/^(erector|lumbar|espalda-baja)/],['trapecio',/^(trapecio|espalda-alta)/],
  ['dorsal',/^dorsal/],['espalda',/^espalda/],['pecho',/^(pecho|pectoral)/],['braquial',/^braquial/],['antebrazo',/^(antebrazo|braquiorradial|agarre|muneca)/],
  ['biceps',/^biceps/],['triceps',/^triceps/],['oblicuos',/^oblicuo/],['core',/^core/],['abdomen',/^(abdom|recto-abdominal)/],
  ['gluteo-medio',/^gluteo-medio/],['gluteo',/^gluteo/],['aductores',/^aductor/],['femorales',/^(femoral|isquio|cadena-posterior)/],
  ['gemelos',/^(gemelo|pantorrilla|soleo)/],['cuadriceps',/^(cuadriceps|piernas?$)/],['cardiovascular',/^(cardio|sistema-cardio)/]
];
function grupoImg(m){ const g=slugImg(m), r=GRUPO_REGLAS.find(x=>x[1].test(g)); return r?r[0]:''; }
const GRUPO_NOM={cuadriceps:'Cuádriceps',femorales:'Femorales',gluteo:'Glúteo',gemelos:'Pantorrilla',pecho:'Pecho',dorsal:'Dorsal',espalda:'Espalda',deltoides:'Hombro',biceps:'Bíceps',triceps:'Tríceps',trapecio:'Trapecio',abdomen:'Abdomen',core:'Core',oblicuos:'Oblicuos',erectores:'Lumbar',cardiovascular:'Cardio','deltoides-lateral':'Hombro lateral','deltoides-posterior':'Hombro posterior','gluteo-medio':'Glúteo medio',manguito:'Manguito',braquial:'Braquial'};
function grupoNom(g){ return GRUPO_NOM[g]||sc(g); }
// Solo la imagen del ejercicio: nunca una foto de persona o del grupo muscular en su lugar.
// Si falta el archivo se ve el ícono neutro de pic().
function basesEjercicio(ej){ return ['ejercicios/'+imgEj(ej&&ej.nm)]; }
// Miniatura de la lista: si subes 'ejercicios/mini-<nombre>' la usa ahí; si no existe,
// usa la misma imagen grande del ejercicio.
function basesEjercicioMini(ej){ return ['ejercicios/mini-'+imgEj(ej&&ej.nm), ...basesEjercicio(ej)]; }
// ── Recuadro de imagen del ejercicio (reemplaza el muñeco de silueta) ──
// Busca en img/ejercicios/<nombre>.webp|jpg; si no existe aún, muestra un ícono neutro.
// Foto de ancho completo, sin fondo propio (se ve el fondo del modal detrás), con el tip
// del entrenador sobrepuesto como etiqueta discreta abajo. Sin nombre del ejercicio junto
// a la foto: ya está arriba, en el título de la ficha.
// Funciona igual en cualquier pantalla que use este mismo bloque.
function ejImagenHTML(ejMostrado, tipEsc){
  if(!ejMostrado) return '';
  return `<div class="m-ejimg"><div class="m-ejimg-fig">${pic(basesEjercicio(ejMostrado),'dumbbell')}${tipEsc?`<div class="m-ejimg-tip" id="m-tip">${tipEsc}</div>`:''}</div><div class="m-ejimg-cap">Así se ve este movimiento.</div></div>`;
}

// Logo chico (el de la barra de bienvenida) para el encabezado de cada pantalla: imagen fija del icono del club
const sinMovimiento=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function logoMiniHTML(){
  return `<div class="lm lm-app"><img src="icons/icon-192.png" alt="${esc(GYM.nombreCorto)}"></div>`;
}
// Con "reducir movimiento" los logos animados de index.html quedan como imagen fija
if(sinMovimiento()) document.querySelectorAll('.lm video').forEach(v=>{ const i=new Image(); i.src=v.getAttribute('poster'); i.alt=(window.GYM&&GYM.nombreCorto)||v.getAttribute('aria-label')||''; v.replaceWith(i); });
function appHead(titulo,sub){
  return `<div class="app-h"><div class="app-h-l">${logoMiniHTML()}<div><div class="app-t">${titulo}</div>${sub?`<div class="app-sub">${sub}</div>`:''}</div></div></div>`;
}
function iniciales(nombre){ return tc(nombre).split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase(); }
const NAV_TABS=['inicio','rutina','progreso','nutricion','perfil'];
function tabActiva(){ return NAV_TABS.find(x=>document.getElementById('dsec-'+x).classList.contains('on'))||'inicio'; }

function dashTab(t){
  if(!NAV_TABS.includes(t)) t='inicio';
  const nav=document.querySelector('.bnav'), antes=tabActiva();
  if(nav) nav.style.setProperty('--i', NAV_TABS.indexOf(t));   // mueve el indicador
  if(antes!==t){
    const b=document.getElementById('dtab-'+t);
    if(b){ b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    try{ if(navigator.vibrate && !matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate(8); }catch(_){}
  }
  if(t!=='progreso') miCuerpoDestruir();
  NAV_TABS.forEach(x=>{
    document.getElementById('dtab-'+x).classList.toggle('ac', x===t);
    document.getElementById('dtab-'+x).setAttribute('aria-selected', String(x===t));
    document.getElementById('dsec-'+x).classList.toggle('on', x===t);
  });
  const sd=document.getElementById('s-dash'); if(sd) sd.dataset.tab=t;   // el CSS lo usa: aviso y tarjeta del reto solo en Inicio
  if(t==='inicio') refreshDash();
  if(t==='rutina') renderRutinaTab();
  if(t==='progreso') renderProgresoTab();
  if(t==='nutricion') renderNutricionTab();
  if(t==='perfil') renderPerfilTab();
  window.scrollTo(0,0);
}

// ── INICIO ──
function fechasSemana(){
  const d=new Date(); const dia=(d.getDay()+6)%7; d.setDate(d.getDate()-dia);
  return DIAS_ORDER.map((k,i)=>{ const x=new Date(d); x.setDate(d.getDate()+i); return x.getDate(); });
}
function refreshDash(){
  actualizarHoy();
  const s=activeSocio; if(!s) return;
  if(!(typeof vistaSocioActiva==='function' && vistaSocioActiva()) && membBloqueoSocio(s)){ logoutSocio(); showToast(MEMB_MSG_INACTIVO); return; }
  { const av=document.getElementById('memb-aviso-socio'); if(av) av.innerHTML=membAvisoSocioHTML(s); }
  asegurarLogs(s);
  const cont=document.getElementById('dsec-inicio');
  const primer=tc(s.nombre).split(' ')[0];
  const ev=calcEvolucion(s);
  const hoy=s.rutina[HOY_KEY];
  const esDescanso=!hoy||!hoy.ejercicios||hoy.ejercicios.length===0;
  const hechoHoy=sesValidas(s).some(x=>x.fecha===fechaISO(new Date()));
  const meta=Math.max(1,s.dias||1);
  const pct=Math.min(1,ev.estaSemana/meta);
  const sem=sesionesSemana(s);
  const fechas=fechasSemana();

  const reg=s._asistHoy;
  const geoClase = reg?.ubicacion==='gym'?'ab-gym':reg?.ubicacion==='outside'?'ab-home':'ab-uk';
  const geoMsg = reg?.ubicacion==='gym' ? `Check-in en el gimnasio · ${reg.hora}`
    : reg?.ubicacion==='outside' ? `Acceso fuera del gimnasio · ${reg.hora}`
    : `Ubicación no registrada · ${reg?.hora||''}`;
  const asist = (reg && GYM.geofence) ? `<div class="asist-badge ${geoClase}"><span class="ab-dot"></span>${geoMsg}</div>` : '';   // solo con gimnasio fijo

  const diaTxt=sc(DIAS_NAMES[HOY_KEY]).toLowerCase();
  let titulo,detalle,cta,icoT='dumbbell';
  // Sesiones movidas (js/43-mover-sesion.js): la de otro día que se hace hoy, la de hoy que se movió y las que faltaron
  const semM=sesionesSemana(s), hoyI=DIAS_ORDER.indexOf(HOY_KEY);
  const movHoy=movidasA(s,HOY_KEY).filter(k=>!semM[DIAS_ORDER.indexOf(k)]);
  const hoyFuera=!esDescanso && !semM[hoyI] && movidaDe(s,HOY_KEY);
  const faltan=movPendientesPasados(s);
  if(movHoy.length){
    const k=movHoy[0], d=s.rutina[k];
    titulo=esc(sc(d.tipo)); detalle='Sesión del '+movTxtDia(k)+', movida a hoy · '+d.ejercicios.length+' ejercicios'; icoT=iconoTipo(d.tipo);
    cta=`<button type="button" class="btn-go" onclick="iniciarSesion('${k}')">${ico('play')}Iniciar entrenamiento</button>`;
  } else if(hoyFuera){
    titulo='Sesión movida'; detalle='Tu '+esc(sc(hoy.tipo))+' de hoy se movió al '+movTxtDia(hoyFuera)+'.'; icoT='calendar';
    cta=`<button type="button" class="btn-go soft" onclick="movDeshacer('${HOY_KEY}')">Mejor la hago hoy</button>`;
  } else if((esDescanso||hechoHoy) && faltan.length){
    const k=faltan[faltan.length-1], d=s.rutina[k];
    titulo=esc(sc(d.tipo)); detalle='Te faltó la sesión del '+movTxtDia(k)+'. Si puedes, hazla hoy y cuenta para tu semana.'; icoT=iconoTipo(d.tipo);
    cta=`<button type="button" class="btn-go" onclick="moverSesion('${k}','${HOY_KEY}')">${ico('play')}Hacer la del ${movTxtDia(k)} hoy</button>`;
  } else if(esDescanso){
    titulo='Día de recuperación'; detalle='El músculo crece cuando descansa.'; icoT='moon';
    cta=`<button type="button" class="btn-go soft" onclick="dashTab('progreso')">Ver mi progreso</button>`;
  } else if(hechoHoy){
    titulo=esc(sc(hoy.tipo)); detalle='Sesión completada. ¡Buen trabajo!'; icoT='check';
    cta=`<button type="button" class="btn-go soft" onclick="dashTab('progreso')">Ver resumen</button>`;
  } else {
    titulo=esc(sc(hoy.tipo)); detalle=hoy.ejercicios.length+' ejercicios · '+esc(sc(s.nivel)); icoT=iconoTipo(hoy.tipo);
    cta=`<button type="button" class="btn-go" onclick="iniciarSesion('${HOY_KEY}')">${ico('play')}Iniciar entrenamiento</button><button type="button" class="btn-go soft btn-mov" onclick="moverSesion('${HOY_KEY}')">Hoy no puedo, moverla</button>`;
  }
  const semana=DIAS_ORDER.map((k,i)=>{
    const d=s.rutina[k]; const rest=!d||!d.ejercicios||!d.ejercicios.length;
    const esHoy=k===HOY_KEY;
    return `<button type="button" class="wk${esHoy?' hoy':''}${sem[i]?' ok':''}${rest?' rest':''}" ${rest?'':`onclick="openDay('${k}')"`} aria-label="${esc(DIAS_NAMES[k])}">
      <span class="wk-d">${esc(sc(DIAS_NAMES[k]).substring(0,3))}</span><span class="wk-n">${fechas[i]}</span><i class="wk-m">${sem[i]?ico('check'):''}</i></button>`;
  }).join('');

  // Inicio "cine" (css/cine.css, js/59-cine.js): el entrenamiento de hoy en letra gigante detrás del socio de la foto
  const ent=s.entrenadorId?getEntrenador(s.entrenadorId):null;
  const coach=ent&&ent.nombre&&ent.rol!=='coordinador'?`<p class="ci-coach"><i aria-hidden="true"${ent.foto?' class="foto"':''}>${ent.foto?`<img src="${esc(ent.foto)}" alt="" decoding="async">`:esc(iniciales(ent.nombre).slice(0,1))}</i><span>Plan de <b>${esc(tc(ent.nombre).split(' ')[0])}</b>, tu entrenador</span></p>`:'';
  const hoyTxt=`${sc(DIAS_NAMES[HOY_KEY])} ${new Date().getDate()}`;
  const slots=Array.from({length:meta},(_,i)=>`<i class="${i<ev.estaSemana?'ok':(i===ev.estaSemana&&!esDescanso&&!hechoHoy?'hoy':'')}" style="--i:${i}"></i>`).join('');
  // Inicio (propuesta B elegida por el club, docs/maquetas/inicio-acceso): el aviso es una franja dentro de la foto,
  // la mascota acompaña al botón de entrenar y abajo va la semana a todo lo ancho
  const ptsX=typeof socioPuntos==='function'?socioPuntos(s):null, pts=ptsX?ptsX.r.puntos:0;
  const mst=(GYM.reto&&!s.mascotaOculta&&s.mascota&&typeof mascotaEstado==='function')?mascotaEstado(s):null;
  const niv=(GYM.reto&&s.mascotaOculta&&typeof nivelEstado==='function')?nivelEstado(s):null;
  const compa=mst?{fig:mascotaImgHTML(mst.m,mst.etapa.n), nm:mst.nombre, et:mst.etapa.nm, pct:mst.sig?mst.pct:null, on:'mascotaAbrir()'}
    : niv?{fig:medallaSVG(niv.etapa.n,96), nm:'Nivel '+niv.nivel, et:'', pct:niv.sig?niv.pct:null, on:"dashTab('perfil')", med:1}
    : (GYM.reto&&!s.mascotaOculta)?{fig:'', nm:'Elige tu compañero', et:'', pct:null, on:'mascotaAbrirSelector(false)'}:null;
  const faltanSes=Math.max(0,meta-ev.estaSemana);
  const dias7=DIAS_ORDER.map((k,i)=>{
    const d=s.rutina[k], rest=!d||!d.ejercicios||!d.ejercicios.length, esHoy=k===HOY_KEY;
    return `<button type="button" class="ih-d${sem[i]?' ok':''}${esHoy?' hoy':''}${rest&&!sem[i]?' rest':''}" ${rest?'disabled':`onclick="openDay('${k}')"`} aria-label="${esc(DIAS_NAMES[k])} ${fechas[i]}${sem[i]?', entrenado':rest?', descanso':''}${esHoy?', hoy':''}">
      <small>${esc(sc(DIAS_NAMES[k]).substring(0,3))}</small><b>${fechas[i]}</b><i>${sem[i]?ico('check'):''}</i></button>`;
  }).join('');
  cont.innerHTML=`
    <section class="ci-scene ih ih-b${compa?' con-compa':''}" id="ci-scene">
      <div class="ci-cam">
        <img class="ci-ph ci-bg" src="${imgSrc('hero/inicio.webp')}" alt="" decoding="async">
        <h1 class="ci-title" aria-label="Hoy: ${titulo}">${cineLineas(titulo)}</h1>
        <img class="ci-ph ci-cut" src="img/hero/inicio-recorte.webp" alt="" decoding="async" onerror="this.remove()">
      </div>
      ${typeof retoBarraHTML==='function'?retoBarraHTML('en-foto ih-reto'):''}
      <div id="ih-aviso" class="ih-aviso"></div>
      <div class="ih-meta">
        <div class="ih-top">
          ${compa&&compa.fig?`<button type="button" class="ih-compa${compa.med?' med':''}" onclick="${compa.on}" aria-label="${esc(compa.nm)}${compa.et?', '+esc(compa.et):''}. ${pts} puntos.">${compa.fig}</button>`:''}
        ${compa?`<button type="button" class="ih-lv" onclick="${compa.on}"><b>${esc(compa.nm)}</b><span>${compa.et?esc(compa.et)+' · ':''}${pts.toLocaleString('es-MX')} pts</span></button>${compa.pct!=null?`<span class="ih-lvbar"><i style="width:${Math.max(3,compa.pct)}%"></i></span>`:''}`:''}
        <small>Hoy · ${esc(hoyTxt.toLowerCase())}</small>
        <p>${detalle}</p>
        </div>
        <div class="today-cta ih-cta">${compa?cta.replace('Iniciar entrenamiento','Iniciar'):cta}</div>
      </div>
    </section>
    <section class="ih-sem${hechoHoy?' done':''}" aria-label="Tu semana">
      <div class="ih-sem-h"><div><span class="ih-k">Esta semana</span><span class="ih-sn">${ev.estaSemana}<small>de ${meta}</small></span></div><span class="ih-racha">${ico('flame')}<b>${ev.racha}</b> ${ev.racha===1?'semana':'semanas'}</span></div>
      <div class="ih-dias">${dias7}</div>
      <div class="ih-sem-f"><span>${faltanSes?`Te ${faltanSes===1?'falta <b>1 sesión</b>':'faltan <b>'+faltanSes+' sesiones</b>'} esta semana`:'<b>¡Semana cumplida!</b> Lo que sumes es extra'}</span><button type="button" onclick="dashTab('rutina')">Mi plan${ico('chev')}</button></div>
    </section>
    ${asist?`<div class="asist-w">${asist}</div>`:''}
    ${pqCardSocio(s)}
    ${evalCardSocio(s)}
    ${typeof objMetaCardHTML==='function'?objMetaCardHTML(s):''}
    ${typeof instTarjetaHTML==='function'?instTarjetaHTML():''}
    ${rmAvisoHTML(s)}

    ${typeof patInicioHTML==='function'?patInicioHTML():''}`;
  if(typeof cineInicio==='function') cineInicio();
}

// "Pierna A" va en una sola línea: la letra suelta, ajustada al ancho, saldría gigante y taparía la foto y los datos de hoy.
// Título gigante de Inicio en dos líneas: "Hombro + Trapecio" → "Hombro" / "+Trapecio"; si no, parte las palabras a la mitad
function cineLineas(t,fr){
  let ls;
  const m=String(t).split(/\s*\+\s*/);
  const suelta=String(t).match(/^(\S+)\s+(\S{1,2})$/);
  if(suelta) ls=[`${suelta[1]} <span class="ci-letra">${suelta[2]}</span>`];
  else if(m.length>1) ls=[m[0], '<span class="ci-plus">+</span>'+m.slice(1).join(' + ')];
  else { const w=String(t).split(/\s+/); if(w.length<2) ls=[t]; else { let best=1,dif=1e9; for(let i=1;i<w.length;i++){ const d=Math.abs(w.slice(0,i).join(' ').length-w.slice(i).join(' ').length); if(d<dif){dif=d;best=i;} } ls=[w.slice(0,best).join(' '), w.slice(best).join(' ')]; } }
  return ls.map((l,i)=>`<span class="ci-ln"><span data-fit="${fr||(suelta?0.76:0.70)}" style="--i:${i}">${l}</span></span>`).join('');
}

// ── RUTINA (Mi plan) ──
// renderRutinaTab() vive en js/38-entreno.js (semana, sesión del día y peso sugerido).

// ── PERFIL ──
function temaSegHTML(){
  return `<div class="seg2" role="group" aria-label="Tema de color">
    <button type="button" data-t="light" onclick="setTema('light')">${ico('sun')}Claro</button>
    <button type="button" data-t="dark" onclick="setTema('dark')">${ico('moon')}Oscuro</button>
  </div>`;
}
function rmAvisoHTML(s){
  if(s.avisoRMVisto || s.status!=='activo') return '';
  if(!rmListaSocio(s).length) return '';
  return `<div class="pg-home soft ev-mini">
    <div class="ev-mini-tx"><div class="pg-home-k">Tu peso máximo</div><div class="ev-mini-m">Si ya lo conoces, tu peso sugerido se calcula desde hoy</div></div>
    <button type="button" class="sd-b ev-mini-b" onclick="dashTab('perfil');abrirModalRM()">Anotarlo</button>
    <button type="button" class="ev-mini-x" onclick="activeSocio.avisoRMVisto=true;dbSave(activeSocio.code);refreshDash()" aria-label="Ocultar aviso">${ico('x')}</button></div>`;
}
function rmListaSocio(s){
  const vistos=new Set(), lista=[];
  DIAS_ORDER.forEach(k=>{
    comoArray(s.rutina[k]&&s.rutina[k].ejercicios).forEach(e=>{
      if(!e||!e.nm||vistos.has(e.nm)) return;
      if(pct1RM(e.peso) && !esEjCardio(e)){ vistos.add(e.nm); lista.push(e.nm); }
    });
  });
  return lista;
}
function setRMPerfil(key,v){
  const s=activeSocio; if(!s) return;
  asegurarLogs(s);
  if(!s.logs.rm) s.logs.rm={};
  const kg=v===''?null:displayToKg(+v);
  if(kg==null) delete s.logs.rm[key]; else s.logs.rm[key]=kg;
  dbSave(s.code);
}
function abrirModalRM(){
  const s=activeSocio; if(!s) return;
  asegurarLogs(s);
  const rmLista=rmListaSocio(s);
  document.getElementById('rm-perfil-body').innerHTML = rmLista.map(nm=>{
    const key=prKey(nm), val=s.logs.rm&&s.logs.rm[key];
    return `<div class="pf-dato pf-rm-row"><span>${esc(nm)}</span><div class="pf-rm-in"><input type="number" inputmode="decimal" step="0.5" value="${val!=null?kgToDisplay(val):''}" placeholder="${unidadPeso}" onchange="setRMPerfil('${esc(key)}',this.value)"></div></div>`;
  }).join('');
  document.getElementById('modal-rm-perfil').classList.add('open');
}
function cerrarModalRM(){ document.getElementById('modal-rm-perfil').classList.remove('open'); }
// Cintura (opcional): con ella se estima el % de grasa y la nutrición distingue músculo de grasa
function editarCintura(){
  const s=activeSocio; if(!s) return;
  uiEntrada('Tu cintura en centímetros, medida a la altura del ombligo, sin apretar la cinta.','Ej. 86','Guardar',v=>{
    const c=parseInt(v); if(!(c>=50&&c<=180)){ showToast('Escribe una medida entre 50 y 180 cm'); return; }
    const m=(+s.estatura||0)/100;
    if(!cinturaValida(c,s.estatura,m?pesoActual(s)/(m*m):0)){ showToast('Esa medida no cuadra con tu estatura y peso. Revísala: a la altura del ombligo, sin apretar.'); return; }
    s.cintura=c; dbSave(s.code); showToast('Cintura guardada: tu plan de nutrición ya la considera'); renderPerfilTab();
  });
}
// Peso de hoy desde Perfil (queda en el historial de Progreso → Cuerpo)
function editarPeso(){
  const s=activeSocio; if(!s) return;
  uiEntrada('Tu peso de hoy en kilos. De preferencia en la mañana, antes de desayunar.','Ej. '+(pesoActual(s)||75),'Guardar',v=>{
    const kg=Math.round(parseFloat(String(v).replace(',','.'))*10)/10;
    if(!(kg>=30&&kg<=250)){ showToast('Escribe un peso entre 30 y 250 kg'); return; }
    asegurarLogs(s); const hoy=fechaISO(new Date());
    const ex=s.logs.pesoCorporal.find(p=>p.fecha===hoy); if(ex) ex.kg=kg; else s.logs.pesoCorporal.push({fecha:hoy,kg});
    if(!(+s.peso)) s.peso=kg;
    dbSave(s.code); showToast('✓ Peso guardado: '+kg+' kg'); renderPerfilTab();
  });
}
function editarActividad(){
  const s=activeSocio; if(!s) return;
  uiOpciones('¿Cómo es tu trabajo o tu día fuera del gym? Con esto se calculan mejor tus calorías.',
    Object.entries(ACTIVIDAD_TRABAJO).map(([value,a])=>({value,label:a.lbl,sub:a.sub,sel:s.actividad===value})),
    v=>{ s.actividad=v; dbSave(s.code); showToast('Listo: tus calorías ya consideran tu actividad diaria'); renderPerfilTab(); });
}
function renderPerfilTab(){
  const s=activeSocio; if(!s) return;
  asegurarLogs(s);
  if(!s.avisoRMVisto){ s.avisoRMVisto=true; dbSave(s.code); }
  const ev=calcEvolucion(s);
  const prsN=Object.keys(s.logs.prs||{}).length;
  const logros=[
    {i:'flame',t:'Constancia',s:ev.racha+' sem de racha',on:ev.racha>=2},
    {i:'dumbbell',t:'Fuerza',s:prsN+' récords',on:prsN>=3},
    {i:'star',t:'Disciplina',s:ev.total+' sesiones',on:ev.total>=10},
    {i:'target',t:'Adherencia',s:ev.adherencia+'%',on:ev.adherencia>=80},
  ];
  const ent=getEntrenador(s.entrenadorId);
  const act=ACTIVIDAD_TRABAJO[s.actividad];
  // Datos en mosaico: los editables llevan lápiz y abren su ajuste
  const datos=[
    {k:'Objetivo',v:sc(s.objetivo),ancho:1},
    {k:'Nivel',v:sc(s.nivel)},{k:'Frecuencia',v:s.dias+' días/sem'},
    {k:'Peso actual',v:pesoActual(s)+' kg',ed:'editarPeso()'},{k:'Estatura',v:s.estatura+' cm'},
    {k:'Edad',v:s.edad+' años'},
    {k:'Cintura',v:s.cintura?s.cintura+' cm':'Agregar',ed:'editarCintura()',vacio:!s.cintura},
    {k:'Fuera del gym',v:act?act.lbl:'Indícalo',ed:'editarActividad()',vacio:!act,ancho:1},
  ];
  const pend=s.status==='pendiente';
  const rmLista=rmListaSocio(s);
  const est=membEstado(s).estado;
  const m=(()=>{ const e=entRutina(s.entrenadorId); return (e&&metLineas(e.filosofia,e,s))||s.metodo; })();
  const fila=(on,ic,txt,cls)=>`<button type="button" class="pf-row${cls?' '+cls:''}" onclick="${on}">${it(ic,'sm')}<span class="pf-row-t">${txt}</span>${ico('chev')}</button>`;
  document.getElementById('dsec-perfil').innerHTML=`
    <div class="pf-cols"><div class="pf-col">
    <div class="pf-h">
      <div class="pf-av">${esc(iniciales(s.nombre))}</div>
      <div class="pf-h-tx"><div class="app-t">${esc(tc(s.nombre))}</div><div class="app-sub">Socio ${esc(s.id||'')}</div></div>
      <div class="pf-logo">${logoMiniHTML()}</div>
    </div>
    <div class="memb-c">
      ${it('shield')}
      <div class="memb-tx"><div class="memb-k">Mi plan${(s.membresia&&s.membresia.vence)?' · renueva '+esc(fmtFC(s.membresia.vence)):''}</div><div class="memb-t">${ent?'Con '+esc(tc(ent.nombre)):'Plan de la app'}</div></div>
      <span class="sl-st ${pend?'pend':(est==='tolerancia'?'tol':'ok')}">${pend?'En revisión':(est==='tolerancia'?'Por renovar':'Activa')}</span>
    </div>
    <div class="stats3 flat">
      <div class="st"><div class="st-l">Sesiones</div><div class="st-v">${ev.total}</div></div>
      <div class="st"><div class="st-l">Racha</div><div class="st-v">${ev.racha}<small> sem</small></div></div>
      <div class="st"><div class="st-l">Adherencia</div><div class="st-v">${ev.adherencia}<small>%</small></div></div>
    </div>
    <div class="sec-row"><div class="sec-t">Logros</div><span class="card-t-r">${logros.filter(l=>l.on).length} de ${logros.length}</span></div>
    <div class="logros">${logros.map(l=>`<div class="lg${l.on?' on':''}">${it(l.i)}<b>${l.t}</b><span>${esc(l.s)}</span></div>`).join('')}</div>
    ${m&&m.tagline?`<details class="card pf-met"><summary>${it('dna','sm')}<span class="pf-met-t"><small>${m.sistema?'El método de tu plan':'El método de tu entrenador'}</small>«${esc(m.tagline)}»</span>${ico('chev')}</summary>${(m.lineas||[]).length?`<ul class="met-l">${m.lineas.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:''}</details>`:''}
    </div><div class="pf-col">
    <div class="sec-row"><div class="sec-t">Mis datos</div></div>
    <div class="pf-grid">${datos.map(d=>{
      const inner=`<span class="pf-k">${d.k}</span><b class="pf-v${d.vacio?' vacio':''}">${esc(d.v)}</b>${d.ed?ico('pencil'):''}`;
      return d.ed?`<button type="button" class="pf-t ed${d.ancho?' ancho':''}" onclick="${d.ed}" aria-label="Editar ${d.k.toLowerCase()}">${inner}</button>`:`<div class="pf-t${d.ancho?' ancho':''}">${inner}</div>`; }).join('')}</div>
    <div class="sec-row"><div class="sec-t">Tu cuenta</div></div>
    <div class="card pf-card">
      ${typeof evalFilaPerfilHTML==='function'?evalFilaPerfilHTML(s):''}
      ${rmLista.length?fila('abrirModalRM()','dumbbell','Tus RM <small>opcional</small>'):''}
      ${s.status==='activo'?fila('generarPDFRutina()','file','<span id="btn-pdf-rutina">Descargar mi rutina en PDF</span>'):''}
      ${typeof instFilaPerfilHTML==='function'?instFilaPerfilHTML():''}
      ${consentFilaPerfilHTML(s)}
      ${s.entrenadorId?'':fila('vincularEntrenador()','key','Tengo código de entrenador')}
      <div class="pf-row pf-tema">${it(temaActual()==='dark'?'moon':'sun','sm')}<span class="pf-row-t">Apariencia</span>${temaSegHTML()}</div>
    </div>
    <div class="card pf-card">${fila('logoutSocio()','logout','Cerrar sesión','danger')}</div>
    <button type="button" class="btn-back-link pf-del" onclick="eliminarMiCuenta()">Eliminar mi cuenta</button>
    </div></div>`;
  pintarSelectorTema();
}
