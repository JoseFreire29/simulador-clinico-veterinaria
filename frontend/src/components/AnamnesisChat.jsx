// src/components/AnamnesisChat.jsx
import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '../constantes';
import { evaluarTemasCubiertos } from '../utils/evaluacionClinica';

function BurbujaMensaje({ mensaje, nombreTutor }) {
  const esEstudiante = mensaje.rol === 'estudiante';
  const esSistema    = mensaje.rol === 'sistema';

  if (esSistema) return (
    <div style={{ textAlign: 'center', margin: '8px 0' }}>
      <span style={{ fontSize: '12px', color: '#f43f5e', backgroundColor: '#1f242f', padding: '4px 12px', borderRadius: '20px', border: '1px solid #f43f5e' }}>
        ⚠️ {mensaje.texto}
      </span>
    </div>
  );

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', margin: '12px 0', flexDirection: esEstudiante ? 'row-reverse' : 'row' }}>

      {/* Avatar */}
      <div style={{ fontSize: '22px', flexShrink: 0, lineHeight: 1 }}>
        {esEstudiante ? '🩺' : '👤'}
      </div>

      <div style={{ maxWidth: '72%' }}>
        {/* Nombre sobre la burbuja */}
        <p style={{ margin: '0 0 4px 0', fontSize: '11px', color: '#667085', textAlign: esEstudiante ? 'right' : 'left', fontWeight: '600' }}>
          {esEstudiante ? 'Tú (Estudiante)' : nombreTutor ?? 'Tutor'}
        </p>
        <div style={{
          padding: '10px 14px',
          borderRadius: esEstudiante ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
          backgroundColor: esEstudiante ? '#00bfa5' : '#1f242f',
          color: esEstudiante ? '#0c111d' : '#f9fafb',
          fontSize: '14px',
          lineHeight: '1.5',
          border: esEstudiante ? 'none' : '1px solid #262c3a',
        }}>
          {mensaje.texto}
        </div>
      </div>
    </div>
  );
}

function EstadoEscribiendo() {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', margin: '12px 0' }}>
      <div style={{ fontSize: '22px' }}>👤</div>
      <div style={{ padding: '10px 16px', backgroundColor: '#1f242f', borderRadius: '16px 16px 16px 4px', border: '1px solid #262c3a' }}>
        <span style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          {[0, 1, 2].map(i => (
            <span key={i} style={{
              width: '6px', height: '6px', borderRadius: '50%',
              backgroundColor: '#667085',
              animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
            }} />
          ))}
        </span>
      </div>
    </div>
  );
}

