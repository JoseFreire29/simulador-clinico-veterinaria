// src/utils/evaluacionClinica.js
//
// Funciones de evaluación clínica, aisladas del componente que las usa.
// Hoy comparan por coincidencia de palabras clave; el día que se quiera
// evaluar relevancia real con IA (Ollama u otro modelo), solo se
// reemplaza el CONTENIDO de estas funciones — reciben lo mismo,
// devuelven lo mismo, y ningún componente que las llama necesita cambiar.

/**
 * Evalúa cuántos "temas clave" de anamnesis cubrió el estudiante,
 * buscando coincidencias de palabras clave dentro de sus preguntas.
 */
export function evaluarTemasCubiertos(preguntasEstudiante, temasClave) {
  if (!temasClave || temasClave.length === 0) {
    return { puntaje: 0, temasCubiertos: 0, totalTemas: 0, temasFaltantes: [] };
  }

  const textoCompleto = preguntasEstudiante.join(' ').toLowerCase();

  const temasFaltantes = [];
  let temasCubiertos = 0;

  temasClave.forEach(({ tema, palabras_clave }) => {
    const fueMencionado = palabras_clave.some((palabra) =>
      textoCompleto.includes(palabra.toLowerCase())
    );
    if (fueMencionado) {
      temasCubiertos += 1;
    } else {
      temasFaltantes.push(tema);
    }
  });

  const totalTemas = temasClave.length;
  const puntaje = Math.round((temasCubiertos / totalTemas) * 100);

  return { puntaje, temasCubiertos, totalTemas, temasFaltantes };
}

/**
 * Evalúa si el texto de UNA maniobra semiológica coincide con alguno de los
 * conceptos de maniobra esperados del caso.
 */
export function evaluarManiobra(textoManiobra, maniobrasEsperadas) {
  if (!textoManiobra?.trim()) {
    return { esRelevante: false, concepto: null };
  }

  if (!maniobrasEsperadas || maniobrasEsperadas.length === 0) {
    return { esRelevante: true, concepto: null };
  }

  const textoNormalizado = textoManiobra.toLowerCase();
  const conceptoEncontrado = maniobrasEsperadas.find(
    (concepto) => Array.isArray(concepto?.palabras_clave) &&
      concepto.palabras_clave.some((palabra) => textoNormalizado.includes(palabra.toLowerCase()))
  );

  return {
    esRelevante: Boolean(conceptoEncontrado),
    concepto: conceptoEncontrado ?? null,
  };
}

/**
 * Evalúa cuántos conceptos de maniobra distintos cubrió el estudiante a lo
 * largo de TODOS los intentos que hizo.
 */
export function evaluarManiobrasCubiertas(maniobrasEjecutadas, maniobrasEsperadas) {
  if (!maniobrasEsperadas || maniobrasEsperadas.length === 0) {
    return { puntaje: 0, maniobrasCubiertas: 0, totalManiobras: 0, maniobrasFaltantes: [] };
  }

  const textoCompleto = maniobrasEjecutadas.join(' ').toLowerCase();

  const maniobrasFaltantes = [];
  let maniobrasCubiertas = 0;

  maniobrasEsperadas.forEach(({ maniobra, palabras_clave }) => {
    const fueEjecutada = Array.isArray(palabras_clave) && palabras_clave.some((palabra) =>
      textoCompleto.includes(palabra.toLowerCase())
    );
    if (fueEjecutada) {
      maniobrasCubiertas += 1;
    } else {
      maniobrasFaltantes.push(maniobra ?? '(concepto sin nombre)');
    }
  });

  const totalManiobras = maniobrasEsperadas.length;
  const puntaje = Math.round((maniobrasCubiertas / totalManiobras) * 100);

  return { puntaje, maniobrasCubiertas, totalManiobras, maniobrasFaltantes };
}

/**
 * Evalúa un reporte semiológico libre (modo Crítico del examen físico)
 * contando cuántos hallazgos clave del caso aparecen en el texto redactado.
 */
