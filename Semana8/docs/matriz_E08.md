# Matriz de pruebas E08
**Aprendiz:** Juan Daniel Paniagua · **Fecha:** 03/12/2026
**Ambiente:** Python _(versión)_ · PyMongo 4.18.0 · MongoDB _(versión)_ · replica set `setName` _(…)_ · base `ue_s08_…`. Datos para completar con `python --version`, `python -m pip show pymongo` y lo que reporte el instructor. Sin URI ni contraseñas.

## Pruebas sin MongoDB (ya verificadas)
- `python -m unittest discover -s tests -p "test_*.py" -v` ejecuta 10 pruebas: 5 de dominio y 5 de la política de reintentos con dobles de sesión.
- Las 5 de dominio las corrí y pasan. Las 5 de reintentos necesitan PyMongo instalado: _(pegar el resultado)_.
- Estas pruebas verifican las entradas y la política; **no** simulan las garantías del servidor.

## Matriz de escenarios
Escribí la predicción antes de ejecutar. "Resultado y conteos" se llena con la salida real.

| Escenario | Comando o script | Predicción propia | Resultado y conteos | Evidencia y conclusión |
|---|---|---|---|---|
| **Traslado A y B de E07** | `python -m ensayos.comparar_e07` (y `python regresion_e07.py`) | A = 194 filas y B = 124, con los mismos IDs, orden, fechas y tipos que `Semana7/salidas/linea_base.ejson.json`. A se lee por páginas de 7 con token fecha + `_id`, así que el empate BEN-05401/05402 no pierde filas | _(pegar)_ | _(…)_ |
| **Dos actualizaciones locales** | `python -m ensayos.contraste_atomico` | **Solo por `_id`:** las 2 solicitudes reciben `modified_count = 1` y las dos "creen que ganaron"; el documento final muestra solo al último. **Condicional:** una recibe 1 y la otra 0 | _(pegar)_ | El valor final de `ganador` no prueba que solo una confirmó: hay que mirar las dos respuestas |
| **Dos solicitudes a un cupo** | `tests.integracion` → `test_02` (5 rondas) | En cada ronda, una "ok" y una "rechazo"; 1 asesoría programada por cupo; el cupo apunta al ganador. El ganador puede variar entre rondas | _(pegar)_ | |
| **Dos hilos con igual clave** | `test_03` | Las dos respuestas tienen el mismo `asesoria_id`; hay 1 documento en `operaciones`. La segunda llega como repetida (o por conflicto de escritura, reintento y lectura del registro) | _(pegar)_ | |
| **Clave con otra carga** | CLI: `RES-001` con `INI-002` · `test_04` | Rechazo "Clave reutilizada con una solicitud diferente", código de salida 2; no cambia nada | _(pegar)_ | |
| **Fallo durante reserva** | `test_05` (`fallo=True`) | `FalloDidactico`; el cupo sigue `disponible`, hay 0 asesorías y no queda operación: rollback completo | _(pegar)_ | Se verifican las colecciones, no solo el mensaje de error |
| **Cancelar, repetir y reservar** | CLI pasos 3–4 · `test_06` | `CAN-001` cancela; repetir `CAN-001` devuelve `repetida: true` sin liberar nada nuevo; `RES-002` reserva con otro `asesoria_id`; una cancelación nueva sobre la asesoría vieja se rechaza; el cupo apunta a la nueva | _(pegar)_ | La respuesta repetida es un comprobante histórico, no el estado actual |
| **Fallo durante cancelación** | `test_07` | La asesoría sigue `programada`, el cupo sigue `reservado` y no queda operación | _(pegar)_ | |
| **Referencia o tipo inválido** | `test_08`, `test_10` | Copia con el mismo `cupo_id` programado → `DuplicateKeyError` (`uq_cupo_activo`); `fecha_programada` como texto → código **121**; iniciativa `NO-EXISTE` → rechazo y el cupo sigue disponible | _(pegar)_ | El validador revisa tipos; la existencia de la iniciativa la revisa el servicio |
| **Límite de reintento o commit incierto** | `test_reintentos.py` (dobles) | `UnknownTransactionCommitResult` → se repite solo el commit (1 cuerpo, 2 commits); 3 seguidos → `ResultadoPendiente`. `TransientTransactionError` → se repite el cuerpo (máximo 3). Un error de negocio no se reintenta | _(pegar)_ | No se puede provocar en el servidor compartido; se analiza con la política y los dobles |