export default function AnamnesisChat({ idCaso, mensajes, onNuevoMensaje, nombreTutor, infoCaso, onResultado }) {
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes, loading]);

  // ---- Cálculo de resultado/puntaje de la anamnesis, se reporta al padre (App.jsx) ----
  useEffect(() => {
    if (!onResultado) return;

    const preguntasEstudiante = mensajes
      .filter((m) => m.rol === 'estudiante')
      .map((m) => m.texto);

    const temasClave = infoCaso?.temas_clave_anamnesis || [];
    const resultado = evaluarTemasCubiertos(preguntasEstudiante, temasClave);

    onResultado({
      puntaje: resultado.puntaje,
      detalle: temasClave.length > 0
        ? `${resultado.temasCubiertos}/${resultado.totalTemas} temas clave indagados en la anamnesis.`
        : 'Este caso todavía no tiene temas de anamnesis configurados.',
    });
  }, [mensajes, infoCaso, onResultado]);

  // Un poco más largo que el timeout del backend (20s) para darle tiempo a
  // que el backend responda primero con su propio error 504 si Ollama se
  // cuelga — así el mensaje que ve el estudiante es siempre el más específico.
  const TIMEOUT_FRONTEND_MS = 25000;

  const handleEnviar = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    onNuevoMensaje(prev => [...prev, { rol: 'estudiante', texto: input }]);
    setInput('');
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_FRONTEND_MS);

    try {
      const res = await fetch(`${API_BASE_URL}/api/anamnesis/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_caso: idCaso, mensaje_estudiante: input }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        const mensajeError = res.status === 504
          ? 'El tutor está tardando demasiado en responder. Verifica que Ollama esté corriendo e intenta de nuevo.'
          : 'Ocurrió un error al conectar con el tutor. Intenta de nuevo.';
        onNuevoMensaje(prev => [...prev, { rol: 'sistema', texto: mensajeError }]);
        return;
      }

      const data = await res.json();
      onNuevoMensaje(prev => [...prev, { rol: 'tutor', texto: data.respuesta_tutor }]);
    } catch (err) {
      clearTimeout(timeoutId);
      const mensajeError = err.name === 'AbortError'
        ? 'El tutor no respondió a tiempo. Verifica que el servicio esté disponible e intenta de nuevo.'
        : 'Error de conexión con el backend.';
      onNuevoMensaje(prev => [...prev, { rol: 'sistema', texto: mensajeError }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) handleEnviar(e);
  };

  return (
    <section aria-labelledby="titulo-anamnesis">

      {/* Cabecera con info del tutor */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', padding: '12px 16px', backgroundColor: '#1f242f', borderRadius: '10px', border: '1px solid #262c3a' }}>
        <span style={{ fontSize: '28px' }}>👤</span>
        <div>
          <h3 id="titulo-anamnesis" style={{ margin: 0, fontSize: '15px', color: '#f9fafb', fontWeight: '600' }}>
            {nombreTutor ?? 'Tutor del paciente'}
          </h3>
          <span style={{ fontSize: '12px', color: '#10b981' }}>● En sala de espera</span>
        </div>
      </div>

      {/* Historial de mensajes */}
      <div
        role="log"
        aria-live="polite"
        aria-label="Conversación con el tutor"
        style={{ height: '320px', overflowY: 'auto', backgroundColor: '#0c111d', padding: '16px', borderRadius: '10px', marginBottom: '12px', border: '1px solid #262c3a' }}
      >
        {mensajes.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#667085' }}>
            <div style={{ fontSize: '36px', marginBottom: '10px' }}>💬</div>
            <p style={{ margin: 0, fontSize: '13px' }}>Saluda al tutor e inicia el interrogatorio clínico.</p>
            <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#4a5568' }}>Recuerda seguir el protocolo de anamnesis.</p>
          </div>
        )}

        {mensajes.map((mensaje, i) => (
          <BurbujaMensaje key={i} mensaje={mensaje} nombreTutor={nombreTutor} />
        ))}

        {loading && <EstadoEscribiendo />}
        <div ref={bottomRef} />
      </div>

      {/* CSS para animación de puntos */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: translateY(0); }
          50%       { opacity: 1;   transform: translateY(-3px); }
        }
      `}</style>

      {/* Input */}
      <form onSubmit={handleEnviar} style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <label htmlFor="input-pregunta" style={{ display: 'none' }}>Pregunta al tutor</label>
          <input
            id="input-pregunta"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe tu pregunta al tutor... (Enter para enviar)"
            disabled={loading}
            style={{ width: '100%', padding: '12px 16px', backgroundColor: '#1f242f', color: '#fff', border: '1px solid #262c3a', borderRadius: '10px', outline: 'none', fontSize: '14px', boxSizing: 'border-box' }}
          />
        </div>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{ backgroundColor: loading || !input.trim() ? '#1f242f' : '#00bfa5', color: loading || !input.trim() ? '#667085' : '#0c111d', border: '1px solid #262c3a', padding: '12px 20px', borderRadius: '10px', fontWeight: '700', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', fontSize: '18px', transition: 'all 0.15s ease', flexShrink: 0 }}
          aria-label="Enviar pregunta"
        >
          ➤
        </button>
      </form>
    </section>
  );
}