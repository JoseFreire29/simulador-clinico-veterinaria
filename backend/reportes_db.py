# backend/reportes_db.py
"""
Repositorio de reportes de calificación.

Hoy la implementación interna es un archivo JSON local (reportes.json).
El día que se migre a producción con PostgreSQL (o cualquier otra BD),
solo se reescribe el CONTENIDO de estas funciones — el resto del backend
(main.py) y el frontend nunca se enteran del cambio, porque siguen
llamando a las mismas funciones con la misma firma (mismo patrón que ya
usamos en evaluacionClinica.js para el frontend).
"""
import json
import os
from datetime import datetime, timezone
from threading import Lock

RUTA_ARCHIVO = os.path.join(os.path.dirname(__file__), "reportes.json")

# Evita que dos peticiones simultáneas lean/escriban el archivo a la vez
# y se pisen los datos (condición de carrera). Con una BD real esto lo
# resuelve el motor de la base de datos; con un archivo, lo resolvemos nosotros.
_lock = Lock()


def _leer_todos() -> list:
    if not os.path.exists(RUTA_ARCHIVO):
        return []
    with open(RUTA_ARCHIVO, "r", encoding="utf-8") as f:
        contenido = f.read().strip()
        if not contenido:
            return []
        return json.loads(contenido)


def _escribir_todos(reportes: list) -> None:
    with open(RUTA_ARCHIVO, "w", encoding="utf-8") as f:
        json.dump(reportes, f, ensure_ascii=False, indent=2)


def guardar_reporte(reporte: dict) -> dict:
    """
    Agrega un nuevo reporte al almacenamiento. Le asigna un id incremental
    y una fecha (UTC) automáticamente.
    """
    with _lock:
        reportes = _leer_todos()
        nuevo_id = max((r.get("id", 0) for r in reportes), default=0) + 1
        reporte_completo = {
            "id": nuevo_id,
            "fecha": datetime.now(timezone.utc).isoformat(),
            **reporte,
        }
        reportes.append(reporte_completo)
        _escribir_todos(reportes)
        return reporte_completo


def obtener_reportes() -> list:
    """Devuelve todos los reportes guardados, del más reciente al más antiguo."""
    with _lock:
        reportes = _leer_todos()
        return sorted(reportes, key=lambda r: r.get("fecha", ""), reverse=True)


def obtener_resumen() -> dict:
    """
    Calcula promedios agregados por criterio, por caso y por dificultad.
    Esta es la vista que responde directamente "¿en qué debe reforzar el grupo?".
    """
    reportes = obtener_reportes()
    if not reportes:
        return {
            "total_intentos": 0,
            "promedio_por_criterio": {},
            "promedio_por_caso": {},
            "promedio_por_dificultad": {},
        }

    # Promedio por criterio (ej. "Anamnesis e Interrogatorio Dirigido": 62.3)
    acumulado_criterio, conteo_criterio = {}, {}
    for r in reportes:
        for c in r.get("criterios", []):
            nombre = c.get("nombre", "Sin nombre")
            nota = c.get("nota", 0)
            acumulado_criterio[nombre] = acumulado_criterio.get(nombre, 0) + nota
            conteo_criterio[nombre] = conteo_criterio.get(nombre, 0) + 1
    promedio_por_criterio = {
        nombre: round(acumulado_criterio[nombre] / conteo_criterio[nombre], 1)
        for nombre in acumulado_criterio
    }

    # Promedio por caso (ej. "bruno-traqueo": 58.1)
    acumulado_caso, conteo_caso = {}, {}
    for r in reportes:
        caso = r.get("id_caso", "desconocido")
        acumulado_caso[caso] = acumulado_caso.get(caso, 0) + r.get("puntaje_total", 0)
        conteo_caso[caso] = conteo_caso.get(caso, 0) + 1
    promedio_por_caso = {
        caso: round(acumulado_caso[caso] / conteo_caso[caso], 1)
        for caso in acumulado_caso
    }

    # Promedio por dificultad (ej. "2": 44.6)
    acumulado_dif, conteo_dif = {}, {}
    for r in reportes:
        dif = r.get("dificultad", "desconocido")
        acumulado_dif[dif] = acumulado_dif.get(dif, 0) + r.get("puntaje_total", 0)
        conteo_dif[dif] = conteo_dif.get(dif, 0) + 1
    promedio_por_dificultad = {
        dif: round(acumulado_dif[dif] / conteo_dif[dif], 1)
        for dif in acumulado_dif
    }

    return {
        "total_intentos": len(reportes),
        "promedio_por_criterio": promedio_por_criterio,
        "promedio_por_caso": promedio_por_caso,
        "promedio_por_dificultad": promedio_por_dificultad,
    }