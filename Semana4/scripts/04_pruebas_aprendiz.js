// ============================================================================
// Script: 04_pruebas_aprendiz.js  (Semana 4 · E04)
// Autor: Juan Daniel Paniagua
// Propósito: ocho pruebas de validación (V01–V03 válidas, I01–I05 inválidas)
//            y un noveno caso propio (N09) para la sustentación.
// Base: emprendimiento_sena_lab · Dataset: S04_UE_V1 · Colecciones s04_*
// Ejecutar desde la carpeta Semana4 con: load('scripts/04_pruebas_aprendiz.js')
// Requisito: haber corrido 01_preparar.js y 03_cargar_limpios.js.
//
// Reglas de seguridad:
//  - Solo se usan IDs T04-* con temporal:true y el dataset del laboratorio.
//  - Cada prueba cambia UNA sola condición respecto a un documento válido.
//  - Las inválidas comprueban que no quedó nada guardado.
//  - Las válidas se inspeccionan y se borran con dataset + temporal + _id.
// ============================================================================
load('scripts/00_contrato.js');
(() => {
  const ds = S04.ds;
  const I = S04.coll('iniciativas');
  const R = S04.coll('recursos');
  const A = S04.coll('asesorias');
  const ids = ['T04-V01', 'T04-V02', 'T04-V03', 'T04-I01', 'T04-I02', 'T04-I03', 'T04-I04', 'T04-I05'];
  const resultados = [];

  // Antes de empezar: no debe haber temporales de un intento anterior.
  for (const c of [I, R, A]) {
    const previos = c.find({ _id: { $in: ids } }, { _id: 1 }).toArray();
    S04.check(previos.length === 0,
      'Ya existen temporales T04-* en ' + c.getName() + ': ' + JSON.stringify(previos) +
      '. Inspeccione el intento anterior antes de repetir.');
  }
  S04.check(R.countDocuments({ dataset: ds, codigo_inventario: 'INV-UE-001' }) === 1,
    'I04 necesita que INV-UE-001 ya esté cargado (ejecute 03_cargar_limpios.js).');

  // ---------- Documentos base válidos (cada prueba inválida parte de una copia) ----------
  const iniciativaValida = () => ({
    _id: 'T04-V01', dataset: ds, schema_version: Int32(1), responsable_id: 'EMP-001',
    nombre: 'Iniciativa temporal de prueba', sector: 'tecnologia', etapa: 'idea', estado: 'activa',
    perfil: { propuesta_valor: 'Documento temporal para probar el contrato', atributos: { plataforma: 'web' } },
    intentos_contacto: Int32(0), contacto_alterno: null, temporal: true
  });
  const recursoValido = () => ({
    _id: 'T04-V02', dataset: ds, schema_version: Int32(1), codigo_inventario: 'INV-UE-901',
    nombre: 'Recurso temporal de prueba', estado: 'disponible', cantidad: Int32(1),
    valor_cop: Decimal128('150000.00'), fecha_adquisicion: ISODate('2026-09-15T15:00:00Z'),
    iniciativa_id: null, temporal: true
  });
  const asesoriaValida = () => ({
    _id: 'T04-V03', dataset: ds, schema_version: Int32(1), iniciativa_id: 'INI-001',
    asesor_codigo: 'ASESOR-01', estado: 'realizada', modalidad: 'virtual',
    fecha_programada: ISODate('2026-11-10T14:00:00Z'),
    fecha_realizacion: ISODate('2026-11-10T14:00:00Z'),
    temas: ['prueba temporal'],
    iniciativa_snapshot: { nombre: 'EcoEmpaque', sector: 'economia_circular', capturado_en: ISODate('2026-11-10T14:00:00Z') },
    temporal: true
  });

  // ---------- Utilidades ----------
  function tipos(c, id) {
    return c.aggregate([{ $match: { _id: id } }, { $project: {
      _id: 1, schema_version: { $type: '$schema_version' }, intentos_contacto: { $type: '$intentos_contacto' },
      cantidad: { $type: '$cantidad' }, valor_cop: { $type: '$valor_cop' }, fecha_adquisicion: { $type: '$fecha_adquisicion' },
      fecha_programada: { $type: '$fecha_programada' }, fecha_realizacion: { $type: '$fecha_realizacion' }
    } }]).toArray()[0];
  }

  function pruebaValida(caso, coleccion, doc, esperado, tipoReferencia) {
    print('\n=== ' + caso + ' · esperado: ' + esperado);
    const r = { caso, coleccion: coleccion.getName(), _id: doc._id, esperado };
    try {
      if (tipoReferencia) S04.validarReferencia(tipoReferencia, doc); // lógica de aplicación
      coleccion.insertOne(doc);
      r.obtenido = 'insertado';
      r.leido = coleccion.findOne({ dataset: ds, temporal: true, _id: doc._id });
      r.tipos = tipos(coleccion, doc._id);
      printjson(r.tipos);
    } catch (e) {
      r.obtenido = 'ERROR INESPERADO'; r.codigo = e.code; r.mensaje = e.message;
      printjson({ codigo: e.code, mensaje: e.message, detalle: e.errInfo });
    }
    return r;
  }

  function pruebaInvalida(caso, coleccion, doc, esperado) {
    print('\n=== ' + caso + ' · esperado: ' + esperado);
    const r = { caso, coleccion: coleccion.getName(), _id: doc._id, esperado };
    try {
      coleccion.insertOne(doc);
      r.obtenido = 'ACEPTADO (no esperado)';
      print('ATENCIÓN: la escritura fue aceptada. Revise la regla.');
    } catch (e) {
      r.obtenido = 'rechazado'; r.codigo = e.code; r.mensaje = e.message;
      if (e.errInfo) r.detalle = e.errInfo;              // detalle del validador (código 121)
      if (e.keyPattern) r.keyPattern = e.keyPattern;      // índice que detectó el duplicado (código 11000)
      if (e.keyValue) r.keyValue = e.keyValue;
      printjson({ codigo: e.code, mensaje: e.message, keyPattern: e.keyPattern, keyValue: e.keyValue });
      if (e.errInfo) printjson(e.errInfo);
    }
    r.quedo_guardado = coleccion.countDocuments({ _id: doc._id }) > 0;
    print('¿Quedó guardado? ' + r.quedo_guardado);
    return r;
  }

  // ---------- Pruebas válidas ----------
  resultados.push(pruebaValida('V01', I, iniciativaValida(),
    'Se inserta; intentos_contacto y schema_version quedan como int', 'iniciativa'));

  const v02 = pruebaValida('V02', R, recursoValido(),
    'Se inserta; cantidad int, valor_cop decimal, fecha date; el índice uq_codigo_inventario existe');
  v02.indice = R.getIndexes().find(x => x.name === 'uq_codigo_inventario');
  v02.busqueda_por_indice = R.find({ codigo_inventario: 'INV-UE-901' }).hint('uq_codigo_inventario').toArray().length;
  printjson({ indice: v02.indice, encontrados_con_hint: v02.busqueda_por_indice });
  resultados.push(v02);

  resultados.push(pruebaValida('V03', A, asesoriaValida(),
    'Se inserta; realizada con fecha_realizacion = fecha_programada = capturado_en', 'asesoria'));

  // ---------- Pruebas inválidas (una sola condición alterada) ----------
  const i01 = iniciativaValida(); i01._id = 'T04-I01'; delete i01.nombre;
  resultados.push(pruebaInvalida('I01 obligatorio', I, i01,
    'Rechazo 121 (DocumentValidationFailure): falta "nombre" en required'));

  const i02 = recursoValido(); i02._id = 'T04-I02'; i02.codigo_inventario = 'INV-UE-902'; i02.cantidad = '1';
  resultados.push(pruebaInvalida('I02 tipo', R, i02,
    'Rechazo 121: cantidad es string y el contrato exige bsonType int'));

  const i03 = iniciativaValida(); i03._id = 'T04-I03'; i03.estado = 'aprobada';
  resultados.push(pruebaInvalida('I03 estado', I, i03,
    'Rechazo 121: "aprobada" no está en enum [activa, archivada]'));

  const i04 = recursoValido(); i04._id = 'T04-I04'; i04.codigo_inventario = 'INV-UE-001';
  resultados.push(pruebaInvalida('I04 duplicado', R, i04,
    'Rechazo 11000 (duplicate key) en uq_codigo_inventario; el _id es nuevo, así que no es el índice de _id'));

  const i05 = asesoriaValida(); i05._id = 'T04-I05';
  i05.fecha_realizacion = ISODate('2026-11-09T14:00:00Z');                 // un día ANTES de la programada
  i05.iniciativa_snapshot.capturado_en = ISODate('2026-11-09T14:00:00Z');  // coherente con la fecha real
  resultados.push(pruebaInvalida('I05 fecha', A, i05,
    'Rechazo 121: falla la parte $expr ($gte fecha_realizacion, fecha_programada); los tipos sí son date'));

  // ---------- Noveno caso propio (sustentación): responsable inexistente ----------
  print('\n=== N09 · esperado: el esquema NO lo detecta; la aplicación lo rechaza con APP_RESPONSABLE');
  const n09 = iniciativaValida(); n09._id = 'T04-N09'; n09.responsable_id = 'EMP-999';
  const r9 = { caso: 'N09 referencia', _id: n09._id,
    esperado: 'Forma válida para $jsonSchema; validarReferencia lo rechaza antes de insertar' };
  // Comprueba la forma contra el esquema SIN insertar ($documents requiere MongoDB 5.1+)
  try { r9.cumple_esquema = db.aggregate([{ $documents: [n09] }, { $match: { $jsonSchema: S04.iniciativa } }]).toArray().length === 1; }
  catch (e) { r9.cumple_esquema = 'no verificable en esta versión/permisos: ' + e.message; }
  try { S04.validarReferencia('iniciativa', n09); r9.obtenido = 'aceptado por la aplicación (no esperado)'; }
  catch (e) { r9.obtenido = 'rechazado por la aplicación'; r9.mensaje = e.message; }
  r9.quedo_guardado = I.countDocuments({ _id: n09._id }) > 0;   // nunca se intenta insertar
  printjson(r9);
  resultados.push(r9);

  // ---------- Limpieza: solo los temporales válidos conocidos ----------
  print('\n=== Limpieza de temporales propios');
  printjson({
    V01: I.deleteOne({ dataset: ds, temporal: true, _id: 'T04-V01' }).deletedCount,
    V02: R.deleteOne({ dataset: ds, temporal: true, _id: 'T04-V02' }).deletedCount,
    V03: A.deleteOne({ dataset: ds, temporal: true, _id: 'T04-V03' }).deletedCount
  });
  const restantes = [I, R, A].map(c => c.countDocuments({ dataset: ds, temporal: true })).reduce((a, b) => a + b, 0);
  print('Temporales que quedan en S04: ' + restantes);
  S04.check(restantes === 0, 'Quedaron temporales; revise antes de continuar.');
  S04.check(I.countDocuments({ dataset: ds }) === 15 && R.countDocuments({ dataset: ds }) === 3 &&
            A.countDocuments({ dataset: ds }) === 30, 'Los conteos de negocio cambiaron (15/3/30).');

  // ---------- Resumen y evidencia en archivo ----------
  print('\n=== RESUMEN');
  resultados.forEach(r => print(r.caso.padEnd(16) + ' | ' + (r.obtenido || '').padEnd(28) +
    ' | código: ' + (r.codigo === undefined ? '-' : r.codigo) + ' | guardado: ' + (r.quedo_guardado === undefined ? 'sí, luego borrado' : r.quedo_guardado)));
  const fs = require('fs');
  fs.mkdirSync('salidas', { recursive: true });
  const marca = new Date().toISOString().replace(/[:.]/g, '-');
  const archivo = 'salidas/pruebas_E04_' + marca + '.ejson.json';
  fs.writeFileSync(archivo, EJSON.stringify(resultados, null, 2, { relaxed: false }));
  print('Evidencia guardada en ' + archivo);
})();
