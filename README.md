# VETIA · Simulador Clínico Veterinario

Aplicación web local para la Facultad de Medicina Veterinaria de la UDLA. Los estudiantes practican casos clínicos reales de principio a fin (anamnesis, examen físico, exámenes complementarios, diagnóstico y tratamiento) y reciben una calificación con retroalimentación por criterio. Una IA local (Ollama) simula al tutor del paciente durante la anamnesis.

- **Frontend:** React 19 + Vite
- **Backend:** Python + FastAPI
- **IA:** Ollama con el modelo `llama3`, que se ejecuta en tu propia computadora

---

## Requisitos previos

| Herramienta | Versión mínima | Descarga |
|---|---|---|
| Python | 3.10 o superior | https://www.python.org/downloads/ |
| Node.js | 18 o superior | https://nodejs.org/ |
| Ollama | Última versión | https://ollama.com/download |

Para comprobar que están instalados:

```bash
python3 --version
node --version
ollama --version
```

> En Windows usa `python` en lugar de `python3`.

---

## Instalación (solo la primera vez)

### 1. Descarga el proyecto

```bash
git clone https://github.com/JoseFreire29/simulador-clinico-veterinaria.git
cd simulador-clinico-veterinaria
```

### 2. Descarga el modelo de IA

```bash
ollama pull llama3
```

Pesa unos 4.7 GB, así que la descarga puede tardar varios minutos.

### 3. Prepara el backend

```bash
cd backend

# Mac / Linux
python3 -m venv .venv
source .venv/bin/activate

# Windows
python -m venv .venv
.venv\Scripts\activate

pip install -r requirements.txt
cd ..
```

### 4. Prepara el frontend

```bash
cd frontend
npm install
cd ..
```

---

## Ejecutar la aplicación

Necesitas **tres terminales abiertas** al mismo tiempo, cada una desde la carpeta del proyecto.

**Terminal 1: Ollama**

```bash
ollama serve
```

Si aparece `address already in use`, Ollama ya está corriendo (la app de escritorio lo inicia sola) y puedes saltarte este paso.

**Terminal 2: backend**

```bash
cd backend
source .venv/bin/activate        # Windows: .venv\Scripts\activate
uvicorn main:app --reload
```

Está listo cuando ves `Uvicorn running on http://127.0.0.1:8000`.

**Terminal 3: frontend**

```bash
cd frontend
npm run dev
```

Abre en el navegador **http://localhost:5173**.

Para detener todo, pulsa `Ctrl + C` en cada terminal. La próxima vez solo repites estos tres pasos; no hace falta volver a instalar.

---

## Cómo se usa

### Estudiante

1. **Pantalla inicial:** escribe tu nombre, elige al paciente (Bruno, Luna o Milo) y el nivel de ayuda, y pulsa **Comenzar consulta**.
2. **Ruta clínica:** la barra lateral muestra los 5 pasos de la consulta. Cada paso se desbloquea al cumplir el anterior, y la barra al pie de cada fase indica qué falta para continuar.

| Paso | Qué haces | Para avanzar |
|---|---|---|
| 1. Presentación | Lees la ficha, el motivo de consulta y la historia | Pulsar **Continuar** |
| 2. Anamnesis | Entrevistas al tutor (IA) en un chat | Hacer al menos 3 preguntas |
| 3. Examen físico | Revisas constantes y exploras al paciente | **Registrar examen físico** |
| 4. Complementarios | Pides exámenes de laboratorio e imagen | **Registrar pedido de exámenes** |
| 5. Diagnóstico | Escribes el diagnóstico, la terapéutica y el plan farmacológico | **Enviar y ver calificación** |

3. **Reporte:** verás tu puntaje sobre 100 (se aprueba con 50), la nota de cada criterio de la rúbrica y la retroalimentación sobre los exámenes que pediste.

En la barra superior puedes cambiar entre tema claro y oscuro, y salir del caso cuando quieras (se pierde el avance de esa consulta).

### Docente

En la pantalla inicial, pulsa **Acceso docente** e ingresa la clave **`udla2026`**. El panel muestra el número de intentos, el puntaje promedio, la tasa de aprobación, el logro promedio por criterio, caso y nivel, y una tabla de intentos con búsqueda y orden.

> La clave solo evita que un estudiante entre por accidente; no es seguridad real. Se cambia en `frontend/src/constantes.js` (`CLAVE_PROFESOR`).

---

## Casos clínicos disponibles

| ID | Paciente | Especie | Patología |
|---|---|---|---|
| `bruno-traqueo` | Bruno | Canino | Traqueobronquitis infecciosa (Bordetella) |
| `luna-sarna` | Luna | Felino | Sarna notoédrica (*Notoedres cati*) |
| `milo-enteritis` | Milo | Felino | Enteritis parasitaria (*Toxocara cati*) |

## Niveles de dificultad

| Nivel | Examen físico | Plan farmacológico |
|---|---|---|
| Asistido | Hallazgos mostrados automáticamente | Fármacos y dosis calculados por el sistema |
| Estándar | El estudiante escribe cada maniobra para revelar el hallazgo | Selección libre, validación y calculadora de dosis |
| Crítico | Reporte semiológico redactado sin ayudas | Selección libre; dosis y duración ingresadas a mano |

