// src/components/PlanFarmacologico.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { UI_STYLES } from '../styles';
import { DIFICULTAD, API_BASE_URL } from '../constantes';

const NOMBRES_CATEGORIA = {
  analgesico: 'Analgésico', antiemetico: 'Antiemético', antibiotico: 'Antibiótico',
  antiparasitario: 'Antiparasitario', gastroproteccion: 'Gastroprotección',
  hepatico: 'Hepático/Digestivo', fluidoterapia: 'Fluidoterapia', electrolito: 'Electrolito',
  endocrino: 'Endocrino', estimulante_apetito: 'Estimulante de Apetito', cardiaco: 'Cardíaco',
  diuretico: 'Diurético', emetico: 'Emético', anticolinergico: 'Anticolinérgico',
  anticonvulsivante: 'Anticonvulsivante', anticoagulante_reversal: 'Reversión Anticoagulante',
  emergencia: 'Emergencia'
};

function parsearPeso(pesoStr) {
  if (!pesoStr) return 0;
  const match = String(pesoStr).match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

function calcularDosis(farmaco, pesoKg, porcentajeDeshidratacion) {
  if (farmaco.formula_especial && farmaco.id === 'ringer_lactato') {
    if (!porcentajeDeshidratacion) return null;
    const deficitL = pesoKg * (porcentajeDeshidratacion / 100);
    return `Déficit estimado: ${deficitL.toFixed(2)} L a reponer en 12-24h (más ritmo de mantenimiento)`;
  }
  if (farmaco.dosis_mg_kg != null && pesoKg > 0) {
    const total = (farmaco.dosis_mg_kg * pesoKg).toFixed(2);
    return `${total} mg total (${farmaco.dosis_mg_kg} mg/kg × ${pesoKg} kg) — ${farmaco.via}, ${farmaco.frecuencia}`;
  }
  return farmaco.dosis_texto ? `${farmaco.dosis_texto} — ${farmaco.via} (dosis no lineal, no calculable automáticamente)` : 'Sin datos de dosis';
}

export default function PlanFarmacologico({ idCaso, dificultad, infoCaso, onResultado }) {
  const [farmacos, setFarmacos] = useState({});
  const [requisitos, setRequisitos] = useState({ categorias_necesarias: [], opciones_por_categoria: {} });
  const [seleccionados, setSeleccionados] = useState([]);
  const [validado, setValidado] = useState(false);
  const [pesosCalculadora, setPesosCalculadora] = useState({});
  const [deshidratacion, setDeshidratacion] = useState('');
  const [entradaManual, setEntradaManual] = useState({}); // { farmacoId: { dosis: '', dias: '' } }

  const pesoPaciente = useMemo(() => parsearPeso(infoCaso?.peso), [infoCaso]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/farmacos`).then(r => r.json()).then(setFarmacos).catch(console.error);
    fetch(`${API_BASE_URL}/api/caso/${idCaso}/farmacos`).then(r => r.json()).then(setRequisitos).catch(console.error);
  }, [idCaso]);

  const todosLosFarmacosCorrectos = useMemo(() => {
    const set = new Set();
    Object.values(requisitos.opciones_por_categoria || {}).forEach(lista => lista.forEach(id => set.add(id)));
    return set;
  }, [requisitos]);

  const esValido = (farmacoId) => todosLosFarmacosCorrectos.has(farmacoId);

  const categoriasNecesariasCubiertas = useMemo(() => {
    return requisitos.categorias_necesarias.filter(cat =>
      (requisitos.opciones_por_categoria[cat] || []).some(id => seleccionados.includes(id))
    );
  }, [seleccionados, requisitos]);

  const toggleSeleccion = (id) => {
    setValidado(false);
    setSeleccionados(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  // ---- Cálculo de resultado/puntaje, se reporta al padre (PlanTratamiento) ----
  useEffect(() => {
    if (!onResultado) return;
    const totalCategorias = requisitos.categorias_necesarias.length || 1;

    if (dificultad === DIFICULTAD.ASISTIDO) {
      onResultado({ puntaje: 100, detalle: 'Modo asistido: fármacos y dosis calculados automáticamente por el sistema.' });
      return;
    }

    if (dificultad === DIFICULTAD.ESTANDAR) {
      const cubiertas = categoriasNecesariasCubiertas.length;
      const seleccionesInvalidas = seleccionados.filter(id => !esValido(id)).length;
      const puntajeBase = (cubiertas / totalCategorias) * 100;
      const penalizacion = Math.min(puntajeBase, seleccionesInvalidas * 10);
      onResultado({
        puntaje: Math.max(0, Math.round(puntajeBase - penalizacion)),
        detalle: `${cubiertas}/${totalCategorias} categorías terapéuticas necesarias cubiertas. ${seleccionesInvalidas} selección(es) no correspondiente(s) al caso.`
      });
      return;
    }

    if (dificultad === DIFICULTAD.CRITICO) {
      // Modo crítico: se evalúa igual (fármaco + categoría), pero sin feedback visual durante la selección.
      const cubiertas = categoriasNecesariasCubiertas.length;
      const seleccionesInvalidas = seleccionados.filter(id => !esValido(id)).length;
      const conDatosCompletos = seleccionados.filter(id => entradaManual[id]?.dosis && entradaManual[id]?.dias).length;
      const puntajeBase = (cubiertas / totalCategorias) * 70 + (conDatosCompletos / (seleccionados.length || 1)) * 30;
      const penalizacion = Math.min(puntajeBase, seleccionesInvalidas * 10);
      onResultado({
        puntaje: Math.max(0, Math.round(puntajeBase - penalizacion)),
        detalle: `Evaluación diferida (modo crítico): ${cubiertas}/${totalCategorias} categorías cubiertas, ${seleccionesInvalidas} selección(es) fuera de protocolo.`
      });
    }
  }, [seleccionados, entradaManual, requisitos, dificultad]);

  const listaFarmacos = Object.entries(farmacos).map(([id, f]) => ({ id, ...f }));
  const sinRequisitos = requisitos.categorias_necesarias.length === 0;

  // ---------------- NIVEL ASISTIDO: mostrar directo ----------------
  if (dificultad === DIFICULTAD.ASISTIDO) {
    return (
      <section>
        <h3 style={UI_STYLES.sectionTitle}>💊 Plan Farmacológico (Asistido)</h3>
        {sinRequisitos ? (
          <p style={{ color: '#667085' }}>Este caso todavía no tiene protocolo farmacológico cargado en el sistema.</p>
        ) : (
          requisitos.categorias_necesarias.map(cat => {
            const opcion = requisitos.opciones_por_categoria[cat]?.[0];
            const f = farmacos[opcion];
            if (!f) return null;
            return (
              <div key={cat} style={{ backgroundColor: '#1f242f', padding: '14px', borderRadius: '8px', marginBottom: '10px', borderLeft: '3px solid #00bfa5' }}>
                <strong style={{ color: '#00bfa5' }}>{NOMBRES_CATEGORIA[cat] || cat}:</strong> {f.nombre}
                <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '4px' }}>
                  {calcularDosis({ ...f, id: opcion }, pesoPaciente, 7)}
                  {f.duracion ? ` — Duración: ${f.duracion}` : ''}
                </div>
              </div>
            );
          })
        )}
      </section>
    );
  }

  // ---------------- NIVEL ESTÁNDAR Y CRÍTICO: selección libre ----------------
  return (
    <section>
      <h3 style={UI_STYLES.sectionTitle}>💊 Plan Farmacológico ({dificultad === DIFICULTAD.ESTANDAR ? 'Estándar' : 'Crítico'})</h3>
      <p style={{ fontSize: '13px', color: '#667085', marginBottom: '12px' }}>
        Selecciona los fármacos que consideres parte del tratamiento de este paciente.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '8px', marginBottom: '16px' }}>
        {listaFarmacos.map(f => {
          const marcado = seleccionados.includes(f.id);
          const mostrarColor = dificultad === DIFICULTAD.ESTANDAR && validado && marcado;
          const colorBorde = mostrarColor ? (esValido(f.id) ? '#10b981' : '#f43f5e') : (marcado ? '#00bfa5' : '#262c3a');
          return (
            <label key={f.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', borderRadius: '8px', backgroundColor: '#1f242f', border: `1.5px solid ${colorBorde}`, cursor: 'pointer', fontSize: '13px' }}>
              <input type="checkbox" checked={marcado} onChange={() => toggleSeleccion(f.id)} style={{ accentColor: '#00bfa5' }} />
              <span>{f.nombre} <span style={{ color: '#667085', fontSize: '11px' }}>({NOMBRES_CATEGORIA[f.categoria_funcional] || f.categoria_funcional})</span></span>
            </label>
          );
        })}
      </div>

      {dificultad === DIFICULTAD.ESTANDAR && (
        <>
          <button type="button" onClick={() => setValidado(true)}
            style={{ backgroundColor: '#1f242f', color: '#00bfa5', border: '1px solid #00bfa5', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', marginBottom: '16px' }}>
            Validar Selección
          </button>

          {validado && requisitos.categorias_necesarias.map(cat => {
            const idSeleccionado = (requisitos.opciones_por_categoria[cat] || []).find(id => seleccionados.includes(id));
            if (!idSeleccionado) return null;
            const f = { id: idSeleccionado, ...farmacos[idSeleccionado] };
            const necesitaDeshidratacion = f.formula_especial === 'deficit_L = peso_kg * %deshidratacion_decimal';
            return (
              <div key={cat} style={{ backgroundColor: '#1f242f', padding: '14px', borderRadius: '8px', marginBottom: '10px' }}>
                <strong>{f.nombre}</strong> — Calculadora de dosis
                <div style={{ display: 'flex', gap: '10px', marginTop: '8px', flexWrap: 'wrap' }}>
                  <label htmlFor={`peso-${cat}`} style={{ display: 'none' }}>Peso del paciente en kg</label>
                  <input id={`peso-${cat}`} type="number" placeholder="Peso (kg)" defaultValue={pesoPaciente || ''}
                    onChange={(e) => setPesosCalculadora(prev => ({ ...prev, [cat]: parseFloat(e.target.value) || 0 }))}
                    style={{ width: '120px', padding: '8px', borderRadius: '6px', backgroundColor: '#0c111d', color: '#fff', border: '1px solid #262c3a' }} />
                  {necesitaDeshidratacion && (
                    <>
                      <label htmlFor={`deshidratacion-${cat}`} style={{ display: 'none' }}>Porcentaje de deshidratación</label>
                      <input id={`deshidratacion-${cat}`} type="number" placeholder="% Deshidratación" onChange={(e) => setDeshidratacion(e.target.value)}
                        style={{ width: '150px', padding: '8px', borderRadius: '6px', backgroundColor: '#0c111d', color: '#fff', border: '1px solid #262c3a' }} />
                    </>
                  )}
                </div>
                <div style={{ fontSize: '13px', color: '#00bfa5', marginTop: '8px' }}>
                  {calcularDosis(f, pesosCalculadora[cat] ?? pesoPaciente, parseFloat(deshidratacion) || 0)}
                </div>
              </div>
            );
          })}
        </>
      )}

      {dificultad === DIFICULTAD.CRITICO && seleccionados.length > 0 && (
        <div style={{ marginTop: '10px' }}>
          <p style={{ fontSize: '13px', color: '#667085' }}>Ingresa manualmente la dosis y duración para cada fármaco elegido (sin calculadora):</p>
          {seleccionados.map(id => (
            <div key={id} style={{ display: 'flex', gap: '10px', marginBottom: '8px', alignItems: 'center' }}>
              <span style={{ width: '180px', fontSize: '13px' }}>{farmacos[id]?.nombre}</span>
              <label htmlFor={`dosis-${id}`} style={{ display: 'none' }}>Dosis para {farmacos[id]?.nombre}</label>
              <input id={`dosis-${id}`} type="text" placeholder="Dosis (ej: 240 mg PO)"
                onChange={(e) => setEntradaManual(prev => ({ ...prev, [id]: { ...prev[id], dosis: e.target.value } }))}
                style={{ flex: 1, padding: '8px', borderRadius: '6px', backgroundColor: '#1f242f', color: '#fff', border: '1px solid #262c3a' }} />
              <label htmlFor={`dias-${id}`} style={{ display: 'none' }}>Días de tratamiento para {farmacos[id]?.nombre}</label>
              <input id={`dias-${id}`} type="text" placeholder="Días"
                onChange={(e) => setEntradaManual(prev => ({ ...prev, [id]: { ...prev[id], dias: e.target.value } }))}
                style={{ width: '80px', padding: '8px', borderRadius: '6px', backgroundColor: '#1f242f', color: '#fff', border: '1px solid #262c3a' }} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}