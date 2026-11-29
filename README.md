# 40 - App Venta Itinerante San Jorge (SuiteScript)

Un Suitelet de NetSuite, pensado para tablet, con el que la vendedora de
Panadería San Jorge atiende en una feria: registra al cliente por RUC o DNI,
arma una cotización con los artículos de la campaña y le envía el PDF por
WhatsApp.

**Estado (29/11/2026): desplegada y probada en Producción.** Falta probar con el
rol de la vendedora. San Jorge tiene pendiente subir las imágenes de 7
artículos y definir el nombre y las fechas de la campaña
(`docs/specs/001-app-venta-itinerante/tasks.md`).


## Para qué sirve

En la campaña 2025, 568 de las 571 ventas de Villa Navideña Puruchuco se
registraron al cliente genérico "VENTAS LIMA". San Jorge quiere **capturar los
datos reales de cada cliente**.

La app no cobra, no emite boleta ni factura y no despacha. La orden de venta
la crea después la oficina, con el botón estándar de la estimación.


## Cómo funciona

```
  1. CLIENTE                    2. COTIZACIÓN                3. ENVÍO
  ----------                    -------------                --------
  RUC o DNI                     tarjetas de artículos        se crea la estimación
     |                          con + y -                    en NetSuite (COT-)
     +-- existe en NetSuite --> precio de la lista      -->  PDF en la tablet (jsPDF):
     |   (confirma celular)     Itinerante, con IGV          ver, descargar, compartir;
     |                                                       "Abrir chat" en WhatsApp
     |
     +-- no existe: apiperu.dev trae el nombre y la dirección;
         la vendedora agrega el celular y se crea el cliente
```

Además, un **listado de las estimaciones** de la campaña, con su PDF.

**El vendedor** de la estimación y del cliente nuevo es quien usa la app, si es
representante de ventas; si no, el vendedor de respaldo de la campaña (ADR 0010).


## De dónde sale cada dato

| Origen | Qué pone |
|---|---|
| **Registro de la campaña** (record de configuración) | Almacén, departamento, lista de precios, días de vigencia, vendedor de respaldo, categoría y subcategoría del cliente, cuenta por cobrar, artículos, usuarios y token de apiperu.dev |
| **Fijo en el código** | Formulario 236, subsidiaria, nota de la estimación, código de impuesto, ID externo `APP-VIT-…` y, en el cliente nuevo, país, método de pago, documentos electrónicos y PE Generación Automática desmarcado |
| **Quien usa la app** | El vendedor (si es representante de ventas) y el ID externo |
| **La vendedora, en la tablet** | Cliente, celular, correo, artículos y cantidades; con DNI, también la dirección y el distrito |
| **apiperu.dev** | Nombre o razón social y dirección del cliente nuevo |
| **NetSuite, solo** | En la estimación: número, fecha, precio de cada línea, unidad, importes, IGV y totales. En el cliente: estado, moneda, términos, ID y códigos |

Se ve campo por campo en los mockups de `docs/diseno/`. El detalle de la
registro y de los valores fijos está en
`docs/specs/001-app-venta-itinerante/plan.md`.


## Los archivos

```
CLAUDE.md                       reglas de trabajo
CHANGELOG.md                    qué cambió, por fecha
docs/
├── adr/                        las decisiones de fondo y por qué se tomaron
├── diseno/                     los mockups
└── specs/                      una especificación por funcionalidad
src/
├── 0 NOTAS/                    el material que entregó San Jorge y las notas de Ernesto
├── 0 KKK/                      lo administrativo
├── deploy.xml
├── manifest.xml
├── Objects/                    el record de la campaña, el campo de la estimación y el script
└── FileCabinet/SuiteScripts/   el Suitelet, sus librerías y la página (template/)
```

El material de San Jorge, en `src/0 NOTAS/`:

