#!/usr/bin/env bash
# =============================================================================
# corrida_e09.sh · Semana 9 · Juan Daniel Paniagua
# Encadena los pasos del Laboratorio S09 (secciones 2 a 5) en Git Bash o WSL.
# Cada paso solo se ejecuta si el anterior terminó con código 0 (set -e).
# No guarda URIs ni contraseñas: cada identidad se pide sin eco cuando se necesita
# y se borra de la memoria al terminar el paso. El respaldo y los inventarios quedan
# en un directorio privado temporal ($RUN), FUERA del repositorio.
#
# Antes de ejecutar:
#   - Ten activado el entorno virtual de E08 (con PyMongo).
#   - Crea fuera del repositorio dos YAML privados con el campo uri y exporta sus rutas:
#       export CFG_ORIG="/c/Users/<tu_usuario>/privado/origen.yaml"
#       export CFG_DEST="/c/Users/<tu_usuario>/privado/destino.yaml"
#   - El instructor confirma que el destino es nuevo y está vacío.
# Uso (desde la carpeta Semana9):
#   ORIG=ue_s08_equipo01 DEST=ue_restore09_equipo01 bash corrida_e09.sh
# =============================================================================
set -euo pipefail
PY="${PY:-python}"
ORIG="${ORIG:?Defina ORIG, por ejemplo ue_s08_equipo01}"
DEST="${DEST:?Defina DEST, por ejemplo ue_restore09_equipo01}"
: "${CFG_ORIG:?Defina CFG_ORIG con la ruta absoluta del YAML de origen}"
: "${CFG_DEST:?Defina CFG_DEST con la ruta absoluta del YAML de destino}"
[[ -f "$CFG_ORIG" && -f "$CFG_DEST" ]] || { echo "No encuentro los YAML privados"; exit 1; }
RAIZ_REPO=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
for cfg in "$CFG_ORIG" "$CFG_DEST"; do
  case "$(cd "$(dirname "$cfg")" && pwd)" in "$RAIZ_REPO"*) echo "El YAML $cfg no puede estar dentro del repositorio"; exit 1;; esac
done

umask 077   # En Linux/WSL restringe permisos; en Windows (NTFS) no tiene efecto: guarda RUN y YAML en una carpeta privada
RUN=$(mktemp -d)
LOG="$RUN/registro.txt"
anotar() { echo "$(date -u +'%Y-%m-%dT%H:%M:%S.%3NZ') $*" | tee -a "$LOG"; }
pedir_uri() { read -rsp "URI de la identidad $1 (no se muestra): " UE_URI; echo; export UE_URI; }
confirmar() { read -rp "$1 [escriba SI para continuar]: " r; [[ "$r" == "SI" ]] || { echo "Detenido por el usuario"; exit 1; }; }

anotar "Corrida E09 · origen=$ORIG destino=$DEST · directorio privado=$RUN"
mongodump --version 2>&1 | tee -a "$LOG"
mongorestore --version 2>&1 | tee -a "$LOG"
"$PY" -c "import pymongo, sys; print('Python', sys.version.split()[0], '· PyMongo', pymongo.version)" | tee -a "$LOG"

# --- Pruebas sin servidor -----------------------------------------------------
"$PY" -m unittest test_contrato test_resumen

# --- Sección 3: pausa y corte -------------------------------------------------
confirmar "¿Están pausados la CLI, los tests y cualquier proceso que escriba en $ORIG, y conciliadas las operaciones pendientes de E08?"
read -rp "Nombre de quien confirmó la pausa: " RESP_PAUSA
CORTE=$(date -u +'%Y-%m-%dT%H:%M:%S.%3NZ'); export CORTE
anotar "Pausa confirmada por $RESP_PAUSA · CORTE=$CORTE"

pedir_uri "de INSPECCIÓN del origen (find, listCollections, listIndexes)"
"$PY" operar.py inventario "$ORIG" > "$RUN/origen.json"; unset UE_URI
anotar "Inventario de origen guardado en $RUN/origen.json"

anotar "Inicio mongodump"
mongodump --config="$CFG_ORIG" --db="$ORIG" --gzip --archive="$RUN/agenda.archive.gz"
anotar "Fin mongodump (código 0)"
(cd "$RUN" && sha256sum agenda.archive.gz > agenda.sha256 && cat agenda.sha256) | tee -a "$LOG"
confirmar "El dump terminó. ¿Autoriza el responsable REANUDAR las escrituras en el origen?"
anotar "Reanudación autorizada"

# --- Sección 4: restaurar en destino vacío -------------------------------------
confirmar "¿El instructor verificó que $DEST es NUEVO y getCollectionNames() devuelve []?"
(cd "$RUN" && sha256sum -c agenda.sha256) | tee -a "$LOG"
anotar "Inicio mongorestore"
mongorestore --config="$CFG_DEST" --gzip --stopOnError --archive="$RUN/agenda.archive.gz" \
  --nsInclude="$ORIG.*" --nsFrom="$ORIG.*" --nsTo="$DEST.*" 2>&1 | tee "$RUN/restore.log"
anotar "Fin mongorestore · $(grep -Eo '[0-9]+ document\(s\) restored successfully\. [0-9]+ document\(s\) failed to restore\.' "$RUN/restore.log" || echo 'revise restore.log')"

pedir_uri "de INSPECCIÓN del destino"
"$PY" operar.py inventario "$DEST" > "$RUN/copia.json"; unset UE_URI
if diff -u "$RUN/origen.json" "$RUN/copia.json" > "$RUN/diferencia.diff"; then
  anotar "Inventarios IGUALES (colecciones, conteos, muestras, huellas, índices y opciones)"
else
  anotar "Inventarios DISTINTOS: revise $RUN/diferencia.diff y NO exporte hasta resolverlo"; exit 1
fi

# --- Sección 2 en la copia: permiso efectivo de la cuenta analítica -----------------
pedir_uri "LECTORA lectura09 (solo find en asesorias de $DEST)"
"$PY" operar.py permiso "$DEST" | tee -a "$LOG"

# --- Sección 5: exportar con contrato ------------------------------------------
"$PY" operar.py exportar "$DEST" "$CORTE" "$RUN/asesorias.csv" | tee -a "$LOG"; unset UE_URI
"$PY" contrato.py "$RUN/asesorias.csv" "$CORTE" | tee -a "$LOG"
"$PY" resumen_csv.py "$RUN/asesorias.csv" "$CORTE" | tee -a "$LOG"
sha256sum "$RUN/asesorias.csv" | tee -a "$LOG"
anotar "Corrida terminada. Copie al acta los datos de $LOG (no contiene secretos)."
echo
echo "Para entregar a analítica SOLO: $RUN/asesorias.csv, $RUN/asesorias.manifest.json y contrato.py"
echo "NO suba al repositorio: agenda.archive.gz, origen.json, copia.json ni los YAML."
