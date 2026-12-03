# Semana 8: Servicio PyMongo de reservas con transacciones e idempotencia (E08)

Unidad de Emprendimiento SENA, con datos ficticios. Es un servicio en Python que reserva y cancela asesorías sin asignar el mismo cupo a dos iniciativas, reconoce cuando se repite una solicitud y deshace todo si una escritura falla. Parte del kit de referencia S08 y le agregué las adaptaciones que se marcan abajo.

## Requisitos
- Python 3.11 o superior; dependencias fijadas en `requirements.txt` (`pymongo==4.18.0` y `python-dotenv==1.2.1`).
- **Replica set** de MongoDB autenticado, preparado por el instructor. Las transacciones no funcionan en un *standalone*.
- Una base nueva y exclusiva del equipo, llamada `ue_s08_<equipo>`.

## Estructura
| Ruta | Qué es |
|---|---|
| `ue_s08/` | Servicio del kit: `conexion`, `dominio`, `repositorio`, `servicio`, `transacciones` y `cli`. **Adaptación:** `repositorio.py` tiene el parámetro `exigir_estado_disponible` para la variante individual; por defecto es seguro |
| `preparar.py` | Crea las colecciones, los validadores, los índices y los datos mínimos. No borra nada |
| `consultas_e07.py`, `regresion_e07.py` | Consultas A y B de E07 en PyMongo, de solo lectura y sin `hint` |
| `ensayos/contraste_atomico.py` | **Mío.** Dos hilos: actualizar solo por `_id` frente a actualizar con condición |
| `ensayos/comparar_e07.py` | **Mío.** Compara A y B en Python con `Semana7/salidas/linea_base.ejson.json` |
| `tests/test_*.py` | 10 pruebas unitarias del kit, que no usan MongoDB |
| `tests/integracion.py` | 10 pruebas de integración del kit, contra el replica set |
| `tests/integracion_variante.py` | **Mío.** Variante individual (estado esperado del cupo): el defecto y su regresión |
| `docs/` | Diccionario e índices, matriz E08, nota de arquitectura y cuestionario |
| `salidas/`, `evidencias/` | Resultados de los ensayos y capturas |

## Preparación (Windows PowerShell, desde la carpeta `Semana8`)
```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```
Si PowerShell no deja activar el entorno, usa `.venv\Scripts\python.exe` en lugar de `python`. Completa el `.env` **solo en tu equipo** con la URI que te dé el instructor y el nombre de la base. Ese archivo no se sube (está en `.gitignore`).

## Ejecución
```powershell
python preparar.py                                         # una sola vez por base nueva
python -m unittest discover -s tests -p "test_*.py" -v     # 10 pruebas sin MongoDB
python -m ue_s08.cli reservar --operacion RES-001 --cupo C-001 --iniciativa INI-001
python -m ue_s08.cli reservar --operacion RES-001 --cupo C-001 --iniciativa INI-001
python -m ue_s08.cli consultar --operacion RES-001
python -m ue_s08.cli reservar --operacion RES-001 --cupo C-001 --iniciativa INI-002
python -m ue_s08.cli cancelar --operacion CAN-001 --cupo C-001 --iniciativa INI-001 --asesoria <asesoria_id real>
python -m ue_s08.cli cancelar --operacion CAN-001 --cupo C-001 --iniciativa INI-001 --asesoria <asesoria_id real>
python -m ue_s08.cli reservar --operacion RES-002 --cupo C-001 --iniciativa INI-002
python -m ensayos.contraste_atomico
python -m unittest tests.integracion -v
python -m unittest tests.integracion_variante -v
python -m ensayos.comparar_e07                             # necesita MONGODB_S07_URI de solo lectura
```
Códigos de salida de la CLI: **0** resultado obtenido · **2** regla de negocio · **3** resultado pendiente (se concilia con la misma clave) · **4** configuración o conexión.

No se borran datos para repetir un ensayo: cada prueba crea sus propios datos nuevos. No se imprimen la URI ni las excepciones completas.
