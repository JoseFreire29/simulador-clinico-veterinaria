// src/components/ExamenesComplementarios.jsx
import { useState, useEffect, useMemo } from 'react';
import Icon from './Icon';
import { Aviso, Cargando } from './Comunes';
import { API_BASE_URL, DIFICULTAD } from '../constantes';

// Una tarjeta = un examen del catálogo, como una casilla de la hoja de pedido.
// Toda la fila es el área clicable; se anuncia como checkbox a lectores de pantalla.
function ItemExamen({ item, dificultad, resultadoHistorial, onSolicitar, cargando }) {
  const [expandido, setExpandido] = useState(false);
  const solicitado = !!resultadoHistorial;
  const disabled = solicitado || cargando;

  let estado = 'libre';
  if (solicitado) {
    estado = dificultad === DIFICULTAD.ASISTIDO
      ? (resultadoHistorial.es_relevante ? 'correcto' : 'incorrecto')
      : 'pedido';
  }

  return (
    <div className="examen" data-estado={estado}>
      <button
        type="button"
        role="checkbox"
        aria-checked={solicitado}
        className="examen-boton"
        onClick={() => !disabled && onSolicitar(item.id)}
        disabled={disabled}
      >
        <span className="examen-casilla" aria-hidden="true">
          <Icon name={estado === 'incorrecto' ? 'x' : 'check'} size={13} strokeWidth={3} />
        </span>
        <span className="examen-nombre">{item.nombre}</span>
        {estado === 'correcto' && <span className="chip chip-ok">Pertinente</span>}
        {estado === 'incorrecto' && <span className="chip chip-bad">No indicado</span>}
        {estado === 'pedido' && <span className="chip">Pedido</span>}
      </button>

      {solicitado && resultadoHistorial.resultado && (
        <div className="examen-detalle">
          <button
            type="button"
            className="examen-toggle"
            aria-expanded={expandido}
            onClick={() => setExpandido((v) => !v)}
          >
            {expandido ? 'Ocultar resultado' : 'Ver resultado'}
            <Icon name="chevronDown" size={14} />
          </button>
          {expandido && (
            <div className="examen-resultado">
              <p>{resultadoHistorial.resultado}</p>
              {resultadoHistorial.interpretacion && (
                <p style={{ marginTop: 6 }}><strong>Interpretación:</strong> {resultadoHistorial.interpretacion}</p>
              )}
            </div>
          )}
        </div>
      )}

      {estado === 'incorrecto' && (
        <div className="examen-detalle">
          <p className="examen-nota">Innecesario para este caso: no se obtuvo resultado.</p>
        </div>
      )}
    </div>
  );
}

