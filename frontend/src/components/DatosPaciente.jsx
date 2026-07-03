// src/components/DatosPaciente.jsx
import React from 'react';

const AVATAR_ESPECIE = {
  Canina: '🐶',
  Felina: '🐱',
};

const ICONO_CAMPO = {
  Raza:                  '🦴',
  Edad:                  '📅',
  Peso:                  '⚖️',
  Sexo:                  '🔬',
  'Estado Reproductivo': '✂️',
};

function FichaField({ icono, label, valor }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 0', borderBottom: '1px solid #262c3a' }}>
      <span style={{ fontSize: '16px', minWidth: '24px', textAlign: 'center' }}>{icono}</span>
      <div>
        <dt style={{ fontSize: '11px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</dt>
        <dd style={{ margin: '2px 0 0 0', fontSize: '14px', color: '#f9fafb', fontWeight: '500' }}>{valor}</dd>
      </div>
    </div>
  );
}

function LineaTiempo({ eventos }) {
  if (!eventos?.length) return null;
  return (
    <div style={{ marginTop: '24px' }}>
      <h4 style={{ color: '#667085', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 16px 0' }}>
        📆 Evolución Cronológica
      </h4>
      <div style={{ position: 'relative', paddingLeft: '20px', borderLeft: '2px solid #262c3a' }}>
        {eventos.map((ev, i) => (
          <div key={i} style={{ position: 'relative', marginBottom: '16px' }}>
            <div style={{ position: 'absolute', left: '-25px', top: '4px', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#00bfa5', border: '2px solid #0c111d' }} />
            <span style={{ fontSize: '11px', color: '#00bfa5', fontWeight: '600' }}>{ev.dias}</span>
            <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#e4e7ec' }}>{ev.manifestacion}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DatosPaciente({ info }) {
  if (!info) return (
    <div style={{ textAlign: 'center', padding: '40px', color: '#667085' }}>
      <div style={{ fontSize: '40px', marginBottom: '12px' }}>⏳</div>
      <p>Cargando expediente del paciente...</p>
    </div>
  );

  const avatar   = AVATAR_ESPECIE[info.especie] ?? '🐾';
  const historia = info.historia_clinica
    ? info.historia_clinica.split('\n').map(l => l.replace(/^-/, '').trim()).filter(Boolean)
    : [];

  return (
    <section aria-labelledby="titulo-presentacion">

      {/* Cabecera del paciente */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px', padding: '20px', backgroundColor: '#1f242f', borderRadius: '12px', border: '1px solid #262c3a' }}>
        <div style={{ fontSize: '56px', lineHeight: 1, backgroundColor: '#0c111d', padding: '12px', borderRadius: '12px', border: '1px solid #262c3a' }}>
          {avatar}
        </div>
        <div>
          <h2 id="titulo-presentacion" style={{ margin: '0 0 4px 0', fontSize: '24px', fontWeight: '700', color: '#f9fafb' }}>
            {info.nombre}
          </h2>
          <span style={{ fontSize: '13px', color: '#00bfa5', fontWeight: '500' }}>
            {info.especie} · {info.raza}
          </span>
          <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: '#667085' }}>
            👤 Tutor: <strong style={{ color: '#e4e7ec' }}>{info.tutor}</strong>
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        {/* Ficha clínica */}
        <div style={{ backgroundColor: '#1f242f', padding: '16px', borderRadius: '12px', border: '1px solid #262c3a' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            📋 Ficha del Paciente
          </h3>
          <dl style={{ margin: 0 }}>
            <FichaField icono={ICONO_CAMPO['Raza']}                  label="Raza"                  valor={info.raza} />
            <FichaField icono={ICONO_CAMPO['Edad']}                  label="Edad"                  valor={info.edad} />
            <FichaField icono={ICONO_CAMPO['Peso']}                  label="Peso"                  valor={info.peso} />
            <FichaField icono={ICONO_CAMPO['Sexo']}                  label="Sexo"                  valor={info.sexo} />
            <FichaField icono={ICONO_CAMPO['Estado Reproductivo']}   label="Estado Reproductivo"   valor={info.estado_reproductivo} />
          </dl>
        </div>

        {/* Motivo de consulta + historia */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ backgroundColor: '#1f242f', padding: '16px', borderRadius: '12px', border: '1px solid #262c3a', borderLeft: '4px solid #f59e0b' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#f59e0b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              ⚠️ Motivo de Consulta
            </h3>
            <p style={{ margin: 0, fontSize: '14px', color: '#e4e7ec', lineHeight: '1.6', fontStyle: 'italic' }}>
              "{info.motivo_consulta}"
            </p>
          </div>

          <div style={{ backgroundColor: '#1f242f', padding: '16px', borderRadius: '12px', border: '1px solid #262c3a', flex: 1 }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              📝 Historia Clínica
            </h3>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {historia.map((linea, i) => (
                <li key={i} style={{ fontSize: '13px', color: '#e4e7ec', lineHeight: '1.5', display: 'flex', gap: '8px' }}>
                  <span style={{ color: '#00bfa5', flexShrink: 0 }}>•</span>
                  {linea}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Línea de tiempo de evolución */}
      <LineaTiempo eventos={info.evolucion_cronologica} />

    </section>
  );
}