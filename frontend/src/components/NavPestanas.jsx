// src/components/NavPestanas.jsx
//
// "Ruta clínica": las 5 fases de la consulta como pasos numerados. Cada paso
// muestra si está hecho, en curso o bloqueado, y por qué se bloquea.
import { useEffect, useRef } from 'react';
import Icon from './Icon';
import { FASES } from '../constantes';

export default function NavPestanas({ pestanaActiva, onCambiar, pestanasHabilitadas, pestanasCompletadas = [] }) {
  const listaRef = useRef(null);

  // En móvil la ruta es una fila con desplazamiento horizontal: se centra
  // el paso activo para que siempre quede a la vista.
  useEffect(() => {
    const lista = listaRef.current;
    const activo = lista?.querySelector('[aria-current="step"]');
    if (lista && activo && lista.scrollWidth > lista.clientWidth) {
      lista.scrollTo({ left: activo.offsetLeft - lista.clientWidth / 2 + activo.offsetWidth / 2, behavior: 'smooth' });
    }
  }, [pestanaActiva]);

  return (
    <nav aria-label="Fases de la consulta">
      <p className="ruta-titulo">Ruta clínica</p>
      <ol className="ruta" ref={listaRef}>
        {FASES.map(({ id, corto }, i) => {
          const habilitada = pestanasHabilitadas.includes(id);
          const hecha = pestanasCompletadas.includes(id);
          const activa = pestanaActiva === id;
          const estado = hecha ? 'hecho' : activa ? 'actual' : habilitada ? 'disponible' : 'bloqueado';
          const textoEstado = {
            hecho: 'Completado',
            actual: 'En curso',
            disponible: 'Disponible',
            bloqueado: 'Completa el paso anterior',
          }[estado];

          return (
            <li key={id} className="ruta-item" data-estado={estado}>
              <button
                type="button"
                className="ruta-paso"
                onClick={() => habilitada && onCambiar(id)}
                aria-current={activa ? 'step' : undefined}
                aria-disabled={!habilitada}
                title={!habilitada ? 'Completa el paso anterior para desbloquear' : undefined}
              >
                <span className="ruta-marca">
                  {hecha ? <Icon name="check" size={16} strokeWidth={2.6} />
                    : !habilitada ? <Icon name="lock" size={14} /> : i + 1}
                </span>
                <span className="ruta-texto">
                  <span className="ruta-nombre">{corto}</span>
                  <span className="ruta-estado">{textoEstado}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
