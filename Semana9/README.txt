Semana 9 · Unidad de Emprendimiento del SENA
Distribución para aprendices. Use estos archivos junto al Word Laboratorio S09. No incluye claves del instructor.

1. Sin servidor, desde esta carpeta (Python 3.11+):
   python -m unittest -v test_contrato
   python contrato.py asesorias_demo.csv 2026-12-03T12:00:00.000Z
   El CSV es una muestra sintética manual, no un dump de un servidor.

2. En el ambiente virtual de E08, con PyMongo y el replica set de aula:
   usar identidades distintas para inventario, aplicación y lectura.
   operar.py lee UE_URI del entorno (no la incluyas en los argumentos).
   - inventario BASE: vuelca JSON de verificación; cuenta de inspección.
   - permiso BASE: exige lectura positiva y denegación de escritura código 13.
   - exportar BASE_RESTAURADA CORTE nombre.csv: produce CSV UTF-8 y manifiesto.
   CORTE: instante real congelado en UTC, como 2026-12-03T12:00:00.000Z.
   No usar -O para modificar pruebas ni alterar datos para forzar resultados.
   Instrucciones de pausa, rol analítico, mongodump y mongorestore: Word Laboratorio.
   No incluir secretos ni archivos de respaldo al entregar a analítica.

3. Recepción: comparar SHA-256 y número de filas con el manifiesto, validar
   reglas y cabecera con contrato.py y documentar aceptación o incidencia.

Bash: después de confirmar la pausa y antes del inventario, registra el corte:
   CORTE=$(date -u +'%Y-%m-%dT%H:%M:%S.%3NZ')
   export CORTE
Escribe ese valor en acta_E09.md. Define CFG_ORIG y CFG_DEST como las rutas
absolutas de dos archivos YAML privados. Estructura de cada archivo:
   uri: "URI_AUTENTICADA_ENTREGADA_POR_EL_INSTRUCTOR"
El marcador no es una URI utilizable. No subas los YAML ni los dumps al repositorio.
