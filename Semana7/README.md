# Semana 7: Índices y planes de ejecución (E07)

Unidad de Emprendimiento SENA (datos ficticios). Base de práctica `emprendimiento_sena_s07` (o la autorizada), colección `s07_carga_asesorias` con 12.000 asesorías generadas y dataset `S07_UE_EMULADA`. Está separada de la base de E06.

## Contenido
- `scripts/`
  - `00_contexto.js`: consultas A y B, medición con `explain` y utilidades.
  - `01_cargar.js`: carga de las 12.000 asesorías. Se corre una sola vez.
  - `02_linea_base.js`: mide A y B **antes** de crear índices y guarda las salidas de referencia.
  - `03_indices_y_comparacion.js`: crea `ix_fecha`, `ix_agenda` e `ix_temas`, mide en modo libre y forzado, y comprueba que las salidas sean iguales.
  - `04_paginacion.js`: paginación por token comparada con `skip`, el empate en el límite de página y una página profunda.
  - `05_regresion_r03.js`: vuelve a ejecutar R03 de E06 sobre el escenario ref de S06.
- `docs/E07.md`: entrega con fichas de diseño, predicciones, matriz de corridas, paginación, hallazgo y recomendación.
- `salidas/`: aquí los scripts guardan la línea base, las mediciones y la paginación, sin sobrescribir.
- `evidencias/`: versiones y capturas.

## Cómo ejecutar (desde la carpeta `Semana7`)
```bash
mongosh "mongodb://localhost:27017/emprendimiento_sena_s07" --username aprendiz_nosql --authenticationDatabase emprendimiento_sena_s07
```
La contraseña se pide al conectar. Dentro de mongosh, en este orden:
```js
load("scripts/01_cargar.js")                  // una sola vez
load("scripts/02_linea_base.js")              // antes de crear índices
load("scripts/03_indices_y_comparacion.js")
load("scripts/04_paginacion.js")
load("scripts/05_regresion_r03.js")           // usa la base de S06; cambia BASE_S06 si la tuya tiene otro nombre
```
No se borran colecciones ni bases para repetir. Si la carga ya existe o los índices ya se crearon antes de la línea base, revisa el intento anterior con el instructor.
