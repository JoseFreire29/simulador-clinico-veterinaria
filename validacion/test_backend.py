"""Validación técnica del backend del Simulador Clínico Veterinario.
Ejecuta pruebas de integridad de datos, contrato de API, reglas por nivel,
manejo de errores del LLM (simulado), persistencia y concurrencia.
Salida: validacion/resultados_backend.json
"""
import json, os, sys, time, tempfile, threading, statistics
from unittest import mock

BASE = os.path.join(os.path.dirname(__file__), "..", "backend")
sys.path.insert(0, os.path.abspath(BASE))

import httpx
from fastapi.testclient import TestClient
import main, reportes_db
from casos import CASOS_VETERINARIOS
from examenes import EXAMENES_CATALOGO, CASOS_EXAMENES
from farmacos import FARMACOS, CASOS_FARMACOS

# Exporta los datos de los casos para test_evaluacion.mjs
json.dump({"casos": CASOS_VETERINARIOS, "farmacos": FARMACOS, "casos_farmacos": CASOS_FARMACOS,
           "catalogo": EXAMENES_CATALOGO, "casos_examenes": CASOS_EXAMENES},
          open(os.path.join(os.path.dirname(__file__), "datos.json"), "w"), ensure_ascii=False)

R = {"pruebas": [], "datos": {}}

def check(grupo, nombre, ok, detalle=""):
    R["pruebas"].append({"grupo": grupo, "nombre": nombre, "ok": bool(ok), "detalle": detalle})

# ---------------- 1. Integridad del contenido ----------------
CAMPOS = ["nombre", "especie", "raza", "edad", "sexo", "estado_reproductivo", "peso", "tutor",
          "motivo_consulta", "historia_clinica", "diagnosticos_diferenciales", "examen_fisiologico",
          "examenes_complementarios", "plan_terapeutico", "diagnostico_definitivo",
          "palabras_clave_diagnostico", "evolucion_cronologica", "temas_clave_anamnesis",
          "maniobras_esperadas", "hallazgos_clave_examen"]
por_caso = {}
for cid, c in CASOS_VETERINARIOS.items():
    faltan = [k for k in CAMPOS if k not in c]
    check("integridad", f"campos obligatorios {cid}", not faltan, f"faltan={faltan}")
    por_caso[cid] = {
        "especie": c["especie"], "diferenciales": len(c["diagnosticos_diferenciales"]),
        "temas_anamnesis": len(c["temas_clave_anamnesis"]),
        "palabras_anamnesis": sum(len(t["palabras_clave"]) for t in c["temas_clave_anamnesis"]),
        "maniobras": len(c["maniobras_esperadas"]), "hallazgos_clave": len(c["hallazgos_clave_examen"]),
        "examenes_relevantes": len(c["examenes_complementarios"]),
        "constantes": len(c["examen_fisiologico"]["constantes"]),
        "palabras_diagnostico": len(c["palabras_clave_diagnostico"]),
        "categorias_farmaco": len(CASOS_FARMACOS.get(cid, {}).get("categorias_necesarias", [])),
    }
    mapa = CASOS_EXAMENES.get(cid, {})
    inval = [k for k in mapa if k not in EXAMENES_CATALOGO]
    check("integridad", f"exámenes mapeados existen en catálogo ({cid})", not inval, f"inexistentes={inval}")
    sin_res = [v for v in mapa.values() if v not in c["examenes_complementarios"]]
    check("integridad", f"mapa→resultado del caso ({cid})", not sin_res, f"sin resultado={sin_res}")
    no_map = [k for k in c["examenes_complementarios"] if k not in mapa.values()]
    check("integridad", f"todo resultado del caso es solicitable ({cid})", not no_map, f"no mapeados={no_map}")
R["datos"]["por_caso"] = por_caso

inval_f, cat_mal = [], []
for cid, req in CASOS_FARMACOS.items():
    for cat, ops in req["opciones_por_categoria"].items():
        for o in ops:
            if o not in FARMACOS: inval_f.append(o)
            elif FARMACOS[o]["categoria_funcional"] != cat: cat_mal.append(o)
