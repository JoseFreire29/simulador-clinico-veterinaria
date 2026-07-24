// src/components/PanelProfesor.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { API_BASE_URL, CASOS_DISPONIBLES, DIFICULTAD } from '../constantes';

const NOMBRE_CASO = Object.fromEntries(CASOS_DISPONIBLES.map(({ value, label }) => [value, label]));
const NOMBRE_DIFICULTAD = {
  [DIFICULTAD.ASISTIDO]: 'Asistido',
  [DIFICULTAD.ESTANDAR]: 'Estándar',
  [DIFICULTAD.CRITICO]: 'Crítico',
};

function formatearFecha(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return isoString;
  }
}

// Barra horizontal simple con CSS puro (sin librerías de gráficos).
function BarraPromedio({ etiqueta, valor }) {
  const porcentaje = Math.max(0, Math.min(100, valor));
  const color = porcentaje >= 70 ? '#10b981' : porcentaje >= 40 ? '#f59e0b' : '#f43f5e';
  return (
    <div style={{ marginBottom: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontSize: '13px', color: '#cbd5e1' }}>{etiqueta}</span>
        <span style={{ fontSize: '13px', color: '#f9fafb', fontWeight: '700' }}>{valor}%</span>
      </div>
      <div style={{ width: '100%', height: '10px', backgroundColor: '#1f242f', borderRadius: '6px', overflow: 'hidden' }}>
        <div style={{ width: `${porcentaje}%`, height: '100%', backgroundColor: color, borderRadius: '6px', transition: 'width 0.3s ease' }} />
      </div>
    </div>
  );
}

function TarjetaResumen({ titulo, hijos }) {
  return (
    <div style={{ backgroundColor: '#161b26', padding: '20px', borderRadius: '14px', border: '1px solid #262c3a', flex: '1 1 280px' }}>
      <h3 style={{ margin: '0 0 14px 0', fontSize: '14px', color: '#00bfa5', fontWeight: '600' }}>{titulo}</h3>
      {hijos}
    </div>
  );
}

export default function PanelProfesor({ onVolver }) {
  const [reportes, setReportes] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [resReportes, resResumen] = await Promise.all([
        fetch(`${API_BASE_URL}/api/reportes`),
        fetch(`${API_BASE_URL}/api/reportes/resumen`),
      ]);
      setReportes(await resReportes.json());
      setResumen(await resResumen.json());
    } catch (err) {
      setError('No se pudo conectar con el backend. Verifica que el servidor esté corriendo.');
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', color: '#f9fafb' }}>👨‍🏫 Panel del Profesor</h1>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#667085' }}>
            Vista agregada del desempeño de los estudiantes en el simulador.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={cargarDatos}
            style={{ backgroundColor: 'transparent', color: '#00bfa5', border: '1px solid #00bfa5', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}
          >
            🔄 Actualizar
          </button>
          <button
            onClick={onVolver}
            style={{ backgroundColor: '#1f242f', color: '#f9fafb', border: '1px solid #262c3a', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}
          >
            ← Volver al Simulador
          </button>
        </div>
      </div>

      {cargando && (
        <p style={{ color: '#667085', textAlign: 'center', padding: '40px' }}>Cargando datos...</p>
      )}

      {error && !cargando && (
        <p style={{ color: '#f43f5e', backgroundColor: '#1f242f', padding: '14px', borderRadius: '8px', border: '1px solid #f43f5e' }}>
          ⚠️ {error}
        </p>
      )}

      {!cargando && !error && resumen && (
        <>
          <p style={{ fontSize: '13px', color: '#667085', marginBottom: '16px' }}>
            Total de intentos registrados: <strong style={{ color: '#f9fafb' }}>{resumen.total_intentos}</strong>
          </p>

          {resumen.total_intentos === 0 ? (
            <p style={{ color: '#667085', backgroundColor: '#161b26', padding: '20px', borderRadius: '12px', border: '1px solid #262c3a' }}>
              Todavía no hay intentos registrados. Cuando un estudiante complete un caso, aparecerá aquí automáticamente.
            </p>
          ) : (
            <>
              {/* Resumen agregado: esto responde directamente "¿en qué debe reforzar el grupo?" */}
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
                <TarjetaResumen
                  titulo="Promedio por criterio de rúbrica"
                  hijos={Object.entries(resumen.promedio_por_criterio).map(([nombre, valor]) => (
                    <BarraPromedio key={nombre} etiqueta={nombre} valor={valor} />
                  ))}
                />
                <TarjetaResumen
                  titulo="Promedio por caso clínico"
                  hijos={Object.entries(resumen.promedio_por_caso).map(([idCaso, valor]) => (
                    <BarraPromedio key={idCaso} etiqueta={NOMBRE_CASO[idCaso] ?? idCaso} valor={valor} />
                  ))}
                />
                <TarjetaResumen
                  titulo="Promedio por nivel de dificultad"
                  hijos={Object.entries(resumen.promedio_por_dificultad).map(([dif, valor]) => (
                    <BarraPromedio key={dif} etiqueta={NOMBRE_DIFICULTAD[dif] ?? dif} valor={valor} />
                  ))}
                />
              </div>

              {/* Tabla de todos los intentos individuales */}
              <div style={{ backgroundColor: '#161b26', borderRadius: '14px', border: '1px solid #262c3a', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1f242f' }}>
                      <th style={{ textAlign: 'left', padding: '12px 16px', color: '#667085', fontWeight: '600' }}>Estudiante</th>
                      <th style={{ textAlign: 'left', padding: '12px 16px', color: '#667085', fontWeight: '600' }}>Caso</th>
                      <th style={{ textAlign: 'left', padding: '12px 16px', color: '#667085', fontWeight: '600' }}>Dificultad</th>
                      <th style={{ textAlign: 'left', padding: '12px 16px', color: '#667085', fontWeight: '600' }}>Puntaje</th>
                      <th style={{ textAlign: 'left', padding: '12px 16px', color: '#667085', fontWeight: '600' }}>Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportes.map((r) => (
                      <tr key={r.id} style={{ borderTop: '1px solid #262c3a' }}>
                        <td style={{ padding: '12px 16px', color: '#f9fafb' }}>{r.nombre_estudiante}</td>
                        <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>{NOMBRE_CASO[r.id_caso] ?? r.id_caso}</td>
                        <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>{NOMBRE_DIFICULTAD[r.dificultad] ?? r.dificultad}</td>
                        <td style={{ padding: '12px 16px', color: '#f9fafb', fontWeight: '700' }}>{r.puntaje_total}/100</td>
                        <td style={{ padding: '12px 16px', color: '#667085' }}>{formatearFecha(r.fecha)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}