// ============================================================================
// Script: 01_cargar.js  (Semana 7)
// Carga reproducible de 12.000 asesorías ficticias (generador del material S07).
// Ejecutar UNA vez: load("scripts/01_cargar.js")
// Si la colección ya existe, se detiene: no borra nada para repetir el ensayo.
// ============================================================================
load("scripts/00_contexto.js");
(() => {
  const {lab, nombre, ds} = S07;
  if (lab.getCollectionNames().includes(nombre)) {
    throw new Error("La carga ya existe. Revise el intento anterior (no se borra para repetir).");
  }
  lab.createCollection(nombre);
  const c = lab.getCollection(nombre);
  const base = ISODate("2026-10-01T13:00:00Z").getTime();
  for (let desde = 0; desde < 12000; desde += 1000) {
    const lote = [];
    for (let i = desde; i < desde + 1000; i++) {
      lote.push({
        _id: "BEN-" + String(i).padStart(5, "0"),
        dataset: ds,
        iniciativa_id: "INI-" + String(1 + i % 15).padStart(3, "0"),
        fecha_programada: new Date(base + Math.floor(i / 4) * 900000),   // 4 citas por cada bloque de 15 min
        estado: i % 20 < 5 ? "programada" : i % 20 < 17 ? "realizada" : "cancelada",
        temas: i % 97 === 0 ? ["modelo_negocio", "flujo_de_caja"] : ["modelo_negocio"]
      });
    }
    c.insertMany(lote, {ordered: true});
  }
  S07.check(c.countDocuments({dataset: ds}) === 12000, "Carga incompleta");
  const indices = c.getIndexes();
  printjson(indices);
  S07.check(indices.length === 1 && indices[0].name === "_id_", "Al inicio solo debe existir el índice _id_");
  printjson(S07.version());
  print("Carga lista: 12000 asesorías y solo el índice _id_.");
})();
