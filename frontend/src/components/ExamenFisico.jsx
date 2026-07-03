// src/components/ExamenFisico.jsx
import React, { useState } from 'react';
import { UI_STYLES } from '../styles';

const ICONO_CONSTANTE = {
  'Temperatura':             '🌡️',
  'Frecuencia Cardíaca':     '❤️',
  'Frecuencia Respiratoria': '🫁',
  'Condición Corporal':      '⚖️',
  'TLLC':                    '💧',
  'Mucosas':                 '👁️',
};

function TarjetaConstante({ param, valor }) {
  const icono = ICONO_CONSTANTE[param] ?? '📊';
  return (
    <div style={{ backgroundColor: '#1f242f', padding: '16px', borderRadius: '10px', border: '1px solid #262c3a', display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontSize: '22px' }}>{icono}</span>
      <dt style={{ fontSize: '11px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{param}</dt>
      <dd style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#f9fafb' }}>{valor}</dd>
    </div>
  );
}

function HallazgoBox({ texto }) {
  return (
    <div style={{ padding: '16px', backgroundColor: '#0c111d', borderLeft: '4px solid #00bfa5', borderRadius: '6px', marginTop: '8px' }}>
      <p style={{ margin: '0 0 6px 0', fontSize: '11px', color: '#00bfa5', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        🔍 Hallazgo Clínico
      </p>
      <p style={{ margin: 0, color: '#e4e7ec', fontSize: '14px', lineHeight: '1.6' }}>{texto}</p>
    </div>
  );
}

export default function ExamenFisico({ info, dificultad, onCompletar }) {
  const [maniobra, setManiobra]     = useState('');
  const [revelado, setRevelado]     = useState(false);
  const [libreDesc, setLibreDesc]   = useState('');
  const [completado, setCompletado] = useState(false);

  if (!info?.examen_fisiologico) return (
    <div style={{ textAlign: 'center', padding: '40px', color: '#667085' }}>
      <div style={{ fontSize: '40px', marginBottom: '12px' }}>⏳</div>
      <p>Cargando constantes fisiológicas...</p>
    </div>
  );

  const datosFisicos = info.examen_fisiologico;

  const handleCompletar = () => {
    setCompletado(true);
    onCompletar();
  };

  const puedeCompletar =
    dificultad === '1' ||
    (dificultad === '2' && revelado) ||
    (dificultad === '3' && libreDesc.trim().length > 0);

  return (
    <section aria-labelledby="titulo-examen">
      <h3
        id="titulo-examen"
        style={{ color: '#00bfa5', margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600' }}
      >
        🩺 Examen Físico — {info.nombre}
      </h3>

      {/* Constantes fisiológicas */}
      <div style={{ marginBottom: '24px' }}>
        <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Constantes Vitales
        </p>
        <dl style={UI_STYLES.gridConstantes}>
          {Object.entries(datosFisicos.constantes).map(([param, val]) => (
            <TarjetaConstante key={param} param={param} valor={val} />
          ))}
        </dl>
      </div>

      {/* Nivel 1 — hallazgos automáticos */}
      {dificultad === '1' && (
        <div style={{ marginBottom: '20px' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            ✅ Modo Asistido — Hallazgos automáticos
          </p>
          <HallazgoBox texto={datosFisicos.hallazgos} />
        </div>
      )}

      {/* Nivel 2 — el estudiante escribe la maniobra */}
      {dificultad === '2' && (
        <div style={{ marginBottom: '20px' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#f59e0b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            ⚡ Modo Estándar — Ejecuta una maniobra semiológica
          </p>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            <input
              id="input-maniobra"
              type="text"
              value={maniobra}
              onChange={(e) => setManiobra(e.target.value)}
              placeholder="Ej: Palpación traqueal, Auscultación pulmonar..."
              disabled={revelado}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', backgroundColor: '#1f242f', color: '#fff', border: '1px solid #262c3a', outline: 'none', fontSize: '14px' }}
            />
            {!revelado && (
              <button
                onClick={() => maniobra.trim() && setRevelado(true)}
                disabled={!maniobra.trim()}
                style={{ backgroundColor: maniobra.trim() ? '#00bfa5' : '#1f242f', color: maniobra.trim() ? '#0c111d' : '#667085', border: 'none', padding: '0 20px', borderRadius: '8px', cursor: maniobra.trim() ? 'pointer' : 'not-allowed', fontWeight: '700', fontSize: '14px' }}
              >
                Ejecutar 🔬
              </button>
            )}
          </div>
          {revelado && <HallazgoBox texto={datosFisicos.hallazgos} />}
        </div>
      )}

      {/* Nivel 3 — reporte libre */}
      {dificultad === '3' && (
        <div style={{ marginBottom: '20px' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#f43f5e', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            🔴 Modo Crítico — Redacta tu reporte semiológico
          </p>
          <textarea
            id="textarea-reporte"
            value={libreDesc}
            onChange={(e) => setLibreDesc(e.target.value)}
            placeholder="Describe detalladamente los hallazgos patológicos. Incluye constantes, auscultación, palpación y cualquier hallazgo relevante..."
            style={{ width: '100%', height: '140px', padding: '14px', borderRadius: '8px', backgroundColor: '#1f242f', color: '#fff', border: '1px solid #262c3a', outline: 'none', resize: 'none', boxSizing: 'border-box', fontSize: '14px', lineHeight: '1.6' }}
          />
          <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#667085' }}>
            {libreDesc.trim().length} caracteres escritos
          </p>
        </div>
      )}

      {/* Botón completar */}
      {!completado ? (
        <button
          onClick={handleCompletar}
          disabled={!puedeCompletar}
          style={{ marginTop: '8px', backgroundColor: puedeCompletar ? '#10b981' : '#1f242f', color: puedeCompletar ? '#fff' : '#667085', border: puedeCompletar ? 'none' : '1px solid #262c3a', padding: '12px 24px', borderRadius: '8px', fontWeight: '700', cursor: puedeCompletar ? 'pointer' : 'not-allowed', fontSize: '14px', transition: 'all 0.15s ease' }}
        >
          ✅ Marcar Examen como Completado
        </button>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px', padding: '12px 16px', backgroundColor: '#0c111d', borderRadius: '8px', border: '1px solid #10b981' }}>
          <span style={{ fontSize: '20px' }}>✅</span>
          <p style={{ margin: 0, color: '#10b981', fontWeight: '600', fontSize: '14px' }}>
            Examen físico registrado — Complementarios y Diagnóstico desbloqueados
          </p>
        </div>
      )}
    </section>
  );
}