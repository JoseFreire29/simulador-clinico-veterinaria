// src/components/ExamenFisico.jsx
import { useState, useEffect } from 'react';
import Icon from './Icon';
import { Aviso, Cargando } from './Comunes';
import { evaluarManiobra, evaluarManiobrasCubiertas, evaluarReporteLibre } from '../utils/evaluacionClinica';
import { DIFICULTAD } from '../constantes';

const ICONO_CONSTANTE = {
  'Temperatura':             'thermometer',
  'Frecuencia Cardíaca':     'heart',
  'Frecuencia Respiratoria': 'wind',
  'Condición Corporal':      'scale',
  'TLLC':                    'droplet',
  'Mucosas':                 'eye',
};

function TarjetaConstante({ param, valor }) {
  return (
    <div className="constante">
      <dt className="constante-cabeza">
        <Icon name={ICONO_CONSTANTE[param] ?? 'activity'} size={16} />
        {param}
      </dt>
      <dd>{valor}</dd>
    </div>
  );
}

// Una tarjeta por cada maniobra que el estudiante fue agregando a su historial.
function TarjetaIntentoManiobra({ texto, hallazgoGeneral, maniobrasEsperadas }) {
  const { esRelevante, concepto } = evaluarManiobra(texto, maniobrasEsperadas);
  // Preferimos el hallazgo específico de este concepto de maniobra; si el caso
  // no lo tiene definido, usamos el texto general como respaldo.
  const textoHallazgo = concepto?.hallazgo ?? hallazgoGeneral;
  return (
    <article className="hallazgo" data-relevante={esRelevante}>
      <div className="hallazgo-cabeza">
        <p className="hallazgo-maniobra">{texto}</p>
        {esRelevante
          ? <span className="chip chip-acento"><Icon name="search" size={13} /> Hallazgo clínico</span>
          : <span className="chip chip-warn">Sin hallazgos relevantes</span>}
      </div>
      <p className="hallazgo-texto">
        {esRelevante ? textoHallazgo : 'Esa maniobra no arroja información relevante para este caso.'}
      </p>
    </article>
  );
}

