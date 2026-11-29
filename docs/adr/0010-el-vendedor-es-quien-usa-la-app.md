# 0010 - El vendedor es quien usa la app

Estado: aceptada (29/11/2026)


## Contexto

El record de la campaña tenía "Vendedor asignado" (`custrecord_sj_cvi_vendedor`),
un solo empleado, y la app lo ponía como vendedor de todas las ventas: equipo de
ventas de la estimación, `salesrep` del cliente nuevo y el `externalid`
(`APP-VIT-<vendedor>-...`). Aparte, "Usuarios" dice quiénes pueden entrar.

En "Feria SJ 2026" hay 4 usuarios. Con el diseño anterior, todo lo que generara
cualquiera de ellos salía a nombre de E-1619 Daniela Saenz.

Además, NetSuite solo acepta como vendedor a un empleado marcado como
representante de ventas. De los 4 usuarios, solo Daniela lo es (29/11/2026); los
otros son supervisores o quien prueba.


## Decisión

- El vendedor es **quien inició sesión**, si es representante de ventas
  (`issalesrep`).
- Si no lo es, se usa el **"Vendedor de respaldo"** de la campaña. Es el mismo
  campo, con otro nombre, id `custrecord_sj_cvi_vendedor_respaldo` (para que se
  entienda) y ya no obligatorio. El campo antiguo se elimina en NetSuite.
- Si no es representante y la campaña no tiene respaldo, no se crea nada y se
  avisa: "Tu usuario no es representante de ventas en NetSuite y la campaña no
  tiene vendedor de respaldo. Avisa a San Jorge."
- Al entrar a la campaña, si el usuario no es representante de ventas, la app
  muestra un aviso amarillo fijo: los clientes nuevos y las cotizaciones se
  registrarán a nombre del vendedor de respaldo (con su nombre) y, si es un
  error, que avise a San Jorge. Sin respaldo, el aviso dice que no podrá crear
  clientes ni cotizaciones.
- El `externalid` de la estimación (`APP-VIT-<usuario>-<8 caracteres>`) lleva
  siempre a **quien inició sesión**, aunque la venta vaya al respaldo: así se
  sabe quién la generó. El vendedor de la venta está en el Equipo de ventas
  (ADR 0011).
- El listado sigue mostrando todas las cotizaciones de la campaña, sin importar
  quién las creó.


## Consecuencias

- Una vendedora nueva solo se agrega a "Usuarios" y debe ser representante de
  ventas en NetSuite.
- Lo que genere un supervisor sale a nombre del respaldo; "Creado por" de
  NetSuite sigue mostrando quién lo hizo.
- El vendedor del PDF y del mensaje de WhatsApp sale de la estimación, así que
  cambia solo.


## Pruebas (29/11/2026, en Producción, con el usuario de Ernesto, que no es representante)

- COT-9: Equipo de ventas 80973 (Daniela, el respaldo) al 100 %, y `externalid`
  `APP-VIT-128413-…` (Ernesto, ADR 0011).
- Con respaldo (Daniela): sale el aviso amarillo con su nombre. Se creó el
  cliente nuevo C-20100047218 (BCP) con `salesrep` 80973 (Daniela). Se eliminó.
- Sin respaldo: sale el aviso de que no podrá crear. Al tocar "Generar
  cotización" con LGMG y al guardar el cliente nuevo BCP sale el error rojo, y
  en NetSuite no se creó ni la estimación ni el cliente.
