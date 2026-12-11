// src/hooks/useTema.js
//
// Tema claro/oscuro. Arranca con la preferencia del sistema operativo y
// recuerda la elección del usuario en localStorage (si el navegador lo permite).
import { useEffect, useState } from 'react';

const CLAVE = 'vetia-tema';

function temaInicial() {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === 'claro' || guardado === 'oscuro') return guardado;
  } catch {
    // localStorage no disponible: se usa la preferencia del sistema.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
}

export default function useTema() {
  const [tema, setTema] = useState(temaInicial);

  useEffect(() => {
    document.documentElement.dataset.theme = tema === 'oscuro' ? 'dark' : 'light';
    try { localStorage.setItem(CLAVE, tema); } catch { /* sin persistencia */ }
  }, [tema]);

  const alternarTema = () => setTema((t) => (t === 'oscuro' ? 'claro' : 'oscuro'));
  return { tema, alternarTema };
}
