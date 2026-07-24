# backend/main.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import httpx
from ollama import Client
from casos import CASOS_VETERINARIOS
from farmacos import FARMACOS, CASOS_FARMACOS
from reportes_db import guardar_reporte, obtener_reportes, obtener_resumen

# Tiempo máximo de espera a Ollama antes de darlo por caído/colgado.
# Sin esto, si Ollama no responde, la petición se queda esperando
# indefinidamente y el chat de Anamnesis parece "congelado" para siempre.
OLLAMA_TIMEOUT_SEGUNDOS = 20

app = FastAPI()

# Configuramos CORS para que React pueda comunicarse con Python sin bloqueos
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PeticionChat(BaseModel):
    id_caso: str
    mensaje_estudiante: str

class CriterioReporte(BaseModel):
    nombre: str
    peso: str
    nota: float
    detalle: Optional[str] = None

class PeticionReporte(BaseModel):
    nombre_estudiante: str
    id_caso: str
    dificultad: str
    puntaje_total: float
    diagnostico_correcto: Optional[str] = None
    criterios: list[CriterioReporte]

@app.get("/api/casos")
async def listar_casos():
    return {id_caso: {"nombre": datos["nombre"], "motivo": datos["motivo_consulta"]} for id_caso, datos in CASOS_VETERINARIOS.items()}

@app.get("/api/farmacos")
async def listar_farmacos():
    return FARMACOS

@app.get("/api/caso/{id_caso}/farmacos")
async def requisitos_farmacos_caso(id_caso: str):
    if id_caso not in CASOS_VETERINARIOS:
        raise HTTPException(status_code=404, detail="Caso no encontrado")
    return CASOS_FARMACOS.get(id_caso, {"categorias_necesarias": [], "opciones_por_categoria": {}})


@app.get("/api/caso/{id_caso}")
async def obtener_info_caso(id_caso: str):
    if id_caso not in CASOS_VETERINARIOS:
        raise HTTPException(status_code=404, detail="Caso no encontrado")
    return CASOS_VETERINARIOS[id_caso]

@app.post("/api/anamnesis/chat")
async def chat_tutor_dinamico(datos: PeticionChat):
    if datos.id_caso not in CASOS_VETERINARIOS:
        raise HTTPException(status_code=404, detail="El caso clínico seleccionado no existe.")
        
    info_caso = CASOS_VETERINARIOS[datos.id_caso]
    
    prompt_sistema = f"""
    Eres {info_caso['tutor']}, tutor/a de la mascota llamada {info_caso['nombre']}.
    Datos de la mascota: Especie {info_caso['especie']}, raza {info_caso['raza']}, edad {info_caso['edad']}, peso {info_caso['peso']}, estado reproductivo: {info_caso['estado_reproductivo']}.
    Estás en la consulta de la Facultad de Medicina Veterinaria de la UDLA, te encuentras muy preocupado/a.
    
    Estos son los hechos que RECUERDAS haber vivido con tu mascota (son tu propia experiencia, no una lista externa):
    - Motivo por el que vienes: {info_caso['motivo_consulta']}
    - Todo lo que has notado en los últimos días: {info_caso['historia_clinica']}
    
    REGLAS ABSOLUTAS DE COMPORTAMIENTO:
    1. Responde con la personalidad de un dueño preocupado. Usa un lenguaje natural, sencillo y respuestas relativamente cortas.
    2. Si el estudiante te hace preguntas sobre cosas que NO están explícitamente escritas arriba (por ejemplo, si te pregunta constantes como frecuencia cardíaca, temperatura, o detalles que no se mencionan), debes responder evasivamente: "No lo sé doctor/a, no me he fijado en eso", "No lo recuerdo exactamente" o "Yo lo veo normal en ese aspecto".
    3. ¡ESTÁ COMPLETAMENTE PROHIBIDO INVENTAR DATOS MÉDICOS, SÍNTOMAS O DIAGNÓSTICOS! Si no está en tu lista, no existe para ti.
    4. NUNCA reveles que estás siguiendo un guion, una lista o "información proporcionada". Jamás uses frases como "según la información que me diste", "según mis datos", "de acuerdo a lo que me indicaste" o similares. Habla siempre en primera persona, como si esto lo hubieras vivido tú mismo/a con tu mascota — no como si estuvieras leyendo un documento.
    """
    
    try:
        cliente_ollama = Client(timeout=OLLAMA_TIMEOUT_SEGUNDOS)
        response = cliente_ollama.chat(
            model='llama3',
            messages=[
                {'role': 'system', 'content': prompt_sistema},
                {'role': 'user', 'content': datos.mensaje_estudiante}
            ]
        )
        return {"respuesta_tutor": response['message']['content']}

    except httpx.TimeoutException:
        # Ollama tardó más de OLLAMA_TIMEOUT_SEGUNDOS en responder (modelo
        # sobrecargado, computadora lenta, etc.). Se distingue de otros
        # errores para que el frontend pueda mostrar un mensaje específico.
        raise HTTPException(
            status_code=504,
            detail="El tutor está tardando demasiado en responder. Verifica que Ollama esté corriendo e intenta de nuevo."
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en Ollama Local: {str(e)}")


# ── Reportes para el profesor ──────────────────────────────────────────────
# Nota: guardar_reporte / obtener_reportes / obtener_resumen son el "repositorio"
# (backend/reportes_db.py). Hoy guardan en un archivo JSON; el día que se migre
# a una BD real, solo cambia el interior de esas funciones — estos endpoints
# no necesitan tocarse.

@app.post("/api/reportes")
async def crear_reporte(reporte: PeticionReporte):
    guardado = guardar_reporte(reporte.dict())
    return guardado

@app.get("/api/reportes")
async def listar_reportes():
    return obtener_reportes()

@app.get("/api/reportes/resumen")
async def resumen_reportes():
    return obtener_resumen()