export function evaluarReporteLibre(textoReporte, hallazgosClave) {
  if (!hallazgosClave || hallazgosClave.length === 0) {
    return { puntaje: 0, hallazgosCubiertos: 0, totalHallazgos: 0 };
  }

  if (!textoReporte?.trim()) {
    return { puntaje: 0, hallazgosCubiertos: 0, totalHallazgos: hallazgosClave.length };
  }

  const textoNormalizado = textoReporte.toLowerCase();
  const hallazgosCubiertos = hallazgosClave.filter((hallazgo) =>
    textoNormalizado.includes(hallazgo.toLowerCase())
  ).length;

  const totalHallazgos = hallazgosClave.length;
  const puntaje = Math.round((hallazgosCubiertos / totalHallazgos) * 100);

  return { puntaje, hallazgosCubiertos, totalHallazgos };
}

/**
 * Evalúa el diagnóstico definitivo que escribió el estudiante contra las
 * palabras clave del caso. "diagnostico_definitivo" y
 * "palabras_clave_diagnostico" ya vienen listos en infoCaso (definidos en
 * casos.py) — antes esto vivía hardcodeado como un if/else por caso
 * dentro de PlanTratamiento.jsx; ahora es una función pura y genérica que
 * sirve para cualquier caso nuevo que se agregue, sin tocar el componente.
 */
export function evaluarDiagnostico(textoDiagnostico, infoCaso, pesoMaximo) {
  const diagnosticoCorrecto = infoCaso?.diagnostico_definitivo ?? '';
  const palabrasClave = infoCaso?.palabras_clave_diagnostico ?? [];

  if (!textoDiagnostico?.trim() || palabrasClave.length === 0) {
    return { nota: 0, diagnosticoCorrecto };
  }

  const textoNormalizado = textoDiagnostico.toLowerCase();
  const acerto = palabrasClave.some((palabra) => textoNormalizado.includes(palabra.toLowerCase()));

  return { nota: acerto ? pesoMaximo : 0, diagnosticoCorrecto };
}

/**
 * Evalúa cuántos exámenes complementarios necesarios pidió el estudiante y
 * cuántos innecesarios pidió de más, y calcula la nota de ese criterio con
 * la fórmula "cobertura menos penalización":
 *
 *   nota = (relevantesPedidos / requeridos) × pesoMaximo
 *          − (innecesariosPedidos × penalizacionPorInnecesario)
 *
 * nunca por debajo de 0.
 */
export function evaluarExamenesComplementarios(historialExamenes, infoCaso, pesoMaximo, penalizacionPorInnecesario) {
  const examenesRequeridos = Object.keys(infoCaso?.examenes_complementarios || {});
  const historial = historialExamenes || [];
  const examenesRelevantesPedidos = historial.filter((h) => h.es_relevante);
  const examenesInnecesariosPedidos = historial.filter((h) => !h.es_relevante);
  const examenesFaltantes = examenesRequeridos.filter(
    (nombreRequerido) => !examenesRelevantesPedidos.some((h) => h.nombre === nombreRequerido)
  );

  const cobertura = examenesRequeridos.length > 0
    ? examenesRelevantesPedidos.length / examenesRequeridos.length
    : 1;
  const notaBruta = cobertura * pesoMaximo - (examenesInnecesariosPedidos.length * penalizacionPorInnecesario);
  const nota = Math.max(0, Math.round(notaBruta));

  const detalle = examenesRequeridos.length === 0
    ? 'Este caso no tenía exámenes complementarios definidos.'
    : `Pediste ${examenesRelevantesPedidos.length}/${examenesRequeridos.length} exámenes necesarios` +
      (examenesInnecesariosPedidos.length > 0 ? ` y ${examenesInnecesariosPedidos.length} innecesario(s).` : '.');

  return { nota, detalle, examenesRequeridos, examenesRelevantesPedidos, examenesInnecesariosPedidos, examenesFaltantes };
}