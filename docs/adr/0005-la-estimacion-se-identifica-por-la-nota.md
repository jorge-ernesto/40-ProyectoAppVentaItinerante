# 0005 - Las estimaciones de la app se identifican por la nota

Estado: aceptada (26/11/2026)


## Contexto

Hay que poder distinguir las estimaciones creadas desde la app de cualquier
otra, para listarlas en la app y para que la oficina las encuentre.

La App Pedidos ya resuelve lo mismo con la nota de la orden de venta
(`app-pedidos-api.suitelet.js`):

```js
const OV_MEMO = 'Creado desde PWA App Pedidos';
orden.setValue('memo', OV_MEMO);
```


## Opciones que se vieron

| | En contra |
|---|---|
| Un campo check nuevo en la estimación | Hay que crear el campo |
| Un formulario propio para la estimación | Hay que crearlo y mantenerlo |
| **La nota, con un texto fijo** | Cualquiera puede editar la nota a mano |


## Decisión

**La nota, igual que en App Pedidos** (Ernesto, 26/11/2026):

```js
const ESTIMATE_MEMO = 'Creado desde App Venta Itinerante';
```

La nota lleva **solo ese texto**. Si más adelante se piden observaciones, van
en otro campo.


## Consecuencias

- **El listado de la app filtra por la campaña y por la nota** (Ernesto,
  29/11/2026): muestra las estimaciones creadas por la app (nota "Creado desde App
  Venta Itinerante") en la campaña en la que está la vendedora (campo "SJ Campaña
  Venta Itinerante" = esa campaña). Ya no filtra por almacén. Antes se pensó
  mostrar todas las de la app, de cualquier campaña, pero eso fue antes de que
  existiera el campo. Una estimación hecha fuera de la app a la que se le asigne
  la campaña a mano no aparece; es un caso que no debe pasar.
- **Ajuste del 28/11/2026 (Ernesto):** para saber de qué campaña viene cada
  estimación, se crea el campo "SJ Campaña Venta Itinerante"
  (`custbody_sj_camp_venta_itin`), una lista que apunta al registro de la
  campaña. Se prefirió a poner el nombre de la campaña entre paréntesis en la
  nota, porque guarda el id: si renombran la campaña, las estimaciones siguen
  enlazadas. La nota no cambia: sigue fija en el código, sin paréntesis.
- Con la nota se llega a todos los clientes que pasaron por la app: cada
  estimación es un registro nuevo, así que la nota no se pisa (a diferencia de
  los Comentarios del cliente).
- El cliente no lleva un campo de campaña (Ernesto, 28/11/2026): su campaña
  sale de sus estimaciones. Solo un cliente nuevo que nunca cotizó queda sin
  campaña; se reconoce igual por sus Comentarios.
- Si alguien cambia la nota o la campaña de una estimación a mano, deja de
  aparecer en el listado.
- Con la misma idea, el cliente nuevo lleva en Comentarios el mismo texto,
  "Creado desde App Venta Itinerante" (27/11/2026, ADR 0007).