check("integridad", "fármacos de cada caso existen en el vademécum", not inval_f, str(inval_f))
check("integridad", "categoría funcional coherente", not cat_mal, str(cat_mal))
check("integridad", "todo fármaco declara fuente", all(f.get("fuente") for f in FARMACOS.values()))
cats_ex = {}
for e in EXAMENES_CATALOGO.values(): cats_ex[e["categoria"]] = cats_ex.get(e["categoria"], 0) + 1
cats_f = {}
for f in FARMACOS.values(): cats_f[f["categoria_funcional"]] = cats_f.get(f["categoria_funcional"], 0) + 1
R["datos"]["catalogo"] = {
    "examenes_total": len(EXAMENES_CATALOGO), "examenes_por_categoria": cats_ex,
    "examenes_laboratorio": sum(1 for e in EXAMENES_CATALOGO.values() if e["tipo"] == "laboratorio"),
    "examenes_imagen": sum(1 for e in EXAMENES_CATALOGO.values() if e["tipo"] == "imagenologia"),
    "farmacos_total": len(FARMACOS), "farmacos_por_categoria": cats_f,
    "farmacos_dosis_lineal": sum(1 for f in FARMACOS.values() if f.get("dosis_mg_kg") is not None),
    "farmacos_formula_especial": sum(1 for f in FARMACOS.values() if f.get("formula_especial")),
    "casos_con_requisitos_farmaco": sum(1 for r in CASOS_FARMACOS.values() if r["categorias_necesarias"]),
}

# ---------------- 2. Contrato de la API ----------------
cli = TestClient(main.app)
r = cli.get("/api/casos"); check("api", "GET /api/casos", r.status_code == 200 and len(r.json()) == 3)
r = cli.get("/api/examenes"); check("api", "GET /api/examenes", r.status_code == 200 and len(r.json()) == len(EXAMENES_CATALOGO))
r = cli.get("/api/farmacos"); check("api", "GET /api/farmacos", r.status_code == 200 and len(r.json()) == len(FARMACOS))
for cid in CASOS_VETERINARIOS:
    check("api", f"GET /api/caso/{cid}", cli.get(f"/api/caso/{cid}").status_code == 200)
    check("api", f"GET /api/caso/{cid}/farmacos", cli.get(f"/api/caso/{cid}/farmacos").status_code == 200)
check("api", "caso inexistente → 404", cli.get("/api/caso/xx").status_code == 404)
check("api", "fármacos de caso inexistente → 404", cli.get("/api/caso/xx/farmacos").status_code == 404)
check("api", "examen de caso inexistente → 404",
      cli.post("/api/caso/xx/examen", json={"id_caso": "xx", "examen_id": "alt", "dificultad": "1"}).status_code == 404)
check("api", "examen no catalogado → 404",
      cli.post("/api/caso/bruno-traqueo/examen", json={"id_caso": "bruno-traqueo", "examen_id": "zzz", "dificultad": "1"}).status_code == 404)
check("api", "payload inválido → 422", cli.post("/api/anamnesis/chat", json={"id_caso": "bruno-traqueo"}).status_code == 422)

# ---------------- 3. Reglas de revelación por nivel ----------------
viol = {"1": 0, "2": 0, "3": 0}; total = 0; relevantes = 0
for cid in CASOS_VETERINARIOS:
    for eid in EXAMENES_CATALOGO:
        rel = eid in CASOS_EXAMENES.get(cid, {})
        for niv in ("1", "2", "3"):
            total += 1
            d = cli.post(f"/api/caso/{cid}/examen", json={"id_caso": cid, "examen_id": eid, "dificultad": niv}).json()
            if d["es_relevante"] != rel: viol[niv] += 1; continue
            if niv == "1":
                ok = (d["resultado"] is not None and d["interpretacion"] is not None) if rel else (d["resultado"] is None and d["interpretacion"] is None)
            elif niv == "2":
                ok = d["resultado"] is not None and d["interpretacion"] is not None
            else:
                ok = d["resultado"] is not None and d["interpretacion"] is None
            if rel and niv == "1": relevantes += 1
            if not ok: viol[niv] += 1
