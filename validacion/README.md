# Validación técnica del simulador

Scripts usados en la Sección 5 del paper. Se ejecutan desde la raíz del proyecto.

| Script | Qué hace | Requisitos |
|---|---|---|
| `test_backend.py` | 52 pruebas: integridad de casos/exámenes/fármacos, contrato de la API, reglas por nivel (819 solicitudes), integración con el LLM (con dobles de prueba), persistencia y concurrencia. Genera `datos.json` y `resultados_backend.json`. | `pip install fastapi uvicorn ollama pydantic httpx` |
| `test_evaluacion.mjs` | Simula la rúbrica con perfiles Completo/Parcial/Mínimo y mide la robustez del emparejamiento por palabras clave. Genera `resultados_evaluacion.json`. | Node.js 18+ (ejecutar después de `test_backend.py`) |
| `latencia.py` | Levanta Uvicorn en el puerto 8765 y mide 300 solicitudes por ruta. Genera `resultados_latencia.json`. | igual que el backend |
| `capturas.py` | Recorridos de extremo a extremo con Playwright (3 niveles) y capturas de pantalla en `figuras/capturas/`. | `npm run build` en `frontend/`, `pip install playwright`, puertos 8000 y 4173 libres |

```bash
python3 validacion/test_backend.py
node validacion/test_evaluacion.mjs
python3 validacion/latencia.py
python3 validacion/capturas.py
```

Ninguno de los scripts modifica `backend/reportes.json`: usan copias temporales.
