"""Resumen del extracto para quien lo recibe (Semana 9, A5). Autor: Juan Daniel Paniagua.

Primero valida el CSV con el contrato (cabecera, tipos, reglas y corte) y luego
describe la población sin agregar columnas: filas, iniciativas y cupos distintos,
y proporción de cancelación con denominador = TODAS las asesorías del corte.
No calcula duraciones: el contrato no trae hora de inicio ni de fin.
Uso: python resumen_csv.py asesorias_demo.csv 2026-12-03T12:00:00.000Z
"""
import csv
import sys
from fractions import Fraction
from pathlib import Path

from contrato import leer


def resumir(path, corte):
    filas_conformes = leer(path, corte)                # se detiene si el contrato no se cumple
    with Path(path).open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    canceladas = sum(r["estado"] == "cancelada" for r in filas)
    return {
        "filas": filas_conformes,
        "iniciativas_distintas": len({r["iniciativa_id"] for r in filas}),
        "cupos_distintos": len({r["cupo_id"] for r in filas}),
        "programadas": filas_conformes - canceladas,
        "canceladas": canceladas,
        # Denominador: asesorías del corte (filas), NO cupos: una cancelación libera un cupo que otra ocupa.
        "proporcion_cancelacion": str(Fraction(canceladas, filas_conformes)) if filas_conformes else "sin datos",
    }


if __name__ == "__main__":
    for k, v in resumir(sys.argv[1], sys.argv[2]).items():
        print(f"{k}: {v}")
