"""Lecturas con PyMongo. URI de la identidad correspondiente desde el entorno."""
import os,sys,re,json,csv,hashlib
from pathlib import Path
from pymongo import MongoClient
from pymongo.errors import PyMongoError, OperationFailure
from bson import json_util
from contrato import CAMPOS,ESTADOS,filtro,fila,validar,instante
from datetime import datetime,timezone
from uuid import uuid4

def inspeccion(b):
    out={}
    for c in sorted(b.list_collection_names()):
        col=b[c]; docs=list(col.find({},sort=[("_id",1)]).limit(20001))
        if len(docs)>20000: raise ValueError("Fuera del alcance del aula: más de 20000 documentos")
        def ej(obj): return json.loads(json_util.dumps(obj,json_options=json_util.CANONICAL_JSON_OPTIONS))
        # No ordenar los campos de las claves de índice: su orden es semántico.
        ix=[{k:(list(v.items()) if k=="key" else ej(v)) for k,v in i.items() if k not in ("ns","v")}
            for i in col.list_indexes()]
        out[c]={"n":len(docs),"muestra":ej(docs[:2]),"indices":sorted(ix,key=lambda i:i["name"]),
                "opciones":ej(col.options()),"sha_docs":hashlib.sha256(json.dumps(ej(docs),sort_keys=True).encode()).hexdigest()}
    if not {"iniciativas","asesorias","cupos","operaciones","atomic_demo"} <= set(out):raise ValueError("Faltan colecciones E08")
    return out

def main():
    modo,base,*args=sys.argv[1:]
    if not re.fullmatch(r"ue_(s08|restore09)_[a-z0-9_]+",base):raise ValueError("Base no permitida")
    with MongoClient(os.environ["UE_URI"],tz_aware=True,serverSelectionTimeoutMS=4000,timeoutMS=15000) as cl:
        b=cl[base]
        if modo=="inventario":
            print(json.dumps(inspeccion(b),indent=2,ensure_ascii=False));return
        if modo=="permiso":
            if not b.asesorias.find_one({"dataset":"S08_UE_EMULADA"},{"_id":1}):raise ValueError("Falta muestra positiva")
            # Valor imposible en la semilla, sin upsert: incluso si está mal autorizado no agrega documentos.
            try: b.asesorias.update_one({"_id":"SONDA-"+uuid4().hex},{"$set":{"estado":"programada"}},upsert=False)
            except OperationFailure as e:
                if e.code==13: print("Lectura OK; escritura denegada: código 13");return
                raise
            raise ValueError("Fallo de permisos: escritura autorizada incluso si modificó cero documentos")
        if modo!="exportar" or not base.startswith("ue_restore09_"):raise ValueError("Exportar solo en la copia restaurada")
        corte,nombre=args;instante(corte)
        p=Path(nombre); meta=p.with_suffix(".manifest.json")
        if p.suffix!=".csv" or p.exists() or meta.exists():raise ValueError("Elegir un CSV nuevo")
        datos=[]
        for estado in ESTADOS:
            for d in b.asesorias.find(filtro(estado),{k:1 for k in ("_id","cupo_id","iniciativa_id","estado","fecha_programada","fecha_cancelacion")}).limit(20001):
                datos.append(fila(d))
                if len(datos)>20000:raise ValueError("Volumen fuera del alcance")
        if len(datos)!=b.asesorias.count_documents({"dataset":"S08_UE_EMULADA"}):raise ValueError("Población incompleta; revise estados")
        datos.sort(key=lambda r:r["asesoria_id"]);validar(datos,corte)
        with p.open("x",encoding="utf-8",newline="") as f:
            w=csv.DictWriter(f,fieldnames=CAMPOS);w.writeheader();w.writerows(datos)
        meta.write_text(json.dumps(dict(version="1.0",origen=base+".asesorias",dataset="S08_UE_EMULADA",corte=corte,filas=len(datos),generado=datetime.now(timezone.utc).isoformat(),sha256=hashlib.sha256(p.read_bytes()).hexdigest()),indent=2))
        print("Exportadas",len(datos),"filas")
if __name__=="__main__":
    try:main()
    except PyMongoError as e: sys.exit(f"Error MongoDB: {type(e).__name__}; código {getattr(e,'code',None)}")
    except (ValueError, KeyError, OSError) as e:sys.exit(f"Revise configuración, datos o ruta: {e}")
