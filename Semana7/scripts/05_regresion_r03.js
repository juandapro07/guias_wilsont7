// ============================================================================
// Script: 05_regresion_r03.js  (Semana 7 · actividad A1)
// Vuelve a ejecutar R03 de E06 (pendientes vencidas) sobre el escenario ref de S06,
// en solo lectura, y lo compara con la salida validada. La carga de 12.000 NO se usa aquí.
// Ejecutar desde Semana7: load("scripts/05_regresion_r03.js")
// Si tu base S06 tiene otro nombre (p. ej. emprendimiento_sena_s06_g07), cámbialo abajo.
// ============================================================================
(() => {
  const BASE_S06 = "emprendimiento_sena_s06";
  const fs = require("fs");
  const s06 = db.getSiblingDB(BASE_S06);
  load("../Semana6/scripts/03_mis_pipelines.js");   // define MisReportesS06 (el mismo código de E06)

  const ctx = {
    inicio: ISODate("2026-09-01T05:00:00Z"), corte: ISODate("2026-10-06T13:00:00Z"), zona: "America/Bogota",
    dataset: "S06_UE_REF", asesorias: "s06_ref_asesorias", iniciativas: "s06_ref_iniciativas"
  };
  if (s06.getCollection(ctx.asesorias).countDocuments({dataset: ctx.dataset}) !== 30) {
    throw new Error("No encuentro el escenario ref de S06 en " + BASE_S06 + ": revise el nombre de la base");
  }
  const r03 = s06.getCollection(ctx.asesorias).aggregate(MisReportesS06(ctx).R03).toArray();
  printjson(r03);

  // Salida validada en E06 (predicción manual y docs/E06.md)
  const esperado = [["ASE-016", 120], ["ASE-017", 96], ["ASE-018", 72], ["ASE-019", 48], ["ASE-020", 24]];
  const coincidePrediccion = r03.length === esperado.length &&
    r03.every((x, i) => x.asesoria_id === esperado[i][0] && x.atraso_horas === esperado[i][1]);

  // Si existe la salida guardada en E06, se compara también contra ella
  let coincideGuardada = "sin archivo de E06";
  const ruta = "../Semana6/salidas/resultados_ref.ejson.json";
  if (fs.existsSync(ruta)) {
    const guardada = EJSON.parse(fs.readFileSync(ruta, "utf8"), {relaxed: false}).resultados.R03;
    coincideGuardada = EJSON.stringify(guardada, null, 0, {relaxed: false}) === EJSON.stringify(r03, null, 0, {relaxed: false});
  }
  printjson({base: BASE_S06, corte: ctx.corte, filas: r03.length, coincidePrediccion, coincideGuardada});
  if (!coincidePrediccion) throw new Error("R03 cambió respecto a E06: revise snapshot, corte u orden");
  print("Regresión R03 superada: ASE-016 a ASE-020 con 120, 96, 72, 48 y 24 horas, en el mismo orden.");
})();
