// src/components/Comunes.jsx
//
// Piezas de interfaz reutilizadas en varias pantallas: estados de carga,
// avisos y el diálogo de confirmación.
import { useEffect, useRef } from 'react';
import Icon from './Icon';

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="estado-carga" role="status">
      <span className="spinner" aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

const ICONO_TONO = { info: 'info', ok: 'check', warn: 'alert', bad: 'alert' };

// tono: 'info' | 'ok' | 'warn' | 'bad'
export function Aviso({ tono = 'info', titulo, children, accion, role }) {
  return (
    <div className={`aviso aviso-${tono}`} role={role}>
      <Icon name={ICONO_TONO[tono]} size={18} className="aviso-icono" />
      <div className="aviso-cuerpo">
        {titulo && <p className="aviso-titulo">{titulo}</p>}
        {children && <div className="aviso-texto">{children}</div>}
        {accion && <div className="aviso-accion">{accion}</div>}
      </div>
    </div>
  );
}

// Inicial del nombre en un círculo: reemplaza los emojis de especie.
export function Monograma({ nombre, tamano = 'md' }) {
  return (
    <span className={`monograma monograma-${tamano}`} aria-hidden="true">
      {(nombre ?? '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}

// Diálogo modal accesible: Escape cancela, el foco entra al abrir y vuelve
// al elemento anterior al cerrar.
export function Dialogo({ titulo, descripcion, children, onCerrar, ancho = 420 }) {
  const ref = useRef(null);

  useEffect(() => {
    const anterior = document.activeElement;
    const primerCampo = ref.current?.querySelector('input, textarea, button');
    primerCampo?.focus();
    const alPresionar = (e) => { if (e.key === 'Escape') onCerrar?.(); };
    document.addEventListener('keydown', alPresionar);
    return () => {
      document.removeEventListener('keydown', alPresionar);
      anterior?.focus?.();
    };
  }, [onCerrar]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onCerrar?.()}>
      <div
        ref={ref}
        className="dialogo"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialogo-titulo"
        style={{ maxWidth: ancho }}
      >
        <h2 id="dialogo-titulo" className="dialogo-titulo">{titulo}</h2>
        {descripcion && <p className="dialogo-texto">{descripcion}</p>}
        {children}
      </div>
    </div>
  );
}

export function DialogoConfirmacion({
  titulo, descripcion, textoConfirmar, textoCancelar = 'Cancelar', tono = 'primario', onConfirmar, onCancelar,
}) {
  return (
    <Dialogo titulo={titulo} descripcion={descripcion} onCerrar={onCancelar}>
      <div className="dialogo-acciones">
        <button type="button" className="btn btn-secundario" onClick={onCancelar}>{textoCancelar}</button>
        <button type="button" className={`btn btn-${tono}`} onClick={onConfirmar}>{textoConfirmar}</button>
      </div>
    </Dialogo>
  );
}
