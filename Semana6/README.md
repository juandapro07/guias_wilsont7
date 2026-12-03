# Semana 6: Reportes con agregación (E06)

Unidad de Emprendimiento SENA (datos ficticios). Base `emprendimiento_sena_s06` (o `emprendimiento_sena_s06_gNN`, la que autorice el instructor). Escenarios `control`, `ref` y `demo`. Los reportes son de **solo lectura**: no usan `$out` ni `$merge`.

## Contenido
- `scripts/`
  - `00_contexto.js`, `01_preparar.js` y `02_demostracion.js`: los del kit.
  - `03_mis_pipelines.js`: mis cuatro reportes R01–R04.
  - `04_regresion_p05.js`: regresión de la corrección de Q05 de P05.
- `datos/`: semilla del kit (P05, cierres ficticios, control y demo) y `origen.json` con la procedencia.
- `docs/E06.md`: entrega. Incluye fichas de los 4 indicadores, predicción manual, esperado vs obtenido, contrastes y hallazgo de P05.
- `salidas/`: aquí se guardan `resultados_control.ejson.json` y `resultados_ref.ejson.json`.
- `evidencias/`: versiones y capturas.

## Cómo ejecutar (desde la carpeta `Semana6`)
```bash
mongosh "mongodb://localhost:27017/emprendimiento_sena_s06" --username aprendiz_nosql --authenticationDatabase emprendimiento_sena_s06
```
La contraseña se pide al conectar; no se guarda en ningún archivo. Dentro de mongosh:
```js
load("scripts/01_preparar.js")        // una sola vez: ref 15/30, control 2/8, demo 1/3
load("scripts/02_demostracion.js")    // ejemplo del material de estudio
load("scripts/00_contexto.js")
load("scripts/03_mis_pipelines.js")
S06.ejecutar(MisReportesS06, "control")
S06.ejecutar(MisReportesS06, "ref")
// Cuando coincidan con lo esperado de docs/E06.md, se guardan las salidas (no se sobrescriben):
S06.ejecutar(MisReportesS06, "control", true)
S06.ejecutar(MisReportesS06, "ref", true)
load("scripts/04_regresion_p05.js")   // Q05 antes: 0 · después: ASE-016, 019, 022 y 025
```
Si `01_preparar.js` dice que una colección ya existe, no borres nada: revisa el intento anterior con el instructor o usa otra base autorizada.

## Reglas comunes
Inicio `2026-09-01T05:00:00Z` (00:00 en Bogotá, inclusive) · corte `2026-10-06T13:00:00Z` (08:00 en Bogotá) · zona `America/Bogota`. Los estados son una foto ficticia al corte.
