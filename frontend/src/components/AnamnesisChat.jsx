// src/components/AnamnesisChat.jsx
import { useState, useEffect, useRef } from 'react';
import Icon from './Icon';
import { Aviso, Monograma } from './Comunes';
import { API_BASE_URL, MIN_PREGUNTAS_ANAMNESIS } from '../constantes';
import { evaluarTemasCubiertos } from '../utils/evaluacionClinica';

function BurbujaMensaje({ mensaje, nombreTutor }) {
  if (mensaje.rol === 'sistema') {
    return (
      <div className="mensaje mensaje-sistema">
        <Aviso tono="bad" role="alert">{mensaje.texto}</Aviso>
      </div>
    );
  }

  const esEstudiante = mensaje.rol === 'estudiante';
  return (
    <div className={`mensaje ${esEstudiante ? 'mensaje-estudiante' : 'mensaje-tutor'}`}>
      <span className="mensaje-autor">{esEstudiante ? 'Tú' : nombreTutor ?? 'Tutor'}</span>
      <div className="mensaje-burbuja">{mensaje.texto}</div>
    </div>
  );
}

function EstadoEscribiendo({ nombreTutor }) {
  return (
    <div className="mensaje mensaje-tutor">
      <span className="mensaje-autor">{nombreTutor ?? 'Tutor'} está escribiendo…</span>
      <div className="mensaje-burbuja escribiendo" aria-hidden="true"><span /><span /><span /></div>
    </div>
  );
}

export default function AnamnesisChat({ idCaso, mensajes, onNuevoMensaje, nombreTutor, infoCaso, onResultado }) {
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const logRef                = useRef(null);
  const inputRef              = useRef(null);

  const preguntasHechas = mensajes.filter((m) => m.rol === 'estudiante').length;

  // Mantiene la conversación desplazada al último mensaje.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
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

  // El área de texto crece con el contenido hasta un máximo (definido en CSS).
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [input]);

  // Un poco más largo que el timeout del backend (20s) para darle tiempo a
  // que el backend responda primero con su propio error 504 si Ollama se
  // cuelga — así el mensaje que ve el estudiante es siempre el más específico.
  const TIMEOUT_FRONTEND_MS = 25000;

  const handleEnviar = async (e) => {
    e.preventDefault();
    const pregunta = input.trim();
    if (!pregunta || loading) return;

    onNuevoMensaje((prev) => [...prev, { rol: 'estudiante', texto: pregunta }]);
    setInput('');
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_FRONTEND_MS);

    try {
      const res = await fetch(`${API_BASE_URL}/api/anamnesis/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_caso: idCaso, mensaje_estudiante: pregunta }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        const mensajeError = res.status === 504
          ? 'El tutor tardó demasiado en responder. Verifica que Ollama esté corriendo y vuelve a enviar la pregunta.'
          : 'No se pudo conectar con el tutor. Vuelve a enviar la pregunta.';
        onNuevoMensaje((prev) => [...prev, { rol: 'sistema', texto: mensajeError }]);
        return;
      }

      const data = await res.json();
      onNuevoMensaje((prev) => [...prev, { rol: 'tutor', texto: data.respuesta_tutor }]);
    } catch (err) {
      clearTimeout(timeoutId);
      const mensajeError = err.name === 'AbortError'
        ? 'El tutor no respondió a tiempo. Verifica que el servicio esté disponible y vuelve a enviar la pregunta.'
        : 'Sin conexión con el backend. Verifica que el servidor esté corriendo en el puerto 8000.';
      onNuevoMensaje((prev) => [...prev, { rol: 'sistema', texto: mensajeError }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) handleEnviar(e);
  };

  const saludoSugerido = `Buenos días, cuénteme qué le pasa a ${infoCaso?.nombre ?? 'su mascota'}.`;

  return (
    <section className="panel chat" aria-labelledby="titulo-anamnesis">
      <div className="chat-cabecera">
        <div className="chat-persona">
          <Monograma nombre={nombreTutor ?? 'T'} tamano="sm" />
          <div>
            <h3 id="titulo-anamnesis" className="chat-persona-nombre">{nombreTutor ?? 'Tutor del paciente'}</h3>
            <p className="chat-persona-rol">Tutor de {infoCaso?.nombre ?? 'el paciente'}</p>
          </div>
        </div>
        <div className="medidor" aria-label={`${Math.min(preguntasHechas, MIN_PREGUNTAS_ANAMNESIS)} de ${MIN_PREGUNTAS_ANAMNESIS} preguntas mínimas`}>
          <span className="medidor-puntos" aria-hidden="true">
            {Array.from({ length: MIN_PREGUNTAS_ANAMNESIS }, (_, i) => (
              <span key={i} data-lleno={i < preguntasHechas} />
            ))}
          </span>
          <span>{preguntasHechas} {preguntasHechas === 1 ? 'pregunta' : 'preguntas'}</span>
        </div>
      </div>

      <div ref={logRef} className="chat-log" role="log" aria-live="polite" aria-label="Conversación con el tutor">
        {mensajes.length === 0 && (
          <div className="chat-vacio">
            <Icon name="chat" size={32} />
            <p className="chat-vacio-titulo">Empieza la entrevista</p>
            <p>
              Sigue el protocolo de anamnesis. Necesitas al menos {MIN_PREGUNTAS_ANAMNESIS} preguntas
              para avanzar, y cuantos más temas clave cubras, mejor será tu nota.
            </p>
            <div className="sugerencias">
              <button type="button" className="sugerencia" onClick={() => { setInput(saludoSugerido); inputRef.current?.focus(); }}>
                {saludoSugerido}
              </button>
            </div>
          </div>
        )}

        {mensajes.map((mensaje, i) => (
          <BurbujaMensaje key={i} mensaje={mensaje} nombreTutor={nombreTutor} />
        ))}

        {loading && <EstadoEscribiendo nombreTutor={nombreTutor} />}
      </div>

      <form onSubmit={handleEnviar} className="chat-form">
        <label htmlFor="input-pregunta" className="sr-only">Pregunta al tutor</label>
        <textarea
          id="input-pregunta"
          ref={inputRef}
          className="textarea"
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe tu pregunta al tutor…"
          title="Enter para enviar, Shift + Enter para un salto de línea"
          disabled={loading}
        />
        <button
          type="submit"
          className="btn btn-primario"
          disabled={loading || !input.trim()}
          aria-label="Enviar pregunta"
        >
          <Icon name="send" />
          <span className="ocultar-movil">Enviar</span>
        </button>
      </form>
    </section>
  );
}
