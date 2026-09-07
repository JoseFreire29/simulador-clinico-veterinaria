// src/App.jsx
import React, { useState, useEffect } from 'react';
import { UI_STYLES } from './styles';
import { API_BASE_URL, MIN_PREGUNTAS_ANAMNESIS, DIFICULTAD } from './constantes';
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

export default function App() {
  const [modoProfesor, setModoProfesor]           = useState(false);
  const [mostrarModalAcceso, setMostrarModalAcceso] = useState(false);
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

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/caso/${casoSeleccionado}`)
      .then((res) => res.json())
      .then((data) => setInfoCaso(data))
      .catch((err) => console.error('Error al cargar el caso:', err));
  }, [casoSeleccionado]);

  const handleReiniciar = () => {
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

  const botonModoProfesor = (
    <button
      onClick={() => setMostrarModalAcceso(true)}
      style={{ position: 'fixed', top: '16px', right: '16px', zIndex: 100, backgroundColor: '#1f242f', color: '#cbd5e1', border: '1px solid #262c3a', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
    >
      👨‍🏫 Modo Profesor
    </button>
  );

  if (modoProfesor) {
    return <PanelProfesor onVolver={() => setModoProfesor(false)} />;
  }

  if (!iniciado) {
    return (
      <>
        {botonModoProfesor}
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

  return (
    <div style={UI_STYLES.container}>
      <HeaderSimulador nombreEstudiante={nombreEstudiante} infoCaso={infoCaso} dificultad={dificultad} />

      {reporteEvaluacion ? (
        <ReporteCalificacion reporte={reporteEvaluacion} alReiniciar={handleReiniciar} />
      ) : (
        <main>
          <NavPestanas
            pestanaActiva={pestana}
            onCambiar={setPestana}
            pestanasHabilitadas={pestanasHabilitadas}
          />

          {!anamnesisCompletada && (
            <p style={{ fontSize: '12px', color: '#667085', margin: '0 0 16px 0' }}>
              🗣️ Realiza al menos {MIN_PREGUNTAS_ANAMNESIS} preguntas en la anamnesis para continuar
              ({preguntasHechas}/{MIN_PREGUNTAS_ANAMNESIS})
            </p>
          )}
          {anamnesisCompletada && !examenCompletado && (
            <p style={{ fontSize: '12px', color: '#667085', margin: '0 0 16px 0' }}>
              🩺 Completa el Examen Físico para desbloquear Complementarios
            </p>
          )}
          {examenCompletado && !complementariosCompletado && (
            <p style={{ fontSize: '12px', color: '#667085', margin: '0 0 16px 0' }}>
              🔬 Completa los Exámenes Complementarios para desbloquear Diagnóstico
            </p>
          )}

          <div style={UI_STYLES.cardContainer}>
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
          </div>
        </main>
      )}
    </div>
  );
}