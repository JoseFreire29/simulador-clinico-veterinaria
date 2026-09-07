// src/components/PlanTratamiento.jsx
import React, { useState } from 'react';
import { UI_STYLES } from '../styles';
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

  const procesarEvaluacion = (e) => {
    e.preventDefault();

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
      { nombre: "Identificó signos clínicos", peso: `${PESO_EXAMEN_FISICO}%`, nota: notaExamen, detalle: resultadoExamen?.detalle },
      { nombre: "Anamnesis e Interrogatorio Dirigido", peso: `${PESO_ANAMNESIS}%`, nota: notaAnamnesis, detalle: resultadoAnamnesis?.detalle },
      { nombre: "Diagnóstico Nosológico Exacto", peso: `${PESO_DIAGNOSTICO}%`, nota: scoreDiag },
      { nombre: "Plan de Manejo Farmacológico", peso: `${PESO_FARMACOLOGIA}%`, nota: notaFarmaco, detalle: resultadoFarmacos.detalle },
      { nombre: "Exámenes Complementarios", peso: `${PESO_COMPLEMENTARIOS}%`, nota: notaComplementarios, detalle: detalleComplementarios },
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
      criterios,
      examenesRequeridos,
      examenesInnecesariosPedidos,
      examenesFaltantes,
    });
  };

  return (
    <section>
      <h3 style={UI_STYLES.sectionTitle}>📝 Conclusión del Caso y Diagnóstico</h3>
      <form onSubmit={procesarEvaluacion} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label htmlFor="diag" style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#667085' }}>Diagnóstico Definitivo:</label>
          <input id="diag" type="text" value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#1f242f', color: '#fff', border: '1px solid #262c3a', boxSizing: 'border-box', outline: 'none' }} placeholder="Tu sospecha..." />
        </div>
        <div>
          <label htmlFor="tx" style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#667085' }}>Terapéutica (notas generales):</label>
          <textarea id="tx" value={tratamiento} onChange={(e) => setTratamiento(e.target.value)} required style={{ width: '100%', height: '80px', padding: '12px', borderRadius: '8px', backgroundColor: '#1f242f', color: '#fff', border: '1px solid #262c3a', boxSizing: 'border-box', outline: 'none', resize: 'none' }} placeholder="Consideraciones generales..." />
        </div>

        <PlanFarmacologico idCaso={idCaso} dificultad={dificultad} infoCaso={infoCaso} onResultado={setResultadoFarmacos} />

        <button type="submit" style={{ backgroundColor: '#f43f5e', color: '#fff', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Emitir Rúbrica</button>
      </form>
    </section>
  );
}