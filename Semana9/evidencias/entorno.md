# Evidencias de ejecución · Semana 9 (E09)
Sin URIs ni contraseñas en ninguna captura.

| Archivo | Qué muestra |
|---|---|
| `captura_pruebas.png` | `python -m unittest -v test_contrato test_resumen` (9 OK) |
| `captura_permiso.png` | `operar.py permiso`: "Lectura OK; escritura denegada: código 13" |
| `captura_dump_hash.png` | Fin de `mongodump` y `sha256sum` |
| `captura_restore.png` | `mongorestore` con 0 fallidos y `sha256sum -c` en OK |
| `captura_diff.png` | `diff` de inventarios vacío |
| `captura_funcional.png` | mongosh en el destino: C-001, la asesoría vigente y la antigua, y RES-001 |
| `captura_exportar.png` | `exportar`, `contrato.py`, `resumen_csv.py` y el SHA del CSV |
