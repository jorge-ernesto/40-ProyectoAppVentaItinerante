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

- No se crea ningún campo ni formulario.
- El listado de la app filtra por esa nota.
- Si alguien cambia la nota de una estimación a mano, deja de aparecer en el
  listado.
- Con la misma idea, el cliente nuevo lleva en Comentarios el mismo texto,
  "Creado desde App Venta Itinerante" (27/11/2026, ADR 0007).