check("niveles", f"reglas de revelación en {total} solicitudes", sum(viol.values()) == 0, str(viol))
R["datos"]["niveles"] = {"solicitudes": total, "violaciones": viol, "combinaciones_relevantes": relevantes}
# separación valores/interpretación
v, i = main.separar_interpretacion("Leucocitos 10. Interpretación: Leucocitosis.")
check("niveles", "separar_interpretacion con marcador", v == "Leucocitos 10." and i == "Leucocitosis.")
v, i = main.separar_interpretacion("Positivo a Bordetella.")
check("niveles", "separar_interpretacion sin marcador", i is None)
sin_marcador = sum(1 for c in CASOS_VETERINARIOS.values() for t in c["examenes_complementarios"].values() if "Interpretación:" not in t)
R["datos"]["resultados_sin_marcador_interpretacion"] = sin_marcador

# ---------------- 4. Integración con el LLM (simulada) ----------------
capturado = {}
class FakeClient:
    def __init__(self, timeout=None): capturado["timeout"] = timeout
    def chat(self, model, messages):
        capturado["model"] = model; capturado["messages"] = messages
        return {"message": {"content": "No lo sé doctor/a, no me he fijado en eso."}}
with mock.patch.object(main, "Client", FakeClient):
    r = cli.post("/api/anamnesis/chat", json={"id_caso": "bruno-traqueo", "mensaje_estudiante": "¿Está vacunado?"})
    sp = capturado["messages"][0]["content"]
    check("llm", "respuesta 200 con campo respuesta_tutor", r.status_code == 200 and "respuesta_tutor" in r.json())
    check("llm", "modelo llama3 y timeout 20 s", capturado["model"] == "llama3" and capturado["timeout"] == 20)
    check("llm", "prompt de sistema incluye identidad del tutor y del paciente", "Daniela Rojas" in sp and "Bruno" in sp)
    check("llm", "prompt incluye historia clínica del caso", "guardería" in sp)
    check("llm", "prompt contiene regla anti-invención", "PROHIBIDO INVENTAR" in sp)
    check("llm", "prompt NO expone diferenciales ni campos de evaluación", "diagnostico_definitivo" not in sp and "Colapso traqueal" not in sp and "palabras_clave" not in sp)
    check("llm", "solo se envía el turno actual (sin historial)", len(capturado["messages"]) == 2)
    R["datos"]["prompt_sistema_caracteres"] = {cid: None for cid in CASOS_VETERINARIOS}
    for cid in CASOS_VETERINARIOS:
        cli.post("/api/anamnesis/chat", json={"id_caso": cid, "mensaje_estudiante": "hola"})
        txt = capturado["messages"][0]["content"]
        R["datos"]["prompt_sistema_caracteres"][cid] = len(txt)
        # verificar que el diagnóstico definitivo no se filtra
        check("llm", f"sin fuga de diagnóstico en prompt ({cid})", CASOS_VETERINARIOS[cid]["diagnostico_definitivo"] not in txt)
class TimeoutClient(FakeClient):
    def chat(self, **k): raise httpx.ReadTimeout("timeout")
class ErrorClient(FakeClient):
    def chat(self, **k): raise ConnectionError("Ollama no disponible")
with mock.patch.object(main, "Client", TimeoutClient):
    r = cli.post("/api/anamnesis/chat", json={"id_caso": "luna-sarna", "mensaje_estudiante": "hola"})
    check("llm", "timeout del LLM → 504 con mensaje guía", r.status_code == 504, r.json().get("detail", ""))
with mock.patch.object(main, "Client", ErrorClient):
    r = cli.post("/api/anamnesis/chat", json={"id_caso": "luna-sarna", "mensaje_estudiante": "hola"})
    check("llm", "LLM caído → 500 controlado", r.status_code == 500)
check("llm", "caso inexistente en chat → 404",
      cli.post("/api/anamnesis/chat", json={"id_caso": "zz", "mensaje_estudiante": "hola"}).status_code == 404)

