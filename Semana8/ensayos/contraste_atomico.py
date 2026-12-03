"""Ensayo A3 (Semana 8): actualización solo por _id frente a actualización condicional.

Autor: Juan Daniel Paniagua.
Dos hilos leen el mismo documento "disponible" y esperan en una barrera
ANTES de escribir, para forzar la intercalación del problema:
  - Variante defectuosa: update_one({"_id": id}) -> las dos creen que ganaron.
  - Variante correcta:   update_one({"_id": id, "estado": "disponible"}) -> solo una gana.
Solo escribe fixtures NUEVOS en la colección atomic_demo de la base ue_s08_ autorizada.
Ejecutar desde la carpeta Semana8:  python -m ensayos.contraste_atomico
"""
import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from threading import Barrier
from uuid import uuid4

from ue_s08.conexion import abrir


def contienda(coleccion, condicional):
    doc_id = "AD-" + uuid4().hex                 # fixture nuevo: nunca se borra nada
    coleccion.insert_one({"_id": doc_id, "estado": "disponible"})
    barrera = Barrier(2)

    def solicitud(n):
        leido = coleccion.find_one({"_id": doc_id})
        vio_disponible = leido["estado"] == "disponible"
        barrera.wait(timeout=5)                   # ambos ya leyeron antes de escribir
        filtro = {"_id": doc_id, "estado": "disponible"} if condicional else {"_id": doc_id}
        r = coleccion.update_one(filtro, {"$set": {"estado": "reservado", "ganador": n}})
        return {"solicitante": n, "vio_disponible": vio_disponible,
                "modified_count": r.modified_count, "cree_que_gano": r.modified_count == 1}

    with ThreadPoolExecutor(max_workers=2) as pool:
        respuestas = [f.result(timeout=25) for f in [pool.submit(solicitud, i) for i in range(2)]]
    final = coleccion.find_one({"_id": doc_id})
    return {"variante": "condicional" if condicional else "solo_por_id", "documento": doc_id,
            "respuestas": respuestas, "documento_final": final,
            "confirmaciones_de_exito": sum(x["cree_que_gano"] for x in respuestas)}


def main():
    cliente, base = abrir()
    try:
        resultados = [contienda(base.atomic_demo, condicional=False),
                      contienda(base.atomic_demo, condicional=True)]
    finally:
        cliente.close()
    print(json.dumps(resultados, ensure_ascii=False, indent=2))
    defectuosa, correcta = resultados
    # Predicción (docs/matriz_E08.md): solo_por_id -> 2 confirmaciones; condicional -> 1
    print("\nSolo por _id: {} solicitudes creyeron ganar (documento final dice ganador={})".format(
        defectuosa["confirmaciones_de_exito"], defectuosa["documento_final"].get("ganador")))
    print("Condicional:  {} solicitud ganó".format(correcta["confirmaciones_de_exito"]))
    Path("salidas").mkdir(exist_ok=True)
    ruta = Path("salidas") / ("contraste_atomico_" + datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ") + ".json")
    ruta.write_text(json.dumps(resultados, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Evidencia guardada en", ruta)


if __name__ == "__main__":
    main()
