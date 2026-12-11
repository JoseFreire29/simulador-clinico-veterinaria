// src/components/ReporteCalificacion.jsx
import { useEffect, useState } from 'react';
import Icon from './Icon';
import { Aviso } from './Comunes';

const NOTA_APROBACION = 50;

// Tono según el porcentaje obtenido del peso del criterio.
function tonoDe(porcentaje) {
  if (porcentaje >= 70) return 'ok';
  if (porcentaje >= 40) return 'warn';
  return 'bad';
}

function AnilloPuntaje({ valor, tono }) {
  const radio = 72;
  const circunferencia = 2 * Math.PI * radio;
  // Arranca vacío y se llena al montar: el único momento animado del reporte.
  const [mostrado, setMostrado] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMostrado(valor));
    return () => cancelAnimationFrame(id);
  }, [valor]);

  return (
    <div className="anillo" role="img" aria-label={`Puntaje: ${valor} de 100`}>
      <svg width="168" height="168" viewBox="0 0 168 168">
        <circle className="anillo-fondo" cx="84" cy="84" r={radio} fill="none" strokeWidth="12" />
        <circle
          className="anillo-valor"
          cx="84" cy="84" r={radio} fill="none" strokeWidth="12" strokeLinecap="round"
          style={{ stroke: `var(--${tono})` }}
          strokeDasharray={circunferencia}
          strokeDashoffset={circunferencia * (1 - mostrado / 100)}
        />
      </svg>
      <div className="anillo-centro" aria-hidden="true">
        <span className={`anillo-numero tono-${tono}`}>{valor}</span>
        <span className="anillo-total">de 100</span>
      </div>
    </div>
  );
}

function FilaCriterio({ criterio }) {
  const pesoMaximo = parseFloat(criterio.peso) || 100;
  const porcentaje = Math.max(0, Math.min(100, Math.round((criterio.nota / pesoMaximo) * 100)));
  const tono = tonoDe(porcentaje);
  const [ancho, setAncho] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setAncho(porcentaje));
    return () => cancelAnimationFrame(id);
  }, [porcentaje]);

  return (
    <li className="criterio">
      <div>
        <p className="criterio-nombre">{criterio.nombre}</p>
        {criterio.detalle && <p className="criterio-detalle">{criterio.detalle}</p>}
      </div>
      <div className="medidor-barra" aria-hidden="true">
        <span className={`fondo-${tono}`} style={{ width: `${ancho}%` }} />
      </div>
      <p className="criterio-nota">
        <span className={`tono-${tono}`}>{criterio.nota}</span>
        <small> / {pesoMaximo}</small>
      </p>
    </li>
  );
}

function RetroalimentacionExamenes({ reporte }) {
  const requeridos    = reporte.examenesRequeridos || [];
  const innecesarios  = reporte.examenesInnecesariosPedidos || [];
  const faltantes     = reporte.examenesFaltantes || [];

  if (requeridos.length === 0) return null;

  return (
    <section className="panel" aria-labelledby="titulo-retro-examenes">
      <h2 id="titulo-retro-examenes" className="subtitulo">Retroalimentación de exámenes complementarios</h2>
      <div className="columna" style={{ gap: 12 }}>
        {faltantes.length > 0 && (
          <Aviso tono="bad" titulo="Exámenes necesarios que no pediste">
            <ul className="retro-lista">
              {faltantes.map((nombre) => (
                <li key={nombre}><strong>{nombre}</strong>: era clave para llegar al diagnóstico.</li>
              ))}
            </ul>
          </Aviso>
        )}
        {innecesarios.length > 0 && (
          <Aviso tono="warn" titulo="Exámenes que no aportaban a este cuadro">
            <ul className="retro-lista">
              {innecesarios.map((h, i) => (
                <li key={`${h.examen_id}-${i}`}>
                  <strong>{h.nombre}</strong>: no evalúa el sistema comprometido; en la práctica implica costo y tiempo innecesarios.
                </li>
              ))}
            </ul>
          </Aviso>
        )}
        {faltantes.length === 0 && innecesarios.length === 0 && (
          <Aviso tono="ok" titulo="Pedido exacto">
            Pediste justo los exámenes que este caso necesitaba, ni de más ni de menos.
          </Aviso>
        )}
      </div>
    </section>
  );
}

export default function ReporteCalificacion({ reporte, alReiniciar }) {
  const scoreTotal = reporte.criterios.reduce((acc, c) => acc + c.nota, 0);
  const aprobado   = scoreTotal >= NOTA_APROBACION;
  const tono       = scoreTotal >= 70 ? 'ok' : aprobado ? 'warn' : 'bad';

  return (
    <div className="reporte">
      <section className="panel reporte-cabecera" aria-labelledby="titulo-reporte">
        <AnilloPuntaje valor={scoreTotal} tono={tono} />
        <div>
          <h1 id="titulo-reporte" className="reporte-veredicto">
            {aprobado ? 'Caso aprobado' : 'Caso no aprobado'}
          </h1>
          <p className="reporte-resumen">
            {aprobado
              ? 'Seguiste el protocolo clínico y llegaste a una conclusión sólida. Revisa los criterios con menor puntaje para seguir mejorando.'
              : `Necesitas ${NOTA_APROBACION} puntos para aprobar. Revisa los criterios en rojo y repite el caso siguiendo el protocolo: anamnesis, examen físico, complementarios y diagnóstico.`}
          </p>
          <div className="reporte-diagnostico">
            <span className="tenue" style={{ fontSize: 'var(--t-sm)' }}>Diagnóstico esperado</span>
            <span className="reporte-diagnostico-valor">{reporte.diagnosticoCorrecto || '—'}</span>
            {reporte.diagnosticoEstudiante && (
              <span className="muted" style={{ fontSize: 'var(--t-sm)' }}>Tu diagnóstico: {reporte.diagnosticoEstudiante}</span>
            )}
          </div>
        </div>
      </section>

      <section className="panel" aria-labelledby="titulo-rubrica">
        <h2 id="titulo-rubrica" className="subtitulo">Rúbrica de evaluación</h2>
        <ul className="criterios">
          {reporte.criterios.map((c, i) => <FilaCriterio key={i} criterio={c} />)}
        </ul>
      </section>

      <RetroalimentacionExamenes reporte={reporte} />

      <div className="reporte-acciones">
        <button type="button" className="btn btn-primario btn-lg" onClick={alReiniciar}>
          <Icon name="refresh" />
          Atender otro caso
        </button>
      </div>
    </div>
  );
}