// NOTA: maniobrasEjecutadas, libreDesc y completado vienen del PADRE (App.jsx) por
// props, no se crean con useState aquí. Esto evita que el progreso se pierda
// cuando el estudiante cambia de pestaña y vuelve.
export default function ExamenFisico({
  info,
  dificultad,
  onResultado,
  completado,
  onCompletar,
  maniobrasEjecutadas,
  setManiobrasEjecutadas,
  libreDesc,
  setLibreDesc,
}) {
  // Solo el texto "en borrador" de la maniobra es estado local.
  const [campoManiobra, setCampoManiobra] = useState('');

  // ---- Cálculo de resultado/puntaje del examen físico, se reporta al padre (App.jsx) ----
  useEffect(() => {
    if (!onResultado) return;

    if (dificultad === DIFICULTAD.ASISTIDO) {
      onResultado({ puntaje: 100, detalle: 'Modo asistido: hallazgos mostrados automáticamente.' });
      return;
    }

    if (dificultad === DIFICULTAD.ESTANDAR) {
      if (maniobrasEjecutadas.length === 0) {
        onResultado({ puntaje: 0, detalle: 'Aún no se ha ejecutado ninguna maniobra semiológica.' });
        return;
      }
      const resultado = evaluarManiobrasCubiertas(maniobrasEjecutadas, info?.maniobras_esperadas);
      onResultado({
        puntaje: resultado.puntaje,
        detalle: `${resultado.maniobrasCubiertas}/${resultado.totalManiobras} maniobras semiológicas clave ejecutadas.`,
      });
      return;
    }

    if (dificultad === DIFICULTAD.CRITICO) {
      const resultado = evaluarReporteLibre(libreDesc, info?.hallazgos_clave_examen);
      onResultado({
        puntaje: resultado.puntaje,
        detalle: `${resultado.hallazgosCubiertos}/${resultado.totalHallazgos} hallazgos clave mencionados en el reporte.`,
      });
    }
  }, [dificultad, maniobrasEjecutadas, libreDesc, info, onResultado]);

  if (!info?.examen_fisiologico) {
    return <div className="panel"><Cargando texto="Cargando constantes fisiológicas…" /></div>;
  }

  const datosFisicos = info.examen_fisiologico;

  const handleAgregarManiobra = (e) => {
    e?.preventDefault();
    if (!campoManiobra.trim()) return;
    setManiobrasEjecutadas((prev) => [...prev, campoManiobra.trim()]);
    setCampoManiobra('');
  };

  const puedeCompletar =
    dificultad === DIFICULTAD.ASISTIDO ||
    (dificultad === DIFICULTAD.ESTANDAR && maniobrasEjecutadas.length > 0) ||
    (dificultad === DIFICULTAD.CRITICO && libreDesc.trim().length > 0);

  const requisito = {
    [DIFICULTAD.ASISTIDO]: 'Revisa las constantes y los hallazgos antes de continuar.',
    [DIFICULTAD.ESTANDAR]: maniobrasEjecutadas.length > 0
      ? 'Puedes ejecutar más maniobras antes de registrar el examen.'
      : 'Ejecuta al menos una maniobra para poder registrar el examen.',
    [DIFICULTAD.CRITICO]: libreDesc.trim()
      ? 'Revisa tu reporte antes de registrarlo.'
      : 'Escribe tu reporte semiológico para poder registrar el examen.',
  }[dificultad];

  return (
    <section className="panel" aria-labelledby="titulo-examen">
      <h2 id="titulo-examen" className="sr-only">Examen físico de {info.nombre}</h2>

      <div className="seccion">
        <h3 className="subtitulo">Constantes vitales</h3>
        <dl className="constantes">
          {Object.entries(datosFisicos.constantes).map(([param, val]) => (
            <TarjetaConstante key={param} param={param} valor={val} />
          ))}
        </dl>
      </div>

      {dificultad === DIFICULTAD.ASISTIDO && (
        <div className="seccion">
          <div className="seccion-cabeza">
            <h3 className="subtitulo">Hallazgos de la exploración</h3>
            <span className="chip chip-acento">Mostrados por el modo asistido</span>
          </div>
          <article className="hallazgo" data-relevante="true">
            <p className="hallazgo-texto">{datosFisicos.hallazgos}</p>
          </article>
        </div>
      )}

      {dificultad === DIFICULTAD.ESTANDAR && (
        <div className="seccion">
          <div className="seccion-cabeza">
            <h3 className="subtitulo">Maniobras semiológicas</h3>
            <span className="tenue" style={{ fontSize: 'var(--t-xs)' }}>
              {maniobrasEjecutadas.length} ejecutada{maniobrasEjecutadas.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="muted" style={{ fontSize: 'var(--t-sm)', marginBottom: 14 }}>
            Escribe la maniobra que realizarías. Si es pertinente para el caso, verás el hallazgo.
          </p>

          {maniobrasEjecutadas.length > 0 && (
            <div className="lista-hallazgos" style={{ marginBottom: 14 }}>
              {maniobrasEjecutadas.map((texto, i) => (
                <TarjetaIntentoManiobra
                  key={`${texto}-${i}`}
                  texto={texto}
                  hallazgoGeneral={datosFisicos.hallazgos}
                  maniobrasEsperadas={info?.maniobras_esperadas}
                />
              ))}
            </div>
          )}

          <form className="fila-entrada" onSubmit={handleAgregarManiobra}>
            <label htmlFor="input-maniobra" className="sr-only">Maniobra semiológica a ejecutar</label>
            <input
              id="input-maniobra"
              className="input"
              type="text"
              value={campoManiobra}
              onChange={(e) => setCampoManiobra(e.target.value)}
              placeholder="Ej.: palpación traqueal, auscultación pulmonar…"
            />
            <button type="submit" className="btn btn-primario" disabled={!campoManiobra.trim()}>
              <Icon name="stethoscope" />
              {maniobrasEjecutadas.length === 0 ? 'Ejecutar maniobra' : 'Ejecutar otra'}
            </button>
          </form>
        </div>
      )}

      {dificultad === DIFICULTAD.CRITICO && (
        <div className="seccion">
          <div className="seccion-cabeza">
            <label htmlFor="textarea-reporte" className="subtitulo">Reporte semiológico</label>
            <span className="tenue" style={{ fontSize: 'var(--t-xs)' }}>{libreDesc.trim().length} caracteres</span>
          </div>
          <textarea
            id="textarea-reporte"
            className="textarea"
            style={{ minHeight: 180 }}
            value={libreDesc}
            onChange={(e) => setLibreDesc(e.target.value)}
            placeholder="Describe los hallazgos de la exploración: inspección, palpación, auscultación y cualquier signo relevante."
          />
        </div>
      )}

      <div className="cierre-fase">
        {completado ? (
          <Aviso tono="ok" titulo="Examen físico registrado">
            Ya puedes continuar a los exámenes complementarios.
          </Aviso>
        ) : (
          <>
            <p className="cierre-fase-texto">{requisito}</p>
            <button type="button" className="btn btn-ok" onClick={onCompletar} disabled={!puedeCompletar}>
              <Icon name="check" />
              Registrar examen físico
            </button>
          </>
        )}
      </div>
    </section>
  );
}
