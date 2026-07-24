// src/components/PantallaConfiguracion.jsx
import React from 'react';
import { UI_STYLES } from '../styles';
import { CASOS_DISPONIBLES, NIVELES_DIFICULTAD } from '../constantes';

export default function PantallaConfiguracion({
  nombreEstudiante,
  setNombreEstudiante,
  casoSeleccionado,
  setCasoSeleccionado,
  dificultad,
  setDificultad,
  infoCaso,
  onIniciar,
}) {
  return (
    <div style={{ ...UI_STYLES.container, maxWidth: '650px', paddingTop: '60px' }}>
      <header style={{ textAlign: 'center', marginBottom: '28px' }}>
        <h1 style={{ color: '#00bfa5', margin: '0 0 6px 0', fontSize: '26px' }}>
          Simulador Clínico Veterinario
        </h1>
        <span style={{ color: '#667085', fontSize: '11px', letterSpacing: '0.5px' }}>
          CONFIGURACIÓN ACADÉMICA PREVIA
        </span>
      </header>

      <div style={{ backgroundColor: '#161b26', padding: '24px', borderRadius: '16px', border: '1px solid #262c3a' }}>

        <div style={{ marginBottom: '20px' }}>
          <label
            htmlFor="input-nombre-estudiante"
            style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#667085', fontWeight: '500' }}
          >
            1. Nombre completo del estudiante:
          </label>
          <input
            id="input-nombre-estudiante"
            type="text"
            value={nombreEstudiante}
            onChange={(e) => setNombreEstudiante(e.target.value)}
            placeholder="Ej: Juan Pérez"
            required
            style={UI_STYLES.selectInput}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label
            htmlFor="select-caso"
            style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#667085', fontWeight: '500' }}
          >
            2. Seleccione el Paciente Asignado:
          </label>
          <select
            id="select-caso"
            value={casoSeleccionado}
            onChange={(e) => setCasoSeleccionado(e.target.value)}
            style={UI_STYLES.selectInput}
          >
            {CASOS_DISPONIBLES.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {infoCaso && (
          <p style={{ backgroundColor: '#1f242f', padding: '12px 16px', borderRadius: '8px', marginBottom: '24px', fontSize: '13px', borderLeft: '3px solid #00bfa5', color: '#cbd5e1' }}>
            <strong>Motivo preliminar:</strong> "{infoCaso.motivo_consulta}"
          </p>
        )}

        <fieldset style={{ border: 'none', padding: 0, marginBottom: '24px' }}>
          <legend style={{ display: 'block', marginBottom: '12px', fontSize: '14px', color: '#667085', fontWeight: '500' }}>
            3. Seleccione el Nivel de Dificultad:
          </legend>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {NIVELES_DIFICULTAD.map(({ id, titulo, descripcion }) => (
              <label
                key={id}
                style={{
                  display: 'block', padding: '14px', borderRadius: '8px',
                  backgroundColor: '#1f242f', cursor: 'pointer',
                  border: dificultad === id ? '2px solid #00bfa5' : '1px solid #262c3a',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="radio"
                    name="difficulty"
                    value={id}
                    checked={dificultad === id}
                    onChange={(e) => setDificultad(e.target.value)}
                    style={{ accentColor: '#00bfa5' }}
                  />
                  <strong style={{ color: dificultad === id ? '#00bfa5' : '#fff', fontSize: '14.5px' }}>
                    {titulo}
                  </strong>
                </div>
                <p style={{ margin: '6px 0 0 24px', fontSize: '12px', color: '#667085', lineHeight: '1.4' }}>
                  {descripcion}
                </p>
              </label>
            ))}
          </div>
        </fieldset>

        <button
          onClick={onIniciar}
          disabled={!nombreEstudiante.trim()}
          style={{ width: '100%', backgroundColor: nombreEstudiante.trim() ? '#00bfa5' : '#1f242f', color: nombreEstudiante.trim() ? '#0c111d' : '#667085', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: '700', fontSize: '15px', cursor: nombreEstudiante.trim() ? 'pointer' : 'not-allowed' }}
        >
          Iniciar Simulación Activa
        </button>
      </div>
    </div>
  );
}