// src/components/DatosPaciente.jsx
import Icon from './Icon';
import { Cargando, Monograma } from './Comunes';

function FichaField({ label, valor, ancho }) {
  return (
    <div className={`ficha-campo ${ancho ? 'ficha-campo-ancho' : ''}`}>
      <dt>{label}</dt>
      <dd>{valor ?? '—'}</dd>
    </div>
  );
}

function LineaTiempo({ eventos }) {
  if (!eventos?.length) return null;
  return (
    <section className="panel" aria-labelledby="titulo-evolucion">
      <h3 id="titulo-evolucion" className="subtitulo">Evolución de los signos</h3>
      <ol className="linea-tiempo">
        {eventos.map((ev, i) => (
          <li key={i}>
            <p className="linea-tiempo-dia">{ev.dias}</p>
            <p className="linea-tiempo-texto">{ev.manifestacion}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function DatosPaciente({ info }) {
  if (!info) return <div className="panel"><Cargando texto="Cargando expediente del paciente…" /></div>;

  // Las líneas vienen como "- texto" con sangría: primero se recorta el
  // espacio y después el guion, para que no quede el "-" visible.
  const historia = info.historia_clinica
    ? info.historia_clinica.split('\n').map((l) => l.trim().replace(/^-\s*/, '')).filter(Boolean)
    : [];

  return (
    <div className="columna">
      <section className="panel" aria-labelledby="titulo-presentacion">
        <div className="paciente-hero">
          <Monograma nombre={info.nombre} tamano="lg" />
          <div>
            <h2 id="titulo-presentacion" className="paciente-nombre">{info.nombre}</h2>
            <div className="paciente-sub">
              <span className="chip chip-acento">{info.especie}</span>
              <span className="chip"><Icon name="user" size={13} /> Tutor: {info.tutor}</span>
            </div>
          </div>
        </div>

        <div className="grid-dos">
          <div className="columna">
            <div className="motivo-consulta">
              <p className="motivo-consulta-titulo"><Icon name="alert" size={16} /> Motivo de consulta</p>
              <blockquote>“{info.motivo_consulta}”</blockquote>
            </div>
            <div>
              <h3 className="subtitulo">Ficha del paciente</h3>
              <dl className="ficha">
                <FichaField label="Edad" valor={info.edad} />
                <FichaField label="Peso" valor={info.peso} />
                <FichaField label="Sexo" valor={info.sexo} />
                <FichaField label="Estado reproductivo" valor={info.estado_reproductivo} />
                <FichaField label="Raza" valor={info.raza} ancho />
              </dl>
            </div>
          </div>

          <div>
            <h3 className="subtitulo">Historia clínica</h3>
            <ul className="historia">
              {historia.map((linea, i) => <li key={i}>{linea}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <LineaTiempo eventos={info.evolucion_cronologica} />
    </div>
  );
}
