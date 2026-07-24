# backend/casos.py

CASOS_VETERINARIOS = {
    "bruno-traqueo": {
        "nombre": "Bruno",
        "especie": "Canina",
        "raza": "Mestizo (tipo Labrador)",
        "edad": "3 años",
        "sexo": "Macho",
        "estado_reproductivo": "Castrado",
        "peso": "24 kg",
        "tutor": "Daniela Rojas",
        "motivo_consulta": "Hace varios días tiene un tipo de arcada, a veces sale un poco de vómito medio blanco, transparente, como si se estuviera ahogando, especialmente cuando se emociona o tira de la correa.",
        "historia_clinica": """
        - Los signos comenzaron hace aproximadamente 6 días.
        - Inicialmente observó una arcada ocasional y episodios breves de carraspeo.
        - Con el paso de los días se volvió más frecuente, más intensa, con sonido áspero y metálico.
        - No hay producción de vómito real, a veces botaba agua o espuma blanquecina.
        - Los episodios duran entre 15 y 30 segundos y frecuentemente terminan con expulsión de espuma blanquecina.
        - Factores desencadenantes: excitación, ejercicio, presión del collar, ladridos.
        - Leve decaimiento y menor interés por jugar. Apetito disminuido. Ingesta de agua normal.
        - Hace 12 días asistió a una guardería canina durante 3 días. Otros perros del lugar presentan los mismos signos.
        - Vacunación anual vigente (polivalente). NO vacunado contra Bordetella bronchiseptica.
        - Desparasitación interna hace 2 meses. Sin enfermedades respiratorias previas.
        - Vive en departamento. Paseos diarios en parque. Usa collar cervical (no arnés).
        """,
        "diagnosticos_diferenciales": [
            "Traqueobronquitis infecciosa canina (Tos de las perreras)",
            "Colapso traqueal",
            "Bronquitis bacteriana",
            "Cuerpo extraño respiratorio",
            "Neumonía infecciosa temprana",
        ],
        "examen_fisiologico": {
            "constantes": {
                "Temperatura":        "39.0 °C",
                "Frecuencia Cardíaca": "96 lpm",
                "Frecuencia Respiratoria": "32 rpm",
                "Condición Corporal": "3/5",
                "TLLC":               "1.5 segundos",
                "Mucosas":            "Rosadas y húmedas",
            },
            "hallazgos": (
                "Reflejo tusígeno positivo inmediato a la palpación traqueal. "
                "Se desencadena episodio de tos seca intensa. "
                "Ruidos bronquiales levemente aumentados a la auscultación pulmonar, sin crepitaciones. "
                "Sin linfadenopatía marcada. Hidratación adecuada."
            ),
        },
        "examenes_complementarios": {
            "Hemograma Completo": (
                "Leucocitos totales: 14,800 /µL — Neutrófilos: 10,900 /µL — Linfocitos: 2,800 /µL. "
                "Interpretación: Leucocitosis leve compatible con proceso inflamatorio respiratorio."
            ),
            "Radiografía Cervicotorácica": (
                "Ruidos bronquiales difusos en campos pulmonares craneales. "
                "Sin evidencia de neumonía ni derrame pleural. "
                "Diámetro traqueal conservado."
            ),
            "PCR Panel Respiratorio": (
                "Positivo a Bordetella bronchiseptica. "
                "Negativo a virus de parainfluenza, adenovirus tipo 2 y moquillo canino."
            ),
        },
        "plan_terapeutico": {
            "medicamentos": ["antibiótico", "antiinflamatorio", "antitusígeno", "expectorante", "mucolítico"],
            "indicaciones": "Reposo relativo. Uso de arnés en lugar de collar. Control en 7 días.",
        },
        "diagnostico_definitivo": "Traqueobronquitis infecciosa canina asociada a Bordetella bronchiseptica.",
        "palabras_clave_diagnostico": ["traqueo", "perrera", "bordetella", "tos"],
        "evolucion_cronologica": [
            { "dias": "Día 1–2", "manifestacion": "Arcada leve ocasional" },
            { "dias": "Día 3–4", "manifestacion": "Arcada más frecuente e intensa" },
            { "dias": "Día 5",   "manifestacion": "Episodios con salida de agua o saliva" },
            { "dias": "Día 6",   "manifestacion": "Arcadas intensas inducidas por excitación. Mantiene la boca abierta." },
        ],
        "temas_clave_anamnesis": [
            {"tema": "Inicio y evolución de los signos",
             "palabras_clave": ["cuándo", "cuando", "hace cuanto", "hace cuánto", "desde cuando", "días", "tiempo"]},
            {"tema": "Estado de vacunación (Bordetella)",
             "palabras_clave": ["vacuna", "vacunado", "vacunación", "bordetella"]},
            {"tema": "Contacto con otros animales",
             "palabras_clave": ["guardería", "guarderia", "otros perros", "contacto", "perrera"]},
            {"tema": "Uso de collar vs. arnés",
             "palabras_clave": ["collar", "arnés", "arnes", "correa"]},
            {"tema": "Apetito y estado de ánimo",
             "palabras_clave": ["apetito", "come", "comer", "ánimo", "animo", "juega", "decaído", "decaido"]},
            {"tema": "Factores ambientales o de riesgo adicionales",
             "palabras_clave": ["ambiental", "factor", "clima", "estrés", "estres", "entorno", "expuesto", "convivencia"]},
        ],
        "maniobras_esperadas": [
            {"maniobra": "Palpación traqueal",
             "palabras_clave": ["palpación traqueal", "palpacion traqueal"],
             "hallazgo": "Reflejo tusígeno positivo inmediato a la palpación traqueal. Se desencadena episodio de tos seca intensa."},
            {"maniobra": "Auscultación pulmonar/torácica",
             "palabras_clave": ["auscultación pulmonar", "auscultacion pulmonar", "auscultación torácica", "auscultacion toracica"],
             "hallazgo": "Ruidos bronquiales levemente aumentados a la auscultación pulmonar, sin crepitaciones. Sin linfadenopatía marcada. Hidratación adecuada."},
        ],
        "hallazgos_clave_examen": [
            "tusígeno", "tusigeno", "tos seca", "ruidos bronquiales",
            "sin crepitaciones", "hidratación adecuada", "hidratacion adecuada",
        ],
    },

    "luna-sarna": {
        "nombre": "Luna",
        "especie": "Felina",
        "raza": "Común Europea",
        "edad": "1 año",
        "sexo": "Hembra",
        "estado_reproductivo": "Entera",
        "peso": "3.2 kg",
        "tutor": "Sebastián Morales",
        "motivo_consulta": "Hace varios días se rasca mucho la cabeza y el cuello, se le está cayendo el pelo y le aparecieron costras gruesas en la cara.",
        "historia_clinica": """
        - Signos comenzaron hace 3 semanas.
        - Primera semana: rascado ocasional de la cabeza e inquietud durante el descanso.
        - Segunda semana: rascado intenso, aparición de pequeñas costras, pérdida de pelo periocular.
        - Últimos 5 días: costras gruesas en cara y cuello, rascado continuo, irritabilidad.
        - El tutor refiere que 'se rasca tanto que se lastima y llora cuando lo hace'.
        - Adoptada de la calle hace 1 mes en zona con múltiples gatos ferales y peleas frecuentes.
        - El tutor presenta pequeñas lesiones pruriginosas en sus brazos (posible zoonosis).
        - Vacunación incompleta. Desparasitación interna desconocida.
        - Sin pulgas visibles ni dermatitis alérgica previa.
        - Vive en casa con patio. Acceso ocasional al exterior. Contacto con gatos del vecindario.
        """,
        "diagnosticos_diferenciales": [
            "Sarna notoédrica (Notoedres cati)",
            "Dermatofitosis (Tiña)",
            "Dermatitis alérgica por pulgas",
            "Cheyletiellosis",
            "Dermatitis bacteriana secundaria",
        ],
        "examen_fisiologico": {
            "constantes": {
                "Temperatura":            "38.5 °C",
                "Frecuencia Cardíaca":    "180 lpm",
                "Frecuencia Respiratoria": "48 rpm",
                "Condición Corporal":     "2.5/5",
                "TLLC":                   "1.5 segundos",
                "Mucosas":                "Rosadas",
            },
            "hallazgos": (
                "Alopecia facial, costras gruesas gris-amarillentas y descamación en frente, región periocular, cuello y base de orejas. "
                "Excoriaciones por rascado. Prurito muy intenso. "
                "Piel engrosada en zonas afectadas."
            ),
        },
        "examenes_complementarios": {
            "Hemograma Completo": (
                "Leucocitos totales: 18,200 /µL — Neutrófilos: 11,000 /µL — Eosinófilos: 1,400 /µL — Hematocrito: 34%. "
                "Interpretación: Eosinofilia compatible con parasitosis cutánea."
            ),
            "Raspado Cutáneo Profundo": (
                "Parásito identificado: Notoedres cati. "
                "Carga parasitaria ALTA (+++). "
                "Ácaros de cuerpo redondeado con estrías concéntricas."
            ),
            "Lámpara de Wood": (
                "Resultado negativo a fluorescencia. "
                "Descarta Microsporum canis como agente causal."
            ),
        },
        "plan_terapeutico": {
            "medicamentos": ["selamectina tópica", "ivermectina", "shampoo sulfurado"],
            "indicaciones": "Tratamiento cada 14 días. Tratar animales en contacto. Control dermatológico en 3 semanas.",
        },
        "diagnostico_definitivo": "Sarna notoédrica felina causada por Notoedres cati.",
        "palabras_clave_diagnostico": ["sarna", "notoedres", "notoédrica", "ácaro"],
        "evolucion_cronologica": [
            { "dias": "Día 1–5",   "manifestacion": "Rascado leve ocasional" },
            { "dias": "Día 6–10",  "manifestacion": "Pérdida de pelo facial" },
            { "dias": "Día 11–15", "manifestacion": "Costras en cara y cuello" },
            { "dias": "Día 16–21", "manifestacion": "Prurito intenso y excoriaciones severas" },
        ],
        "temas_clave_anamnesis": [
            {"tema": "Inicio y evolución de los signos",
             "palabras_clave": ["cuándo", "cuando", "hace cuanto", "semanas", "tiempo"]},
            {"tema": "Origen del animal / contacto con otros gatos",
             "palabras_clave": ["callejera", "callejero", "adoptad", "gatos ferales", "contacto"]},
            {"tema": "Posible zoonosis (lesiones en el tutor)",
             "palabras_clave": ["tutor", "dueño", "dueno", "se rasca", "le pica", "brazos", "zoonosis"]},
            {"tema": "Vacunación y desparasitación",
             "palabras_clave": ["vacuna", "desparasit"]},
            {"tema": "Acceso al exterior",
             "palabras_clave": ["patio", "exterior", "vecindario", "calle"]},
            {"tema": "Factores ambientales o de riesgo adicionales",
             "palabras_clave": ["ambiental", "factor", "clima", "estrés", "estres", "entorno", "expuesto", "convivencia"]},
        ],
        "maniobras_esperadas": [
            {"maniobra": "Raspado cutáneo",
             "palabras_clave": ["raspado cutáneo", "raspado cutaneo"],
             "hallazgo": "Se toma muestra para raspado cutáneo profundo (resultado detallado disponible en Exámenes Complementarios)."},
            {"maniobra": "Inspección de piel",
             "palabras_clave": ["inspección de piel", "inspeccion de piel"],
             "hallazgo": "Alopecia facial, costras gruesas gris-amarillentas y descamación en frente, región periocular, cuello y base de orejas."},
            {"maniobra": "Examen dermatológico",
             "palabras_clave": ["examen dermatológico", "examen dermatologico"],
             "hallazgo": "Excoriaciones por rascado. Prurito muy intenso. Piel engrosada en zonas afectadas."},
        ],
        "hallazgos_clave_examen": [
            "alopecia", "costras", "excoriaciones", "prurito", "piel engrosada",
        ],
    },

    "milo-enteritis": {
        "nombre": "Milo",
        "especie": "Felina",
        "raza": "Americano Pelo Corto",
        "edad": "5 meses",
        "sexo": "Macho",
        "estado_reproductivo": "Castrado",
        "peso": "2.2 kg",
        "tutor": "Andrea Castillo",
        "motivo_consulta": "Hace varios días tiene diarrea constante, el abdomen se le ve inflamado y está bajando de peso.",
        "historia_clinica": """
        - Signos comenzaron hace 10 días, después de la esterilización.
        - Inicialmente heces blandas y aumento en la frecuencia de defecación.
        - Con los días la diarrea se volvió más frecuente, más líquida, con olor fuerte y a veces con moco.
        - Episodios de diarrea aproximadamente 4 a 5 veces al día.
        - Abdomen visiblemente distendido. Disminución de la actividad. Pérdida de peso.
        - Pelaje opaco y crecimiento más lento comparado con otros gatitos de su edad.
        - Apetito irregular. Sin vómitos frecuentes, sin sangre en heces.
        - Adoptado hace 3 semanas de un refugio con alta densidad de animales y areneros compartidos.
        - Antecedentes de diarreas en otros gatitos del refugio.
        - Esterilizado hace 15 días. Vacunación incompleta. Desparasitación interna desconocida.
        - Convive con otro gato adulto aparentemente sano. Uso compartido de arenero.
        - Acceso ocasional al exterior, tierra del jardín e insectos.
        """,
        "diagnosticos_diferenciales": [
            "Enteritis parasitaria (Toxocara cati)",
            "Giardiasis",
            "Coccidiosis (Cystoisospora)",
            "Enteritis bacteriana",
            "Intolerancia alimenticia",
        ],
        "examen_fisiologico": {
            "constantes": {
                "Temperatura":            "38.8 °C",
                "Frecuencia Cardíaca":    "175 lpm",
                "Frecuencia Respiratoria": "36 rpm",
                "Condición Corporal":     "2/5",
                "TLLC":                   "1.5 segundos",
                "Mucosas":                "Rosadas",
            },
            "hallazgos": (
                "Abdomen distendido. Leve dolor a la palpación abdominal. "
                "Aumento de ruidos intestinales. "
                "Deshidratación leve estimada 5%. "
                "Pelaje opaco. Ligera pérdida de masa corporal. Estado de alerta conservado."
            ),
        },
        "examenes_complementarios": {
            "Hemograma Completo": (
                "Leucocitos totales: 17,800 /µL — Neutrófilos: 11,200 /µL — Eosinófilos: 1,800 /µL — Hematocrito: 33%. "
                "Interpretación: Eosinofilia compatible con respuesta inflamatoria asociada a parasitosis intestinal."
            ),
            "Coproparasitario por Flotación": (
                "Parásito identificado: Toxocara cati. "
                "Huevos ovalados con pared gruesa y superficie rugosa. "
                "Carga parasitaria ALTA (+++)."
            ),
            "Ecografía Abdominal": (
                "Engrosamiento de pared intestinal compatible con enteritis difusa. "
                "Nódulos linfáticos mesentéricos reactivos. Sin líquido libre."
            ),
        },
        "plan_terapeutico": {
            "medicamentos": ["febendazol", "pamoato de pirantel", "rehidratación oral"],
            "indicaciones": "Dieta digestible temporal. Repetir coproparasitario en 3 semanas. Higiene estricta de arenero.",
        },
        "diagnostico_definitivo": "Enteritis parasitaria felina causada por Toxocara cati.",
        "palabras_clave_diagnostico": ["toxocara", "enteritis", "parasit", "nematodo"],
        "evolucion_cronologica": [
            { "dias": "Día 1–3", "manifestacion": "Heces blandas" },
            { "dias": "Día 4–6", "manifestacion": "Diarrea acuosa con olor fuerte" },
            { "dias": "Día 7–8", "manifestacion": "Aumento de frecuencia defecatoria (4-5 veces/día)" },
            { "dias": "Día 9–10","manifestacion": "Abdomen distendido, letargia leve y pérdida de peso" },
        ],
        "temas_clave_anamnesis": [
            {"tema": "Inicio y evolución de los signos",
             "palabras_clave": ["cuándo", "cuando", "hace cuanto", "días", "tiempo"]},
            {"tema": "Relación con la esterilización reciente",
             "palabras_clave": ["esteriliz", "cirugía", "cirugia", "operación", "operacion"]},
            {"tema": "Origen del animal (refugio)",
             "palabras_clave": ["refugio", "adopt", "otros gatitos", "arenero"]},
            {"tema": "Convivencia con otro gato",
             "palabras_clave": ["otro gato", "convive", "comparte"]},
            {"tema": "Apetito y evolución de peso",
             "palabras_clave": ["apetito", "peso", "adelgaz", "come"]},
            {"tema": "Factores ambientales o de riesgo adicionales",
             "palabras_clave": ["ambiental", "factor", "clima", "estrés", "estres", "entorno", "expuesto", "convivencia"]},
        ],
        "maniobras_esperadas": [
            {"maniobra": "Palpación abdominal",
             "palabras_clave": ["palpación abdominal", "palpacion abdominal"],
             "hallazgo": "Abdomen distendido. Leve dolor a la palpación abdominal."},
            {"maniobra": "Auscultación abdominal",
             "palabras_clave": ["auscultación abdominal", "auscultacion abdominal"],
             "hallazgo": "Aumento de ruidos intestinales."},
            {"maniobra": "Inspección de heces",
             "palabras_clave": ["inspección de heces", "inspeccion de heces"],
             "hallazgo": "Heces blandas, sin sangre macroscópica, compatible con la historia de diarrea reportada."},
        ],
        "hallazgos_clave_examen": [
            "abdomen distendido", "dolor a la palpación", "dolor a la palpacion",
            "ruidos intestinales", "deshidratación", "deshidratacion", "pelaje opaco",
        ],
    },
}