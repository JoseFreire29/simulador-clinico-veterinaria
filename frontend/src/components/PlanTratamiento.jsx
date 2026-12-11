// src/components/PlanTratamiento.jsx
import { useState } from 'react';
import Icon from './Icon';
import { DialogoConfirmacion } from './Comunes';
import { API_BASE_URL } from '../constantes';
import { evaluarDiagnostico, evaluarExamenesComplementarios } from '../utils/evaluacionClinica';
import PlanFarmacologico from './PlanFarmacologico';

// Pesos de cada criterio (en puntos, sobre 100) y la penalización de
// Exámenes Complementarios. Cambiar la rúbrica es cambiar estos números
// — la lógica de cálculo en sí vive en utils/evaluacionClinica.js.
const PESO_EXAMEN_FISICO      = 20;
const PESO_ANAMNESIS          = 20;
const PESO_DIAGNOSTICO        = 25;
const PESO_FARMACOLOGIA       = 20;
const PESO_COMPLEMENTARIOS    = 15;
const PENALIZACION_POR_EXAMEN_INNECESARIO = 3;

export default function PlanTratamiento({ idCaso, dificultad, infoCaso, alCalificar, resultadoAnamnesis, resultadoExamen, nombreEstudiante, historialExamenes }) {
  const [diagnostico, setDiagnostico] = useState('');
  const [tratamiento, setTratamiento] = useState('');
  const [resultadoFarmacos, setResultadoFarmacos] = useState({ puntaje: 0, detalle: '' });
  const [confirmando, setConfirmando] = useState(false);

  const listo = diagnostico.trim() && tratamiento.trim();

  const procesarEvaluacion = () => {
    // Cada evaluar* es una función pura de utils/evaluacionClinica.js:
    // recibe datos, devuelve la nota — sin tocar el DOM ni el estado.
    const { nota: scoreDiag, diagnosticoCorrecto: correctoStr } =
      evaluarDiagnostico(diagnostico, infoCaso, PESO_DIAGNOSTICO);

    const notaFarmaco    = Math.round((resultadoFarmacos.puntaje / 100) * PESO_FARMACOLOGIA);
    const notaAnamnesis  = Math.round(((resultadoAnamnesis?.puntaje ?? 0) / 100) * PESO_ANAMNESIS);
    const notaExamen     = Math.round(((resultadoExamen?.puntaje ?? 0) / 100) * PESO_EXAMEN_FISICO);

    const {
      nota: notaComplementarios,
      detalle: detalleComplementarios,
      examenesRequeridos,
      examenesInnecesariosPedidos,
      examenesFaltantes,
    } = evaluarExamenesComplementarios(
      historialExamenes,
      infoCaso,
      PESO_COMPLEMENTARIOS,
      PENALIZACION_POR_EXAMEN_INNECESARIO
    );

    const criterios = [
      { nombre: 'Identificó signos clínicos', peso: `${PESO_EXAMEN_FISICO}%`, nota: notaExamen, detalle: resultadoExamen?.detalle },
      { nombre: 'Anamnesis e Interrogatorio Dirigido', peso: `${PESO_ANAMNESIS}%`, nota: notaAnamnesis, detalle: resultadoAnamnesis?.detalle },
      { nombre: 'Diagnóstico Nosológico Exacto', peso: `${PESO_DIAGNOSTICO}%`, nota: scoreDiag },
      { nombre: 'Plan de Manejo Farmacológico', peso: `${PESO_FARMACOLOGIA}%`, nota: notaFarmaco, detalle: resultadoFarmacos.detalle },
      { nombre: 'Exámenes Complementarios', peso: `${PESO_COMPLEMENTARIOS}%`, nota: notaComplementarios, detalle: detalleComplementarios },
    ];
    const puntajeTotal = scoreDiag + notaFarmaco + notaAnamnesis + notaExamen + notaComplementarios;

    fetch(`${API_BASE_URL}/api/reportes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre_estudiante: nombreEstudiante || 'Sin nombre',
        id_caso: idCaso,
        dificultad,
        puntaje_total: puntajeTotal,
        diagnostico_correcto: correctoStr,
        criterios,
      }),
    }).catch((err) => console.error('No se pudo enviar el reporte al backend:', err));

    alCalificar({
      puntajeTotal,
      diagnosticoCorrecto: correctoStr,
      diagnosticoEstudiante: diagnostico.trim(),
      criterios,
      examenesRequeridos,
      examenesInnecesariosPedidos,
      examenesFaltantes,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (listo) setConfirmando(true);
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="form-diagnostico">
        <section className="panel" aria-labelledby="titulo-conclusion">
          <h2 id="titulo-conclusion" className="subtitulo">Conclusión del caso</h2>
          <div className="columna">
            <div className="campo">
              <label htmlFor="diag" className="etiqueta">Diagnóstico definitivo</label>
              <input
                id="diag"
                className="input"
                type="text"
                value={diagnostico}
                onChange={(e) => setDiagnostico(e.target.value)}
                required
                placeholder="Escribe el nombre de la enfermedad que sospechas"
              />
            </div>
            <div className="campo">
              <label htmlFor="tx" className="etiqueta">Terapéutica y recomendaciones</label>
              <textarea
                id="tx"
                className="textarea"
                value={tratamiento}
                onChange={(e) => setTratamiento(e.target.value)}
                required
                placeholder="Manejo general, cuidados en casa, controles y recomendaciones al tutor."
              />
            </div>
          </div>
        </section>

        <PlanFarmacologico idCaso={idCaso} dificultad={dificultad} infoCaso={infoCaso} onResultado={setResultadoFarmacos} />

        <div className="envio">
          <p className="envio-texto">
            {listo
              ? 'Al enviar se calcula tu nota y se guarda en el panel docente. No podrás modificar tus respuestas.'
              : 'Completa el diagnóstico y la terapéutica para poder enviar.'}
          </p>
          <button type="submit" className="btn btn-primario btn-lg" disabled={!listo}>
            <Icon name="fileCheck" />
            Enviar y ver calificación
          </button>
        </div>
      </form>

      {confirmando && (
        <DialogoConfirmacion
          titulo="¿Enviar tu resolución del caso?"
          descripcion="Se calculará tu calificación con la rúbrica y quedará registrada en el panel docente. Después no podrás cambiar tus respuestas."
          textoConfirmar="Enviar y ver calificación"
          textoCancelar="Seguir revisando"
          onCancelar={() => setConfirmando(false)}
          onConfirmar={() => { setConfirmando(false); procesarEvaluacion(); }}
        />
      )}
    </>
  );
}
