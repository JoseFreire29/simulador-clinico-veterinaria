// src/components/PlanTratamiento.jsx
import React, { useState } from 'react';
import { UI_STYLES } from '../styles';
import PlanFarmacologico from './PlanFarmacologico';

export default function PlanTratamiento({ idCaso, dificultad, infoCaso, alCalificar }) {
  const [diagnostico, setDiagnostico] = useState('');
  const [tratamiento, setTratamiento] = useState('');
  const [resultadoFarmacos, setResultadoFarmacos] = useState({ puntaje: 0, detalle: '' });

  const procesarEvaluacion = (e) => {
    e.preventDefault();
    const diagLimpio = diagnostico.toLowerCase().trim();
    let scoreDiag = 0;
    let correctoStr = "";

    if (idCaso === 'bruno-traqueo') {
      correctoStr = "Traqueobronquitis Infecciosa Canina (Bordetella)";
      if (diagLimpio.includes('traqueo') || diagLimpio.includes('perrera') || diagLimpio.includes('bordetella')) scoreDiag = 30;
    } else if (idCaso === 'luna-sarna') {
      correctoStr = "Sarna Notoédrica Felina";
      if (diagLimpio.includes('sarna') || diagLimpio.includes('notoedres')) scoreDiag = 30;
    } else if (idCaso === 'milo-enteritis') {
      correctoStr = "Enteritis Infecciosa / Parasitosis (Coccidias/Giardia)";
      if (diagLimpio.includes('enteritis') || diagLimpio.includes('diarrea') || diagLimpio.includes('coccid')) scoreDiag = 30;
    }

    // Plan de Manejo Farmacológico: 20% del total, escalado desde el puntaje 0-100 del módulo de fármacos
    const notaFarmaco = Math.round((resultadoFarmacos.puntaje / 100) * 20);

    alCalificar({
      puntajeTotal: scoreDiag + notaFarmaco,
      diagnosticoCorrecto: correctoStr,
      criterios: [
        { nombre: "Identificó signos clínicos", peso: "25%", nota: scoreDiag > 0 ? 25 : 0 },
        { nombre: "Anamnesis e Interrogatorio Dirigido", peso: "25%", nota: scoreDiag > 0 ? 20 : 0 },
        { nombre: "Diagnóstico Nosológico Exacto", peso: "30%", nota: scoreDiag },
        { nombre: "Plan de Manejo Farmacológico", peso: "20%", nota: notaFarmaco, detalle: resultadoFarmacos.detalle }
      ]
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