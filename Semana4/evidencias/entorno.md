# Evidencias de ejecución · Semana 4 (E04)

## Versiones
Completar después de ejecutar en el equipo:
- MongoDB (`db.version()`): __
- mongosh (`mongosh --version`): __
- Database Tools (`mongoimport --version`): __
- Base: `emprendimiento_sena_lab` · Usuario: `aprendiz_nosql` (contraseña interactiva, no se guarda en ningún archivo)

## Capturas a tomar (guardarlas en esta carpeta)
| Archivo | Qué muestra |
|---|---|
| `captura_preparar.png` | Salida de `01_preparar.js`: emprendedores 10, iniciativas 15, asesorías 30, staging 6 |
| `captura_diagnostico.png` | Salida de `02_diagnosticar.js`: incompatibles y duplicados en staging |
| `captura_carga_limpios.png` | Salida de `03_cargar_limpios.js`: 3 recursos e índice `uq_codigo_inventario` |
| `captura_pruebas.png` | RESUMEN de `04_pruebas_aprendiz.js` (V01–V03, I01–I05 y N09) |
| `captura_migracion_1.png` | Primera ejecución de `05_migrar_copia.js` (15 modificados) |
| `captura_migracion_2.png` | Segunda ejecución de `05_migrar_copia.js` (0 modificados) |
| `captura_consultas_e03.png` | `08_consultas_e03_migracion.js`: C01, C03 y C09 iguales en v1 y v2 |
| `captura_import_export.png` | Comandos `mongoexport` / `mongoimport` en la terminal |
| `captura_verificar_import.png` | `07_verificar_importacion.js`: tipos int, decimal y date iguales |

Las capturas complementan los scripts y el archivo `salidas/pruebas_E04_*.ejson.json`; no los reemplazan.