# ---------------- 5. Persistencia y analítica ----------------
tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".json"); tmp.close(); os.unlink(tmp.name)
reportes_db.RUTA_ARCHIVO = tmp.name
check("persistencia", "resumen vacío sin archivo", cli.get("/api/reportes/resumen").json()["total_intentos"] == 0)
def rep(nombre, caso, dif, notas):
    crit = [{"nombre": n, "peso": p, "nota": v} for (n, p), v in zip(
        [("Identificó signos clínicos", "20%"), ("Anamnesis e Interrogatorio Dirigido", "20%"),
         ("Diagnóstico Nosológico Exacto", "25%"), ("Plan de Manejo Farmacológico", "20%"),
         ("Exámenes Complementarios", "15%")], notas)]
    return {"nombre_estudiante": nombre, "id_caso": caso, "dificultad": dif, "puntaje_total": sum(notas), "criterios": crit}
r1 = cli.post("/api/reportes", json=rep("A", "bruno-traqueo", "1", [20, 20, 25, 20, 15])).json()
r2 = cli.post("/api/reportes", json=rep("B", "bruno-traqueo", "3", [10, 10, 0, 10, 5])).json()
check("persistencia", "id incremental y fecha ISO", r1["id"] == 1 and r2["id"] == 2 and "T" in r1["fecha"])
s = cli.get("/api/reportes/resumen").json()
check("persistencia", "promedio por caso correcto", s["promedio_por_caso"]["bruno-traqueo"] == 67.5, str(s["promedio_por_caso"]))
check("persistencia", "promedio por criterio correcto", s["promedio_por_criterio"]["Diagnóstico Nosológico Exacto"] == 12.5)
check("persistencia", "promedio por dificultad correcto", s["promedio_por_dificultad"] == {"1": 100.0, "3": 35.0})
lst = cli.get("/api/reportes").json()
check("persistencia", "orden descendente por fecha", lst[0]["id"] == 2)
# concurrencia
N = 100
def w(k): reportes_db.guardar_reporte(rep(f"c{k}", "milo-enteritis", "2", [1, 1, 1, 1, 1]))
ths = [threading.Thread(target=w, args=(k,)) for k in range(N)]
t0 = time.perf_counter(); [t.start() for t in ths]; [t.join() for t in ths]; dt = time.perf_counter() - t0
todos = reportes_db.obtener_reportes()
ids = [x["id"] for x in todos]
check("persistencia", f"{N} escrituras concurrentes sin pérdida ni ids duplicados",
      len(todos) == N + 2 and len(set(ids)) == len(ids), f"registros={len(todos)}")
R["datos"]["concurrencia"] = {"escrituras": N, "segundos": round(dt, 3), "registros_finales": len(todos)}
# costo de escritura con archivo creciente
tiempos = []
for k in range(400):
    t0 = time.perf_counter(); reportes_db.guardar_reporte(rep("x", "luna-sarna", "2", [1, 1, 1, 1, 1])); tiempos.append((time.perf_counter() - t0) * 1000)
R["datos"]["escritura_json_ms"] = {"n_inicial": N + 2, "n_final": N + 402,
    "media_primeras_50": round(statistics.mean(tiempos[:50]), 3), "media_ultimas_50": round(statistics.mean(tiempos[-50:]), 3),
    "tamano_archivo_kb": round(os.path.getsize(tmp.name) / 1024, 1)}
os.unlink(tmp.name)

# Registros de prueba interna del equipo (reportes.json original)
with open(os.path.join(BASE, "reportes.json"), encoding="utf-8") as f:
    orig = json.load(f)
R["datos"]["reportes_internos"] = {"n": len(orig),
    "versiones_rubrica": sorted({len(x["criterios"]) for x in orig}),
    "casos": sorted({x["id_caso"] for x in orig})}

ok = sum(p["ok"] for p in R["pruebas"])
R["resumen"] = {"total": len(R["pruebas"]), "aprobadas": ok}
by = {}
for p in R["pruebas"]:
    g = by.setdefault(p["grupo"], [0, 0]); g[0] += 1; g[1] += p["ok"]
R["resumen"]["por_grupo"] = by
json.dump(R, open(os.path.join(os.path.dirname(__file__), "resultados_backend.json"), "w"), ensure_ascii=False, indent=2)
print(json.dumps(R["resumen"], ensure_ascii=False))
for p in R["pruebas"]:
    if not p["ok"]: print("FALLA:", p)
