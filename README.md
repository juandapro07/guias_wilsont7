# Bases de Datos NoSQL (MongoDB) · Unidad de Emprendimiento SENA
**Aprendiz:** Juan Daniel Paniagua · **Programa:** ADSO · **Instructor:** Wilson Castro Gil
Datos ficticios para el aprendizaje; no son registros oficiales del SENA.

| Semana | Tema | Evidencia | Carpeta |
|---|---|---|---|
| 1 | Diagnóstico NoSQL: JSON, filtros y comparación con SQL | Matriz de modelos, consultas y reglas, capturas de mongosh | [`Semana1/`](Semana1/) |
| 2 | Modelo documental v1, semilla y verificación | Modelo, diccionario, integridad, decisiones y patrones de acceso | [`Semana2/`](Semana2/) |
| 3 | CRUD y 10 consultas reproducibles (E03) | Scripts C01–C10, matriz de consultas, ampliación v1.1 y bitácora | [`Semana3/`](Semana3/) |
| 4 | Validación, calidad y evolución del esquema (E04) | `$jsonSchema`, índice único, 8 pruebas, limpieza con cuarentena, migración M04_001 e import/export EJSON | [`Semana4/`](Semana4/) |
| 5 | Cierre del Bloque 1 (P05 y C05) | Modelo P05, matriz, pruebas de calidad y plan de migración a `schema_version 2` | [`semana5/`](semana5/) |
| 6 | Reportes con agregación (E06) | Pipelines R01–R04 (`$match`, `$group`, `$lookup`, fechas con zona), predicción manual vs salida, corrección de Q05 de P05 | [`Semana6/`](Semana6/) |
| 7 | Índices y planes de ejecución (E07) | Índices simple, compuesto (ESR) y multikey; `explain("executionStats")`, equivalencia de salidas, paginación por token y regresión de R03 | [`Semana7/`](Semana7/) |
| 8 | Servicio PyMongo con transacciones e idempotencia (E08) | Reserva y cancelación con transacción, filtro con estado esperado, índices únicos, contraste atómico con hilos, variante individual y nota de replicación, sharding y partición | [`Semana8/`](Semana8/) |
| 9 | Permisos, respaldo y restauración, y exportación con contrato (E09) | Matriz de permisos (código 13), `mongodump`/`mongorestore` en destino vacío, inventarios comparados, CSV con contrato y manifiesto | [`Semana9/`](Semana9/) |

## Convenciones
- Cada semana tiene `scripts/` (se ejecutan con `load(...)` en mongosh), `docs/` y `evidencias/`.
- Base de práctica: `emprendimiento_sena_lab`. Cada semana usa sus propias colecciones (`s03_*`, `s04_*`...) y su `dataset`.
- Las contraseñas no se guardan en el repositorio; la conexión usa contraseña interactiva.
