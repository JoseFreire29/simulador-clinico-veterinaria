// src/components/ExamenFisico.jsx
import React, { useState, useEffect } from 'react';
import { UI_STYLES } from '../styles';
import { evaluarManiobra, evaluarManiobrasCubiertas, evaluarReporteLibre } from '../utils/evaluacionClinica';
import { DIFICULTAD } from '../constantes';

const ICONO_CONSTANTE = {
  'Temperatura':             '🌡️',
  'Frecuencia Cardíaca':     '❤️',
  'Frecuencia Respiratoria': '🫁',
  'Condición Corporal':      '⚖️',
  'TLLC':                    '💧',
  'Mucosas':                 '👁️',
};

function TarjetaConstante({ param, valor }) {
  const icono = ICONO_CONSTANTE[param] ?? '📊';
  return (
    <div style={{ backgroundColor: '#1f242f', padding: '16px', borderRadius: '10px', border: '1px solid #262c3a', display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontSize: '22px' }}>{icono}</span>
      <dt style={{ fontSize: '11px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{param}</dt>
      <dd style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#f9fafb' }}>{valor}</dd>
    </div>
  );
}

function HallazgoBox({ texto }) {
  return (
    <div style={{ padding: '16px', backgroundColor: '#0c111d', borderLeft: '4px solid #00bfa5', borderRadius: '6px', marginTop: '8px' }}>
      <p style={{ margin: '0 0 6px 0', fontSize: '11px', color: '#00bfa5', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        🔍 Hallazgo Clínico
      </p>
      <p style={{ margin: 0, color: '#e4e7ec', fontSize: '14px', lineHeight: '1.6' }}>{texto}</p>
    </div>
  );
}

function ManiobraSinHallazgos() {
  return (
    <div style={{ padding: '16px', backgroundColor: '#0c111d', borderLeft: '4px solid #f59e0b', borderRadius: '6px', marginTop: '8px' }}>
      <p style={{ margin: '0 0 6px 0', fontSize: '11px', color: '#f59e0b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        🤔 Sin hallazgos relevantes
      </p>
      <p style={{ margin: 0, color: '#e4e7ec', fontSize: '14px', lineHeight: '1.6' }}>
        Esa maniobra no arroja información relevante para este caso.
      </p>
    </div>
  );
}

// Una tarjeta por cada maniobra que el estudiante fue agregando a su historial.
function TarjetaIntentoManiobra({ texto, hallazgoGeneral, maniobrasEsperadas }) {
  const { esRelevante, concepto } = evaluarManiobra(texto, maniobrasEsperadas);
  // Preferimos el hallazgo específico de este concepto de maniobra; si el caso
  // no lo tiene definido, usamos el texto general como respaldo (no debería
  // pasar en los 3 casos ya cargados, pero evita pantallas vacías si a futuro
  // se agrega un caso nuevo sin ese detalle).
  const textoHallazgo = concepto?.hallazgo ?? hallazgoGeneral;
  return (
    <div style={{ marginBottom: '10px' }}>
      <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#667085' }}>
        Maniobra ejecutada: <strong style={{ color: '#cbd5e1' }}>{texto}</strong>
      </p>
      {esRelevante ? <HallazgoBox texto={textoHallazgo} /> : <ManiobraSinHallazgos />}
    </div>
  );
}

// NOTA: maniobrasEjecutadas, libreDesc y completado vienen del PADRE (App.jsx) por
// props, no se crean con useState aquí. Esto evita que el progreso se pierda
// cuando el estudiante cambia de pestaña y vuelve — igual que ya se hace con
// los mensajes de la Anamnesis (mensajesAnamnesis vive en App.jsx).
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
  // Solo el campo de texto "en borrador" (lo que se está escribiendo antes de
  // agregarlo a la lista) es estado local: si se pierde al cambiar de pestaña
  // no importa, porque todavía no era una respuesta enviada.
  const [campoManiobra, setCampoManiobra] = useState('');

  // ---- Cálculo de resultado/puntaje del examen físico, se reporta al padre (App.jsx) ----
  useEffect(() => {
    if (!onResultado) return;

    if (dificultad === DIFICULTAD.ASISTIDO) {
      // Modo Asistido: no hay nada que el estudiante decida, se muestra todo automático.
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

  if (!info?.examen_fisiologico) return (
    <div style={{ textAlign: 'center', padding: '40px', color: '#667085' }}>
      <div style={{ fontSize: '40px', marginBottom: '12px' }}>⏳</div>
      <p>Cargando constantes fisiológicas...</p>
    </div>
  );

  const datosFisicos = info.examen_fisiologico;

  const handleAgregarManiobra = () => {
    if (!campoManiobra.trim()) return;
    setManiobrasEjecutadas((prev) => [...prev, campoManiobra.trim()]);
    setCampoManiobra('');
  };

  const puedeCompletar =
    dificultad === DIFICULTAD.ASISTIDO ||
    (dificultad === DIFICULTAD.ESTANDAR && maniobrasEjecutadas.length > 0) ||
    (dificultad === DIFICULTAD.CRITICO && libreDesc.trim().length > 0);

  return (
    <section aria-labelledby="titulo-examen">
      <h3
        id="titulo-examen"
        style={{ color: '#00bfa5', margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600' }}
      >
        🩺 Examen Físico — {info.nombre}
      </h3>

      {/* Constantes fisiológicas */}
      <div style={{ marginBottom: '24px' }}>
        <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Constantes Vitales
        </p>
        <dl style={UI_STYLES.gridConstantes}>
          {Object.entries(datosFisicos.constantes).map(([param, val]) => (
            <TarjetaConstante key={param} param={param} valor={val} />
          ))}
        </dl>
      </div>

      {/* Nivel Asistido — hallazgos automáticos */}
      {dificultad === DIFICULTAD.ASISTIDO && (
        <div style={{ marginBottom: '20px' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#667085', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            ✅ Modo Asistido — Hallazgos automáticos
          </p>
          <HallazgoBox texto={datosFisicos.hallazgos} />
        </div>
      )}

      {/* Nivel Estándar — el estudiante puede ejecutar varias maniobras */}
      {dificultad === DIFICULTAD.ESTANDAR && (
        <div style={{ marginBottom: '20px' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#f59e0b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            ⚡ Modo Estándar — Ejecuta las maniobras semiológicas que consideres necesarias
          </p>

          {maniobrasEjecutadas.map((texto, i) => (
            <TarjetaIntentoManiobra
              key={`${texto}-${i}`}
              texto={texto}
              hallazgoGeneral={datosFisicos.hallazgos}
              maniobrasEsperadas={info?.maniobras_esperadas}
            />
          ))}

          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <label htmlFor="input-maniobra" style={{ display: 'none' }}>Nueva maniobra semiológica a ejecutar</label>
            <input
              id="input-maniobra"
              type="text"
              value={campoManiobra}
              onChange={(e) => setCampoManiobra(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAgregarManiobra())}
              placeholder="Ej: Palpación traqueal, Auscultación pulmonar..."
              style={{ flex: 1, padding: '12px', borderRadius: '8px', backgroundColor: '#1f242f', color: '#fff', border: '1px solid #262c3a', outline: 'none', fontSize: '14px' }}
            />
            <button
              onClick={handleAgregarManiobra}
              disabled={!campoManiobra.trim()}
              style={{ backgroundColor: campoManiobra.trim() ? '#00bfa5' : '#1f242f', color: campoManiobra.trim() ? '#0c111d' : '#667085', border: 'none', padding: '0 20px', borderRadius: '8px', cursor: campoManiobra.trim() ? 'pointer' : 'not-allowed', fontWeight: '700', fontSize: '14px' }}
            >
              {maniobrasEjecutadas.length === 0 ? 'Ejecutar 🔬' : 'Ejecutar otra 🔬'}
            </button>
          </div>
        </div>
      )}

      {/* Nivel Crítico — reporte libre */}
      {dificultad === DIFICULTAD.CRITICO && (
        <div style={{ marginBottom: '20px' }}>
          <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#f43f5e', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            🔴 Modo Crítico — Redacta tu reporte semiológico
          </p>
          <label htmlFor="textarea-reporte" style={{ display: 'none' }}>Reporte semiológico</label>
          <textarea
            id="textarea-reporte"
            value={libreDesc}
            onChange={(e) => setLibreDesc(e.target.value)}
            placeholder="Describe detalladamente los hallazgos patológicos. Incluye constantes, auscultación, palpación y cualquier hallazgo relevante..."
            style={{ width: '100%', height: '140px', padding: '14px', borderRadius: '8px', backgroundColor: '#1f242f', color: '#fff', border: '1px solid #262c3a', outline: 'none', resize: 'none', boxSizing: 'border-box', fontSize: '14px', lineHeight: '1.6' }}
          />
          <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#667085' }}>
            {libreDesc.trim().length} caracteres escritos
          </p>
        </div>
      )}

      {/* Botón completar */}
      {!completado ? (
        <button
          onClick={onCompletar}
          disabled={!puedeCompletar}
          style={{ marginTop: '8px', backgroundColor: puedeCompletar ? '#10b981' : '#1f242f', color: puedeCompletar ? '#fff' : '#667085', border: puedeCompletar ? 'none' : '1px solid #262c3a', padding: '12px 24px', borderRadius: '8px', fontWeight: '700', cursor: puedeCompletar ? 'pointer' : 'not-allowed', fontSize: '14px', transition: 'all 0.15s ease' }}
        >
          ✅ Marcar Examen como Completado
        </button>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px', padding: '12px 16px', backgroundColor: '#0c111d', borderRadius: '8px', border: '1px solid #10b981' }}>
          <span style={{ fontSize: '20px' }}>✅</span>
          <p style={{ margin: 0, color: '#10b981', fontWeight: '600', fontSize: '14px' }}>
            Examen físico registrado — Complementarios y Diagnóstico desbloqueados
          </p>
        </div>
      )}
    </section>
  );
}