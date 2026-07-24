// src/components/ModalAccesoDocente.jsx
import React, { useState } from 'react';
import { CLAVE_PROFESOR } from '../constantes';

export default function ModalAccesoDocente({ onAcceso, onCancelar }) {
  const [clave, setClave] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (clave === CLAVE_PROFESOR) {
      setError(false);
      onAcceso();
    } else {
      setError(true);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-docente"
      style={{
        position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
      }}
    >
      <div style={{ backgroundColor: '#161b26', padding: '28px', borderRadius: '14px', border: '1px solid #262c3a', width: '320px', boxSizing: 'border-box' }}>
        <h2 id="titulo-modal-docente" style={{ margin: '0 0 6px 0', fontSize: '17px', color: '#f9fafb' }}>
          🔒 Acceso Docente
        </h2>
        <p style={{ margin: '0 0 16px 0', fontSize: '12px', color: '#667085' }}>
          Ingresa la clave provista por la facultad para ver el panel del profesor.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="input-clave-docente" style={{ display: 'none' }}>Clave de acceso docente</label>
          <input
            id="input-clave-docente"
            type="password"
            value={clave}
            onChange={(e) => { setClave(e.target.value); setError(false); }}
            placeholder="Clave de acceso"
            autoFocus
            style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#1f242f', color: '#fff', border: error ? '1.5px solid #f43f5e' : '1px solid #262c3a', boxSizing: 'border-box', outline: 'none', marginBottom: '8px' }}
          />
          {error && (
            <p role="alert" style={{ margin: '0 0 12px 0', fontSize: '12px', color: '#f43f5e' }}>
              Clave incorrecta. Intenta de nuevo.
            </p>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button
              type="button"
              onClick={onCancelar}
              style={{ flex: 1, backgroundColor: 'transparent', color: '#667085', border: '1px solid #262c3a', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{ flex: 1, backgroundColor: '#00bfa5', color: '#0c111d', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px' }}
            >
              Ingresar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}