## Secuencia de CLI (pasos 3 y 4 del material)
| # | Comando | Predicción | Salida real y código |
|---|---|---|---|
| 1 | `reservar --operacion RES-001 --cupo C-001 --iniciativa INI-001` | `{"asesoria_id": "A8-…", "estado": "programada", "repetida": false}`, código 0 | _(pegar)_ |
| 2 | la misma repetida | el mismo `asesoria_id`, `"repetida": true`, código 0 | _(pegar)_ |
| 3 | `consultar --operacion RES-001` | `registrada: true` con el resultado original | _(pegar)_ |
| 4 | `reservar --operacion RES-001 --cupo C-001 --iniciativa INI-002` | rechazo, código 2 | _(pegar)_ |
| 5 | `cancelar --operacion CAN-001 … --asesoria <ID real>` | `"estado": "cancelada"`, código 0; el cupo queda `disponible` | _(pegar)_ |
| 6 | la misma repetida | `"repetida": true`; no se libera nada adicional | _(pegar)_ |
| 7 | `reservar --operacion RES-002 --cupo C-001 --iniciativa INI-002` | un nuevo `asesoria_id` programado; el cupo apunta a él | _(pegar)_ |

## Variante individual, defecto, causa, corrección y regresión
- **Variante asignada (elegida):** estado esperado del cupo.
- **Cambio:** `Repositorio(base, exigir_estado_disponible=False)` reclama el cupo filtrando **solo por `_id`**.
- **Predicción:** una segunda reserva del mismo cupo (`INI-002`, otra clave) ya no se rechaza como regla de negocio.
  1. Dentro de la transacción se sobrescribe el cupo.
  2. La inserción choca con `uq_cupo_activo` (`DuplicateKeyError`).
  3. La transacción se aborta (rollback).
  4. Como la operación nueva no existe, el servicio responde **`ResultadoPendiente`** (código 3) en vez de "Cupo no disponible" (código 2).
- **Causa:** sin la condición de estado, la adjudicación deja de ser atómica. La integridad se salva solo gracias a la segunda defensa (el índice), pero el error se clasifica mal e invita al usuario a reintentar algo que nunca va a funcionar. Sin ese índice habría **dos asesorías programadas** en el mismo cupo.
- **Corrección:** volver a poner `"estado": "disponible"` en el filtro (es el valor por defecto `exigir_estado_disponible=True`).
- **Prueba de regresión:** `python -m unittest tests.integracion_variante -v`. `test_1` reproduce el defecto (espera `ResultadoPendiente`) y `test_2` comprueba la corrección (espera "Cupo no disponible"). En los dos se verifica que el cupo sigue apuntando a la primera reserva, que hay 1 programada y que no queda operación de la segunda.
- **Resultado obtenido:** _(pegar)_

## Defecto real del ambiente (si aparece)
_(Por ejemplo, un `ResultadoPendiente` por timeout en una contienda, un permiso faltante o un standalone sin transacciones: síntoma, causa, qué se hizo y la prueba posterior. Si una contienda queda pendiente, se concilia consultando la misma clave; no se cambia la política para que el resultado salga favorable.)_

## Revisión y apoyo
**Pareja que reprodujo:** _(nombre y escenario)_
**Apoyo de IA:** usé un asistente de IA (Claude) para revisar el código del kit, escribir `ensayos/contraste_atomico.py`, `ensayos/comparar_e07.py`, `tests/integracion_variante.py` y esta documentación. Las predicciones se razonaron a partir del código y las de E07 se calcularon simulando la carga. Los resultados se llenan solo con la ejecución real. No compartí la URI ni las credenciales.
