# Semana 4 · Cuestionario formativo y preguntas de sustentación

## Cuestionario formativo (8.3)

1. **`required`, `bsonType` y `minLength` con `nombre`:** `required` exige que el campo exista; `bsonType: "string"` exige que sea texto (un `null` o un número fallan); `minLength: 1` exige que no esté vacío (`""` falla). Son tres defectos distintos: nombre ausente, nombre null y nombre vacío.
2. **null cuando se exige string:** se rechaza, porque `null` es otro tipo BSON. Para permitirlo a propósito se declaran los dos tipos: `bsonType: ["string", "null"]`, como en `contacto_alterno`.
3. **"1" no cumple Int32:** porque es un string, aunque se vea igual al leerlo. En EJSON canónico se escribe `{"$numberInt": "1"}`, y en mongosh `Int32(1)`.
4. **Falso.** `strict/error` revisa las escrituras nuevas (inserciones y actualizaciones), pero no limpia ni borra lo que ya estaba guardado. Los incompatibles se buscan con `$nor: [{$jsonSchema: ...}]` y se decide qué hacer con ellos.
5. **`error` vs `warn`:** `error` rechaza la escritura inválida; `warn` la deja pasar y solo escribe una advertencia en el log. El objetivo de esta semana es rechazar, así que se usa `error`.
6. **Índice único aunque la aplicación busque antes:** la búsqueda previa no protege si dos procesos insertan el mismo código al mismo tiempo, ni si otra herramienta (por ejemplo `mongoimport`) escribe sin pasar por la aplicación. El índice lo controla la base para cualquier cliente.
7. **Un código para dos dispositivos:** necesito un soporte que diga cuál es la placa real de cada uno (como la ficha de conciliación que asignó INV-UE-003 al kit de sensores). Sin eso no corrijo ni fusiono: lo dejo en cuarentena.
8. **¿El validador garantiza que `responsable_id` exista?** No. Solo revisa la forma (un string de 1 a 30). La aplicación consulta `s04_emprendedores` para ver si existe y está activo. Su límite: es una lectura previa, y si otro proceso cambia el emprendedor justo después, no lo detecta (eso se ve con transacciones más adelante).
9. **Por qué M04_001 se repite sin modificar:** el filtro `schema_version: 1` ya no encuentra documentos después de la primera vez, y `$set` deja el valor fijo (no suma como `$inc`). Además del conteo, verifico que no queden incompatibles con v2 y que, fuera de `schema_version` y `canal_registro`, cada documento sea idéntico al respaldo.
10. **Por qué un JSON exportado no basta:** trae los documentos, pero no los validadores, los índices (el único de `codigo_inventario`) ni los permisos. También hay que revisar que los tipos sigan siendo `int`, `decimal` y `date`: en JSON común se perderían, por eso se usa EJSON canónico.

## Preguntas de sustentación D04 (9)

1. **Consulta de E03 que se dañaría si cambia el tipo de una fecha:** C04, que busca asesorías de octubre con `$gte` y `$lt` sobre `ISODate`. Si `fecha_programada` fuera texto, la comparación con una fecha no lo encontraría y la consulta devolvería menos resultados sin dar error.
2. **Obligatorio, nullable y opcional:** `nombre` es obligatorio (debe estar y ser texto); `iniciativa_id` en recursos es obligatorio pero nullable (debe estar, puede ser `null`); `contacto_alterno` es opcional (puede no estar, y si está puede ser texto o `null`).
3. **Documento rechazado y regla exacta:** I03, iniciativa con `estado: "aprobada"`. Código 121; `errInfo` muestra que falló `enum` en `estado`, que solo admite `activa` o `archivada`.
4. **Cómo sé que el duplicado fue de `codigo_inventario` y no de `_id`:** en I04 el `_id` es nuevo (`T04-I04`), y el error 11000 trae `keyPattern: {codigo_inventario: 1}` y el nombre del índice `uq_codigo_inventario`.
5. **Qué controla el índice que no controla `$jsonSchema`:** la comparación con **otros** documentos. El esquema revisa un documento a la vez (forma, tipo, patrón), pero no puede saber si otro ya tiene la misma placa.
6. **Decisión humana vs automatizable:** saber si dos registros con la misma placa son el mismo recurso necesita soporte humano (REC-003). Quitar espacios y pasar el código a mayúsculas se puede automatizar una vez acordada la regla (REC-001).
7. **Por qué no completé la fecha imposible con la fecha actual:** porque inventaría un dato. "Hoy" no es la fecha en que se compró el recurso, y luego nadie sabría que ese valor fue puesto a mano. Va a cuarentena hasta tener soporte.
8. **Cómo se comparan las fechas y qué garantiza los tipos:** `$expr` con `$gte: ["$fecha_realizacion", "$fecha_programada"]` compara los valores; `$jsonSchema` con `bsonType: "date"` garantiza que ambos sean fechas, para no comparar un texto con una fecha.
9. **Qué cambia en v2 y cómo compruebo lo demás:** se agrega `canal_registro` y `schema_version` pasa de 1 a 2. El script 05 compara cada documento con el respaldo, quitando esos dos campos, y el 08 muestra que C01, C03 y C09 dan lo mismo.
10. **Reanudar una migración parcial:** se vuelve a ejecutar el 05. Completa la copia con los documentos que falten y actualiza solo los que siguen en `schema_version: 1`. Los que ya están en v2 no se tocan, porque el filtro no los encuentra y se usa `$set`, no `$inc`.
11. **Cómo demuestro que `valor_cop` sigue siendo Decimal128:** el script 07 proyecta `$type` de cada campo en el destino y exige `"decimal"`; además compara origen y destino en EJSON canónico.
12. **Error real y prueba de la corrección:** _(completar con el error que te salga al ejecutar; ver la sección Bitácora de `E04.md`)_
