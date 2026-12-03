// ============================================================================
// Script: 03_mis_pipelines.js  (Semana 6 · E06)
// Autor: Juan Daniel Paniagua
// Cuatro reportes de solo lectura sobre las asesorías. Las variables de contexto
// (inicio, corte, zona, dataset, iniciativas) hacen que el mismo código sirva
// para los escenarios control y ref.
//
// Uso en mongosh (desde la carpeta Semana6):
//   load("scripts/00_contexto.js");
//   load("scripts/03_mis_pipelines.js");
//   S06.ejecutar(MisReportesS06, "control");
//   S06.ejecutar(MisReportesS06, "ref");
// Inicio: 2026-09-01T05:00:00Z (00:00 Bogotá) inclusivo · Corte: 2026-10-06T13:00:00Z (08:00 Bogotá)
// ============================================================================
globalThis.MisReportesS06 = ({inicio, corte, zona, dataset, iniciativas}) => {
  // Cohorte común de R01 y R04: realizadas con fecha de realización en [inicio, corte).
  // Comparar con Date también exige que el campo sea Date (un texto no entra en el rango).
  const cohorteRealizadas = {$match: {
    dataset: dataset,
    estado: "realizada",
    fecha_realizacion: {$gte: inicio, $lt: corte}
  }};

  // Cierre válido para R04: es Date, no es anterior a la realización y no pasa del corte (ambos inclusive).
  const cierreValido = {$and: [
    {$eq: [{$type: "$fecha_fin"}, "date"]},
    {$gte: ["$fecha_fin", "$fecha_realizacion"]},
    {$lte: ["$fecha_fin", corte]}
  ]};

  return {
    // ------------------------------------------------------------------------
    // R01 · Asesorías realizadas por mes local y sector histórico
    // Unidad: asesoría (no se expanden temas). Sector: el del snapshot al atender.
    // ------------------------------------------------------------------------
    R01: [
      cohorteRealizadas,
      {$project: {
        _id: 0,
        mes: {$dateToString: {format: "%Y-%m", date: "$fecha_realizacion", timezone: zona}},
        sector: {$ifNull: ["$iniciativa_snapshot.sector", "sin_sector"]}
      }},
      {$group: {_id: {mes: "$mes", sector: "$sector"}, asesorias: {$sum: 1}}},
      {$sort: {"_id.mes": 1, "_id.sector": 1}},
      {$project: {_id: 0, mes: "$_id.mes", sector: "$_id.sector", asesorias: 1}}
    ],

    // ------------------------------------------------------------------------
    // R02 · Top 5 de iniciativas por asesorías programadas o realizadas
    // Fecha: fecha_programada en [inicio, corte). Una asesoría aporta 1.
    // Se agrupa y se limita ANTES del cruce (el ranking no depende del nombre)
    // y se conservan las referencias sin ficha como "Sin coincidencia".
    // ------------------------------------------------------------------------
    R02: [
      {$match: {
        dataset: dataset,
        estado: {$in: ["programada", "realizada"]},
        fecha_programada: {$gte: inicio, $lt: corte}
      }},
      {$group: {_id: "$iniciativa_id", asesorias: {$sum: 1}}},
      {$sort: {asesorias: -1, _id: 1}},
      {$limit: 5},
      {$lookup: {from: iniciativas, localField: "_id", foreignField: "_id", as: "ficha"}},
      {$project: {
        _id: 0,
        iniciativa_id: "$_id",
        nombre: {$ifNull: [{$arrayElemAt: ["$ficha.nombre", 0]}, "Sin coincidencia"]},
        coincide: {$gt: [{$size: "$ficha"}, 0]},
        asesorias: 1
      }},
      {$sort: {asesorias: -1, iniciativa_id: 1}}
    ],

    // ------------------------------------------------------------------------
    // R03 · Pendientes vencidas al corte
    // Estado programada en la foto y fecha_programada < corte (estricto; sin límite inferior).
    // Una cita exactamente en el corte todavía no está vencida.
    // ------------------------------------------------------------------------
    R03: [
      {$match: {dataset: dataset, estado: "programada", fecha_programada: {$lt: corte}}},
      {$project: {
        _id: 0,
        asesoria_id: "$_id",
        iniciativa_id: 1,
        fecha_programada: 1,
        atraso_horas: {$divide: [{$subtract: [corte, "$fecha_programada"]}, 3600000]}
      }},
      {$sort: {fecha_programada: 1, asesoria_id: 1}}
    ],

    // ------------------------------------------------------------------------
    // R04 · Duración (minutos) de la cohorte de R01 con cierre válido
    // Se muestra la población, la n válida y las excluidas; el promedio
    // usa solo n válida (un cierre ausente NO se cuenta como 0).
    // Si la cohorte está vacía, la salida es [] y se informa "sin datos".
    // ------------------------------------------------------------------------
    R04: [
      cohorteRealizadas,
      {$project: {
        valida: cierreValido,
        minutos: {$cond: [cierreValido,
          {$divide: [{$subtract: ["$fecha_fin", "$fecha_realizacion"]}, 60000]},
          null]}
      }},
      {$group: {
        _id: null,
        poblacion_r01: {$sum: 1},
        n_validas: {$sum: {$cond: ["$valida", 1, 0]}},
        total_minutos: {$sum: "$minutos"},     // $sum ignora los null
        media_minutos: {$avg: "$minutos"}      // $avg ignora los null → denominador = n_validas
      }},
      {$project: {
        _id: 0,
        poblacion_r01: 1,
        n_validas: 1,
        excluidas: {$subtract: ["$poblacion_r01", "$n_validas"]},
        total_minutos: 1,
        media_minutos: 1
      }}
    ]
  };
};
