// ============================================================================
// Script: 08_consultas_e03_migracion.js  (Semana 4 · conexión con E03)
// Autor: Juan Daniel Paniagua
// Propósito: repetir C01, C03 y C09 de E03 sobre el origen v1 (s04_iniciativas)
//            y sobre la copia migrada v2 (s04_iniciativas_migracion).
//            Solo cambian colección y dataset; los resultados deben ser iguales.
// Ejecutar después de 05_migrar_copia.js: load('scripts/08_consultas_e03_migracion.js')
// ============================================================================
load('scripts/00_contrato.js');
(() => {
  const ds = S04.ds;
  const origen = S04.coll('iniciativas');
  const copia = db.getCollection('s04_iniciativas_migracion');
  S04.check(db.getCollectionNames().includes('s04_iniciativas_migracion'), 'Primero ejecute 05_migrar_copia.js');

  const consultas = {
    C01: c => c.find({ dataset: ds, estado: 'activa', sector: 'tecnologia', etapa: 'puesta_en_marcha', temporal: { $ne: true } },
                     { _id: 1, nombre: 1, etapa: 1 }).sort({ nombre: 1, _id: 1 }).toArray(),
    C03: c => c.find({ dataset: ds, estado: 'activa', responsable_id: 'EMP-001', temporal: { $ne: true } },
                     { _id: 1, nombre: 1, responsable_id: 1 }).sort({ _id: 1 }).toArray(),
    C09: c => c.find({ dataset: ds, diagnosticos: { $elemMatch: { area: 'mercado', puntaje: { $gte: 80 } } }, temporal: { $ne: true } },
                     { _id: 1, diagnosticos: 1 }).sort({ _id: 1 }).toArray()
  };
  // Resultados esperados con la semilla de referencia S04 (calculados antes de ejecutar)
  const esperados = { C01: ['INI-003', 'INI-006', 'INI-009'], C03: ['INI-001'], C09: ['INI-002'] };

  for (const [codigo, consulta] of Object.entries(consultas)) {
    const v1 = consulta(origen), v2 = consulta(copia);
    const idsV1 = v1.map(x => x._id), idsV2 = v2.map(x => x._id);
    print('\n=== ' + codigo + ' · esperado: ' + JSON.stringify(esperados[codigo]));
    print('origen v1: ' + JSON.stringify(idsV1) + ' | copia v2: ' + JSON.stringify(idsV2));
    S04.check(EJSON.stringify(v1, null, 0, { relaxed: false }) === EJSON.stringify(v2, null, 0, { relaxed: false }),
      codigo + ': el resultado cambió después de migrar');
    S04.check(JSON.stringify(idsV1) === JSON.stringify(esperados[codigo]), codigo + ': distinto a lo esperado');
  }
  printjson({
    origen_version: origen.distinct('schema_version', { dataset: ds }),
    copia_version: copia.distinct('schema_version', { dataset: ds }),
    copia_canal_registro: copia.distinct('canal_registro', { dataset: ds })
  });
  print('\nC01, C03 y C09 devuelven lo mismo en v1 y v2: canal_registro no altera los filtros de E03.');
})();
