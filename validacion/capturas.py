"""Capturas reales de la interfaz (sin LLM: el chat devuelve error y solo se usa para desbloquear pestañas)."""
import subprocess, time, os, sys, shutil, tempfile, httpx
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "figuras", "capturas"); os.makedirs(OUT, exist_ok=True)
tmp = tempfile.mkdtemp()
for f in os.listdir(os.path.join(ROOT, "backend")):
    if f.endswith(".py"): shutil.copy(os.path.join(ROOT, "backend", f), tmp)
back = subprocess.Popen([sys.executable, "-m", "uvicorn", "main:app", "--port", "8000", "--log-level", "warning"], cwd=tmp)
front = subprocess.Popen(["npx", "vite", "preview", "--port", "4173", "--strictPort"], cwd=os.path.join(ROOT, "frontend"),
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(60):
    try:
        httpx.get("http://127.0.0.1:8000/api/casos"); httpx.get("http://127.0.0.1:4173"); break
    except Exception: time.sleep(0.3)

def shot(page, name, full=False):
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(OUT, name), full_page=full)

def ir_a_fase(page, nombre):
    """Cambia de fase con la ruta clínica de la barra lateral."""
    page.click(f".ruta-paso:has-text('{nombre}')")

def iniciar(page, nombre, caso="bruno-traqueo", dificultad="1"):
    page.goto("http://127.0.0.1:4173"); page.wait_for_selector("#input-nombre-estudiante")
    page.fill("#input-nombre-estudiante", nombre)
    page.click(f"label.opcion:has(input[name=caso][value='{caso}'])")
    page.click(f"label.opcion:has(input[name=dificultad][value='{dificultad}'])")
    page.wait_for_timeout(500)

def recorrido(page, nombre, dificultad, capturar):
    iniciar(page, nombre, dificultad=dificultad)
    if capturar: shot(page, "01_configuracion.png")
    page.click("button:has-text('Comenzar consulta')")
    page.wait_for_timeout(600)
    if capturar: shot(page, "02_presentacion.png")
    ir_a_fase(page, "Anamnesis")
    for q in ["¿Hace cuántos días empezó?", "¿Está vacunado contra Bordetella?", "¿Estuvo en contacto con otros perros?"]:
        page.fill("#input-pregunta", q); page.keyboard.press("Enter")
        page.wait_for_function("() => !document.querySelector('#input-pregunta').disabled", timeout=40000)
    ir_a_fase(page, "Examen físico")
    if dificultad == "2":
        for m in ["Palpación traqueal", "Inspección de la cavidad oral"]:
            page.fill("#input-maniobra", m); page.keyboard.press("Enter"); page.wait_for_timeout(200)
    elif dificultad == "3":
        page.fill("#textarea-reporte", "Reflejo tusígeno positivo con tos seca; ruidos bronquiales aumentados, sin crepitaciones; hidratación adecuada.")
    if capturar: shot(page, "03_examen_fisico.png", full=True)
    page.click("button:has-text('Registrar examen físico')")
    ir_a_fase(page, "Complementarios")
    page.wait_for_selector(".examen-nombre:text-is('Hemograma Completo')")
    for ex in ["Hemograma Completo", "PCR Panel Respiratorio", "Radiografía Cervicotorácica"] + (["ALT"] if dificultad != "1" else []):
        page.click(f".examen-nombre:text-is('{ex}')"); page.wait_for_timeout(250)
    for b in page.locator(".examen-toggle").all()[:2]:
        b.click()
    if capturar:
        page.evaluate("window.scrollTo(0, 0)")
        shot(page, "04_complementarios.png")
    page.click("button:has-text('Registrar pedido de exámenes')")
    ir_a_fase(page, "Diagnóstico")
    page.fill("#diag", "Traqueobronquitis infecciosa canina por Bordetella" if dificultad != "3" else "Colapso traqueal")
    page.fill("#tx", "Reposo relativo, uso de arnés y control en 7 días.")
    if dificultad != "1":
        page.check("label.farmaco:has-text('Doxiciclina') input")
        if dificultad == "2":
            page.click("button:has-text('Validar selección')"); page.wait_for_timeout(300)
        else:
            page.fill("[id='dosis-doxiciclina']", "240 mg PO SID"); page.fill("[id='dias-doxiciclina']", "10")
    if capturar:
        page.locator("#titulo-farmaco").scroll_into_view_if_needed(); shot(page, "05_plan_farmacologico.png")
    page.click("button[type=submit]:has-text('Enviar y ver calificación')")
    page.click(".dialogo button:has-text('Enviar y ver calificación')"); page.wait_for_timeout(1500)
    if capturar: shot(page, "06_reporte.png", full=True)

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 1280, "height": 900}, device_scale_factor=1.5)
    recorrido(page, "Estudiante de prueba A", "2", True)
    recorrido(page, "Estudiante de prueba B", "1", False)
    recorrido(page, "Estudiante de prueba C", "3", False)
    page.goto("http://127.0.0.1:4173"); page.click("button:has-text('Acceso docente')")
    page.fill("#input-clave-docente", "udla2026"); page.click("button:has-text('Entrar al panel')"); page.wait_for_timeout(1200)
    shot(page, "07_panel_profesor.png", full=True)
    # captura del chat mostrando el manejo de error cuando el LLM no está disponible
    iniciar(page, "Prueba"); page.click("button:has-text('Comenzar consulta')")
    ir_a_fase(page, "Anamnesis"); page.fill("#input-pregunta", "Buenos días, ¿qué le pasa a Bruno?"); page.keyboard.press("Enter")
    page.wait_for_function("() => !document.querySelector('#input-pregunta').disabled", timeout=40000)
    shot(page, "08_chat_sin_llm.png")
    b.close()
back.terminate(); front.terminate()
print(os.listdir(OUT))
