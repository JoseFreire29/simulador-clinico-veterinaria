// src/components/PantallaConfiguracion.jsx
import { useState } from 'react';
import Icon from './Icon';
import { Monograma } from './Comunes';
import { CASOS_DISPONIBLES, NIVELES_DIFICULTAD, FASES } from '../constantes';

const RESUMEN_FASE = {
  presentacion: 'Ficha, motivo de consulta e historia',
  anamnesis: 'Conversas con el tutor del paciente',
  examen: 'Constantes y maniobras semiológicas',
  complementarios: 'Laboratorio e imagenología',
  diagnostico: 'Diagnóstico, fármacos y calificación',
};

export default function PantallaConfiguracion({
  nombreEstudiante,
  setNombreEstudiante,
  casoSeleccionado,
  setCasoSeleccionado,
  dificultad,
  setDificultad,
  infoCaso,
  onIniciar,
}) {
  const [intentoEnviar, setIntentoEnviar] = useState(false);
  const nombreValido = nombreEstudiante.trim().length > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setIntentoEnviar(true);
    if (nombreValido) onIniciar();
  };

  return (
    <div className="inicio">
      <section className="inicio-intro" aria-labelledby="titulo-inicio">
        <h1 id="titulo-inicio" className="inicio-titulo">Atiende la consulta de principio a fin.</h1>
        <p className="inicio-bajada">
          Entrevista al tutor, explora al paciente, pide exámenes y llega a un diagnóstico.
          Al terminar recibes tu calificación con retroalimentación por criterio.
        </p>

        <ol className="recorrido" aria-label="Fases de la consulta">
          {FASES.map((fase) => (
            <li key={fase.id}>
              <span className="recorrido-icono"><Icon name={fase.icono} size={17} /></span>
              <span>
                <span className="recorrido-nombre">{fase.corto}</span>
                <span className="recorrido-texto">{RESUMEN_FASE[fase.id]}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <form className="panel formulario-inicio" onSubmit={handleSubmit} noValidate>
        <div className="bloque-form">
          <label htmlFor="input-nombre-estudiante" className="etiqueta">
            <span className="bloque-numero">1</span>Tu nombre completo
          </label>
          <input
            id="input-nombre-estudiante"
            className="input"
            type="text"
            value={nombreEstudiante}
            onChange={(e) => setNombreEstudiante(e.target.value)}
            placeholder="Ej.: Juan Pérez"
            autoComplete="name"
            aria-invalid={intentoEnviar && !nombreValido}
            aria-describedby="ayuda-nombre"
          />
          {intentoEnviar && !nombreValido ? (
            <p id="ayuda-nombre" className="error-campo">Escribe tu nombre: aparecerá en tu reporte y en el panel docente.</p>
          ) : (
            <p id="ayuda-nombre" className="ayuda-campo">Aparecerá en tu reporte y en el panel docente.</p>
          )}
        </div>

        <fieldset className="bloque-form">
          <legend className="etiqueta"><span className="bloque-numero">2</span>Elige al paciente</legend>
          <div className="opciones opciones-casos">
            {CASOS_DISPONIBLES.map((caso) => (
              <label key={caso.value} className="opcion">
                <input
                  type="radio"
                  name="caso"
                  value={caso.value}
                  checked={casoSeleccionado === caso.value}
                  onChange={(e) => setCasoSeleccionado(e.target.value)}
                />
                <span className="opcion-check"><Icon name="check" size={12} strokeWidth={3} /></span>
                <Monograma nombre={caso.nombre} />
                <span>
                  <span className="opcion-nombre">{caso.nombre}</span>
                  <span className="opcion-meta">{caso.especie}, {caso.area.toLowerCase()}</span>
                </span>
              </label>
            ))}
          </div>
          {infoCaso?.motivo_consulta && (
            <div className="motivo-previo" aria-live="polite">
              <Icon name="chat" size={16} />
              <p><strong>El tutor dice:</strong> “{infoCaso.motivo_consulta}”</p>
            </div>
          )}
        </fieldset>

        <fieldset className="bloque-form">
          <legend className="etiqueta"><span className="bloque-numero">3</span>Elige el nivel de ayuda</legend>
          <div className="opciones opciones-niveles">
            {NIVELES_DIFICULTAD.map((nivel) => (
              <label key={nivel.id} className="opcion">
                <input
                  type="radio"
                  name="dificultad"
                  value={nivel.id}
                  checked={dificultad === nivel.id}
                  onChange={(e) => setDificultad(e.target.value)}
                />
                <span className="opcion-check"><Icon name="check" size={12} strokeWidth={3} /></span>
                <span>
                  <span className="opcion-nombre">{nivel.titulo}</span>
                  <span className="opcion-meta">{nivel.nivel}</span>
                </span>
                <ul className="lista-ayudas">
                  {nivel.ayudas.map((ayuda) => (
                    <li key={ayuda.texto} data-incluida={ayuda.incluida}>
                      <Icon name={ayuda.incluida ? 'check' : 'x'} size={14} strokeWidth={2.4} />
                      <span>
                        <span className="sr-only">{ayuda.incluida ? 'Incluye: ' : 'Sin ayuda: '}</span>
                        {ayuda.texto}
                      </span>
                    </li>
                  ))}
                </ul>
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" className="btn btn-primario btn-lg btn-bloque">
          Comenzar consulta
          <Icon name="arrowRight" />
        </button>
      </form>
    </div>
  );
}
