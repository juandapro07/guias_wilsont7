# Semana 9: Permisos, respaldo y restauración, y exportación con contrato (E09)

Unidad de Emprendimiento SENA, con datos ficticios. Esta semana se separan las identidades (aplicación, lectura y operación), se respalda la base de E08 con `mongodump`, se restaura en un destino vacío con `mongorestore`, se comprueba que la copia es equivalente y se entrega a analítica un CSV con contrato y manifiesto.

## Archivos
| Archivo | Qué es |
|---|---|
| `contrato.py`, `operar.py`, `test_contrato.py`, `asesorias_demo.csv`, `matriz_permisos.csv`, `README.txt` | Kit S09 |
| `resumen_csv.py`, `test_resumen.py` | **Míos.** Resumen para quien recibe el CSV: población y proporción de cancelación con el denominador correcto |
| `corrida_e09.sh` | **Mío.** Encadena la pausa, el corte, el inventario, el dump, el hash, la restauración, el `diff`, la prueba de permiso y la exportación. Pide cada URI sin mostrarla y se detiene ante el primer error |
| `docs/E09.md` | Entrega: reserva en tres piezas, matriz de permisos, acta, recepción del CSV, pruebas, hallazgos y respuestas |
| `docs/plantilla_acta_E09.md` | Plantilla original del kit |

## Sin servidor (desde `Semana9`)
```bash
python -m unittest -v test_contrato test_resumen
python contrato.py asesorias_demo.csv 2026-12-03T12:00:00.000Z
python resumen_csv.py asesorias_demo.csv 2026-12-03T12:00:00.000Z
```
Resultado esperado: 9 pruebas OK, 3 filas conformes y proporción de cancelación de 1/3.

## Con el servidor del aula (Git Bash, con el entorno virtual de E08 activado)
1. El instructor crea las identidades: aplicación, inspección, lectura09 y los operadores de respaldo y de restauración.
2. Crea **fuera del repositorio** dos YAML privados con una sola línea `uri: "..."` (uno para el origen y otro para el destino) y exporta sus rutas:
   ```bash
   export CFG_ORIG="/c/Users/<usuario>/privado/origen.yaml"
   export CFG_DEST="/c/Users/<usuario>/privado/destino.yaml"
   ```
3. Ejecuta la corrida. Va pidiendo confirmaciones y URIs:
   ```bash
   ORIG=ue_s08_equipo01 DEST=ue_restore09_equipo01 bash corrida_e09.sh
   ```
4. Copia a `docs/E09.md` los datos de `registro.txt`, que está en el directorio privado que indica el script.

**No subas** el `.archive.gz`, los YAML, `origen.json`, `copia.json` ni ninguna URI (ya están en `.gitignore`). A analítica solo se entrega `asesorias.csv`, `asesorias.manifest.json` y `contrato.py`.
