# Frontend de VETIA

Interfaz web del simulador, hecha con React 19 y Vite. Las instrucciones completas de instalación y uso están en el [README principal](../README.md).

```bash
npm install       # solo la primera vez
npm run dev       # http://localhost:5173 (requiere el backend en el puerto 8000)
npm run lint      # revisa el código con ESLint
npm run build     # compila la versión de producción en dist/
```

- `src/constantes.js`: URL del backend, casos, niveles, fases y clave docente.
- `src/index.css`: sistema de diseño (colores, tipografía, tema claro y oscuro).
- `src/utils/evaluacionClinica.js`: funciones de calificación.
