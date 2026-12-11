// src/components/PanelProfesor.jsx
import { useState, useEffect, useCallback, useMemo } from 'react';
import Icon from './Icon';
import { Aviso, Cargando } from './Comunes';
import { API_BASE_URL, CASOS_DISPONIBLES, NOMBRE_DIFICULTAD } from '../constantes';

const NOMBRE_CASO = Object.fromEntries(CASOS_DISPONIBLES.map(({ value, label }) => [value, label]));
const NOTA_APROBACION = 50;

function formatearFecha(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return isoString;
  }
}

function tonoDe(valor) {
  if (valor >= 70) return 'ok';
  if (valor >= 40) return 'warn';
  return 'bad';
}

// Barra horizontal simple con CSS puro (sin librerías de gráficos).
function BarraPromedio({ etiqueta, valor }) {
  const porcentaje = Math.max(0, Math.min(100, valor));
  return (
    <div className="barra-promedio">
      <div className="barra-promedio-cabeza">
        <span className="muted">{etiqueta}</span>
        <strong>{valor}%</strong>
      </div>
      <div className="medidor-barra" aria-hidden="true">
        <span className={`fondo-${tonoDe(porcentaje)}`} style={{ width: `${porcentaje}%` }} />
      </div>
    </div>
  );
}

function TarjetaResumen({ titulo, children }) {
  return (
    <section className="panel">
      <h2 className="subtitulo">{titulo}</h2>
      {children}
    </section>
  );
}

