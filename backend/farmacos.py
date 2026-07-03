# backend/farmacos.py
# Fuente única: PDFs del repositorio del proyecto.
# - inventario_fa_rmacos.pdf
# - Antibiotic Use Guidelines for Companion Animal Practice, 2nd ed.
# - WSAVA Medical Pain
# - WSAVA Perceived Levels of Pain
# - 2024 AAHA Fluid Therapy Guidelines
# No se usó ninguna fuente externa.

FARMACOS = {
    # ---------------- ANALGÉSICOS ----------------
    "buprenorfina": {"nombre": "Buprenorfina", "categoria_funcional": "analgesico",
        "dosis_mg_kg": 0.02, "via": "IV", "frecuencia": "multimodal",
        "fuente": "inventario_fa_rmacos.pdf; WSAVA Medical Pain — 'Mild to moderate pain'"},
    "fentanilo": {"nombre": "Fentanilo", "categoria_funcional": "analgesico",
        "dosis_mg_kg": None, "dosis_texto": "3-5 mcg/kg/h", "via": "Infusión (CRI)",
        "frecuencia": "continua", "fuente": "inventario_fa_rmacos.pdf"},
    "tramadol": {"nombre": "Tramadol", "categoria_funcional": "analgesico",
        "dosis_mg_kg": 4, "via": "PO", "frecuencia": "según protocolo",
        "fuente": "inventario_fa_rmacos.pdf"},
    "meloxicam": {"nombre": "Meloxicam", "categoria_funcional": "analgesico",
        "dosis_mg_kg": 0.1, "dosis_carga_mg_kg": 0.2, "via": "IV/PO", "frecuencia": "SID",
        "fuente": "inventario_fa_rmacos.pdf; WSAVA Medical Pain — 'Mild to moderate pain'"},
    "dipirona": {"nombre": "Dipirona (Metamizol)", "categoria_funcional": "analgesico",
        "dosis_mg_kg": 25, "via": "IV/IM", "frecuencia": "según protocolo",
        "fuente": "inventario_fa_rmacos.pdf"},
    "gabapentina": {"nombre": "Gabapentina", "categoria_funcional": "analgesico",
        "dosis_mg_kg": 10, "via": "PO", "frecuencia": "q8h perros / q12h gatos",
        "fuente": "inventario_fa_rmacos.pdf; WSAVA Medical Pain — dolor con componente neuropático"},
    "codeina": {"nombre": "Codeína", "categoria_funcional": "analgesico",
        "dosis_mg_kg": 1.25, "dosis_texto": "0.5-2 mg/kg", "via": "PO", "frecuencia": "según protocolo",
        "fuente": "inventario_fa_rmacos.pdf"},

    # ---------------- ANTIEMÉTICOS ----------------
    "maropitant": {"nombre": "Maropitant", "categoria_funcional": "antiemetico",
        "dosis_mg_kg": 1, "via": "IV/SC", "frecuencia": "SID",
        "fuente": "inventario_fa_rmacos.pdf; WSAVA Medical Pain — adyuvante GI"},
    "ondansetron": {"nombre": "Ondansetrón", "categoria_funcional": "antiemetico",
        "dosis_mg_kg": 0.5, "via": "IV", "frecuencia": "según protocolo",
        "fuente": "inventario_fa_rmacos.pdf"},
    "metoclopramida": {"nombre": "Metoclopramida", "categoria_funcional": "antiemetico",
        "dosis_mg_kg": 1.5, "dosis_texto": "1-2 mg/kg/24h", "via": "Infusión (CRI)", "frecuencia": "/24h",
        "fuente": "inventario_fa_rmacos.pdf"},
    "dolasetron": {"nombre": "Dolasetrón", "categoria_funcional": "antiemetico",
        "dosis_mg_kg": 0.6, "via": "IV", "frecuencia": "según protocolo",
        "fuente": "inventario_fa_rmacos.pdf"},

    # ---------------- ANTIBIÓTICOS ----------------
    "doxiciclina": {"nombre": "Doxiciclina", "categoria_funcional": "antibiotico",
        "dosis_mg_kg": 10, "via": "PO", "frecuencia": "SID", "duracion": "7-14 días",
        "fuente": "Antibiotic Use Guidelines 2nd ed. — Tabla 1, Tracheitis and bronchitis"},
    "amoxicilina": {"nombre": "Amoxicilina", "categoria_funcional": "antibiotico",
        "dosis_mg_kg": 10, "via": "PO", "frecuencia": "SID", "duracion": "7-14 días",
        "fuente": "Antibiotic Use Guidelines 2nd ed. — Tabla 1, Tracheitis and bronchitis"},
    "enrofloxacina": {"nombre": "Enrofloxacina", "categoria_funcional": "antibiotico",
        "dosis_mg_kg": 5, "via": "IV/SC/PO", "frecuencia": "SID",
        "fuente": "inventario_fa_rmacos.pdf; Antibiotic Use Guidelines 2nd ed. — combinación en neumonía/pyothorax complicados"},
    "ampicilina_sulbactam": {"nombre": "Ampicilina-Sulbactam", "categoria_funcional": "antibiotico",
        "dosis_mg_kg": 20, "dosis_texto": "20-25 mg/kg", "via": "IV", "frecuencia": "TID",
        "fuente": "inventario_fa_rmacos.pdf; Antibiotic Use Guidelines 2nd ed. — neumonía hospitalizada"},

    # ---------------- ANTIPARASITARIOS ----------------
    "fenbendazol": {"nombre": "Fenbendazol", "categoria_funcional": "antiparasitario",
        "dosis_mg_kg": 50, "via": "PO", "frecuencia": "q24h", "duracion": "5 días",
        "fuente": "Antibiotic Use Guidelines 2nd ed. — 6.4.6 Giardiasis (1ra elección)"},
    "metronidazol": {"nombre": "Metronidazol", "categoria_funcional": "antiparasitario",
        "dosis_mg_kg": 25, "via": "PO", "frecuencia": "q12h", "duracion": "5 días",
        "fuente": "Antibiotic Use Guidelines 2nd ed. — 6.4.6 Giardiasis (refractarios)",
        "nota": "Inventario también registra una dosis distinta (10 mg/kg IV) para uso antibacteriano general, no ligada a un caso actual."},

    # ---------------- GASTROPROTECTORES ----------------
    "omeprazol": {"nombre": "Omeprazol", "categoria_funcional": "gastroproteccion",
        "dosis_mg_kg": 1, "via": "IV/PO", "frecuencia": "SID", "fuente": "inventario_fa_rmacos.pdf"},
    "pantoprazol": {"nombre": "Pantoprazol", "categoria_funcional": "gastroproteccion",
        "dosis_mg_kg": 1, "via": "IV", "frecuencia": "SID", "fuente": "inventario_fa_rmacos.pdf"},
    "ranitidina": {"nombre": "Ranitidina", "categoria_funcional": "gastroproteccion",
        "dosis_mg_kg": 2, "via": "IV", "frecuencia": "según protocolo", "fuente": "inventario_fa_rmacos.pdf"},
    "sucralfato": {"nombre": "Sucralfato", "categoria_funcional": "gastroproteccion",
        "dosis_mg_kg": None, "dosis_texto": "0.5-1 g/paciente", "via": "PO", "frecuencia": "según protocolo",
        "fuente": "inventario_fa_rmacos.pdf"},

    # ---------------- HEPÁTICO / DIGESTIVO ----------------
    "acido_ursodesoxicolico": {"nombre": "Ácido Ursodesoxicólico", "categoria_funcional": "hepatico",
        "dosis_mg_kg": 12.5, "dosis_texto": "10-15 mg/kg", "via": "PO", "frecuencia": "según protocolo",
        "fuente": "inventario_fa_rmacos.pdf"},
    "same": {"nombre": "SAMe (S-Adenosil-L-Metionina)", "categoria_funcional": "hepatico",
        "dosis_mg_kg": 20, "via": "PO", "frecuencia": "según protocolo", "fuente": "inventario_fa_rmacos.pdf"},
    "lactulosa": {"nombre": "Lactulosa", "categoria_funcional": "hepatico",
        "dosis_mg_kg": None, "dosis_texto": "0.5 mL/kg", "via": "PO", "frecuencia": "según protocolo",
        "fuente": "inventario_fa_rmacos.pdf"},

    # ---------------- FLUIDOTERAPIA ----------------
    "ringer_lactato": {"nombre": "Ringer Lactato", "categoria_funcional": "fluidoterapia",
        "dosis_mg_kg": None, "via": "IV", "frecuencia": "mantenimiento + déficit",
        "formula_especial": "deficit_L = peso_kg * %deshidratacion_decimal",
        "fuente": "2024 AAHA Fluid Therapy Guidelines — Box 3"},
    "solucion_salina": {"nombre": "Solución Salina 0.9%", "categoria_funcional": "fluidoterapia",
        "dosis_mg_kg": None, "dosis_texto": "según requerimiento", "via": "IV",
        "fuente": "inventario_fa_rmacos.pdf"},
    "albumina_humana": {"nombre": "Albúmina Humana 25%", "categoria_funcional": "fluidoterapia",
        "dosis_mg_kg": None, "dosis_texto": "dosis respuesta", "via": "IV",
        "fuente": "inventario_fa_rmacos.pdf"},
    "plasma_fresco": {"nombre": "Plasma Fresco Congelado", "categoria_funcional": "fluidoterapia",
        "dosis_mg_kg": None, "dosis_texto": "10-20 mL/kg", "via": "IV", "fuente": "inventario_fa_rmacos.pdf"},

    # ---------------- OTROS (sin caso asignado — solo trazabilidad) ----------------
    "gluconato_calcio": {"nombre": "Gluconato de Calcio 10%", "categoria_funcional": "electrolito",
        "dosis_mg_kg": None, "dosis_texto": "0.5-1.5 mL/kg", "via": "IV (lento)", "fuente": "inventario_fa_rmacos.pdf"},
    "insulina": {"nombre": "Insulina (Rápida/NPH)", "categoria_funcional": "endocrino",
        "dosis_mg_kg": None, "dosis_texto": "según curva de glucosa", "via": "SC/IV", "fuente": "inventario_fa_rmacos.pdf"},
    "mirtazapina": {"nombre": "Mirtazapina", "categoria_funcional": "estimulante_apetito",
        "dosis_mg_kg": None, "dosis_texto": "1.88-3.75 mg/gato (o dosis canina)", "via": "PO/Transdermal",
        "fuente": "inventario_fa_rmacos.pdf"},
    "diazepam_midazolam": {"nombre": "Diazepam / Midazolam", "categoria_funcional": "estimulante_apetito",
        "dosis_mg_kg": None, "dosis_texto": "dosis baja (estimulante apetito)", "via": "IV",
        "fuente": "inventario_fa_rmacos.pdf"},
    "pimobendan": {"nombre": "Pimobendan", "categoria_funcional": "cardiaco",
        "dosis_mg_kg": 0.375, "dosis_texto": "0.25-0.5 mg/kg", "via": "PO", "fuente": "inventario_fa_rmacos.pdf"},
    "furosemida": {"nombre": "Furosemida", "categoria_funcional": "diuretico",
        "dosis_mg_kg": 3, "dosis_texto": "2-4 mg/kg", "via": "IV/IM/PO", "fuente": "inventario_fa_rmacos.pdf"},
    "apomorfina": {"nombre": "Apomorfina", "categoria_funcional": "emetico",
        "dosis_mg_kg": 0.03, "via": "IV/Conjuntival", "fuente": "inventario_fa_rmacos.pdf"},
    "atropina": {"nombre": "Atropina", "categoria_funcional": "anticolinergico",
        "dosis_mg_kg": 0.03, "dosis_texto": "0.02-0.04 mg/kg", "via": "IV/IM/SC", "fuente": "inventario_fa_rmacos.pdf"},
    "fenobarbital": {"nombre": "Fenobarbital", "categoria_funcional": "anticonvulsivante",
        "dosis_mg_kg": 2.5, "dosis_texto": "2-3 mg/kg", "via": "PO/IV", "fuente": "inventario_fa_rmacos.pdf"},
    "vitamina_k1": {"nombre": "Vitamina K1", "categoria_funcional": "anticoagulante_reversal",
        "dosis_mg_kg": 3.75, "dosis_texto": "2.5-5 mg/kg", "via": "SC/PO", "fuente": "inventario_fa_rmacos.pdf"},
    "adrenalina": {"nombre": "Adrenalina", "categoria_funcional": "emergencia",
        "dosis_mg_kg": 0.015, "dosis_texto": "0.01-0.02 mg/kg", "via": "IV/IT", "fuente": "inventario_fa_rmacos.pdf"},
}

# ---------------- REQUISITOS POR CASO (por categoría funcional, no por fármaco) ----------------
CASOS_FARMACOS = {
    "bruno-traqueo": {
        "categorias_necesarias": ["antibiotico"],
        "opciones_por_categoria": {
            "antibiotico": ["doxiciclina", "amoxicilina"]
        }
    },
    "milo-enteritis": {
        "categorias_necesarias": ["antiparasitario", "antiemetico", "analgesico", "fluidoterapia"],
        "opciones_por_categoria": {
            "antiparasitario": ["fenbendazol", "metronidazol"],
            "antiemetico": ["maropitant", "ondansetron", "metoclopramida", "dolasetron"],
            "analgesico": ["meloxicam", "buprenorfina", "tramadol", "dipirona"],
            "fluidoterapia": ["ringer_lactato", "solucion_salina"],
            "gastroproteccion": ["omeprazol", "sucralfato"]  # adyuvante, no obligatorio
        }
    },
    "luna-sarna": {
        # PENDIENTE: falta PDF de antiparasitarios tópicos/sistémicos (ivermectina,
        # selamectina, etc.) para completar este caso.
        "categorias_necesarias": [],
        "opciones_por_categoria": {}
    }
}