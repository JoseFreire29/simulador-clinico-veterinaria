// src/components/HeaderSimulador.jsx
import React from 'react';
import { UI_STYLES } from '../styles';
import { DIFICULTAD } from '../constantes';

const MODO_LABEL = {
  [DIFICULTAD.ASISTIDO]: 'ASISTIDO',
  [DIFICULTAD.ESTANDAR]: 'ESTÁNDAR',
  [DIFICULTAD.CRITICO]: 'CRÍTICO',
};

export default function HeaderSimulador({ nombreEstudiante, infoCaso, dificultad }) {
  return (
    <header style={UI_STYLES.header}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ backgroundColor: '#00bfa5', padding: '8px 12px', borderRadius: '8px', color: '#0c111d', fontWeight: 'bold' }}>
          🐾
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '18px' }}>Simulador UDLA</h1>
          <span style={{ fontSize: '11px', color: '#667085' }}>
            MODO: {MODO_LABEL[dificultad]} · Estudiante: {nombreEstudiante || '...'}
          </span>
        </div>
      </div>
      <span style={{ backgroundColor: '#1f242f', padding: '8px 16px', borderRadius: '8px', fontSize: '13px', border: '1px solid #262c3a' }}>
        Paciente: <strong>{infoCaso?.nombre ?? '...'}</strong>
      </span>
    </header>
  );
}