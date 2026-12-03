"""Frontera analítica UE v1. Solo biblioteca estándar; no recibe filtros MongoDB."""
import csv, hashlib, json, re
from datetime import datetime, timezone
from pathlib import Path

CAMPOS = ("asesoria_id", "iniciativa_id", "cupo_id", "estado", "fecha_programada_utc", "fecha_cancelacion_utc")
ESTADOS = ("programada", "cancelada")

def instante(s):
    if type(s) is not str or not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z", s):
        raise ValueError("Fecha inválida: se requiere UTC con milisegundos y Z")
    return datetime.fromisoformat(s[:-1] + "+00:00")

def filtro(estado):
    if type(estado) is not str or estado not in ESTADOS:
        raise ValueError("Se esperaba una cadena de la lista permitida")
    return {"dataset": "S08_UE_EMULADA", "estado": estado}

def iso(x):
    if not isinstance(x, datetime) or x.utcoffset() is None:
        raise ValueError("Se requiere BSON Date leído con tz_aware=True")
    return x.astimezone(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")

def fila(d):
    cancelada = d.get("fecha_cancelacion")
    return dict(zip(CAMPOS, (d["_id"], d["iniciativa_id"], d["cupo_id"], d["estado"],
                              iso(d["fecha_programada"]), "" if cancelada is None else iso(cancelada))))

def validar(filas, corte):
    t = instante(corte)
    ids, activos = set(), set()
    for i, r in enumerate(filas, 2):
        try:
            if set(r) != set(CAMPOS): raise ValueError("campos inesperados")
            for k in CAMPOS[:3]:
                if not isinstance(r[k],str) or not re.fullmatch(r"[a-zA-Z0-9_-]{1,80}",r[k]): raise ValueError(k)
            if r["asesoria_id"] in ids: raise ValueError("ID duplicado")
            ids.add(r["asesoria_id"])
            filtro(r["estado"]); instante(r["fecha_programada_utc"])
            if r["estado"] == "cancelada":
                if instante(r["fecha_cancelacion_utc"]) > t: raise ValueError("cancelación posterior al corte")
            else:
                if r["fecha_cancelacion_utc"] != "" or r["cupo_id"] in activos: raise ValueError("cupo activo o fecha incompatible")
                activos.add(r["cupo_id"])
        except (KeyError, ValueError) as e:
            raise ValueError(f"Fila {i}: {e}") from None
    return len(ids)

def leer(path,corte):
    with Path(path).open(encoding="utf-8",newline="") as f:
        r=csv.DictReader(f)
        if r.fieldnames != list(CAMPOS): raise ValueError("Cabecera o versión incorrecta")
        return validar(r,corte)

if __name__ == "__main__":
    import argparse
    p=argparse.ArgumentParser();p.add_argument("csv");p.add_argument("corte");a=p.parse_args()
    print("Filas conformes:",leer(a.csv,a.corte))
