// src/components/ModalAccesoDocente.jsx
import { useState } from 'react';
import { Dialogo } from './Comunes';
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
    <Dialogo
      titulo="Acceso docente"
      descripcion="Ingresa la clave que entrega la facultad para ver el panel con los resultados de los estudiantes."
      onCerrar={onCancelar}
      ancho={400}
    >
      <form onSubmit={handleSubmit} className="columna" style={{ gap: 16 }}>
        <div className="campo">
          <label htmlFor="input-clave-docente" className="etiqueta">Clave de acceso</label>
          <input
            id="input-clave-docente"
            className="input"
            type="password"
            value={clave}
            onChange={(e) => { setClave(e.target.value); setError(false); }}
            aria-invalid={error}
            aria-describedby={error ? 'error-clave' : undefined}
          />
          {error && <p id="error-clave" role="alert" className="error-campo">Clave incorrecta. Revísala e inténtalo de nuevo.</p>}
        </div>
        <div className="dialogo-acciones">
          <button type="button" className="btn btn-secundario" onClick={onCancelar}>Cancelar</button>
          <button type="submit" className="btn btn-primario" disabled={!clave}>Entrar al panel</button>
        </div>
      </form>
    </Dialogo>
  );
}
