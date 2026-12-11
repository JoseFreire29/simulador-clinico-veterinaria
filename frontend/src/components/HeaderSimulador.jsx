// src/components/HeaderSimulador.jsx
//
// Barra superior común a todas las pantallas: marca a la izquierda y, a la
// derecha, las acciones que pase cada pantalla (children) más el botón de tema.
import Icon from './Icon';

export default function HeaderSimulador({ tema, onAlternarTema, children }) {
  const esOscuro = tema === 'oscuro';
  return (
    <header className="topbar">
      <div className="marca">
        <span className="marca-logo"><Icon name="paw" size={20} strokeWidth={1.6} /></span>
        <span>
          <span className="marca-nombre">VETIA</span>
          <span className="marca-sub">Simulador clínico veterinario</span>
        </span>
      </div>

      <div className="topbar-acciones">
        {children}
        <button
          type="button"
          className="btn btn-fantasma btn-icono"
          onClick={onAlternarTema}
          aria-label={esOscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          title={esOscuro ? 'Tema claro' : 'Tema oscuro'}
        >
          <Icon name={esOscuro ? 'sun' : 'moon'} />
        </button>
      </div>
    </header>
  );
}
