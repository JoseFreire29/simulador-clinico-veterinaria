// src/App.jsx
import { useState, useEffect } from 'react';
import { API_BASE_URL, MIN_PREGUNTAS_ANAMNESIS, DIFICULTAD, FASES, NOMBRE_DIFICULTAD } from './constantes';
import useTema from './hooks/useTema';
import Icon from './components/Icon';
import { DialogoConfirmacion, Monograma } from './components/Comunes';
import PantallaConfiguracion from './components/PantallaConfiguracion';
import HeaderSimulador from './components/HeaderSimulador';
import NavPestanas from './components/NavPestanas';
import DatosPaciente from './components/DatosPaciente';
import AnamnesisChat from './components/AnamnesisChat';
import ExamenFisico from './components/ExamenFisico';
import ExamenesComplementarios from './components/ExamenesComplementarios';
import PlanTratamiento from './components/PlanTratamiento';
import ReporteCalificacion from './components/ReporteCalificacion';
import ModalAccesoDocente from './components/ModalAccesoDocente';
import PanelProfesor from './components/PanelProfesor';

// Resumen del paciente siempre visible en la barra lateral, para consultar
// peso, edad o motivo sin volver a la pestaña de Presentación.
function FichaResumen({ info }) {
  if (!info) return null;
  return (
    <aside className="panel ficha-mini" aria-label="Resumen del paciente">
      <div className="ficha-mini-cabecera">
        <Monograma nombre={info.nombre} />
        <div>
          <p className="ficha-mini-nombre" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{info.nombre}</p>
          <p className="tenue" style={{ fontSize: 'var(--t-xs)' }}>{info.especie}, {info.raza}</p>
        </div>
      </div>
      <dl>
        <dt>Edad</dt><dd>{info.edad}</dd>
        <dt>Peso</dt><dd>{info.peso}</dd>
        <dt>Sexo</dt><dd>{info.sexo}</dd>
        <dt>Tutor</dt><dd>{info.tutor}</dd>
      </dl>
      <p className="ficha-mini-motivo">“{info.motivo_consulta}”</p>
    </aside>
  );
}

