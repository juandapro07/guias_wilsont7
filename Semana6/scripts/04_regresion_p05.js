// ============================================================================
// Script: 04_regresion_p05.js  (Semana 6 · actividad A1)
// Autor: Juan Daniel Paniagua
// Hallazgo P05: Q05 filtraba asesor_codigo "AS-01", que no existe en el catálogo
// (ASESOR-01/02/03). La consulta devolvía 0 documentos sin dar error.
// Corrección: semana5/scripts/02_consultas_p05.js usa ahora "ASESOR-01".
// Esta regresión corre la consulta antes y después sobre la copia de análisis
// S06 ref (misma semilla de P05), en solo lectura.
// Uso: load("scripts/00_contexto.js"); load("scripts/04_regresion_p05.js");
// ============================================================================
load("scripts/00_contexto.js");
(() => {
  const ctx = S06.contexto("ref");
  const A = db.getCollection(ctx.asesorias);
  S06.check(A.countDocuments({dataset: ctx.dataset}) === 30, "Prepare primero el escenario ref (01_preparar.js)");

  const q05 = codigo => A.find(
    {dataset: ctx.dataset, estado: "programada", asesor_codigo: codigo},
    {_id: 1, fecha_programada: 1}
  ).sort({fecha_programada: 1, _id: 1}).toArray();

  print("Catálogo real de asesor_codigo: " + JSON.stringify(A.distinct("asesor_codigo", {dataset: ctx.dataset})));

  const antes = q05("AS-01");
  const despues = q05("ASESOR-01");
  print("\nQ05 ANTES (asesor_codigo: 'AS-01') → " + antes.length + " documentos");
  printjson(antes);
  print("\nQ05 DESPUÉS (asesor_codigo: 'ASESOR-01') → " + despues.length + " documentos");
  printjson(despues);

  // Resultado esperado calculado a mano con datos/p05_asesorias.ejson.json
  const esperado = ["ASE-016", "ASE-019", "ASE-022", "ASE-025"];
  S06.check(antes.length === 0, "Antes de corregir se esperaban 0 documentos");
  S06.check(JSON.stringify(despues.map(x => x._id)) === JSON.stringify(esperado),
    "Después de corregir se esperaban " + JSON.stringify(esperado));
  print("\nRegresión superada: Q05 corregida devuelve las 4 asesorías programadas de ASESOR-01 en orden de fecha.");
})();
