// src/components/ReporteCalificacion.jsx
import React from 'react';
import { PALETTE } from '../styles';

function BarraProgreso({ valor, max = 100 }) {
  const porcentaje = Math.round((valor / max) * 100);
  const color = porcentaje >= 70 ? PALETTE.success : porcentaje >= 40 ? PALETTE.warning : PALETTE.danger;
  return (
    <div style={{ width: '120px', height: '6px', backgroundColor: '#1f242f', borderRadius: '3px', overflow: 'hidden' }}>
      <div style={{ width: `${porcentaje}%`, height: '100%', backgroundColor: color, borderRadius: '3px', transition: 'width 0.6s ease' }} />
    </div>
  );
}

function FilaCriterio({ criterio }) {
  const aprobado = criterio.nota > 0;
  return (
    <div style={{ padding: '14px 0', borderBottom: '1px solid #262c3a' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
          <span style={{ fontSize: '18px' }}>{aprobado ? '✅' : '❌'}</span>
          <div>
            <p style={{ margin: 0, fontSize: '14px', color: '#f9fafb' }}>{criterio.nombre}</p>
            <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#667085' }}>Peso: {criterio.peso}</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <BarraProgreso valor={criterio.nota} max={30} />
          <span style={{ fontWeight: '700', fontSize: '15px', color: aprobado ? PALETTE.success : PALETTE.danger, minWidth: '50px', textAlign: 'right' }}>
            {criterio.nota} pts
          </span>
        </div>
      </div>
      {criterio.detalle && (
        <p style={{ margin: '6px 0 0 28px', fontSize: '12px', color: '#8b93a3' }}>{criterio.detalle}</p>
      )}
    </div>
  );
}

function RetroalimentacionExamenes({ reporte }) {
  const requeridos    = reporte.examenesRequeridos || [];
  const innecesarios  = reporte.examenesInnecesariosPedidos || [];
  const faltantes     = reporte.examenesFaltantes || [];

  if (requeridos.length === 0) return null;

  return (
    <div style={{ padding: '14px 16px', backgroundColor: '#0c111d', borderRadius: '8px', marginBottom: '20px', border: '1px solid #262c3a' }}>
      <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        🔬 Retroalimentación — Exámenes Complementarios
      </p>

      {faltantes.length > 0 && (
        <div style={{ marginBottom: innecesarios.length > 0 ? '12px' : 0 }}>
          <p style={{ margin: '0 0 4px 0', fontSize: '12.5px', color: '#f43f5e' }}>
            ❌ Exámenes necesarios que NO solicitaste:
          </p>
          <ul style={{ margin: 0, paddingLeft: '18px' }}>
            {faltantes.map((nombre) => (
              <li key={nombre} style={{ fontSize: '12.5px', color: '#cbd5e1', marginBottom: '2px' }}>
                {nombre} — este hallazgo era clave para llegar al diagnóstico y no lo tuviste disponible.
              </li>
            ))}
          </ul>
        </div>
      )}

      {innecesarios.length > 0 && (
        <div>
          <p style={{ margin: '0 0 4px 0', fontSize: '12.5px', color: '#f59e0b' }}>
            ⚠️ Exámenes que solicitaste sin que aportaran a este cuadro:
          </p>
          <ul style={{ margin: 0, paddingLeft: '18px' }}>
            {innecesarios.map((h, i) => (
              <li key={`${h.examen_id}-${i}`} style={{ fontSize: '12.5px', color: '#cbd5e1', marginBottom: '2px' }}>
                {h.nombre} — no evalúa el sistema comprometido en este caso; en la práctica real implica costo y tiempo innecesarios para el paciente.
              </li>
            ))}
          </ul>
        </div>
      )}

      {faltantes.length === 0 && innecesarios.length === 0 && (
        <p style={{ margin: 0, fontSize: '12.5px', color: '#10b981' }}>
          Excelente criterio clínico: pediste exactamente los exámenes que este caso necesitaba, ni de más ni de menos.
        </p>
      )}
    </div>
  );
}

export default function ReporteCalificacion({ reporte, alReiniciar }) {
  const scoreTotal = reporte.criterios.reduce((acc, c) => acc + c.nota, 0);
  const aprobado   = scoreTotal >= 50;
  const porcentaje = Math.round((scoreTotal / 100) * 100);

  return (
    <section aria-labelledby="titulo-reporte" style={{ backgroundColor: '#161b26', padding: '28px', borderRadius: '16px', border: '1px solid #262c3a' }}>

      {/* Encabezado del reporte */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid #262c3a' }}>

        {/* Círculo de puntaje */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <svg width="90" height="90" viewBox="0 0 90 90">
            <circle cx="45" cy="45" r="38" fill="none" stroke="#1f242f" strokeWidth="8" />
            <circle
              cx="45" cy="45" r="38"
              fill="none"
              stroke={aprobado ? PALETTE.success : PALETTE.danger}
              strokeWidth="8"
              strokeDasharray={`${2 * Math.PI * 38}`}
              strokeDashoffset={`${2 * Math.PI * 38 * (1 - porcentaje / 100)}`}
              strokeLinecap="round"
              transform="rotate(-90 45 45)"
              style={{ transition: 'stroke-dashoffset 0.8s ease' }}
            />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '22px', fontWeight: '800', color: aprobado ? PALETTE.success : PALETTE.danger, lineHeight: 1 }}>{scoreTotal}</span>
            <span style={{ fontSize: '10px', color: '#667085' }}>/ 100</span>
          </div>
        </div>

        <div>
          <h2 id="titulo-reporte" style={{ margin: '0 0 6px 0', fontSize: '20px', fontWeight: '700', color: '#f9fafb' }}>
            {aprobado ? '🎉 Evaluación Aprobada' : '📚 Revisar Criterios Clínicos'}
          </h2>
          <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#667085' }}>
            Diagnóstico esperado:
          </p>
          <span style={{ display: 'inline-block', backgroundColor: '#1f242f', padding: '6px 12px', borderRadius: '6px', fontSize: '13px', color: '#00bfa5', fontWeight: '500', border: '1px solid #262c3a' }}>
            🩺 {reporte.diagnosticoCorrecto}
          </span>
        </div>
      </div>

      {/* Tabla de criterios */}
      <div style={{ marginBottom: '24px' }}>
        <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Rúbrica de Evaluación
        </p>
        {reporte.criterios.map((c, i) => (
          <FilaCriterio key={i} criterio={c} />
        ))}
      </div>

      <RetroalimentacionExamenes reporte={reporte} />

      {/* Mensaje final */}
      <div style={{ padding: '14px 16px', backgroundColor: '#0c111d', borderRadius: '8px', marginBottom: '20px', borderLeft: `4px solid ${aprobado ? PALETTE.success : PALETTE.warning}` }}>
        <p style={{ margin: 0, fontSize: '13px', color: '#e4e7ec', lineHeight: '1.6' }}>
          {aprobado
            ? '✅ Excelente trabajo. Identificaste correctamente la patología y seguiste el protocolo clínico de manera adecuada.'
            : '💡 Revisa los criterios con puntaje cero. Recuerda seguir el protocolo: anamnesis completa → examen físico → exámenes complementarios → diagnóstico.'}
        </p>
      </div>

      <button
        onClick={alReiniciar}
        style={{ width: '100%', backgroundColor: '#00bfa5', color: '#0c111d', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: '700', fontSize: '15px', cursor: 'pointer', transition: 'opacity 0.15s ease' }}
      >
        🔄 Cargar Nuevo Caso
      </button>
    </section>
  );
}