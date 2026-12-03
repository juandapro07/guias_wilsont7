// ============================================================================
// Script: 04_paginacion.js  (Semana 7 · actividad A4)
// Pagina la consulta A por rango (token fecha + _id) y la compara con skip.
// Muestra qué se pierde si el token guarda SOLO la fecha.
// Ejecutar después de 03: load("scripts/04_paginacion.js")
// ============================================================================
load("scripts/00_contexto.js");
(() => {
  const {qA, filtroA, iguales, check} = S07;
  const tam = 7;

  // Siguiente página por rango a partir de un token {fecha, _id}
  function despuesDe(token) {
    return {$and: [filtroA, {$or: [
      {fecha_programada: {$gt: token.fecha_programada}},
      {fecha_programada: token.fecha_programada, _id: {$gt: token._id}}
    ]}]};
  }
  // Variante con defecto: el token solo conserva la fecha
  function despuesDeSoloFecha(token) {
    return {$and: [filtroA, {fecha_programada: {$gt: token.fecha_programada}}]};
  }

  const pagina1 = qA().limit(tam).toArray();
  check(pagina1.length === tam, "No hay página inicial completa");
  const ultimo = pagina1[pagina1.length - 1];
  const pagina2 = qA(despuesDe(ultimo)).limit(tam).toArray();
  const pagina2Skip = qA().skip(tam).limit(tam).toArray();
  const pagina2SoloFecha = qA(despuesDeSoloFecha(ultimo)).limit(tam).toArray();

  const resultado = {
    ultimoDePagina1: {_id: ultimo._id, fecha: ultimo.fecha_programada},
    primeroDePagina2: {_id: pagina2[0]?._id, fecha: pagina2[0]?.fecha_programada},
    mismaFechaEnElLimite: pagina2.length > 0 && pagina2[0].fecha_programada.getTime() === ultimo.fecha_programada.getTime(),
    coincideConSkip: iguales(pagina2, pagina2Skip),
    sinDuplicados: new Set([...pagina1, ...pagina2].map(x => x._id)).size === pagina1.length + pagina2.length,
    pagina2: pagina2.map(x => x._id),
    pagina2SoloFecha: pagina2SoloFecha.map(x => x._id),
    perdidasConTokenSoloFecha: pagina2.map(x => x._id).filter(id => !pagina2SoloFecha.some(y => y._id === id) &&
      pagina2.find(z => z._id === id).fecha_programada.getTime() === ultimo.fecha_programada.getTime())
  };
  printjson(resultado);
  // Predicción (docs/E07.md): límite BEN-05401 | BEN-05402, ambas 2026-10-15T14:30Z; se perderían BEN-05402 y BEN-05403
  check(resultado.coincideConSkip && resultado.sinDuplicados, "La paginación por rango no coincide con skip");

  // Extensión: página profunda (página 11 = desplazamiento 70) por skip y por token
  const n = 10;
  let token = null, paginaToken = [];
  for (let k = 0; k <= n; k++) {
    paginaToken = (token ? qA(despuesDe(token)) : qA()).limit(tam).toArray();
    token = paginaToken[paginaToken.length - 1];
  }
  const paginaSkip = qA().skip(n * tam).limit(tam).toArray();
  const profunda = {pagina: n + 1, desplazamiento: n * tam, coincide: iguales(paginaToken, paginaSkip),
                    ids: paginaToken.map(x => x._id)};
  printjson(profunda);
  print("Plan del skip profundo (recorre los resultados anteriores):");
  const e1 = qA().skip(n * tam).limit(tam).explain("executionStats").executionStats;
  print("Plan de la página por token:");
  const e2 = qA(despuesDe(S07.qA().skip(n * tam - 1).limit(1).toArray()[0])).limit(tam).explain("executionStats").executionStats;
  printjson({skip: {keys: e1.totalKeysExamined, docs: e1.totalDocsExamined},
             token: {keys: e2.totalKeysExamined, docs: e2.totalDocsExamined}});
  S07.guardar("paginacion", {tam, resultado, profunda,
    costo: {skip: {keys: e1.totalKeysExamined, docs: e1.totalDocsExamined}, token: {keys: e2.totalKeysExamined, docs: e2.totalDocsExamined}}});
})();