export default function ExamenesComplementarios({
  idCaso,
  dificultad,
  completado,
  onCompletar,
  historial,
  setHistorial,
}) {
  const [catalogo, setCatalogo] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/examenes`)
      .then((res) => res.json())
      .then(setCatalogo)
      .catch(() => setError('No se pudo cargar el catálogo de exámenes. Verifica que el backend esté corriendo.'));
  }, []);

  const categorias = useMemo(() => {
    if (!catalogo) return {};
    const termino = busqueda.trim().toLowerCase();
    const agrupado = {};
    Object.entries(catalogo).forEach(([id, datos]) => {
      if (termino && !datos.nombre.toLowerCase().includes(termino) && !datos.categoria.toLowerCase().includes(termino)) return;
      if (!agrupado[datos.categoria]) agrupado[datos.categoria] = [];
      agrupado[datos.categoria].push({ id, ...datos });
    });
    return agrupado;
  }, [catalogo, busqueda]);

  const historialPorId = useMemo(() => {
    const mapa = {};
    historial.forEach((h) => { mapa[h.examen_id] = h; });
    return mapa;
  }, [historial]);

  const hayExamenIncorrecto =
    dificultad === DIFICULTAD.ASISTIDO && historial.some((h) => h.es_relevante === false);

  const handleSolicitar = async (examenId) => {
    if (historialPorId[examenId] || cargando) return;
    setCargando(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/caso/${idCaso}/examen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_caso: idCaso, examen_id: examenId, dificultad }),
      });
      if (!res.ok) throw new Error('Error al solicitar el examen');
      const datos = await res.json();
      setHistorial((prev) => [...prev, datos]);
    } catch {
      setError('No se pudo pedir el examen. Verifica que el backend esté corriendo e inténtalo de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  const puedeCompletar = historial.length > 0 && !hayExamenIncorrecto;

  if (!catalogo) {
    return (
      <div className="panel">
        {error ? <Aviso tono="bad" titulo="Catálogo no disponible" role="alert">{error}</Aviso>
          : <Cargando texto="Cargando catálogo de exámenes…" />}
      </div>
    );
  }

  const entradas = Object.entries(categorias);

  return (
    <section className="panel" aria-labelledby="titulo-complementarios">
      <h2 id="titulo-complementarios" className="sr-only">Exámenes complementarios</h2>

      <div className="examenes-barra">
        <div className="buscador">
          <Icon name="search" size={16} />
          <label htmlFor="buscar-examen" className="sr-only">Buscar examen</label>
          <input
            id="buscar-examen"
            className="input"
            type="search"
            placeholder="Buscar examen o categoría"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <span className="chip chip-acento">{historial.length} pedido{historial.length === 1 ? '' : 's'}</span>
        <span className="tenue" style={{ fontSize: 'var(--t-xs)' }}>Este criterio vale 15% de la nota final.</span>
      </div>

      {error && <div style={{ marginBottom: 16 }}><Aviso tono="bad" role="alert">{error}</Aviso></div>}

      {hayExamenIncorrecto && (
        <div style={{ marginBottom: 20 }}>
          <Aviso
            tono="bad"
            titulo="Pediste un examen que este caso no necesita"
            role="alert"
            accion={(
              <button type="button" className="btn btn-secundario btn-sm" onClick={() => setHistorial([])}>
                <Icon name="refresh" size={15} />
                Vaciar pedido y empezar de nuevo
              </button>
            )}
          >
            Revisa tu criterio clínico. Para continuar al diagnóstico, vacía el pedido y elige de nuevo.
          </Aviso>
        </div>
      )}

      {entradas.length === 0 && (
        <p className="tenue" style={{ padding: '24px 0', textAlign: 'center' }}>
          Ningún examen coincide con “{busqueda}”.
        </p>
      )}

      {entradas.map(([nombreCategoria, items]) => (
        <div key={nombreCategoria} className="categoria-examenes">
          <h3 className="categoria-titulo">
            {nombreCategoria}
            <span className="categoria-conteo">{items.length}</span>
          </h3>
          <div className="grid-examenes">
            {items.map((item) => (
              <ItemExamen
                key={item.id}
                item={item}
                dificultad={dificultad}
                resultadoHistorial={historialPorId[item.id]}
                onSolicitar={handleSolicitar}
                cargando={cargando}
              />
            ))}
          </div>
        </div>
      ))}

      <div className="cierre-fase" style={{ marginTop: 24 }}>
        {completado ? (
          <Aviso tono="ok" titulo="Pedido de exámenes registrado">
            Ya puedes continuar al diagnóstico.
          </Aviso>
        ) : (
          <>
            <p className="cierre-fase-texto">
              {historial.length === 0
                ? 'Pide al menos un examen para poder registrar el pedido.'
                : hayExamenIncorrecto
                  ? 'Corrige el pedido antes de registrarlo.'
                  : 'Cuando tengas los exámenes que necesitas, registra el pedido.'}
            </p>
            <button type="button" className="btn btn-ok" onClick={onCompletar} disabled={!puedeCompletar}>
              <Icon name="check" />
              Registrar pedido de exámenes
            </button>
          </>
        )}
      </div>
    </section>
  );
}
