// ============================================================================
// Script: 00_contexto.js  (Semana 7 · E07)
// Autor: Juan Daniel Paniagua (a partir del material de estudio S07)
// Define las consultas A y B, la medición con explain y utilidades. No escribe datos.
// Ejecutar desde la carpeta Semana7: load("scripts/00_contexto.js")
// ============================================================================
globalThis.S07 = (() => {
  // Base de práctica: la actual si es emprendimiento_sena_s07(_gNN); si no, la de referencia.
  const lab = /^emprendimiento_sena_s07(?:_g[0-9]{2})?$/.test(db.getName())
    ? db : db.getSiblingDB("emprendimiento_sena_s07");
  const nombre = "s07_carga_asesorias";
  const c = lab.getCollection(nombre);
  const ds = "S07_UE_EMULADA";
  const fs = require("fs");

  // ---- Consulta A: agenda (igualdad dataset + estado, rango y orden por fecha, desempate _id)
  const filtroA = {
    dataset: ds,
    estado: "programada",
    fecha_programada: {$gte: ISODate("2026-10-15T13:00:00Z"), $lt: ISODate("2026-10-17T13:00:00Z")}
  };
  const ordenA = {fecha_programada: 1, _id: 1};
  const proyA = {_id: 1, fecha_programada: 1, iniciativa_id: 1};
  function qA(filtro = filtroA) { return c.find(filtro, proyA).sort(ordenA); }

  // ---- Consulta B: asesorías que incluyen el tema flujo_de_caja (todos los estados y fechas)
  function qB() {
    return c.find({dataset: ds, temas: "flujo_de_caja"}, {_id: 1, iniciativa_id: 1, temas: 1}).sort({_id: 1});
  }

  function check(cond, msg) { if (!cond) throw new Error(msg); }
  function iguales(x, y) {
    return EJSON.stringify(x, null, 0, {relaxed: false}) === EJSON.stringify(y, null, 0, {relaxed: false});
  }

  // Resume el árbol del plan: "PROJECTION_SIMPLE > FETCH > IXSCAN(ix_agenda)"
  function resumenPlan(plan) {
    const partes = [];
    let nodo = plan;
    while (nodo) {
      partes.push(nodo.stage + (nodo.indexName ? "(" + nodo.indexName + ")" : ""));
      nodo = nodo.inputStage || (nodo.inputStages ? nodo.inputStages[0] : null);
    }
    return partes.join(" > ");
  }

  const registro = [];
  function medir(etiqueta, consulta, indice) {
    let cursor = consulta();
    if (indice !== undefined) cursor = cursor.hint(indice);
    const informe = cursor.explain("executionStats");
    const s = informe.executionStats;
    check(s, "Inspeccione la estructura de explain");
    const fila = {
      corrida: etiqueta,
      modo: indice === undefined ? "libre" : "forzado " + JSON.stringify(indice),
      plan: resumenPlan(informe.queryPlanner.winningPlan),
      nReturned: s.nReturned,
      totalDocsExamined: s.totalDocsExamined,
      totalKeysExamined: s.totalKeysExamined,
      executionTimeMillis: s.executionTimeMillis
    };
    printjson(fila);
    registro.push(fila);
    return informe;
  }

  function espacio() {
    try {
      const s = c.stats({scale: 1});
      const r = {totalIndexSize: s.totalIndexSize, indexSizes: s.indexSizes};
      printjson(r);
      return r;
    } catch (e) {
      print("Estadísticas de tamaño no disponibles: " + e.message);
      return {no_disponible: e.message};
    }
  }

  function version() {
    let servidor;
    try { servidor = lab.version(); } catch (e) { servidor = "no disponible"; }
    return {servidor, base: lab.getName(), coleccion: nombre, documentos: c.countDocuments({dataset: ds})};
  }

  // Guarda evidencia en salidas/ sin sobrescribir (nombre con fecha y hora).
  function guardar(prefijo, objeto) {
    fs.mkdirSync("salidas", {recursive: true});
    const ruta = "salidas/" + prefijo + "_" + new Date().toISOString().replace(/[:.]/g, "-") + ".ejson.json";
    fs.writeFileSync(ruta, EJSON.stringify(objeto, null, 2, {relaxed: false}), {flag: "wx"});
    print("Evidencia guardada: " + ruta);
    return ruta;
  }

  return {lab, nombre, c, ds, filtroA, ordenA, proyA, qA, qB, check, iguales, resumenPlan, medir, espacio,
          version, guardar, registro, fs};
})();
