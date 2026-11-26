# 001 - App de Venta Itinerante

Estado (26/11/2026): **en definición.** Está decidido qué se hace y de dónde
sale cada dato. Falta el plan de código, que se escribe con Ernesto antes de
programar, y unas respuestas de San Jorge (`tasks.md`).

Lo que pidió San Jorge está en `src/0 NOTAS/`: el documento funcional (25/11),
el prototipo, la imagen de artículos y la plantilla PDF. Esta spec es lo que
se va a hacer, que es **menos**: el presupuesto es bajo y se hace la versión
más simple que cumpla.


## El problema

En las ferias de la campaña navideña San Jorge vende sin registrar al
cliente. En la campaña 2025, 568 de las 571 ventas de Villa Navideña
Puruchuco se emitieron al cliente genérico C-88888888 "VENTAS LIMA".

San Jorge quiere saber a quién le vende.


## Qué se hace

Un Suitelet de NetSuite para tablet, con Bootstrap, en tres pasos:

1. **Cliente.** La vendedora escribe el RUC o el DNI.
   - Si el cliente existe en NetSuite, se muestran sus datos y puede corregir
     el celular y el correo.
   - Si no existe, apiperu.dev trae el nombre o razón social y la dirección
     (ADR 0004). La vendedora agrega el celular, marca el consentimiento de
     uso de datos y se crea el cliente.
2. **Cotización.** Los artículos de la feria en tarjetas, con + y -. El precio
   es el de la lista de precios de la feria, con IGV, y no se puede cambiar
   (ADR 0003). Se muestra la unidad de venta (ADR 0006).
3. **Envío.** Se crea la estimación en NetSuite. La tablet genera el PDF con
   jsPDF y lo comparte por WhatsApp (ADR 0002).

Además:

- **Listado de las estimaciones** creadas desde la app (pedido por San Jorge
  el 26/11). Se reconocen por su nota (ADR 0005).
- **La ficha de la feria**: un record de configuración por feria, que edita el
  administrador en NetSuite (ADR 0001).


## De dónde sale cada dato

Está campo por campo en los mockups:

- `docs/diseno/mockup-record-configuracion.html`: la ficha de la feria y para
  qué se usa cada campo. Abajo, lo que queda fijo en el código.
- `docs/diseno/mockup-estimacion.html`: la estimación, con cada campo marcado
  como FICHA, FIJO, TABLET o NETSUITE.
- `docs/diseno/mockup-cliente.html`: el cliente nuevo, con cada campo marcado
  con las mismas cuatro marcas. Lo que trae apiperu.dev cuenta como TABLET y
  lo que sale del RUC o del DNI, como NETSUITE.

La lista completa, con los IDs, está en `plan.md`.


## La primera feria

| | |
|---|---|
| Nombre | Feria SJ 2026 (provisional) |
| Almacén | `LIMA : ADM - LAVICTORIA` (322) |
| Lista de precios | 14 Itinerante |
| Vendedora y usuaria de la tablet | E-1619 Daniela Valeria Saenz Peralta. Por ahora solo ella |
| Categoría del cliente nuevo | Institucional (por confirmar cuál de las dos) |
| Artículos | Los 8 de la imagen de San Jorge |

Los 8 artículos, todos por caja:

| Código | Artículo |
|---|---|
| 0105016 | PANETON EN CAJA-CAJA 900 GR X 6 UNID. SAN JORGE |
| 0105008 | PANETON EN BOLSA-CAJA X 6 X 900 GR SAN JORGE |
| 0105080 | PANETON CASITA X 6 X 900 GR SAN JORGE |
| 0105099 | PANETON CASITA POESSIA X 6 X 900 GR SAN JORGE |
| 0105111 | GRAN PANETON COLECCION PRIVADA SJ 3 CJ X 1.5 KG |
| 0101367 | GALL. NAVIDEÑA SJ 25 PQ X 40 g |
| 0101361 | GALLETA NAVIDEÑA X 8 BLS X 200GR C/U - SAN JORGE |
| 0101366 | GALL. NAVIDEÑA SJ 12 DP X 1 BLS X 200 G |


## El PDF

Sigue la plantilla PDF de San Jorge:

| Bloque | Qué muestra |
|---|---|
| Cabecera | Logo, "COTIZACIÓN" y el número de la estimación |
| Cliente | Nombre, RUC o DNI, fecha y vigencia |
| Detalle | Ítem, producto, cantidad, unidad, precio unitario con IGV y total |
| Totales | Subtotal, IGV (18 %) y total |
| Condiciones | Precios incluyen IGV. Pago al contado. Entrega previa coordinación |
| Pie | La vendedora, Área Comercial, Panadería San Jorge |


## Lo que no se hace

Del documento funcional y del prototipo queda fuera:

- La pantalla de configuración dentro de la app (ADR 0001).
- Los tres precios por cantidad de la imagen (ADR 0003).
- La plantilla PDF avanzada de NetSuite y el envío por correo (ADR 0002).
- La búsqueda de clientes por nombre.
- El envío automático con la API de WhatsApp de Meta.
- Trabajar sin internet y guardar el carrito en la tablet.
- La tabla de equivalencias de ubigeo: la zona de venta es un valor de la
  ficha.
- El campo nuevo "SJ - Evento / Feria" en la estimación.
- Cobrar, emitir boleta o factura y despachar. La orden de venta la crea la
  oficina con el botón estándar de la estimación.
