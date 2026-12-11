"""Mide latencia de los endpoints deterministas con el servidor Uvicorn real."""
import subprocess, time, statistics, json, os, sys, shutil, tempfile
import httpx

back = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
tmpdir = tempfile.mkdtemp()
for f in os.listdir(back):
    if f.endswith(".py"): shutil.copy(os.path.join(back, f), tmpdir)
proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "main:app", "--port", "8765", "--log-level", "warning"], cwd=tmpdir)
base = "http://127.0.0.1:8765"
for _ in range(50):
    try:
        httpx.get(base + "/api/casos"); break
    except Exception:
        time.sleep(0.2)
N = 300
casos = [
    ("GET /api/casos", "get", "/api/casos", None),
    ("GET /api/caso/{id}", "get", "/api/caso/milo-enteritis", None),
    ("GET /api/examenes", "get", "/api/examenes", None),
    ("GET /api/farmacos", "get", "/api/farmacos", None),
    ("POST /api/caso/{id}/examen", "post", "/api/caso/bruno-traqueo/examen", {"id_caso": "bruno-traqueo", "examen_id": "pcr_panel_respiratorio", "dificultad": "3"}),
    ("POST /api/reportes", "post", "/api/reportes", {"nombre_estudiante": "t", "id_caso": "luna-sarna", "dificultad": "2", "puntaje_total": 50, "criterios": [{"nombre": "x", "peso": "20%", "nota": 10}]}),
    ("GET /api/reportes/resumen", "get", "/api/reportes/resumen", None),
]
out = {}
with httpx.Client(base_url=base) as c:
    for nombre, m, url, body in casos:
        for _ in range(10):
            (c.get(url) if m == "get" else c.post(url, json=body))
        ts = []
        for _ in range(N):
            t0 = time.perf_counter()
            r = (c.get(url) if m == "get" else c.post(url, json=body))
            ts.append((time.perf_counter() - t0) * 1000)
            assert r.status_code == 200, (nombre, r.status_code)
        ts.sort()
        out[nombre] = {"n": N, "media_ms": round(statistics.mean(ts), 2), "mediana_ms": round(statistics.median(ts), 2),
                       "p95_ms": round(ts[int(0.95 * N) - 1], 2), "bytes": len(r.content)}
proc.terminate()
json.dump(out, open(os.path.join(os.path.dirname(__file__), "resultados_latencia.json"), "w"), ensure_ascii=False, indent=2)
print(json.dumps(out, indent=1, ensure_ascii=False))
