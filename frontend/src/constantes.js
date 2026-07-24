// src/constantes.js

// ── URL base del backend ──────────────────────────────────────────────────────
export const API_BASE_URL = 'http://127.0.0.1:8000';

// ── Casos disponibles ─────────────────────────────────────────────────────────
export const CASOS_DISPONIBLES = [
  { value: 'bruno-traqueo',  label: 'Caso: Bruno (Canino - Arcadas/Tos)' },
  { value: 'luna-sarna',     label: 'Caso: Luna (Felino - Dermatológico)' },
  { value: 'milo-enteritis', label: 'Caso: Milo (Felino - Gastrointestinal)' },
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

export const NIVELES_DIFICULTAD = [
  {
    id: DIFICULTAD.ASISTIDO,
    titulo: 'Baja (Modo Asistido)',
    descripcion: '✅ Constantes completas. ✅ Hallazgos del Examen Físico se muestran automáticamente.',
  },
  {
    id: DIFICULTAD.ESTANDAR,
    titulo: 'Media (Manejo Estándar)',
    descripcion: '✅ Constantes visibles. ❌ Debes tipear la maniobra semiológica para revelar el hallazgo.',
  },
  {
    id: DIFICULTAD.CRITICO,
    titulo: 'Alta (Examen Crítico)',
    descripcion: '❌ Sin asistencia. Debes redactar tu reporte semiológico formal completo sin pistas.',
  },
];

// ── Configuración general ─────────────────────────────────────────────────────
export const MIN_PREGUNTAS_ANAMNESIS = 3;

// Clave de acceso al "Modo Profesor". Esto es solo un filtro simple para el
// prototipo (evita que un estudiante entre por accidente al hacer clic) — NO
// es seguridad real. Cuando se implemente login por correo con roles
// (estudiante/profesor), este mecanismo completo se reemplaza.
export const CLAVE_PROFESOR = 'udla2026';