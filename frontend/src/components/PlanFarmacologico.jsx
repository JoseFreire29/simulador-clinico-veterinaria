// src/components/PlanFarmacologico.jsx
import { useState, useEffect, useMemo } from 'react';
import Icon from './Icon';
import { Aviso } from './Comunes';
import { DIFICULTAD, API_BASE_URL } from '../constantes';

const NOMBRES_CATEGORIA = {
  analgesico: 'Analgésico', antiemetico: 'Antiemético', antibiotico: 'Antibiótico',
  antiparasitario: 'Antiparasitario', gastroproteccion: 'Gastroprotección',
  hepatico: 'Hepático/Digestivo', fluidoterapia: 'Fluidoterapia', electrolito: 'Electrolito',
  endocrino: 'Endocrino', estimulante_apetito: 'Estimulante de apetito', cardiaco: 'Cardíaco',
  diuretico: 'Diurético', emetico: 'Emético', anticolinergico: 'Anticolinérgico',
  anticonvulsivante: 'Anticonvulsivante', anticoagulante_reversal: 'Reversión anticoagulante',
  emergencia: 'Emergencia'
};

function parsearPeso(pesoStr) {
  if (!pesoStr) return 0;
  const match = String(pesoStr).match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

function calcularDosis(farmaco, pesoKg, porcentajeDeshidratacion) {
  if (farmaco.formula_especial && farmaco.id === 'ringer_lactato') {
    if (!porcentajeDeshidratacion) return 'Ingresa el % de deshidratación para calcular el déficit.';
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
  const [filtroCategoria, setFiltroCategoria] = useState('todas');
  const [busqueda, setBusqueda] = useState('');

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seleccionados, entradaManual, requisitos, dificultad]);

  const listaFarmacos = Object.entries(farmacos).map(([id, f]) => ({ id, ...f }));
  const sinRequisitos = requisitos.categorias_necesarias.length === 0;

  const categoriasPresentes = useMemo(
    () => [...new Set(listaFarmacos.map(f => f.categoria_funcional))].sort((a, b) =>
      (NOMBRES_CATEGORIA[a] || a).localeCompare(NOMBRES_CATEGORIA[b] || b)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [farmacos]
  );

  const termino = busqueda.trim().toLowerCase();
  const farmacosVisibles = listaFarmacos.filter(f =>
    (filtroCategoria === 'todas' || f.categoria_funcional === filtroCategoria) &&
    (!termino || f.nombre.toLowerCase().includes(termino))
  );

  const nivel = dificultad === DIFICULTAD.ASISTIDO ? 'asistido' : dificultad === DIFICULTAD.ESTANDAR ? 'estándar' : 'crítico';

  // ---------------- NIVEL ASISTIDO: mostrar directo ----------------
  if (dificultad === DIFICULTAD.ASISTIDO) {
    return (
      <section className="panel" aria-labelledby="titulo-farmaco">
        <div className="seccion-cabeza">
          <h2 id="titulo-farmaco" className="subtitulo"><Icon name="pill" size={18} /> Plan farmacológico</h2>
          <span className="chip chip-acento">Calculado por el modo {nivel}</span>
        </div>
        {sinRequisitos ? (
          <p className="tenue">Este caso todavía no tiene protocolo farmacológico cargado en el sistema.</p>
        ) : (
          <div className="lista-dosis">
            {requisitos.categorias_necesarias.map(cat => {
              const opcion = requisitos.opciones_por_categoria[cat]?.[0];
              const f = farmacos[opcion];
              if (!f) return null;
              return (
                <div key={cat} className="tarjeta-dosis">
                  <div className="tarjeta-dosis-cabeza">
                    <strong>{f.nombre}</strong>
                    <span className="chip">{NOMBRES_CATEGORIA[cat] || cat}</span>
                  </div>
                  <p className="tarjeta-dosis-resultado">
                    {calcularDosis({ ...f, id: opcion }, pesoPaciente, 7)}
                    {f.duracion ? ` — Duración: ${f.duracion}` : ''}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  // ---------------- NIVEL ESTÁNDAR Y CRÍTICO: selección libre ----------------
  return (
    <section className="panel" aria-labelledby="titulo-farmaco">
      <div className="seccion-cabeza">
        <h2 id="titulo-farmaco" className="subtitulo"><Icon name="pill" size={18} /> Plan farmacológico</h2>
        <span className="chip chip-acento">{seleccionados.length} seleccionado{seleccionados.length === 1 ? '' : 's'}</span>
      </div>
      <p className="muted" style={{ fontSize: 'var(--t-sm)', marginBottom: 14 }}>
        Marca los fármacos que formarían parte del tratamiento de este paciente.
        {dificultad === DIFICULTAD.CRITICO && ' En el nivel crítico no se indica si son correctos hasta el reporte.'}
      </p>

      <div className="examenes-barra" style={{ marginBottom: 12 }}>
        <div className="buscador">
          <Icon name="search" size={16} />
          <label htmlFor="buscar-farmaco" className="sr-only">Buscar fármaco</label>
          <input id="buscar-farmaco" className="input" type="search" placeholder="Buscar fármaco"
            value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
      </div>
      <div className="filtro-categorias" role="group" aria-label="Filtrar por categoría">
        {['todas', ...categoriasPresentes].map(cat => (
          <button key={cat} type="button" className="chip" aria-pressed={filtroCategoria === cat}
            onClick={() => setFiltroCategoria(cat)}>
            {cat === 'todas' ? 'Todas' : NOMBRES_CATEGORIA[cat] || cat}
          </button>
        ))}
      </div>

      <div className="grid-farmacos">
        {farmacosVisibles.map(f => {
          const marcado = seleccionados.includes(f.id);
          const mostrarColor = dificultad === DIFICULTAD.ESTANDAR && validado && marcado;
          const estado = mostrarColor ? (esValido(f.id) ? 'correcto' : 'incorrecto') : (marcado ? 'marcado' : 'libre');
          return (
            <label key={f.id} className="farmaco" data-estado={estado}>
              <input type="checkbox" checked={marcado} onChange={() => toggleSeleccion(f.id)} />
              <span>
                <span className="farmaco-nombre">{f.nombre}</span>
                <span className="farmaco-cat">{NOMBRES_CATEGORIA[f.categoria_funcional] || f.categoria_funcional}</span>
              </span>
            </label>
          );
        })}
        {farmacosVisibles.length === 0 && <p className="tenue" style={{ fontSize: 'var(--t-sm)' }}>Ningún fármaco coincide con el filtro.</p>}
      </div>

      {dificultad === DIFICULTAD.ESTANDAR && (
        <div className="seccion">
          <div className="seccion-cabeza">
            <h3 className="subtitulo">Validación y calculadora de dosis</h3>
            <button type="button" className="btn btn-secundario btn-sm" onClick={() => setValidado(true)} disabled={seleccionados.length === 0}>
              <Icon name="check" size={15} />
              Validar selección
            </button>
          </div>

          {!validado && (
            <p className="tenue" style={{ fontSize: 'var(--t-sm)' }}>
              Valida tu selección para ver qué fármacos corresponden al caso y calcular sus dosis.
            </p>
          )}

          {validado && (
            <div className="lista-dosis">
              {categoriasNecesariasCubiertas.length === 0 && (
                <Aviso tono="warn" titulo="Ningún fármaco seleccionado cubre lo que necesita el paciente">
                  Revisa las categorías terapéuticas que requiere el cuadro y vuelve a validar.
                </Aviso>
              )}
              {requisitos.categorias_necesarias.map(cat => {
                const idSeleccionado = (requisitos.opciones_por_categoria[cat] || []).find(id => seleccionados.includes(id));
                if (!idSeleccionado) return null;
                const f = { id: idSeleccionado, ...farmacos[idSeleccionado] };
                const necesitaDeshidratacion = f.formula_especial === 'deficit_L = peso_kg * %deshidratacion_decimal';
                return (
                  <div key={cat} className="tarjeta-dosis">
                    <div className="tarjeta-dosis-cabeza">
                      <strong>{f.nombre}</strong>
                      <span className="chip"><Icon name="calculator" size={13} /> Calculadora</span>
                    </div>
                    <div className="fila-campos">
                      <div className="campo">
                        <label htmlFor={`peso-${cat}`} className="ayuda-campo">Peso (kg)</label>
                        <input id={`peso-${cat}`} className="input input-sm" style={{ width: 120 }} type="number" min="0" step="0.1"
                          defaultValue={pesoPaciente || ''}
                          onChange={(e) => setPesosCalculadora(prev => ({ ...prev, [cat]: parseFloat(e.target.value) || 0 }))} />
                      </div>
                      {necesitaDeshidratacion && (
                        <div className="campo">
                          <label htmlFor={`deshidratacion-${cat}`} className="ayuda-campo">Deshidratación (%)</label>
                          <input id={`deshidratacion-${cat}`} className="input input-sm" style={{ width: 140 }} type="number" min="0" max="15"
                            onChange={(e) => setDeshidratacion(e.target.value)} />
                        </div>
                      )}
                    </div>
                    <p className="tarjeta-dosis-resultado">
                      {calcularDosis(f, pesosCalculadora[cat] ?? pesoPaciente, parseFloat(deshidratacion) || 0)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {dificultad === DIFICULTAD.CRITICO && seleccionados.length > 0 && (
        <div className="seccion">
          <h3 className="subtitulo">Dosis y duración</h3>
          <p className="tenue" style={{ fontSize: 'var(--t-sm)', marginBottom: 12 }}>
            Calcula a mano la dosis y la duración de cada fármaco (peso del paciente: {infoCaso?.peso ?? '—'}).
          </p>
          <div className="lista-dosis">
            {seleccionados.map(id => (
              <div key={id} className="fila-manual">
                <strong style={{ fontSize: 'var(--t-sm)' }}>{farmacos[id]?.nombre}</strong>
                <div>
                  <label htmlFor={`dosis-${id}`} className="sr-only">Dosis para {farmacos[id]?.nombre}</label>
                  <input id={`dosis-${id}`} className="input input-sm" type="text" placeholder="Dosis (ej.: 240 mg PO)"
                    onChange={(e) => setEntradaManual(prev => ({ ...prev, [id]: { ...prev[id], dosis: e.target.value } }))} />
                </div>
                <div>
                  <label htmlFor={`dias-${id}`} className="sr-only">Días de tratamiento para {farmacos[id]?.nombre}</label>
                  <input id={`dias-${id}`} className="input input-sm" type="text" placeholder="Días"
                    onChange={(e) => setEntradaManual(prev => ({ ...prev, [id]: { ...prev[id], dias: e.target.value } }))} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
