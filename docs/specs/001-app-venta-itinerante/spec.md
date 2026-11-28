# 001 - App de Venta Itinerante

Estado (28/11/2026): **en desarrollo.** Está decidido qué se hace, de dónde
sale cada dato y cómo se ve (mockup aprobado). El plan de código está en
`plan.md`, sección 5. El paso 1 está desplegado en Producción y el registro
"Feria SJ 2026" está creado. Presupuesto: S/ 2,000; meta: el fin de
semana del 28 y 29/11.

Lo que pidió San Jorge está en `0 NOTAS/`: el documento funcional (25/11),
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
     el celular y el correo. La app avisa antes de guardar el cambio. Es lo
     único que se le cambia: su lista de precios, vendedor, categoría,
     subcategoría, cuenta por cobrar y dirección quedan como están.
   - Si no existe, apiperu.dev trae el nombre o razón social y la dirección
     (ADR 0004). La vendedora agrega el celular, marca el consentimiento de
     uso de datos y se crea el cliente. Con DNI, además escribe la dirección
     y elige el distrito (ADR 0007).
2. **Cotización.** Los artículos de la campaña en tarjetas, con + y -. El precio
   es el de la lista de precios de la campaña, con IGV, y no se puede cambiar
   (ADR 0003). Se muestra la unidad de venta (ADR 0006) y la imagen del
   artículo ("Item Display Image"). Siempre se cobra la lista de la campaña,
   sea cual sea el cliente: se pone en las líneas de la estimación, no en el
   cliente que ya existe.
3. **Envío.** Se crea la estimación en NetSuite. La tablet genera el PDF con
   jsPDF y lo comparte por WhatsApp (ADR 0002).

Además:

- **Listado de las estimaciones** creadas desde la app (pedido por San Jorge
  el 26/11). Se reconocen por su nota (ADR 0005).
- **El registro de la campaña**: un record de configuración por campaña, que edita el
  administrador en NetSuite (ADR 0001).


## De dónde sale cada dato

Está campo por campo en los mockups:

- `docs/diseno/mockup-record-configuracion.html`: el registro de la campaña y para
  qué se usa cada campo. Abajo, lo que queda fijo en el código.
- `docs/diseno/mockup-estimacion.html`: la estimación, con cada campo marcado
  como RECORD DE CONFIGURACIÓN, FIJO EN EL CÓDIGO, TABLET o NETSUITE.
- `docs/diseno/mockup-cliente.html`: el cliente nuevo, con cada campo marcado
  con las mismas cuatro marcas, y la tabla de cómo se comprobó (ADR 0007).
- `docs/diseno/mockup-app-venta-itinerante.html`: la app, interactiva. Es la
  pantalla que se va a construir.

La lista completa, con los IDs, está en `plan.md`.


## El registro de la campaña en NetSuite

El formulario del registro agrupa los campos en cuatro subfichas, según dónde
los usa la app. Así quien configura una campaña sabe qué afecta cada campo:

| Subficha | Campos | Dónde se usan |
|---|---|---|
| App | Vigencia desde y hasta, Artículos, Usuarios, Correo obligatorio, Bloquear RUC, Token de apiperu | En la tablet: qué campañas ve cada usuario, qué artículos y qué validaciones |
| Estimación | Almacén de salida, Departamento, Vigencia de la cotización (días) | Solo en la estimación |
| Cliente | Categoría, Subcategoría, Cuenta por cobrar | Solo al crear un cliente nuevo |
| Estimación y cliente | Lista de precios, Vendedor asignado | En las líneas o el equipo de ventas de la estimación, y al crear un cliente nuevo |

Los campos de "Cliente" y la parte de cliente de "Estimación y cliente" se
aplican **solo al cliente nuevo**. Al cliente que ya existe no se le cambian;
la ayuda de cada campo lo dice.


## La primera campaña

| | |
|---|---|
| Nombre | Feria SJ 2026 (provisional; creado en Producción el 28/11/2026) |
| Almacén | `LIMA : ADM - LAVICTORIA` (322) |
| Lista de precios | 14 Itinerante |
| Vendedora y usuaria de la tablet | E-1619 Daniela Valeria Saenz Peralta. Por ahora solo ella |
| Categoría (cliente nuevo) | 15 INSTITUCIONALES |
| Subcategoría (cliente nuevo) | ITINERANTE (creada el 27/11/2026) |
| Cuenta por cobrar (cliente nuevo) | 1213101 Lima |
| Departamento de la estimación | `Comercial : Moderno` (235) |
| Vigencia de la cotización | 15 días |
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
- La zona de venta del cliente (SJ - Zona, Departamento, Provincia y Distrito
  de venta). El ubigeo de la dirección sí se llena (ADR 0007).
- El campo nuevo "SJ - Evento / Feria" en la estimación.
- Cobrar, emitir boleta o factura y despachar. La orden de venta la crea la
  oficina con el botón estándar de la estimación.