export default function App() {
  const { tema, alternarTema } = useTema();
  const [modoProfesor, setModoProfesor]           = useState(false);
  const [mostrarModalAcceso, setMostrarModalAcceso] = useState(false);
  const [confirmarSalida, setConfirmarSalida]     = useState(false);
  const [presentacionVista, setPresentacionVista] = useState(false);
  const [nombreEstudiante, setNombreEstudiante] = useState('');
  const [iniciado, setIniciado]                   = useState(false);
  const [casoSeleccionado, setCasoSeleccionado]   = useState('bruno-traqueo');
  const [dificultad, setDificultad]               = useState(DIFICULTAD.ASISTIDO);
  const [infoCaso, setInfoCaso]                   = useState(null);
  const [pestana, setPestana]                     = useState('presentacion');
  const [reporteEvaluacion, setReporteEvaluacion] = useState(null);
  const [mensajesAnamnesis, setMensajesAnamnesis] = useState([]);
  const [examenCompletado, setExamenCompletado]   = useState(false);
  const [resultadoAnamnesis, setResultadoAnamnesis] = useState({ puntaje: 0, detalle: '' });
  const [resultadoExamen, setResultadoExamen] = useState({ puntaje: 0, detalle: '' });
  const [maniobrasEjecutadas, setManiobrasEjecutadas] = useState([]);
  const [libreDescExamen, setLibreDescExamen] = useState('');
  const [historialExamenes, setHistorialExamenes] = useState([]);
  const [complementariosCompletado, setComplementariosCompletado] = useState(false);

  const preguntasHechas     = mensajesAnamnesis.filter((m) => m.rol === 'estudiante').length;
  const anamnesisCompletada = preguntasHechas >= MIN_PREGUNTAS_ANAMNESIS;

  const pestanasHabilitadas = [
    'presentacion',
    'anamnesis',
    ...(anamnesisCompletada        ? ['examen']            : []),
    ...(examenCompletado           ? ['complementarios']   : []),
    ...(complementariosCompletado  ? ['diagnostico']       : []),
  ];

  // Fases que ya cumplen su requisito para avanzar (marcadas con ✓ en la ruta).
  const pestanasCompletadas = [
    ...(presentacionVista         ? ['presentacion']    : []),
    ...(anamnesisCompletada       ? ['anamnesis']       : []),
    ...(examenCompletado          ? ['examen']          : []),
    ...(complementariosCompletado ? ['complementarios'] : []),
  ];

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/caso/${casoSeleccionado}`)
      .then((res) => res.json())
      .then((data) => setInfoCaso(data))
      .catch((err) => console.error('Error al cargar el caso:', err));
  }, [casoSeleccionado]);

  // Al cambiar de fase, se vuelve al inicio de la página.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pestana, reporteEvaluacion, iniciado, modoProfesor]);

  // Cambia de fase; salir de Presentación la marca como revisada.
  const irAFase = (id) => {
    if (pestana === 'presentacion' && id !== 'presentacion') setPresentacionVista(true);
    setPestana(id);
  };

  const handleReiniciar = () => {
    setPresentacionVista(false);
    setReporteEvaluacion(null);
    setMensajesAnamnesis([]);
    setExamenCompletado(false);
    setResultadoAnamnesis({ puntaje: 0, detalle: '' });
    setResultadoExamen({ puntaje: 0, detalle: '' });
    setManiobrasEjecutadas([]);
    setLibreDescExamen('');
    setHistorialExamenes([]);
    setComplementariosCompletado(false);
    setIniciado(false);
    setPestana('presentacion');
  };

  // ── Panel docente ───────────────────────────────────────────────────────
  if (modoProfesor) {
    return (
      <>
        <HeaderSimulador tema={tema} onAlternarTema={alternarTema}>
          <button type="button" className="btn btn-secundario" onClick={() => setModoProfesor(false)}>
            <Icon name="arrowLeft" size={16} />
            Volver al simulador
          </button>
        </HeaderSimulador>
        <PanelProfesor />
      </>
    );
  }

  // ── Pantalla inicial ────────────────────────────────────────────────────
  if (!iniciado) {
    return (
      <>
        <HeaderSimulador tema={tema} onAlternarTema={alternarTema}>
          <button type="button" className="btn btn-fantasma" onClick={() => setMostrarModalAcceso(true)} aria-label="Acceso docente">
            <Icon name="teacher" />
            <span className="ocultar-movil">Acceso docente</span>
          </button>
        </HeaderSimulador>
        {mostrarModalAcceso && (
          <ModalAccesoDocente
            onAcceso={() => { setMostrarModalAcceso(false); setModoProfesor(true); }}
            onCancelar={() => setMostrarModalAcceso(false)}
          />
        )}
        <PantallaConfiguracion
          nombreEstudiante={nombreEstudiante}
          setNombreEstudiante={setNombreEstudiante}
          casoSeleccionado={casoSeleccionado}
          setCasoSeleccionado={setCasoSeleccionado}
          dificultad={dificultad}
          setDificultad={setDificultad}
          infoCaso={infoCaso}
          onIniciar={() => setIniciado(true)}
        />
      </>
    );
  }

  // ── Simulación ──────────────────────────────────────────────────────────
  const indiceFase = FASES.findIndex((f) => f.id === pestana);
  const faseActual = FASES[indiceFase];
  const faseAnterior = FASES[indiceFase - 1];
  const faseSiguiente = FASES[indiceFase + 1];
  const faltanPreguntas = MIN_PREGUNTAS_ANAMNESIS - preguntasHechas;

  // Qué falta para avanzar desde la fase actual (null = puede avanzar).
  const requisitoPendiente = {
    presentacion: null,
    anamnesis: anamnesisCompletada ? null
      : `Haz ${faltanPreguntas} ${faltanPreguntas === 1 ? 'pregunta más' : 'preguntas más'} al tutor para continuar.`,
    examen: examenCompletado ? null : 'Registra el examen físico para continuar.',
    complementarios: complementariosCompletado ? null : 'Registra el pedido de exámenes para continuar.',
    diagnostico: null,
  }[pestana];

  const cabecera = (
    <HeaderSimulador tema={tema} onAlternarTema={alternarTema}>
      <span className="chip chip-acento" title="Nivel de dificultad">
        Nivel {NOMBRE_DIFICULTAD[dificultad]}
      </span>
      <span className="topbar-estudiante" title={`Estudiante: ${nombreEstudiante}`}>
        <Icon name="user" size={16} />
        <span>{nombreEstudiante}</span>
      </span>
      {!reporteEvaluacion && (
        <button type="button" className="btn btn-fantasma" onClick={() => setConfirmarSalida(true)} aria-label="Salir del caso">
          <Icon name="logout" size={17} />
          <span className="ocultar-movil">Salir del caso</span>
        </button>
      )}
    </HeaderSimulador>
  );

  if (reporteEvaluacion) {
    return (
      <>
        {cabecera}
        <ReporteCalificacion reporte={reporteEvaluacion} alReiniciar={handleReiniciar} />
      </>
    );
  }

  return (
    <>
      {cabecera}

      <div className="espacio-trabajo">
        <div className="lateral">
          <NavPestanas
            pestanaActiva={pestana}
            onCambiar={irAFase}
            pestanasHabilitadas={pestanasHabilitadas}
            pestanasCompletadas={pestanasCompletadas}
          />
          {pestana !== 'presentacion' && <FichaResumen info={infoCaso} />}
        </div>

        <main className="escenario" id="contenido">
          <header className="escenario-cabecera">
            <div>
              <p className="escenario-paso">Paso {indiceFase + 1} de {FASES.length}</p>
              <h1 className="escenario-titulo">{faseActual.titulo}</h1>
              <p className="escenario-instruccion">{faseActual.instruccion}</p>
            </div>
          </header>

          {pestana === 'presentacion'    && <DatosPaciente info={infoCaso} />}
          {pestana === 'anamnesis'       && (
            <AnamnesisChat
              idCaso={casoSeleccionado}
              mensajes={mensajesAnamnesis}
              onNuevoMensaje={setMensajesAnamnesis}
              nombreTutor={infoCaso?.tutor}
              infoCaso={infoCaso}
              onResultado={setResultadoAnamnesis}
            />
          )}
          {pestana === 'examen'          && (
            <ExamenFisico
              info={infoCaso}
              dificultad={dificultad}
              completado={examenCompletado}
              onCompletar={() => setExamenCompletado(true)}
              onResultado={setResultadoExamen}
              maniobrasEjecutadas={maniobrasEjecutadas}
              setManiobrasEjecutadas={setManiobrasEjecutadas}
              libreDesc={libreDescExamen}
              setLibreDesc={setLibreDescExamen}
            />
          )}
          {pestana === 'complementarios' && (
            <ExamenesComplementarios
              idCaso={casoSeleccionado}
              dificultad={dificultad}
              completado={complementariosCompletado}
              onCompletar={() => setComplementariosCompletado(true)}
              historial={historialExamenes}
              setHistorial={setHistorialExamenes}
            />
          )}
          {pestana === 'diagnostico' && (
            <PlanTratamiento
              idCaso={casoSeleccionado}
              dificultad={dificultad}
              infoCaso={infoCaso}
              alCalificar={setReporteEvaluacion}
              resultadoAnamnesis={resultadoAnamnesis}
              resultadoExamen={resultadoExamen}
              nombreEstudiante={nombreEstudiante}
              historialExamenes={historialExamenes}
            />
          )}

          {faseSiguiente && (
            <div className="barra-avance">
              <p className="barra-avance-estado" data-listo={!requisitoPendiente} aria-live="polite">
                <Icon name={requisitoPendiente ? 'info' : 'check'} size={17} />
                {requisitoPendiente ?? `Listo. Siguiente paso: ${faseSiguiente.corto.toLowerCase()}.`}
              </p>
              <div className="barra-avance-botones">
                {faseAnterior && (
                  <button type="button" className="btn btn-secundario" onClick={() => irAFase(faseAnterior.id)}>
                    <Icon name="arrowLeft" size={16} />
                    <span className="ocultar-movil">Anterior</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primario"
                  disabled={!!requisitoPendiente}
                  onClick={() => irAFase(faseSiguiente.id)}
                >
                  Continuar a {faseSiguiente.corto.toLowerCase()}
                  <Icon name="arrowRight" size={16} />
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {confirmarSalida && (
        <DialogoConfirmacion
          titulo="¿Salir de este caso?"
          descripcion="Perderás el avance de esta consulta y no se registrará ninguna nota. Volverás a la pantalla inicial."
          textoConfirmar="Salir del caso"
          textoCancelar="Seguir en el caso"
          tono="peligro"
          onCancelar={() => setConfirmarSalida(false)}
          onConfirmar={() => { setConfirmarSalida(false); handleReiniciar(); }}
        />
      )}
    </>
  );
}