export default function PanelProfesor() {
  const [reportes, setReportes] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState({ campo: 'fecha', desc: true });

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [resReportes, resResumen] = await Promise.all([
        fetch(`${API_BASE_URL}/api/reportes`),
        fetch(`${API_BASE_URL}/api/reportes/resumen`),
      ]);
      setReportes(await resReportes.json());
      setResumen(await resResumen.json());
    } catch (err) {
      setError('No se pudo conectar con el backend. Verifica que el servidor esté corriendo en el puerto 8000 y pulsa Actualizar.');
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarDatos();
  }, [cargarDatos]);

  const kpis = useMemo(() => {
    if (!reportes.length) return null;
    const notas = reportes.map((r) => Number(r.puntaje_total) || 0);
    const promedio = Math.round(notas.reduce((a, b) => a + b, 0) / notas.length);
    const aprobados = notas.filter((n) => n >= NOTA_APROBACION).length;
    return { promedio, tasa: Math.round((aprobados / notas.length) * 100) };
  }, [reportes]);

  // El backend promedia los puntos brutos de cada criterio, pero cada criterio
  // tiene un peso distinto (20, 25, 15…). Aquí se convierte cada nota a
  // porcentaje de su propio peso para que las barras sean comparables.
  const promedioPorCriterio = useMemo(() => {
    const acumulado = {};
    reportes.forEach((r) => (r.criterios || []).forEach((c) => {
      const peso = parseFloat(c.peso);
      if (!peso) return;
      const actual = acumulado[c.nombre] ?? { suma: 0, n: 0 };
      acumulado[c.nombre] = { suma: actual.suma + (Number(c.nota) / peso) * 100, n: actual.n + 1 };
    }));
    return Object.entries(acumulado).map(([nombre, { suma, n }]) => [nombre, Math.round(suma / n)]);
  }, [reportes]);

  const filas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    const filtradas = reportes.filter((r) =>
      !termino ||
      r.nombre_estudiante?.toLowerCase().includes(termino) ||
      (NOMBRE_CASO[r.id_caso] ?? r.id_caso).toLowerCase().includes(termino));
    const valor = (r) => (orden.campo === 'puntaje' ? Number(r.puntaje_total) : orden.campo === 'nombre' ? r.nombre_estudiante?.toLowerCase() : r.fecha);
    return [...filtradas].sort((a, b) => {
      const va = valor(a); const vb = valor(b);
      if (va === vb) return 0;
      return (va > vb ? 1 : -1) * (orden.desc ? -1 : 1);
    });
  }, [reportes, busqueda, orden]);

  const ordenarPor = (campo) =>
    setOrden((o) => ({ campo, desc: o.campo === campo ? !o.desc : campo !== 'nombre' }));

  const encabezado = (campo, texto) => (
    <th aria-sort={orden.campo === campo ? (orden.desc ? 'descending' : 'ascending') : undefined}>
      <button type="button" onClick={() => ordenarPor(campo)}>
        {texto}
        {orden.campo === campo && (
          <Icon name="chevronDown" size={13} style={{ transform: orden.desc ? 'none' : 'rotate(180deg)' }} />
        )}
      </button>
    </th>
  );

  return (
    <div className="docente">
      <div className="docente-cabecera">
        <div>
          <h1 className="docente-titulo">Panel docente</h1>
          <p className="muted">Desempeño de los estudiantes en el simulador, para decidir qué reforzar en clase.</p>
        </div>
        <button type="button" className="btn btn-secundario" onClick={cargarDatos} disabled={cargando}>
          <Icon name="refresh" size={16} />
          Actualizar
        </button>
      </div>

      {cargando && <div className="panel"><Cargando texto="Cargando resultados…" /></div>}

      {error && !cargando && <Aviso tono="bad" titulo="Sin conexión" role="alert">{error}</Aviso>}

      {!cargando && !error && resumen && (
        resumen.total_intentos === 0 ? (
          <div className="panel">
            <Aviso tono="info" titulo="Todavía no hay intentos registrados">
              Cuando un estudiante envíe un caso, su resultado aparecerá aquí automáticamente.
            </Aviso>
          </div>
        ) : (
          <>
            <div className="kpis">
              <div className="panel kpi">
                <p className="kpi-valor">{resumen.total_intentos}</p>
                <p className="kpi-etiqueta">Intentos registrados</p>
              </div>
              <div className="panel kpi">
                <p className={`kpi-valor tono-${tonoDe(kpis?.promedio ?? 0)}`}>{kpis?.promedio ?? '—'}<small style={{ fontSize: '1rem' }}> / 100</small></p>
                <p className="kpi-etiqueta">Puntaje promedio</p>
              </div>
              <div className="panel kpi">
                <p className="kpi-valor">{kpis?.tasa ?? '—'}%</p>
                <p className="kpi-etiqueta">Aprobados (≥ {NOTA_APROBACION} puntos)</p>
              </div>
            </div>

            <div className="resumenes">
              <TarjetaResumen titulo="Logro promedio por criterio">
                {promedioPorCriterio.map(([nombre, valor]) => (
                  <BarraPromedio key={nombre} etiqueta={nombre} valor={valor} />
                ))}
              </TarjetaResumen>
              <TarjetaResumen titulo="Puntaje promedio por caso">
                {Object.entries(resumen.promedio_por_caso).map(([idCaso, valor]) => (
                  <BarraPromedio key={idCaso} etiqueta={NOMBRE_CASO[idCaso] ?? idCaso} valor={Math.round(valor)} />
                ))}
              </TarjetaResumen>
              <TarjetaResumen titulo="Puntaje promedio por nivel">
                {Object.entries(resumen.promedio_por_dificultad).map(([dif, valor]) => (
                  <BarraPromedio key={dif} etiqueta={NOMBRE_DIFICULTAD[dif] ?? dif} valor={Math.round(valor)} />
                ))}
              </TarjetaResumen>
            </div>

            <section className="panel tabla-envoltura" aria-labelledby="titulo-intentos">
              <div className="tabla-herramientas">
                <h2 id="titulo-intentos" className="subtitulo" style={{ margin: 0 }}>Intentos individuales</h2>
                <div className="buscador">
                  <Icon name="search" size={16} />
                  <label htmlFor="buscar-intento" className="sr-only">Buscar por estudiante o caso</label>
                  <input id="buscar-intento" className="input" type="search" placeholder="Buscar estudiante o caso"
                    value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
                </div>
              </div>
              <table className="tabla">
                <thead>
                  <tr>
                    {encabezado("nombre", "Estudiante")}
                    <th>Caso</th>
                    <th>Nivel</th>
                    {encabezado("puntaje", "Puntaje")}
                    {encabezado("fecha", "Fecha")}
                  </tr>
                </thead>
                <tbody>
                  {filas.map((r) => {
                    const nota = Number(r.puntaje_total) || 0;
                    return (
                      <tr key={r.id}>
                        <td><strong>{r.nombre_estudiante}</strong></td>
                        <td className="muted">{NOMBRE_CASO[r.id_caso] ?? r.id_caso}</td>
                        <td className="muted">{NOMBRE_DIFICULTAD[r.dificultad] ?? r.dificultad}</td>
                        <td><span className={`chip chip-${tonoDe(nota)}`}>{nota} / 100</span></td>
                        <td className="tenue">{formatearFecha(r.fecha)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filas.length === 0 && <p className="tabla-vacia">Ningún intento coincide con “{busqueda}”.</p>}
            </section>
          </>
        )
      )}
    </div>
  );
}
