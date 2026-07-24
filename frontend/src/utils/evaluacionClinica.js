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
 *
 * @param {string[]} preguntasEstudiante - Textos de las preguntas del
 *   estudiante (NO incluir las respuestas del tutor/IA).
 * @param {Array<{tema: string, palabras_clave: string[]}>} temasClave -
 *   Lista de temas esperados para el caso actual (viene de casos.py).
 * @returns {{ puntaje: number, temasCubiertos: number, totalTemas: number, temasFaltantes: string[] }}
 */
export function evaluarTemasCubiertos(preguntasEstudiante, temasClave) {
  if (!temasClave || temasClave.length === 0) {
    return { puntaje: 0, temasCubiertos: 0, totalTemas: 0, temasFaltantes: [] };
  }

  // Unimos todas las preguntas en un solo texto para buscar coincidencias
  // sin importar en qué mensaje específico se mencionó cada palabra.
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
 * conceptos de maniobra esperados del caso (usado para decidir qué mostrar
 * en pantalla justo después de ejecutar una maniobra puntual).
 *
 * @param {string} textoManiobra - Lo que escribió el estudiante en este intento.
 * @param {Array<{maniobra: string, palabras_clave: string[]}>} maniobrasEsperadas -
 *   Conceptos de maniobra válidos del caso (viene de casos.py).
 * @returns {{ esRelevante: boolean, concepto: {maniobra: string, palabras_clave: string[], hallazgo?: string}|null }}
 */
export function evaluarManiobra(textoManiobra, maniobrasEsperadas) {
  if (!textoManiobra?.trim()) {
    return { esRelevante: false, concepto: null };
  }

  if (!maniobrasEsperadas || maniobrasEsperadas.length === 0) {
    // El caso todavía no tiene maniobras configuradas: no penalizamos
    // al estudiante por una falta de datos que no depende de él.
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
 * largo de TODOS los intentos que hizo (no solo el último), igual que
 * evaluarTemasCubiertos hace con las preguntas de anamnesis.
 *
 * @param {string[]} maniobrasEjecutadas - Textos de cada maniobra que el
 *   estudiante fue agregando a su lista de intentos.
 * @param {Array<{maniobra: string, palabras_clave: string[]}>} maniobrasEsperadas -
 *   Conceptos de maniobra válidos del caso.
 * @returns {{ puntaje: number, maniobrasCubiertas: number, totalManiobras: number, maniobrasFaltantes: string[] }}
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
 *
 * @param {string} textoReporte - Lo que redactó el estudiante.
 * @param {string[]} hallazgosClave - Palabras/frases clave esperadas del caso.
 * @returns {{ puntaje: number, hallazgosCubiertos: number, totalHallazgos: number }}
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