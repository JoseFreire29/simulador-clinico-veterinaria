// Validación del motor de evaluación (frontend/src/utils/evaluacionClinica.js)
// 1) Simulación de la rúbrica con perfiles de desempeño sintéticos
// 2) Robustez del emparejamiento por palabras clave (paráfrasis y falsos positivos)
import fs from 'node:fs';
import {
  evaluarTemasCubiertos, evaluarManiobrasCubiertas, evaluarReporteLibre,
  evaluarDiagnostico, evaluarExamenesComplementarios,
} from '../frontend/src/utils/evaluacionClinica.js';

const D = JSON.parse(fs.readFileSync(new URL('./datos.json', import.meta.url)));
const PESOS = { examen: 20, anamnesis: 20, diag: 25, farm: 20, comp: 15, penal: 3 };

// --- réplica exacta de la lógica de PlanFarmacologico.jsx ---
function puntajeFarmacos(idCaso, dificultad, seleccionados, entradaManual) {
  const req = D.casos_farmacos[idCaso] || { categorias_necesarias: [], opciones_por_categoria: {} };
  const total = req.categorias_necesarias.length || 1;
  const esValido = (id) => Object.values(req.opciones_por_categoria).some((ops) => ops.includes(id));
  const cubiertas = req.categorias_necesarias.filter((c) => (req.opciones_por_categoria[c] || []).some((id) => seleccionados.includes(id))).length;
  const inval = seleccionados.filter((id) => !esValido(id)).length;
  if (dificultad === '1') return 100;
  if (dificultad === '2') {
    const base = (cubiertas / total) * 100;
    return Math.max(0, Math.round(base - Math.min(base, inval * 10)));
  }
  const completos = seleccionados.filter((id) => entradaManual[id]?.dosis && entradaManual[id]?.dias).length;
  const base = (cubiertas / total) * 70 + (completos / (seleccionados.length || 1)) * 30;
  return Math.max(0, Math.round(base - Math.min(base, inval * 10)));
}

function historialExamenes(idCaso, relevantes, innecesarios) {
  const mapa = D.casos_examenes[idCaso];
  const rel = Object.entries(mapa).slice(0, relevantes).map(([id, nombre]) => ({ examen_id: id, nombre, es_relevante: true }));
  const inn = Object.keys(D.catalogo).filter((id) => !(id in mapa)).slice(0, innecesarios)
    .map((id) => ({ examen_id: id, nombre: D.catalogo[id].nombre, es_relevante: false }));
  return [...rel, ...inn];
}

function perfil(idCaso, nombre) {
  const c = D.casos[idCaso];
  const temas = c.temas_clave_anamnesis, man = c.maniobras_esperadas, hall = c.hallazgos_clave_examen;
  const req = D.casos_farmacos[idCaso];
  const fr = (a, f) => a.slice(0, Math.ceil(a.length * f));
  if (nombre === 'Completo') {
    const farm = req.categorias_necesarias.map((cat) => req.opciones_por_categoria[cat][0]);
    return {
      preguntas: temas.map((t) => `¿Me puede contar sobre ${t.palabras_clave[0]}?`),
      maniobras: man.map((m) => m.palabras_clave[0]), reporte: hall.join(', '),
      examenes: historialExamenes(idCaso, 3, 0), diagnostico: c.diagnostico_definitivo,
      farm, manual: Object.fromEntries(farm.map((f) => [f, { dosis: 'x', dias: '7' }])),
    };
  }
  if (nombre === 'Parcial') {
    const cats = fr(req.categorias_necesarias, 0.5);
    const farm = [...cats.map((cat) => req.opciones_por_categoria[cat][0]), 'furosemida'];
    return {
      preguntas: fr(temas, 0.5).map((t) => `¿Y ${t.palabras_clave[0]}?`).concat(['¿Algo más que deba saber?']),
      maniobras: fr(man, 0.5).map((m) => m.palabras_clave[0]), reporte: fr(hall, 0.5).join(', '),
      examenes: historialExamenes(idCaso, 2, 2), diagnostico: c.diagnosticos_diferenciales[1],
      farm, manual: Object.fromEntries(farm.slice(0, 1).map((f) => [f, { dosis: 'x', dias: '5' }])),
    };
  }
  return {
    preguntas: ['Hola, buenos días', '¿Qué le trae por aquí?', '¿Algo más?'],
    maniobras: ['observo al paciente'], reporte: 'Paciente estable.',
    examenes: historialExamenes(idCaso, 0, 3), diagnostico: 'No estoy seguro',
    farm: [], manual: {},
  };
}

