# Decisiones de limpieza (Semana 4)
Situación didáctica: seis recursos de la Unidad de Emprendimiento. No son registros oficiales.

**Fuente de las decisiones:** ficha de conciliación del ejercicio (incluida en el kit de la semana 4).
**Regla general:** solo se cambia un valor cuando la ficha lo respalda. Lo demás va a cuarentena con su motivo. No se inventan placas ni fechas.

Los seis originales se conservan sin cambios en `s04_staging` y en `data/recursos_raw.ejson.json`.

| ID | Defecto | Decisión y fuente | Valor original | Valor aprobado o motivo de cuarentena | Responsable y fecha |
|---|---|---|---|---|---|
| REC-001 | Código con espacios y en minúsculas | **Aprobar y normalizar** (quitar espacios y pasar a mayúsculas). La ficha confirma que es INV-UE-001 | `" inv-ue-001 "` | `"INV-UE-001"` | Juan Daniel Paniagua · 03/12/2026 |
| REC-002 | Cantidad escrita como texto | **Aprobar y convertir** a entero. La ficha confirma que "1" es una unidad verificada | `"1"` (string) | `Int32(1)` | Juan Daniel Paniagua · 03/12/2026 |
| REC-003 | Placa repetida con REC-002 | **Aprobar con la placa verificada**. La ficha dice que es otro recurso físico (kit de sensores) con placa INV-UE-003. No se fusiona con REC-002 | `"INV-UE-002"` | `"INV-UE-003"` | Juan Daniel Paniagua · 03/12/2026 |
| REC-004 | Código `null` | **Cuarentena.** No hay soporte para asignarle placa | `null` | Sin placa comprobable; no se inventa | Juan Daniel Paniagua · 03/12/2026 |
| REC-005 | Fecha imposible | **Cuarentena.** No existe el 31 de febrero y no hay fecha de adquisición comprobada; no se reemplaza por "hoy" | `"31/02/2026"` (string) | Fecha de adquisición sin soporte | Juan Daniel Paniagua · 03/12/2026 |
| REC-006 | Campo `codigo_inventario` ausente | **Cuarentena.** No hay soporte para asignarle placa | (campo ausente) | Sin placa comprobable; no se inventa | Juan Daniel Paniagua · 03/12/2026 |

## Archivos generados
- `data/recursos_limpios.ejson.json`: los 3 aprobados (REC-001, REC-002 y REC-003) en EJSON canónico, con `cantidad` como `$numberInt`, `valor_cop` como `$numberDecimal` y `fecha_adquisicion` como `$date`.
- `data/recursos_cuarentena.ejson.json`: los 3 pendientes (REC-004, REC-005 y REC-006), cada uno con `motivo`, `estado_revision: "pendiente_soporte"`, responsable, fecha y el `documento_original` completo.

## Contraste con la referencia
Primero armé y documenté mi propuesta, y **después** la comparé con `data/recursos_limpios_referencia.ejson.json`: los tres documentos coinciden en valores y tipos. La referencia es un control, no la evidencia de mi trabajo.

## Qué se podría automatizar y qué no
- **Se puede automatizar** una vez acordada la regla: quitar espacios y pasar el código a mayúsculas (REC-001), y convertir `"1"` a `Int32(1)` cuando el texto es un entero válido (REC-002).
- **Necesita soporte humano**: decidir si dos registros con la misma placa son el mismo recurso o dos distintos (REC-003), y asignar una placa o una fecha que falta (REC-004, REC-005 y REC-006).
