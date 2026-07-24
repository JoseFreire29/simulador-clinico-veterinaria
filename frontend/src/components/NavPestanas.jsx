// src/components/NavPestanas.jsx
import React from 'react';
import { UI_STYLES } from '../styles';

const PESTANAS = [
  { id: 'presentacion',    label: '📋 Presentación' },
  { id: 'anamnesis',       label: '🗣️ Anamnesis' },
  { id: 'examen',          label: '🩺 Examen Físico' },
  { id: 'complementarios', label: '🔬 Complementarios' },
  { id: 'diagnostico',     label: '📝 Diagnóstico' },
];

export default function NavPestanas({ pestanaActiva, onCambiar, pestanasHabilitadas }) {
  return (
    <nav aria-label="Fases clínicas" style={UI_STYLES.tabBar}>
      {PESTANAS.map(({ id, label }) => {
        const habilitada = pestanasHabilitadas.includes(id);
        return (
          <button
            key={id}
            onClick={() => habilitada && onCambiar(id)}
            aria-current={pestanaActiva === id ? 'page' : undefined}
            aria-disabled={!habilitada}
            title={!habilitada ? 'Completa la fase anterior para desbloquear' : undefined}
            style={{
              ...UI_STYLES.tabButton(pestanaActiva === id),
              opacity: habilitada ? 1 : 0.35,
              cursor: habilitada ? 'pointer' : 'not-allowed',
            }}
          >
            {label} {!habilitada && '🔒'}
          </button>
        );
      })}
    </nav>
  );
}