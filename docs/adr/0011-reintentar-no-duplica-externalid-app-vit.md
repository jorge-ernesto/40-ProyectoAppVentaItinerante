# 0011 - "Reintentar" no duplica la cotización: externalid APP-VIT

Estado: aceptada (29/11/2026)


## Contexto

Si la conexión se corta justo después de que NetSuite guarda la estimación, la
página no recibe la respuesta y muestra el error con "Reintentar". Si la
vendedora reintenta, se crearía una segunda estimación igual.

La PWA de pedidos resuelve lo mismo con un identificador por pedido que viaja
como `externalid`: `PWA-<vendedor>-<número>-<8 caracteres de un UUID>`. Ahí se
guarda primero en SQLite (sin internet) y se ve en el detalle del pedido, porque
hasta sincronizar no tiene número de NetSuite.

En Venta Itinerante no hay SQLite: la estimación se crea en el momento y la
vendedora ve su número (COT-...) de inmediato.


## Decisión

- Cada cotización lleva el identificador
  **`APP-VIT-<usuario>-<8 caracteres al azar>`**, por ejemplo
  `APP-VIT-128413-162a7b04`, en el `externalid` de la estimación (campo
  estándar, NetSuite no deja repetirlo). Mismo formato que la PWA.
- La **página** genera los 8 caracteres (los primeros de `crypto.randomUUID()`)
  al tocar "Generar cotización". "Reintentar" reenvía los mismos. Si la
  vendedora cambia el carrito o empieza una venta nueva, se generan otros.
- El **servidor** pone `APP-VIT-` y el id de **quien inició sesión**, siempre,
  aunque la venta vaya al vendedor de respaldo (ADR 0010): así se sabe quién la
  generó. La página no puede mandar otro usuario.
- Antes de crear, el servidor busca una estimación con ese `externalid`. Si
  existe, la devuelve y no crea otra. Si dos envíos llegan a la vez, NetSuite
  rechaza el segundo y el servidor devuelve la que quedó guardada.
- **No se muestra en pantalla:** la vendedora, el PDF y el cliente usan el
  número COT-.
- El mensaje del navegador cuando no hay conexión ("Failed to fetch") se deja
  como está (Ernesto).


## Opciones descartadas

- UUID completo (36 caracteres): funcionaba, pero no se lee. Se cambió al
  formato de la PWA.
- El vendedor de la venta en lugar del usuario: si genera un supervisor, el
  `externalid` diría el respaldo y no quién la hizo.


## Pruebas (29/11/2026, en Producción)

- COT-8 se creó con `externalid` `APP-VIT-80973-162a7b04` (antes de que el
  usuario reemplazara al vendedor en el formato).
- Reenviar la misma cotización desde la consola devolvió COT-8 y no se creó
  otra.
- COT-9, generada por Ernesto (no es representante de ventas): `externalid`
  `APP-VIT-128413-c01e7a64` (él) y Equipo de ventas 80973 (Daniela, el respaldo).
- Las estimaciones de prueba se eliminaron al terminar.