function calificar(idCaso, dif, p) {
  const c = D.casos[idCaso];
  const an = evaluarTemasCubiertos(p.preguntas, c.temas_clave_anamnesis).puntaje;
  let ex;
  if (dif === '1') ex = 100;
  else if (dif === '2') ex = evaluarManiobrasCubiertas(p.maniobras, c.maniobras_esperadas).puntaje;
  else ex = evaluarReporteLibre(p.reporte, c.hallazgos_clave_examen).puntaje;
  const dg = evaluarDiagnostico(p.diagnostico, c, PESOS.diag).nota;
  const fm = puntajeFarmacos(idCaso, dif, p.farm, p.manual);
  const cp = evaluarExamenesComplementarios(p.examenes, c, PESOS.comp, PESOS.penal).nota;
  const crit = {
    examen: Math.round((ex / 100) * PESOS.examen), anamnesis: Math.round((an / 100) * PESOS.anamnesis),
    diagnostico: dg, farmacologia: Math.round((fm / 100) * PESOS.farm), complementarios: cp,
  };
  return { ...crit, total: Object.values(crit).reduce((a, b) => a + b, 0) };
}

const out = { rubrica: [], robustez: {} };
for (const idCaso of Object.keys(D.casos)) {
  for (const dif of ['1', '2', '3']) {
    for (const nombre of ['Completo', 'Parcial', 'Mínimo']) {
      out.rubrica.push({ caso: idCaso, dificultad: dif, perfil: nombre, ...calificar(idCaso, dif, perfil(idCaso, nombre)) });
    }
  }
}

// ---------- 2. Robustez ----------
const PARAFRASIS = {
  'bruno-traqueo': [
    ['¿Desde qué fecha empezó con la tos?', '¿La tos ha ido empeorando con las semanas?'],
    ['¿Tiene al día sus inmunizaciones?', '¿Le pusieron alguna dosis contra la tos de las perreras?'],
    ['¿Estuvo en un hotel canino recientemente?', '¿Comparte espacio con más mascotas?'],
    ['¿Lo pasea con pechera?', '¿Tira mucho al pasear?'],
    ['¿Está comiendo bien?', '¿Lo nota triste o sin energía?'],
    ['¿Alguien fuma dentro de casa?', '¿Hubo cambios recientes en la casa?'],
  ],
  'luna-sarna': [
    ['¿Desde qué fecha se rasca?', '¿Cómo han progresado las lesiones?'],
    ['¿De dónde la sacó?', '¿Vivía en la calle antes de llegar a su casa?'],
    ['¿A usted también le han salido ronchas?', '¿Alguien en casa tiene picazón en la piel?'],
    ['¿Tiene sus inmunizaciones completas?', '¿Le ha dado pastillas para los parásitos?'],
    ['¿Sale de casa?', '¿Tiene acceso a la terraza o al jardín?'],
    ['¿Alguien fuma dentro de casa?', '¿Hubo cambios recientes en la casa?'],
  ],
  'milo-enteritis': [
    ['¿Desde qué fecha tiene diarrea?', '¿Cómo ha evolucionado la diarrea?'],
    ['¿Lo castraron hace poco?', '¿Los signos aparecieron después del procedimiento quirúrgico?'],
    ['¿De dónde lo sacó?', '¿Vivía con muchos gatos antes?'],
    ['¿Vive con más mascotas?', '¿Hay otros felinos en la casa?'],
    ['¿Está comiendo bien?', '¿Lo ha pesado últimamente?'],
    ['¿Alguien fuma dentro de casa?', '¿Hubo cambios recientes en la casa?'],
  ],
};
const DIRECTAS = {
  'bruno-traqueo': ['¿Hace cuántos días empezó la tos?', '¿Está vacunado?', '¿Ha tenido contacto con otros perros?', '¿Usa collar o arnés?', '¿Cómo está de apetito?', '¿Vive en departamento o en casa?'],
  'luna-sarna': ['¿Hace cuánto empezó a rascarse?', '¿Fue adoptada de la calle?', '¿Usted tiene lesiones que le pican?', '¿Está vacunada y desparasitada?', '¿Sale al patio o al exterior?', '¿Vive con otros gatos?'],
  'milo-enteritis': ['¿Cuándo empezó la diarrea?', '¿Empezó después de la esterilización?', '¿Lo adoptó de un refugio?', '¿Convive con otro gato?', '¿Ha perdido peso?', '¿Tiene acceso al jardín?'],
};
const FUERA_DE_TEMA = [
  '¿Cuándo fue la última vez que lo bañó?', '¿Qué tiempo hace hoy en Quito?', '¿Cómo se llama usted?',
  '¿El dueño anterior vive lejos?', '¿Tiene seguro para mascotas?', '¿Qué factor de protección solar usa?',
  '¿Usted juega fútbol?', '¿Le gusta el clima de la sierra?', '¿Viene del centro comercial?', '¿Paga con tarjeta o efectivo?',
];
const MANIOBRAS_PAR = {
  'bruno-traqueo': ['Palpo la tráquea', 'Palpación de la tráquea', 'Ausculto los pulmones', 'Auscultación de campos pulmonares'],
  'luna-sarna': ['Raspado de piel', 'Inspecciono la piel', 'Inspección cutánea', 'Evaluación dermatológica completa'],
  'milo-enteritis': ['Palpo el abdomen', 'Palpación del abdomen', 'Ausculto el abdomen', 'Reviso las heces'],
};
const REPORTE_NATURAL = {
  'bruno-traqueo': 'Tos productiva inducida al presionar la tráquea; sonidos bronquiales aumentados; no hay estertores; paciente bien hidratado.',
  'luna-sarna': 'Zonas sin pelo en la cara con costras gruesas, lesiones por rascado, picazón intensa y engrosamiento cutáneo.',
  'milo-enteritis': 'Abdomen abultado y doloroso al palpar, borborigmos aumentados, deshidratado 5%, pelo sin brillo.',
};
const DISTRACTORES = {
  'bruno-traqueo': ['Gastritis con vómitos', 'Cuerpo extraño con tos'],
  'luna-sarna': ['Otitis por ácaro del oído (Otodectes)', 'Sarna demodécica'],
  'milo-enteritis': ['Panleucopenia felina con enteritis viral', 'Intoxicación por antiparasitario'],
};

