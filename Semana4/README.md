# Semana 4: Validación, calidad y evolución del esquema (E04)

Unidad de Emprendimiento SENA (datos ficticios). Base `emprendimiento_sena_lab`, colecciones `s04_*` y dataset `S04_UE_V1`. No modifica las colecciones `s03_*` de la semana 3.

## Contenido
- `scripts/`
  - `00` a `03` y `05` a `07`: los del kit (contrato, preparación, diagnóstico, carga, migración e importación).
  - `04_pruebas_aprendiz.js`: las ocho pruebas V01–V03 e I01–I05, más el noveno caso N09.
  - `08_consultas_e03_migracion.js`: C01, C03 y C09 de E03 sobre el origen v1 y la copia v2.
- `data/`: semilla del kit, los 6 recursos sin limpiar, `recursos_limpios.ejson.json` (3 aprobados) y `recursos_cuarentena.ejson.json` (3 pendientes con su motivo).
- `docs/`:
  - `E04.md`: la entrega principal.
  - `matriz_reglas.md`: la matriz campo–regla–mecanismo.
  - `limpieza.md`: las 6 decisiones de limpieza.
  - `cuestionario_y_sustentacion.md`: las respuestas del cuestionario y de la sustentación.
- `salidas/`: aquí los scripts guardan el respaldo de la migración, la exportación canónica y el resultado de las pruebas.
- `evidencias/`: versiones y capturas de la ejecución.

## Secuencia (desde la carpeta `Semana4`, dentro de mongosh)
```bash
mongosh "mongodb://localhost:27017/emprendimiento_sena_lab" --username aprendiz_nosql --authenticationDatabase emprendimiento_sena_lab
```
1. `load('scripts/01_preparar.js')`: se ejecuta **una sola vez**.
2. `load('scripts/02_diagnosticar.js')`
3. `load('scripts/03_cargar_limpios.js')`
4. `load('scripts/04_pruebas_aprendiz.js')`
5. `load('scripts/05_migrar_copia.js')` dos veces: la primera modifica 15 documentos y la segunda 0.
6. `load('scripts/08_consultas_e03_migracion.js')`
7. `load('scripts/06_preparar_importacion.js')`
8. Sal de mongosh y ejecuta en la terminal `mongoexport` y `mongoimport`. Los comandos completos están en `docs/E04.md`.
9. Vuelve a conectarte y ejecuta `load('scripts/07_verificar_importacion.js')`.

No se usa `--drop`, `--jsonArray` ni ninguna opción para saltarse la validación. No se guardan contraseñas en los archivos.
