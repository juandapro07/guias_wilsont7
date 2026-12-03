// ============================================================================
// Script: 03_indices_y_comparacion.js  (Semana 7 · después de crear índices)
// Crea los tres candidatos, mide en modo libre y forzado y comprueba que las
// salidas sean IGUALES (mismos documentos, tipos y orden) a la línea base.
// Ejecutar después de 02_linea_base.js: load("scripts/03_indices_y_comparacion.js")
// ============================================================================
load("scripts/00_contexto.js");
(() => {
  const {c, qA, qB, medir, espacio, iguales, check, fs} = S07;
  check(fs.existsSync("salidas/linea_base.ejson.json"), "Falta la línea base: ejecute 02_linea_base.js");
  const base = EJSON.parse(fs.readFileSync("salidas/linea_base.ejson.json", "utf8"), {relaxed: false});
  check(c.countDocuments({dataset: S07.ds}) === 12000, "La carga cambió: no compare volúmenes distintos");

  // createIndex no falla si el índice ya existe con la misma definición.
  c.createIndex({fecha_programada: 1}, {name: "ix_fecha"});
  c.createIndex({dataset: 1, estado: 1, fecha_programada: 1, _id: 1}, {name: "ix_agenda"});
  c.createIndex({temas: 1}, {name: "ix_temas"});   // se vuelve multikey porque temas es un arreglo
  printjson(c.getIndexes().map(x => ({name: x.name, key: x.key})));

  medir("A después libre", qA);
  medir("A simple forzado", qA, "ix_fecha");
  medir("A compuesto forzado", qA, "ix_agenda");
  medir("B después libre", qB);
  medir("B multikey forzado", qB, "ix_temas");
  const tam = espacio();

  // Equivalencia funcional: misma salida, mismos tipos y mismo orden de filas.
  const equivalencia = {
    agendaLibre: iguales(base.A, qA().toArray()),
    agendaSimple: iguales(base.A, qA().hint("ix_fecha").toArray()),
    agendaCompuesta: iguales(base.A, qA().hint("ix_agenda").toArray()),
    temasLibre: iguales(base.B, qB().toArray()),
    temasMultikey: iguales(base.B, qB().hint("ix_temas").toArray())
  };
  printjson(equivalencia);

  // Si algo difiere, muestra la primera fila desigual para diagnosticar antes de hablar de rendimiento.
  for (const [clave, ok] of Object.entries(equivalencia)) {
    if (!ok) {
      const ref = clave.startsWith("agenda") ? base.A : base.B;
      const hint = {agendaLibre: undefined, agendaSimple: "ix_fecha", agendaCompuesta: "ix_agenda",
                    temasLibre: undefined, temasMultikey: "ix_temas"}[clave];
      let cur = clave.startsWith("agenda") ? qA() : qB();
      if (hint) cur = cur.hint(hint);
      const nueva = cur.toArray();
      const k = ref.findIndex((x, i) => !iguales(x, nueva[i]));
      print("DIFERENCIA en " + clave + " · fila " + k);
      printjson({esperada: ref[k], obtenida: nueva[k]});
    }
  }
  S07.guardar("mediciones_despues", {version: S07.version(), mediciones: S07.registro, espacio: tam, equivalencia});
  check(Object.values(equivalencia).every(Boolean), "Hay variantes con salida distinta: diagnostique antes de interpretar métricas");
  print("Las cinco variantes devuelven exactamente la misma salida que la línea base.");
})();
