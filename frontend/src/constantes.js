// src/constantes.js

// ── URL base del backend ──────────────────────────────────────────────────────
export const API_BASE_URL = 'http://127.0.0.1:8000';

// ── Casos disponibles ─────────────────────────────────────────────────────────
// `label` se mantiene para el Panel del Profesor; `nombre`, `especie` y `area`
// alimentan las tarjetas de selección de la pantalla inicial.
export const CASOS_DISPONIBLES = [
  { value: 'bruno-traqueo',  nombre: 'Bruno', especie: 'Canino', area: 'Respiratorio',     label: 'Bruno (Canino, respiratorio)' },
  { value: 'luna-sarna',     nombre: 'Luna',  especie: 'Felino', area: 'Dermatológico',    label: 'Luna (Felino, dermatológico)' },
  { value: 'milo-enteritis', nombre: 'Milo',  especie: 'Felino', area: 'Gastrointestinal', label: 'Milo (Felino, gastrointestinal)' },
];

// ── Niveles de dificultad ─────────────────────────────────────────────────────
// Usamos estas claves con nombre en vez de comparar contra '1'/'2'/'3' sueltos
// directamente en los componentes — así el código se lee como lo que es
// ("modo Estándar"), no como un número mágico que hay que recordar.
export const DIFICULTAD = {
  ASISTIDO: '1',
  ESTANDAR: '2',
  CRITICO: '3',
};

export const NOMBRE_DIFICULTAD = {
  [DIFICULTAD.ASISTIDO]: 'Asistido',
  [DIFICULTAD.ESTANDAR]: 'Estándar',
  [DIFICULTAD.CRITICO]: 'Crítico',
};

// Cada nivel lista qué ayudas recibe el estudiante (incluida: true/false),
// para que la diferencia entre niveles se entienda de un vistazo.
export const NIVELES_DIFICULTAD = [
  {
    id: DIFICULTAD.ASISTIDO,
    titulo: 'Asistido',
    nivel: 'Nivel bajo',
    ayudas: [
      { texto: 'Constantes vitales visibles', incluida: true },
      { texto: 'Hallazgos del examen físico automáticos', incluida: true },
      { texto: 'Plan farmacológico y dosis calculados', incluida: true },
    ],
  },
  {
    id: DIFICULTAD.ESTANDAR,
    titulo: 'Estándar',
    nivel: 'Nivel medio',
    ayudas: [
      { texto: 'Constantes vitales visibles', incluida: true },
      { texto: 'Escribes cada maniobra para ver el hallazgo', incluida: false },
      { texto: 'Calculadora de dosis tras validar fármacos', incluida: true },
    ],
  },
  {
    id: DIFICULTAD.CRITICO,
    titulo: 'Crítico',
    nivel: 'Nivel alto',
    ayudas: [
      { texto: 'Constantes vitales visibles', incluida: true },
      { texto: 'Redactas el reporte semiológico completo', incluida: false },
      { texto: 'Dosis y duración ingresadas a mano', incluida: false },
    ],
  },
];

// ── Fases de la consulta ──────────────────────────────────────────────────────
// Orden fijo del protocolo clínico. `icono` es un nombre de components/Icon.jsx.
export const FASES = [
  { id: 'presentacion',    corto: 'Presentación',    titulo: 'Presentación del caso',      icono: 'clipboard',
    instruccion: 'Lee la ficha del paciente y el motivo de consulta antes de hablar con el tutor.' },
  { id: 'anamnesis',       corto: 'Anamnesis',       titulo: 'Anamnesis',                  icono: 'chat',
    instruccion: 'Entrevista al tutor para reconstruir la historia: inicio, evolución, entorno y antecedentes.' },
  { id: 'examen',          corto: 'Examen físico',   titulo: 'Examen físico',              icono: 'stethoscope',
    instruccion: 'Revisa las constantes vitales y explora al paciente para encontrar los signos clínicos.' },
  { id: 'complementarios', corto: 'Complementarios', titulo: 'Exámenes complementarios',   icono: 'flask',
    instruccion: 'Pide solo los exámenes que justifica el cuadro. Cada examen innecesario resta puntos.' },
  { id: 'diagnostico',     corto: 'Diagnóstico',     titulo: 'Diagnóstico y tratamiento',  icono: 'fileCheck',
    instruccion: 'Registra tu diagnóstico definitivo y el plan terapéutico. Al enviarlo recibes tu calificación.' },
];

// ── Configuración general ─────────────────────────────────────────────────────
export const MIN_PREGUNTAS_ANAMNESIS = 3;

// Clave de acceso al "Modo Profesor". Esto es solo un filtro simple para el
// prototipo (evita que un estudiante entre por accidente al hacer clic) — NO
// es seguridad real. Cuando se implemente login por correo con roles
// (estudiante/profesor), este mecanismo completo se reemplaza.
export const CLAVE_PROFESOR = 'udla2026';
