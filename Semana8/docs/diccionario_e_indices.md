# Diccionario de campos, validadores e índices (S08)

Base: `ue_s08_<equipo>` (nueva y exclusiva por equipo). Lo crea `preparar.py`, que no borra nada y se detiene si las colecciones ya existen. Todos los datos son ficticios.

## Colecciones y campos

### `iniciativas` (catálogo de referencias válidas)
| Campo | Tipo BSON | Obligatorio | Regla |
|---|---|---|---|
| `_id` | string | sí | `INI-001`, `INI-002` |
| `nombre` | string | sí | texto descriptivo ficticio |

### `cupos` (un horario de un asesor; admite una sola asesoría programada)
| Campo | Tipo BSON | Obligatorio | Regla |
|---|---|---|---|
| `_id` | string | sí | `C-001`, o fixtures `T-…`/`V-…` de las pruebas |
| `estado` | string | sí | `disponible` o `reservado` |
| `fecha_programada` | date | sí | BSON Date en UTC (un texto se rechaza con el código 121) |
| `temas` | array de string | sí | máximo 10 elementos |
| `asesoria_id` | string | no | solo existe si el cupo está `reservado` y apunta a la asesoría programada |

### `asesorias` (reserva e historial; una cancelación no borra la asesoría)
| Campo | Tipo BSON | Obligatorio | Regla |
|---|---|---|---|
| `_id` | string | sí | `A8-<uuid5(id_operacion)>`: siempre el mismo para la misma clave, aunque se reintente |
| `id_operacion` | string | sí | clave de la intención que la creó |
| `cupo_id` | string | sí | referencia a `cupos._id`; la verifica el servicio |
| `iniciativa_id` | string | sí | referencia a `iniciativas._id`; la verifica el servicio |
| `estado` | string | sí | `programada` o `cancelada` |
| `fecha_programada` | date | sí | se copia del cupo |
| `fecha_creacion` | date | no | instante de la reserva |
| `fecha_cancelacion` | date | no | solo en las canceladas |
| `temas` | array | no | se copia del cupo |
| `dataset`, `schema_version` | string, int | no | `S08_UE_EMULADA`, `1` |

### `operaciones` (registro idempotente de cada intención)
| Campo | Tipo BSON | Obligatorio | Regla |
|---|---|---|---|
| `_id` | string | sí | `id_operacion` (por ejemplo `RES-001` o `CAN-001`) |
| `solicitud` | object | sí | `{accion, cupo_id, iniciativa_id, asesoria_id}`: la carga que se compara al repetir |
| `resultado` | object | sí | respuesta original (`asesoria_id`, `cupo_id`, `estado`, `repetida: false`) |
| `fecha` | date | sí | cuándo se procesó |

### `atomic_demo` (contraste de una sola escritura; sin validador)
`_id` string, `estado` string, `ganador` int opcional.

## Validadores
Todos usan `$jsonSchema` con validación estricta por defecto (`validationLevel: strict`, `validationAction: error`), y controlan **estructura y tipos**. **No** controlan relaciones entre colecciones: que exista la iniciativa, que la asesoría pertenezca al cupo o que el estado sea coherente lo verifica el servicio dentro de la transacción.

## Inventario de índices
| Colección | Índice | Definición | Propósito | Costo |
|---|---|---|---|---|
| `asesorias` | `uq_id_operacion` | `{id_operacion: 1}`, único | Que una misma clave no pueda crear dos asesorías, aunque dos hilos entren a la vez | Se mantiene en cada inserción |
| `asesorias` | `uq_cupo_activo` | `{cupo_id: 1}`, único **parcial** con `estado: "programada"` | Segunda defensa: como máximo una asesoría programada por cupo. Las canceladas no cuentan | Se mantiene cuando una asesoría entra o sale del estado `programada` |
| `asesorias` | `ix_agenda_s08` | `{dataset: 1, estado: 1, fecha_programada: 1, _id: 1}` | Agenda equivalente a `ix_agenda` de E07 (igualdad, rango y orden con desempate). El servicio no usa `hint` | Una entrada de 4 campos por asesoría |
| `operaciones` | `_id_` | por defecto, único | Reconocer reintentos: el segundo `insert` con la misma clave falla con `DuplicateKeyError` | Ninguno adicional |
| `cupos`, `iniciativas` | `_id_` | por defecto | Búsqueda del cupo y de la iniciativa por ID | Ninguno adicional |

**Qué garantiza cada mecanismo:**
- **El filtro con el estado esperado** (`{_id, estado: "disponible"}`) adjudica el cupo de forma atómica: solo una solicitud lo cambia.
- **La transacción** une el cambio del cupo, la inserción de la asesoría y el registro de la operación en un todo o nada.
- **Los índices únicos** resuelven las carreras que una lectura previa no puede impedir.

## Variables de entorno (`.env.example`; el `.env` real no se sube)
| Variable | Uso |
|---|---|
| `MONGODB_URI` | URI autenticada del replica set que entrega el instructor |
| `MONGODB_DB` | Base del equipo: `ue_s08_[a-z0-9_]{1,32}` |
| `MONGODB_S07_URI` | URI **de solo lectura** para el snapshot de E07 |
| `MONGODB_S07_DB` | `emprendimiento_sena_s07` |