for (const idCaso of Object.keys(D.casos)) {
  const c = D.casos[idCaso];
  let aciertos = 0, totalP = 0;
  PARAFRASIS[idCaso].forEach((pares, i) => {
    pares.forEach((q) => {
      totalP++;
      const r = evaluarTemasCubiertos([q], [c.temas_clave_anamnesis[i]]);
      if (r.temasCubiertos === 1) aciertos++;
    });
  });
  let directas = 0;
  DIRECTAS[idCaso].forEach((q, i) => {
    if (evaluarTemasCubiertos([q], [c.temas_clave_anamnesis[i]]).temasCubiertos === 1) directas++;
  });
  let fp = 0; const temasFalsos = new Set();
  FUERA_DE_TEMA.forEach((q) => {
    const r = evaluarTemasCubiertos([q], c.temas_clave_anamnesis);
    if (r.temasCubiertos > 0) fp++;
    c.temas_clave_anamnesis.forEach((t) => { if (!r.temasFaltantes.includes(t.tema)) temasFalsos.add(t.tema); });
  });
  const todasFuera = evaluarTemasCubiertos(FUERA_DE_TEMA, c.temas_clave_anamnesis);
  const manOk = MANIOBRAS_PAR[idCaso].filter((m) => evaluarManiobrasCubiertas([m], c.maniobras_esperadas).maniobrasCubiertas > 0).length;
  const rep = evaluarReporteLibre(REPORTE_NATURAL[idCaso], c.hallazgos_clave_examen);
  const correcto = evaluarDiagnostico(c.diagnostico_definitivo, c, 25).nota === 25;
  const difAceptados = c.diagnosticos_diferenciales
    .filter((d) => d !== c.diagnosticos_diferenciales[0])
    .filter((d) => evaluarDiagnostico(d, c, 25).nota > 0);
  const distAceptados = DISTRACTORES[idCaso].filter((d) => evaluarDiagnostico(d, c, 25).nota > 0);
  out.robustez[idCaso] = {
    directas_detectadas: directas, directas_total: DIRECTAS[idCaso].length,
    parafrasis_detectadas: aciertos, parafrasis_total: totalP,
    fuera_tema_con_credito: fp, fuera_tema_total: FUERA_DE_TEMA.length,
    puntaje_anamnesis_solo_fuera_tema: todasFuera.puntaje, temas_acreditados_falsamente: [...temasFalsos],
    maniobras_parafraseadas_detectadas: manOk, maniobras_parafraseadas_total: MANIOBRAS_PAR[idCaso].length,
    reporte_natural_puntaje: rep.puntaje, reporte_natural_hallazgos: `${rep.hallazgosCubiertos}/${rep.totalHallazgos}`,
    diagnostico_correcto_aceptado: correcto,
    diferenciales_incorrectos_aceptados: difAceptados, diferenciales_incorrectos_total: c.diagnosticos_diferenciales.length - 1,
    distractores_aceptados: distAceptados, distractores_total: DISTRACTORES[idCaso].length,
  };
}
// Tiempo de ejecución del motor
const t0 = performance.now();
for (let k = 0; k < 10000; k++) calificar('milo-enteritis', '3', perfil('milo-enteritis', 'Completo'));
out.rendimiento_ms_por_calificacion = +((performance.now() - t0) / 10000).toFixed(4);

fs.writeFileSync(new URL('./resultados_evaluacion.json', import.meta.url), JSON.stringify(out, null, 2));
console.table(out.rubrica);
console.log(JSON.stringify(out.robustez, null, 1));
console.log('ms/calificación', out.rendimiento_ms_por_calificacion);