## Rúbrica de evaluación

| Criterio | Peso |
|---|---|
| Identificó signos clínicos (examen físico) | 20 % |
| Anamnesis e interrogatorio dirigido | 20 % |
| Diagnóstico nosológico exacto | 25 % |
| Plan de manejo farmacológico | 20 % |
| Exámenes complementarios (−3 puntos por cada examen innecesario) | 15 % |

Los pesos se cambian en `frontend/src/components/PlanTratamiento.jsx`, y la lógica de cálculo vive en `frontend/src/utils/evaluacionClinica.js`.

---

## Estructura del proyecto

```
simulador-clinico-veterinaria/
├── backend/
│   ├── main.py             # API FastAPI: casos, chat con Ollama, exámenes, fármacos y reportes
│   ├── casos.py            # Casos clínicos (datos, hallazgos, palabras clave de evaluación)
│   ├── examenes.py         # Catálogo de exámenes complementarios
│   ├── farmacos.py         # Catálogo de fármacos y protocolo por caso
│   ├── reportes_db.py      # Guarda los intentos en reportes.json (se crea al usarse)
│   └── requirements.txt    # Dependencias de Python
├── frontend/
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── App.jsx                 # Flujo principal: inicio, ruta clínica, reporte y panel docente
│       ├── constantes.js           # URL del backend, casos, niveles, fases y clave docente
│       ├── index.css               # Sistema de diseño: colores, tipografía, tema claro/oscuro
│       ├── hooks/useTema.js        # Tema claro/oscuro (recuerda la elección)
│       ├── utils/evaluacionClinica.js  # Funciones puras de calificación
│       └── components/
│           ├── PantallaConfiguracion.jsx   # Pantalla inicial
│           ├── HeaderSimulador.jsx         # Barra superior
│           ├── NavPestanas.jsx             # Ruta clínica (pasos 1–5)
│           ├── DatosPaciente.jsx           # Paso 1: presentación del caso
│           ├── AnamnesisChat.jsx           # Paso 2: chat con el tutor
│           ├── ExamenFisico.jsx            # Paso 3: examen físico
│           ├── ExamenesComplementarios.jsx # Paso 4: laboratorio e imagen
│           ├── PlanTratamiento.jsx         # Paso 5: diagnóstico y rúbrica
│           ├── PlanFarmacologico.jsx       # Paso 5: fármacos y dosis
│           ├── ReporteCalificacion.jsx     # Reporte final
│           ├── PanelProfesor.jsx           # Panel docente
│           ├── ModalAccesoDocente.jsx      # Clave de acceso docente
│           ├── Comunes.jsx                 # Avisos, carga, diálogos, monograma
│           └── Icon.jsx                    # Íconos SVG propios
└── validacion/             # Pruebas técnicas del sistema (ver validacion/README.md)
```

---

## Configuración

Todo lo configurable del frontend está en `frontend/src/constantes.js`:

| Constante | Para qué sirve | Valor por defecto |
|---|---|---|
| `API_BASE_URL` | Dirección del backend | `http://127.0.0.1:8000` |
| `MIN_PREGUNTAS_ANAMNESIS` | Preguntas mínimas para pasar al examen físico | `3` |
| `CLAVE_PROFESOR` | Clave del panel docente | `udla2026` |

El modelo de IA se define en `backend/main.py` (`model='llama3'`).

---

## Comandos útiles (frontend)

```bash
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run lint      # revisa el código con ESLint
npm run build     # compila la versión de producción en dist/
npm run preview   # sirve la versión compilada en http://localhost:4173
```

## Validación técnica

La carpeta `validacion/` contiene las pruebas del backend, de la rúbrica, de latencia y los recorridos de extremo a extremo. Las instrucciones están en [`validacion/README.md`](validacion/README.md).

---

## Solución de problemas

**El tutor no responde o aparece un aviso rojo en el chat**
- Verifica que Ollama esté corriendo (`ollama serve`) y que descargaste el modelo (`ollama pull llama3`).
- Verifica que el backend esté activo: abre http://127.0.0.1:8000/docs; si carga, el backend está bien.
- La primera respuesta tarda más porque el modelo se carga en memoria.

**El frontend no carga o falla `npm run dev`**
- Asegúrate de estar en la carpeta `frontend/` y de haber corrido `npm install`.
- Si aparece `Cannot find native binding`, borra `node_modules` y `package-lock.json` y vuelve a correr `npm install`.

**`ModuleNotFoundError` en el backend**
- Activa el entorno virtual (`source .venv/bin/activate`) y vuelve a correr `pip install -r requirements.txt`.

**El panel docente dice "Sin conexión"**
- El backend no está corriendo en el puerto 8000. Inícialo y pulsa **Actualizar**.

**Los intentos de los estudiantes**
- Se guardan en `backend/reportes.json`, que se crea solo al enviar el primer caso. Ese archivo no se sube al repositorio.
