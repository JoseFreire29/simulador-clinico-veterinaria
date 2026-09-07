// src/components/ExamenesComplementarios.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { API_BASE_URL, DIFICULTAD } from '../constantes';

// Una fila del formulario = un examen del catálogo. TODA la fila es el
// área clickeable (role="checkbox" en el div contenedor), no solo un
// cuadradito chico — mejor UX en desktop y sobre todo en mobile. Se
// mantiene la semántica accesible: role, aria-checked, aria-label, y
// soporte de teclado (Tab + Enter/Espacio), igual que un checkbox real.
function ItemExamen({ item, dificultad, resultadoHistorial, onSolicitar, cargando }) {
  const [expandido, setExpandido] = useState(false);
  const solicitado = !!resultadoHistorial;
  const disabled = solicitado || cargando;

  let colorIndicador = '#00bfa5';
  if (solicitado && dificultad === DIFICULTAD.ASISTIDO) {
    colorIndicador = resultadoHistorial.es_relevante ? '#10b981' : '#f43f5e';
  }

  const manejarClick = () => {
    if (disabled) return;
    onSolicitar(item.id);
  };

  return (
    <div style={{ border: `1.5px solid ${solicitado ? colorIndicador : '#262c3a'}`, borderRadius: '8px', marginBottom: '8px', overflow: 'hidden', backgroundColor: '#1f242f' }}>
      <div
        role="checkbox"
        aria-checked={solicitado}
        aria-label={`Solicitar ${item.nombre}`}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onClick={manejarClick}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            manejarClick();
          }
        }}
        style={{
          display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px',
          cursor: disabled ? 'default' : 'pointer',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: '18px', height: '18px', borderRadius: '4px', flexShrink: 0,
            border: `2px solid ${solicitado ? colorIndicador : '#667085'}`,
            backgroundColor: solicitado ? colorIndicador : 'transparent',
          }}
        />
        <span style={{ flex: 1, fontSize: '13.5px', color: '#e4e7ec' }}>{item.nombre}</span>

        {solicitado && dificultad === DIFICULTAD.ASISTIDO && (
          <span style={{ fontSize: '16px' }}>{resultadoHistorial.es_relevante ? '✅' : '❌'}</span>
        )}
        {solicitado && dificultad !== DIFICULTAD.ASISTIDO && (
          <span style={{ fontSize: '10.5px', color: '#667085', fontStyle: 'italic' }}>Solicitado</span>
        )}
      </div>

      {solicitado && resultadoHistorial.resultado && (
        <div style={{ padding: '0 14px 12px 14px' }}>
          <button
            onClick={() => setExpandido((v) => !v)}
            style={{ fontSize: '11px', color: '#00bfa5', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            {expandido ? '▲ Ocultar resultado' : '▼ Ver resultado'}
          </button>
          {expandido && (
            <div style={{ marginTop: '8px', padding: '10px 12px', backgroundColor: '#0c111d', borderLeft: '3px solid #00bfa5', borderRadius: '6px' }}>
              <p style={{ margin: '0 0 6px 0', fontSize: '12.5px', color: '#cbd5e1', lineHeight: '1.5' }}>{resultadoHistorial.resultado}</p>
              {resultadoHistorial.interpretacion && (
                <p style={{ margin: 0, fontSize: '12px', color: '#00bfa5', lineHeight: '1.5' }}>
                  <strong>Interpretación:</strong> {resultadoHistorial.interpretacion}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {solicitado && dificultad === DIFICULTAD.ASISTIDO && !resultadoHistorial.es_relevante && (
        <p style={{ margin: '0 14px 12px 14px', fontSize: '12px', color: '#f43f5e' }}>
          Examen innecesario para este caso — no se obtuvo resultado.
        </p>
      )}
    </div>
  );
}

export default function ExamenesComplementarios({
  idCaso,
  dificultad,
  completado,
  onCompletar,
  historial,
  setHistorial,
}) {
  const [catalogo, setCatalogo] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/examenes`)
      .then((res) => res.json())
      .then(setCatalogo)
      .catch(() => setError('No se pudo cargar el catálogo de exámenes.'));
  }, []);

  const categorias = useMemo(() => {
    if (!catalogo) return {};
    const agrupado = {};
    Object.entries(catalogo).forEach(([id, datos]) => {
      if (!agrupado[datos.categoria]) agrupado[datos.categoria] = [];
      agrupado[datos.categoria].push({ id, ...datos });
    });
    return agrupado;
  }, [catalogo]);

  const historialPorId = useMemo(() => {
    const mapa = {};
    historial.forEach((h) => { mapa[h.examen_id] = h; });
    return mapa;
  }, [historial]);

  const hayExamenIncorrecto =
    dificultad === DIFICULTAD.ASISTIDO && historial.some((h) => h.es_relevante === false);

  const handleSolicitar = async (examenId) => {
    if (historialPorId[examenId] || cargando) return;
    setCargando(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/caso/${idCaso}/examen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_caso: idCaso, examen_id: examenId, dificultad }),
      });
      if (!res.ok) throw new Error('Error al solicitar el examen');
      const datos = await res.json();
      setHistorial((prev) => [...prev, datos]);
    } catch {
      setError('No se pudo solicitar el examen. Verifica que el backend esté corriendo.');
    } finally {
      setCargando(false);
    }
  };

  const puedeCompletar = historial.length > 0 && !hayExamenIncorrecto;

  if (!catalogo) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#667085' }}>
        <div style={{ fontSize: '40px', marginBottom: '12px' }}>⏳</div>
        <p>Cargando catálogo de exámenes...</p>
      </div>
    );
  }

  return (
    <section aria-labelledby="titulo-complementarios">
      <h3 id="titulo-complementarios" style={{ color: '#00bfa5', margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600' }}>
        🔬 Exámenes Complementarios
      </h3>
      <p style={{ margin: '0 0 20px 0', fontSize: '12px', color: '#667085' }}>
        Marca los exámenes que consideres necesarios, como en una hoja de pedido real.
        Este criterio pesa 15% de tu nota final.
      </p>

      {error && (
        <div style={{ padding: '10px 14px', backgroundColor: '#0c111d', border: '1px solid #f43f5e', borderRadius: '8px', marginBottom: '16px', color: '#f43f5e', fontSize: '13px' }}>
          ⚠️ {error}
        </div>
      )}

      {Object.entries(categorias).map(([nombreCategoria, items]) => (
        <div key={nombreCategoria} style={{ marginBottom: '20px' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '11px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {nombreCategoria}
          </p>
          {items.map((item) => (
            <ItemExamen
              key={item.id}
              item={item}
              dificultad={dificultad}
              resultadoHistorial={historialPorId[item.id]}
              onSolicitar={handleSolicitar}
              cargando={cargando}
            />
          ))}
        </div>
      ))}

      {hayExamenIncorrecto && (
        <div style={{ padding: '12px 16px', backgroundColor: '#0c111d', border: '1px solid #f43f5e', borderRadius: '8px', marginBottom: '16px' }}>
          <p style={{ margin: '0 0 8px 0', color: '#f43f5e', fontWeight: '600', fontSize: '13.5px' }}>
            ⚠️ Tienes un examen incorrecto solicitado. Revisa tu criterio clínico antes de continuar a Diagnóstico.
          </p>
          <button
            onClick={() => setHistorial([])}
            style={{ fontSize: '12px', color: '#f43f5e', background: 'none', border: '1px solid #f43f5e', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer' }}
          >
            🔄 Reiniciar selección de exámenes
          </button>
        </div>
      )}

      {!completado ? (
        <button
          onClick={onCompletar}
          disabled={!puedeCompletar}
          style={{ marginTop: '8px', backgroundColor: puedeCompletar ? '#10b981' : '#1f242f', color: puedeCompletar ? '#fff' : '#667085', border: puedeCompletar ? 'none' : '1px solid #262c3a', padding: '12px 24px', borderRadius: '8px', fontWeight: '700', cursor: puedeCompletar ? 'pointer' : 'not-allowed', fontSize: '14px' }}
        >
          ✅ Marcar Exámenes Complementarios como Completados
        </button>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px', padding: '12px 16px', backgroundColor: '#0c111d', borderRadius: '8px', border: '1px solid #10b981' }}>
          <span style={{ fontSize: '20px' }}>✅</span>
          <p style={{ margin: 0, color: '#10b981', fontWeight: '600', fontSize: '14px' }}>
            Exámenes complementarios registrados — Diagnóstico desbloqueado
          </p>
        </div>
      )}
    </section>
  );
}