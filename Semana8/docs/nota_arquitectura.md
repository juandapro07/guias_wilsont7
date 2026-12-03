# Nota de arquitectura: replicación, sharding y partición (E08)
**Juan Daniel Paniagua** · Caso ficticio: reservas de asesorías de la Unidad de Emprendimiento

## Replicación
La replicación mantiene **copias del mismo conjunto de datos** en varios miembros de un replica set. Uno es el *primary*, que recibe las escrituras, y los *secondaries* copian sus cambios. Si el primary cae, los demás pueden elegir otro. Así se gana **disponibilidad** y tolerancia a la caída de un servidor.

Límites que importan en este caso:
- Un secundario puede ir atrasado. Si leyera la agenda desde un secundario, podría no ver una reserva recién confirmada. Por eso el servicio lee del *primary* y confirma con `majority`: la escritura queda reconocida por la mayoría y no se pierde si cambia el primary.
- Un replica set de **un solo nodo** sirve para practicar transacciones, pero no demuestra tolerancia a fallos.
- **Una réplica no es un respaldo.** Si alguien borra o daña datos por error, la replicación copia ese borrado a todos los miembros. Para volver a un estado anterior se necesitan respaldos y pruebas de recuperación (S09).

## Sharding
El sharding **reparte subconjuntos de los datos** entre varios shards según una *clave de distribución*, para repartir volumen y carga. Cada shard es a su vez un replica set, así que las dos cosas conviven.

En este caso no hace falta: son pocos documentos. Si se usara, habría que elegir bien la clave. Por ejemplo, `cupo_id` mantendría juntas las operaciones de un mismo cupo, mientras que una clave basada solo en la fecha concentraría las escrituras en el shard de "hoy". El sharding no arregla una consulta mal indexada. Además, las transacciones que tocan varios shards son más costosas. Esta semana no se despliega.

## Decisión ante una partición
**Situación:** dos sedes quedan incomunicadas y en las dos alguien quiere confirmar el último cupo de flujo de caja.

Durante una partición no se puede tener a la vez:
- **consistencia linealizable**: todos ven la misma última reserva, y
- **disponibilidad de todas las operaciones**: cada sede confirma sin hablar con la otra.

Esa "consistencia" no es lo mismo que cumplir un validador ni que la C de ACID.

**Mi decisión para este servicio: preferir la consistencia en la confirmación.**
- Solo confirma la reserva el lado que puede escribir en el *primary* con `majority`.
- El lado que no lo alcanza **no promete el cupo**. Muestra la solicitud como **pendiente** y guarda la intención con su mismo `id_operacion` para enviarla cuando vuelva la comunicación. Es el mismo trato que da el kit a un timeout: `ResultadoPendiente`, conciliar con la misma clave y nunca crear una clave nueva.
- Cuando vuelva la conexión, la intención guardada se envía. Si el cupo ya se lo llevó la otra sede, se responde "no disponible" con honestidad, en lugar de tener dos asesorías para el mismo horario.

**Costo de la decisión:** durante la partición una sede no puede confirmar reservas. Es aceptable porque una doble reserva perjudica a una iniciativa real, y esperar unos minutos por la confirmación no. **Lo que sí sigue disponible:** consultar el historial ya replicado, aunque podría estar desactualizado y así se le advierte al usuario.

**Límite:** esta es una decisión del diseño propuesto para este caso. No es una propiedad general de todo MongoDB y no la probé con una partición real, porque no se puede simular sobre el servidor compartido del grupo.