| Archivo | Qué es |
|---|---|
| `1 Notas.txt` | Notas de Ernesto |
| `2 Documento funcional — Venta itinerante (Suitelet para tablet).pdf` | Lo que pidió San Jorge (25/11/2026) |
| `3 Prototipo app venta itinerante.html` | El prototipo de las pantallas |
| `4 Articulos que se venderan en el app venta itinerante.jpeg` | **Los 8 artículos que se venden.** Sus precios no se usan (ADR 0003) |
| `5 Plantilla PDF.jpeg` | El diseño de la cotización |


## Proyectos de referencia

| Proyecto | Para qué |
|---|---|
| `38-ProyectoAppPedidos` | Lógica de creación de la transacción, consultas de precios y Suitelet con HTML Bootstrap |
| PWA de App Pedidos (`6 pwa/1-pwa-sanjorge/pwa-sanjorge`) | Interfaz de ventas, listado y PDF con jsPDF |
| `39-ProyectoTMS` | Cómo se documenta |


## Cuenta

Se desarrolla y se despliega en **Producción** (`6460294`), por indicación de
San Jorge (26/11/2026).

Las primeras estimaciones de la cuenta fueron las de prueba de este proyecto
(29/11/2026); se eliminaron al terminar. Las cotizaciones se numeran con el
prefijo COT-.


## Desplegar

Proyecto SuiteCloud (`ACCOUNTCUSTOMIZATION`), carpeta `src`.

```
suitecloud project:validate --server
suitecloud project:deploy
```

Los despliegues los hace Ernesto.


## Specs

| | | Estado |
|---|---|---|
| [001](docs/specs/001-app-venta-itinerante/spec.md) | App de Venta Itinerante | En Producción (29/11/2026) |


## Diseño

| | |
|---|---|
| [mockup-record-configuracion.html](docs/diseno/mockup-record-configuracion.html) | El registro de la campaña como se vería en NetSuite, con el uso de cada campo |
| [mockup-estimacion.html](docs/diseno/mockup-estimacion.html) | La estimación, con cada campo marcado según de dónde sale |
| [mockup-cliente.html](docs/diseno/mockup-cliente.html) | El cliente nuevo, con cada campo marcado según de dónde sale |
| [mockup-app-venta-itinerante.html](docs/diseno/mockup-app-venta-itinerante.html) | La app, interactiva, con escenarios para simular |
| [mockup-carrito.html](docs/diseno/mockup-carrito.html) | El carrito, con las versiones de la tarjeta de producto; la D es la de la app |


## Decisiones

| | |
|---|---|
| [0001](docs/adr/0001-configuracion-en-un-record-por-campana.md) | La configuración va en un record por campaña, sin pantalla propia |
| [0002](docs/adr/0002-pdf-con-jspdf-en-la-tablet.md) | El PDF se genera con jsPDF en la tablet |
| [0003](docs/adr/0003-un-solo-precio-de-la-lista-itinerante.md) | Un solo precio, el de la lista Itinerante |
| [0004](docs/adr/0004-se-reutiliza-apiperu.md) | Para RUC y DNI se reutiliza apiperu.dev |
| [0005](docs/adr/0005-la-estimacion-se-identifica-por-la-nota.md) | Las estimaciones de la app se identifican por la nota y el campo de la campaña |
| [0006](docs/adr/0006-cantidad-y-unidad-en-lugar-de-planchas.md) | Cantidad y unidad en lugar de "Planchas" |
| [0007](docs/adr/0007-cliente-nuevo-con-lo-minimo.md) | El cliente nuevo se crea con lo mínimo indispensable |
| [0008](docs/adr/0008-que-hace-la-app-con-lo-que-devuelve-apiperu.md) | Qué hace la app con lo que devuelve apiperu.dev |
| [0009](docs/adr/0009-el-cliente-inactivo-se-reactiva.md) | El cliente inactivo se reactiva, no se crea otro |
| [0010](docs/adr/0010-el-vendedor-es-quien-usa-la-app.md) | El vendedor es quien usa la app; si no es representante de ventas, el vendedor de respaldo |
| [0011](docs/adr/0011-reintentar-no-duplica-externalid-app-vit.md) | "Reintentar" no duplica la cotización: externalid `APP-VIT-<usuario>-<8 caracteres>` |
