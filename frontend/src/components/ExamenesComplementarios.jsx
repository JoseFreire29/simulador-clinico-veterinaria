// src/components/ExamenesComplementarios.jsx
import React, { useState } from 'react';

const ICONO_EXAMEN = {
  'Hemograma':          '🩸',
  'Radiografía':        '🫁',
  'PCR':                '🧬',
  'Raspado':            '🔬',
  'Lámpara':            '💡',
  'Ecografía':          '📡',
  'Coproparasitario':   '🔬',
  'Test':               '🧪',
};

function iconoParaExamen(nombre) {
  const match = Object.keys(ICONO_EXAMEN).find(k => nombre.includes(k));
  return match ? ICONO_EXAMEN[match] : '🧪';
}

function ResultadoExamen({ item, indice }) {
  const [visible, setVisible] = useState(false);

  return (
    <li style={{ backgroundColor: '#1f242f', borderRadius: '10px', border: '1px solid #262c3a', overflow: 'hidden' }}>
      {/* Cabecera del resultado */}
      <button
        onClick={() => setVisible(v => !v)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
      >
        <span style={{ fontSize: '22px' }}>{iconoParaExamen(item.nombre)}</span>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#10b981' }}>{item.nombre}</p>
          <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#667085' }}>
            Resultado disponible — {visible ? 'click para ocultar' : 'click para ver'}
          </p>
        </div>
        <span style={{ color: '#667085', fontSize: '18px', transition: 'transform 0.2s', transform: visible ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          ▾
        </span>
      </button>

      {/* Resultado expandible */}
      {visible && (
        <div style={{ padding: '0 16px 16px 50px', borderTop: '1px solid #262c3a' }}>
          <p style={{ margin: '12px 0 0 0', fontSize: '13.5px', color: '#e4e7ec', lineHeight: '1.6' }}>
            {item.info}
          </p>
        </div>
      )}
    </li>
  );
}

export default function ExamenesComplementarios({ info }) {
  const [seleccionado, setSeleccionado] = useState('');
  const [historial, setHistorial]       = useState([]);

  const examenesDisponibles = info?.examenes_complementarios ?? {};
  const examenesRestantes   = Object.keys(examenesDisponibles).filter(
    k => !historial.some(h => h.nombre === k)
  );

  const handleSolicitud = (e) => {
    e.preventDefault();
    if (!seleccionado) return;
    setHistorial(prev => [...prev, { nombre: seleccionado, info: examenesDisponibles[seleccionado] }]);
    setSeleccionado('');
  };

  return (
    <section aria-labelledby="titulo-complementarios">
      <h3
        id="titulo-complementarios"
        style={{ color: '#00bfa5', margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600' }}
      >
        🔬 Pruebas Diagnósticas Complementarias
      </h3>

      {/* Selector de examen */}
      <div style={{ backgroundColor: '#1f242f', padding: '16px', borderRadius: '10px', border: '1px solid #262c3a', marginBottom: '24px' }}>
        <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Solicitar Examen
        </p>
        <form onSubmit={handleSolicitud} style={{ display: 'flex', gap: '10px' }}>
          <select
            id="select-examen"
            value={seleccionado}
            onChange={(e) => setSeleccionado(e.target.value)}
            style={{ flexGrow: 1, padding: '12px 16px', borderRadius: '8px', backgroundColor: '#0c111d', color: examenesRestantes.length ? '#fff' : '#667085', border: '1px solid #262c3a', outline: 'none', fontSize: '14px', cursor: 'pointer' }}
          >
            <option value="">
              {examenesRestantes.length
                ? `— Seleccionar examen (${examenesRestantes.length} disponibles) —`
                : '— Todos los exámenes solicitados —'}
            </option>
            {examenesRestantes.map(key => (
              <option key={key} value={key} style={{ backgroundColor: '#161b26' }}>{key}</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={!seleccionado}
            style={{ backgroundColor: seleccionado ? '#10b981' : '#1f242f', color: seleccionado ? '#fff' : '#667085', border: 'none', padding: '0 20px', borderRadius: '8px', fontWeight: '700', cursor: seleccionado ? 'pointer' : 'not-allowed', fontSize: '14px', transition: 'all 0.15s ease', whiteSpace: 'nowrap' }}
          >
            Solicitar 🧪
          </button>
        </form>
      </div>

      {/* Historial de resultados */}
      <div aria-live="polite">
        {historial.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#667085', backgroundColor: '#1f242f', borderRadius: '10px', border: '1px dashed #262c3a' }}>
            <div style={{ fontSize: '36px', marginBottom: '10px' }}>📋</div>
            <p style={{ margin: 0, fontSize: '13px' }}>Ningún examen solicitado aún.</p>
            <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#4a5568' }}>Selecciona una prueba para ver su resultado.</p>
          </div>
        ) : (
          <>
            <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Resultados ({historial.length})
            </p>
            <ul style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {historial.map((item, i) => (
                <ResultadoExamen key={i} item={item} indice={i} />
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}