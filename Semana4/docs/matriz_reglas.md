# Matriz campo – regla – mecanismo (A2 · Semana 4)

Contrato ejecutable: `scripts/00_contrato.js`. Validadores instalados con `validationLevel: "strict"` y `validationAction: "error"`.

## Iniciativas (`s04_iniciativas`)

| Campo | Obligatorio | Tipo y regla | Mecanismo | Ejemplo inválido |
|---|---|---|---|---|
| `schema_version` | Sí, no null | `int`, valor 1 (v1) o 2 (v2) | `$jsonSchema` (`bsonType` + `enum`) | `schema_version: 1.0` como double, o `"1"` |
| `nombre` | Sí, no null | string de 1 a 120 caracteres | `$jsonSchema` (`required`, `bsonType`, `minLength`, `maxLength`) | campo ausente, `null` o `""` |
| `responsable_id` | Sí | string de 1 a 30; **debe existir y estar activo** | Forma: `$jsonSchema`. Existencia: aplicación (`S04.validarReferencia`) | `"EMP-999"` pasa el esquema pero la aplicación lo rechaza |
| `sector` | Sí | `economia_circular`, `alimentos` o `tecnologia` | `$jsonSchema` (`enum`) | `"turismo"` |
| `etapa` | Sí | `idea`, `validacion` o `puesta_en_marcha` | `$jsonSchema` (`enum`) | `"escalamiento"` |
| `estado` | Sí | `activa` o `archivada` | `$jsonSchema` (`enum`). Las transiciones permitidas las controla la aplicación | `"aprobada"` |
| `perfil.propuesta_valor` | Sí | string de 1 a 400 | `$jsonSchema` | `""` |
| `perfil.atributos` | Sí (puede estar vacío) | objeto flexible: hasta 5 propiedades de texto (≤ 80) | `$jsonSchema` (`maxProperties`, `additionalProperties: str`) | 6 atributos, o un atributo numérico |
| `intentos_contacto` | Sí, inicial 0 | `int` entre 0 y 1000 | `$jsonSchema` (`bsonType: int`, `minimum`, `maximum`) | `-1`, o `0` guardado como double |
| `contacto_alterno` | No (opcional) | string ≤ 80 **o null**; null ≠ ausente | `$jsonSchema` (`bsonType: ["string","null"]`) | `12345` (número) |
| `diagnosticos` | No | arreglo de máximo 2 objetos `{area, puntaje}`; puntaje `int` 0–100 | `$jsonSchema` (`maxItems`, `items`) | 3 entradas, o `puntaje: 120` |
| área repetida en `diagnosticos` | — | no repetir `mercado` o `costos` | Aplicación (`uniqueItems` compara objetos completos y no alcanza) | dos entradas `mercado` con puntajes distintos |
| campos no declarados | — | no se permiten en los campos comunes | `$jsonSchema` (`additionalProperties: false`) | `telefono: "..."` en la raíz |
| `canal_registro` (solo v2) | Sí en v2 | `presencial`, `virtual` o `no_documentado` | `$jsonSchema` v2 | `"telefono"` o ausente en v2 |

**Qué se puede cambiar en `perfil.atributos`:** cualquier nombre de atributo de texto, hasta 5 (por ejemplo `material`, `canal` o `plataforma`), porque cada sector describe cosas distintas. **Qué no:** los campos comunes de la raíz (`nombre`, `estado`, `sector`...), que están cerrados con `additionalProperties: false`.

## Recursos (`s04_recursos`)

| Campo | Obligatorio | Tipo y regla | Mecanismo | Ejemplo inválido |
|---|---|---|---|---|
| `codigo_inventario` | Sí, no null ni vacío | string con patrón `^INV-UE-[0-9]{3}$` | Forma: `$jsonSchema` (`pattern`). Normalización: aplicación | `" inv-ue-001 "`, `null` o ausente |
| `codigo_inventario` único | — | no se repite en toda la colección | **Índice único** `uq_codigo_inventario` (colación simple) | segundo recurso con `INV-UE-001` |
| `cantidad` | Sí | `int` igual a 1 (una unidad física) | `$jsonSchema` (`minimum: 1`, `maximum: 1`) | `"1"` (string) o `Int32(2)` |
| `valor_cop` | Sí | `decimal` ≥ 0 | `$jsonSchema` (`bsonType: decimal`, `minimum: 0`) | `850000.5` como double, o `"850000"` |
| `fecha_adquisicion` | Sí, no null | BSON `date` | `$jsonSchema` (`bsonType: date`) | `"31/02/2026"` (texto) |
| `estado` + `iniciativa_id` | Sí ambos | disponible o mantenimiento → `iniciativa_id: null`; asignado → string | `$jsonSchema` (`anyOf`) | `estado: "disponible"` con `iniciativa_id: "INI-001"` |
| iniciativa asignada existe y está activa | — | referencia válida | Aplicación (`S04.validarReferencia("recurso", ...)`) | `asignado` a `"INI-011"` (archivada) |

## Asesorías (`s04_asesorias`)

| Regla | Mecanismo | Ejemplo inválido |
|---|---|---|
| realizada → `fecha_realizacion` date e `iniciativa_snapshot` objeto; programada o cancelada → ambos null | `$jsonSchema` (`anyOf`) | realizada con `fecha_realizacion: null` |
| `fecha_realizacion` ≥ `fecha_programada` | `$expr` con `$gte`, combinado con el control de tipos de `$jsonSchema` | realizada un día antes de la programada |
| `iniciativa_snapshot.capturado_en` = `fecha_realizacion` | `$expr` con `$eq` (convención de este laboratorio) | snapshot capturado otro día |
| `asesor_codigo` en el catálogo; `temas` de 1 a 5 | `$jsonSchema` (`enum`, `minItems`, `maxItems`) | `temas: []` |
| la iniciativa existe (y está activa si la asesoría es programada) | Aplicación (`S04.validarReferencia("asesoria", ...)`) | `iniciativa_id: "INI-999"` |

## Lo que ningún mecanismo de la base garantiza
- Que el nombre sea verdadero o esté bien escrito, ni que el contador refleje acciones reales.
- Que una referencia siga existiendo si otro proceso la borra justo después de la consulta previa: la lectura previa es secuencial y no resuelve la concurrencia.
- Que una placa normalizada corresponda a un objeto físico real.
