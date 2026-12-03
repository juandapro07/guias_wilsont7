# Cuestionario formativo S08 (respuestas propias)

1. **Intercalación con dos confirmaciones erróneas y corrección.**
   1. A lee C-001: `disponible`. B lee C-001: `disponible`.
   2. A escribe `update_one({_id: "C-001"}, {$set: {estado: "reservado", ganador: A}})` y recibe `modified_count = 1`.
   3. B escribe lo mismo con `ganador: B` y también recibe `modified_count = 1`.
   4. Las dos solicitudes creen que ganaron, y el documento final solo muestra a B.

   **Corrección:** poner el estado esperado en el mismo filtro: `{_id: "C-001", estado: "disponible"}`. La segunda escritura ya no encuentra el documento y recibe 0. Lo muestra `ensayos/contraste_atomico.py`.

2. **Cambio de cupo exitoso y luego falla la inserción de la asesoría.** Una sola actualización garantiza que **ese documento** cambió completo; nada más. La regla completa (cupo reservado ⇔ asesoría programada ⇔ operación registrada) toca tres documentos de colecciones distintas y necesita una **transacción**. Si algo falla antes del commit, se aborta y el cupo vuelve a `disponible` (`test_05`).

3. **Una reserva pierde su respuesta por timeout.** **No** crearía una clave nueva, porque podría duplicar la reserva si la primera sí se confirmó. Consulto `consultar --operacion RES-xxx` o repito **exactamente** la misma solicitud con la misma clave. Si ya se registró, recibo el resultado original (`repetida: true`); si no, se procesa una sola vez. Si sigue sin poder cerrarse, queda pendiente.

4. **Misma clave para iniciativas diferentes.** Se rechaza ("Clave reutilizada con una solicitud diferente", código 2). El servicio compara la `solicitud` guardada en `operaciones` (acción, cupo, iniciativa y asesoría) con la nueva carga en `respuesta_repetida`.

5. **Qué se reintenta.** Ante `TransientTransactionError` se repite **el cuerpo completo** en una transacción nueva de la misma sesión, hasta 3 cuerpos. Ante `UnknownTransactionCommitResult` se repite **solo el commit** de la misma transacción, hasta 3 commits. Si se agotan, se responde `ResultadoPendiente`. Todo está en `ue_s08/transacciones.py`.

6. **A se canceló y el cupo pasó a B; se repite la cancelación de A.** Si se repite con la misma clave (`CAN-001`), se devuelve la respuesta original sin tocar nada. Si es una cancelación nueva sobre A, se rechaza, porque A ya no está `programada`. Además, el cupo solo se libera si su `asesoria_id` sigue siendo A, así que B nunca se libera por error (`test_06`).

7. **Cursor que guarda solo la fecha.** Lo detecta el empate de E07: la página 1 termina en BEN-05401 y la 2 empieza en BEN-05402, con la misma fecha (`2026-10-15T14:30Z`). Con solo la fecha se pierden BEN-05402 y BEN-05403. El token también necesita el `_id`, como en `consultas_e07.agenda`.

8. **Validador Date.** Verifica que `fecha_programada` sea de tipo BSON Date (un texto como `"2026-12-01"` se rechaza con el código 121). No puede garantizar relaciones entre documentos: que la iniciativa exista, que la asesoría corresponda al cupo o que el cupo reservado apunte a una asesoría programada. Eso lo verifica el servicio.

9. **Replicación vs sharding.** La replicación copia los mismos datos para tener disponibilidad. El sharding reparte datos distintos entre shards para escalar. Una réplica no reemplaza un respaldo porque también copia los borrados y los errores.

10. **Dos sedes incomunicadas quieren el último cupo.** Ver `nota_arquitectura.md`. Solo confirma el lado que alcanza el primary con `majority`. El otro deja la solicitud **pendiente** con su misma clave y no promete el cupo. Se sacrifica la disponibilidad de confirmar durante la partición para no tener dos reservas del mismo horario.
