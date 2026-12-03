"""Contraste automático de A y B en Python con la línea base de E07 (Semana 8, A1).

Autor: Juan Daniel Paniagua.
Ejecuta las consultas trasladadas (consultas_e07.py) en solo lectura sobre el
snapshot de S07 y las compara con ../Semana7/salidas/linea_base.ejson.json
(guardado por mongosh en EJSON canónico): mismos IDs, mismo orden, mismas
fechas y mismos tipos. No usa hint.
Ejecutar desde Semana8:  python -m ensayos.comparar_e07
Requiere MONGODB_S07_URI (solo lectura) y MONGODB_S07_DB en .env.
"""
import os
from pathlib import Path

from bson import json_util
from dotenv import load_dotenv
from pymongo import MongoClient

from consultas_e07 import agenda, por_tema, ventana_s07

BASE_E07 = Path("..") / "Semana7" / "salidas" / "linea_base.ejson.json"


def canonico(filas):
    # Mismo formato para ambos lados; el orden de las filas NO se normaliza.
    return json_util.dumps(filas, json_options=json_util.CANONICAL_JSON_OPTIONS, sort_keys=True)


def main():
    load_dotenv()
    uri = os.getenv("MONGODB_S07_URI", "")
    nombre = os.getenv("MONGODB_S07_DB", "emprendimiento_sena_s07")
    if not uri:
        raise SystemExit("Falta MONGODB_S07_URI (solo lectura) en .env")
    with MongoClient(uri, tz_aware=True, timeoutMS=5000, serverSelectionTimeoutMS=3000) as cliente:
        c = cliente[nombre].s07_carga_asesorias
        inicio, fin = ventana_s07()
        filas_a, token = [], None
        for _ in range(2000):                  # paginación por token fecha + _id
            pagina = agenda(c, "S07_UE_EMULADA", inicio, fin, token)
            if not pagina:
                break
            filas_a.extend(pagina)
            token = pagina[-1]
        filas_b = por_tema(c, "S07_UE_EMULADA")

    resumen = {"A_python": len(filas_a), "B_python": len(filas_b),
               "A_esperado_referencia": 194, "B_esperado_referencia": 124}
    if BASE_E07.exists():
        base = json_util.loads(BASE_E07.read_text(encoding="utf-8"))
        # mongosh guarda fechas como $date; con tz_aware las de Python tienen zona UTC:
        # se comparan como instantes, igual que en BSON.
        resumen["A_igual_a_E07"] = canonico(filas_a) == canonico(base["A"])
        resumen["B_igual_a_E07"] = canonico(filas_b) == canonico(base["B"])
        if not resumen["A_igual_a_E07"]:
            k = next((i for i, (x, y) in enumerate(zip(filas_a, base["A"])) if canonico([x]) != canonico([y])),
                     min(len(filas_a), len(base["A"])))   # si solo cambia la cantidad, la diferencia está al final
            resumen["A_primera_diferencia"] = {"fila": k,
                                               "python": filas_a[k] if k < len(filas_a) else None,
                                               "e07": base["A"][k] if k < len(base["A"]) else None}
    else:
        resumen["aviso"] = "No encontré {}; compare a mano con sus archivos de E07".format(BASE_E07)
    print(json_util.dumps(resumen, json_options=json_util.CANONICAL_JSON_OPTIONS, indent=2))


if __name__ == "__main__":
    main()
