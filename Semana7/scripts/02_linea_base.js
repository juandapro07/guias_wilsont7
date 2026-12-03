// ============================================================================
// Script: 02_linea_base.js  (Semana 7 · antes de crear índices)
// Mide A y B en modo libre y con recorrido natural forzado, y guarda las
// salidas de referencia en salidas/linea_base.ejson.json (no se sobrescribe).
// Ejecutar después de 01_cargar.js: load("scripts/02_linea_base.js")
// ============================================================================
load("scripts/00_contexto.js");
(() => {
  const {c, qA, qB, medir, espacio, check, fs} = S07;
  check(c.countDocuments({dataset: S07.ds}) === 12000, "Ejecute primero 01_cargar.js");
  const nombres = c.getIndexes().map(x => x.name);
  check(!nombres.some(n => ["ix_fecha", "ix_agenda", "ix_temas"].includes(n)),
    "Los candidatos ya existen: la línea base debe medirse ANTES de crearlos. Revise el intento anterior.");

  // Predicción registrada antes de medir (docs/E07.md):
  // A devuelve 194 citas y B 124 asesorías; sin índices ambas recorren las 12.000 (COLLSCAN + SORT).
  const antesA = qA().toArray();
  const antesB = qB().toArray();
  print("A devuelve " + antesA.length + " · B devuelve " + antesB.length);

  medir("A antes libre", qA);
  medir("B antes libre", qB);
  medir("A antes natural", qA, {$natural: 1});
  medir("B antes natural", qB, {$natural: 1});
  const tam = espacio();

  fs.mkdirSync("salidas", {recursive: true});
  fs.writeFileSync("salidas/linea_base.ejson.json",
    EJSON.stringify({version: S07.version(), A: antesA, B: antesB}, null, 2, {relaxed: false}), {flag: "wx"});
  print("Salidas de referencia guardadas en salidas/linea_base.ejson.json");
  S07.guardar("mediciones_antes", {version: S07.version(), mediciones: S07.registro, espacio: tam});
})();
