# 001 - App de Venta Itinerante: cómo se hace

Qué se hace y por qué está en `spec.md`. Aquí está el cómo.

**Estado (28/11/2026):** están definidos los datos (secciones 1 a 4). El plan de código
(sección 5) se aprobó el 27/11 y el paso 1 está desplegado en Producción.


## 1. El registro de la campaña

Record personalizado `customrecord_sj_camp_venta_itin`, "SJ Campaña Venta Itinerante". Uno
por campaña. Se edita con el formulario estándar de NetSuite (ADR 0001).

Los IDs de los campos están en la sección 5.2.

| Campo | Tipo | Se usa en | Primera campaña |
|---|---|---|---|
| Nombre | Texto (el `name` del record) | La app: "¿En qué campaña estás hoy?" | Feria SJ 2026 |
| Inactivo | Check (el del record) | La app: solo registros activos | No |
| Vigencia desde | Fecha | La app: solo registros vigentes hoy | Por definir |
| Vigencia hasta | Fecha | La app: solo registros vigentes hoy | Por definir |
| Almacén de salida | Lista: Ubicación | Estimación: `location`, cabecera y líneas | 322 `LIMA : ADM - LAVICTORIA` |
| Departamento | Lista: Departamento | Estimación: `department`, cabecera | 235 `Comercial : Moderno` (reunión del 27/11/2026) |
| Vigencia de la cotización (días) | Número | Estimación: `duedate` = hoy + días | 15 (reunión del 27/11/2026) |
| Lista de precios | Lista: Nivel de precio | Precio en la tablet; estimación: `price` de cada línea; cliente nuevo: `pricelevel` | 14 Itinerante |
| Vendedor asignado | Lista: Empleado | Representante de ventas de la estimación y del cliente nuevo | E-1619 Daniela Saenz |
| Categoría | Lista: Categoría de cliente | Cliente nuevo: `category` | 15 INSTITUCIONALES (confirmada) |
| Subcategoría | Lista: SJ - Subcategoria | Cliente nuevo: `custentity_sj_subcategoria` | 42 ITINERANTE (creada el 27/11/2026, ligada a la categoría 15) |
| Cuenta por cobrar | Lista: Cuenta | Cliente nuevo: `receivablesaccount` | 11747 (1213101 Lima) |
| Correo obligatorio | Check | La app: no deja guardar al cliente sin correo | No |
| Bloquear RUC no activo o no habido | Check | La app: marcado, no deja guardar; sin marcar, solo avisa en rojo | Sí |
| Artículos | Selección múltiple: Artículo | La app: las tarjetas de la tablet | Los 8 de la spec |
| Usuarios | Selección múltiple: Empleado | La app: quién puede usar esta campaña | E-1619 Daniela Saenz |
| Token de apiperu.dev | Texto | La app: consulta de RUC y DNI | No se escribe en documentos |

**Cómo elige la app el registro.** Busca los registros activos, vigentes hoy, donde
el usuario que entró está en "Usuarios":

- Ninguno: mensaje "Usuario sin campaña asignada".
- Uno: entra directo.
- Dos o más: desplegable "¿En qué campaña estás hoy?".

**Subfichas del formulario** (28/11/2026). Los campos se agrupan según dónde
los usa la app: "App", "Estimación", "Cliente" y "Estimación y cliente" (ver
`spec.md` y la sección 5.2). Lista de precios y Vendedor asignado van en
"Estimación y cliente" porque son los únicos que se usan en los dos: en la
estimación (nivel de precio de cada línea y equipo de ventas) y en el cliente
nuevo (`pricelevel` y `salesrep`).

**Al cliente que ya existe no se le aplica nada del registro.** Su lista de
precios, vendedor, categoría, subcategoría y cuenta por cobrar se quedan como
están; solo se le puede cambiar Teléfono y Correo (sección 3). El precio
Itinerante igual se cobra porque va en las líneas de la estimación.

**"Vendedor asignado" no es lo mismo que "Usuarios".** El primero es
a quién se le atribuye la venta en NetSuite; los segundos, quienes usan la
app. En la primera campaña es la misma persona.

**El token de apiperu.dev** va en el registro (ADR 0001 y 0004).

**La subcategoría debe ser de la misma categoría.** En el cliente, el campo
"SJ - Subcategoria" solo acepta subcategorías cuya "SJ Categoria" es la
categoría del cliente (comprobado en Producción: en los 714 clientes con
subcategoría coincide siempre).


## 2. La estimación

Revisado en el formulario de estimación de Producción (26/11/2026).

| Campo | ID | Valor | Origen |
|---|---|---|---|
| Cliente | `entity` | El encontrado o el recién creado | Tablet |
| Fecha | `trandate` | Hoy | NetSuite |
| Caduca | `duedate` | Hoy + días de vigencia | Ficha |
| Nota | `memo` | `Creado desde App Venta Itinerante` (ADR 0005) | Fijo |
| Subsidiaria | `subsidiary` | 3 PANADERIA SAN JORGE S.A. | Fijo |
| Ubicación | `location` | Almacén de salida. **Obligatorio** | Ficha |
| Departamento | `department` | Departamento. **Obligatorio** | Ficha |
| Representante de ventas | Pestaña "Equipo de ventas" | Vendedor asignado | Ficha |
| Línea: artículo | `item` | El elegido | Tablet |
| Línea: cantidad | `quantity` | La elegida | Tablet |
| Línea: nivel de precio | `price` | Lista de precios | Ficha |
| Línea: código de impuesto | `taxcode` | IGV_PE:S-PE, 18 % | Fijo |
| Línea: ubicación | `location` | Almacén de salida | Ficha |
| Línea: unidad, tarifa, importe, departamento | | Los pone NetSuite desde el artículo y la lista de precios | NetSuite |
| Número, estado, probabilidad, totales | | | NetSuite |

- El departamento de cada línea no se toca: NetSuite pone el del artículo
  ("Negocio").
- El representante de ventas no está en la cabecera del formulario: está en la
  pestaña "Equipo de ventas". Cómo se llena desde el código se comprueba con
  la primera estimación de prueba (`tasks.md`).
- La estimación no reserva stock. El stock se compromete en la orden de venta.


## 3. El cliente nuevo

Se crea con lo mínimo indispensable (ADR 0007). Comprobado el 26/11/2026 en el
formulario de cliente nuevo de Producción y en los 749 clientes creados desde
el 01/10/2026. Se ve campo por campo en `docs/diseno/mockup-cliente.html`.

**Fijo en el código**: obligatorios que NetSuite no llena solo.

| Campo | ID | Valor |
|---|---|---|
| Subsidiaria | `subsidiary` | 3 PANADERIA SAN JORGE S.A. |
| PE País entidad | `custentity_pe_entity_country` | 269 Perú |
| PE Método de pago | `custentity_pe_payment_method` | 1 Depósito en cuenta |
| Paquete de documentos electrónicos | `custentity_psg_ei_entity_edoc_standard` | 2 PE Facturación Electrónica |
| Comentarios | `comments` | `Creado desde App Venta Itinerante`: así se reconocen los clientes creados por la app, como la nota de la estimación (ADR 0005). San Jorge ya usa este campo para marcar el origen (PERSONAL, WHATSAPP) |
| PE Generación Automática | `custentity_pe_crear_cliente_auto` | Desmarcado, siempre: marcado, el User Event de la localización vuelve a consultar la API y pisa los datos (ADR 0007) |

**Del registro de la campaña** (sección 1): categoría (`category`), subcategoría
(`custentity_sj_subcategoria`), nivel de precio (`pricelevel`), cuenta por
cobrar (`receivablesaccount`) y representante de ventas (`salesrep`).

**De la tablet:**

| Campo | ID | De dónde |
|---|---|---|
| PE Número de documento | `custentity_pe_document_number` | Lo escribe la vendedora |
| N° de registro de IVA | `vatregnumber` | El mismo documento (igual en los 749 clientes recientes) |
| Teléfono | `phone` | El celular, con `+51` adelante (así están 470 de los 472 clientes recientes con teléfono). Obligatorio en la app |
| Correo electrónico | `email` | Opcional |
| Nombre de la empresa, o nombre y apellidos | `companyname`, o `firstname` y `lastname` | apiperu.dev |
| PE Nombre legal | `custentity_pe_legal_name` | apiperu.dev |
| Dirección | Dirección predeterminada | Ver la tabla de la dirección, más abajo |
| Tipo | `isperson` | Regla, según el documento |
| PE Tipo persona | `custentity_pe_type_of_person` | Regla, según el documento |
| PE Tipo documento | `custentity_pe_document_type` | Regla, según el documento |

La regla:

| Documento | `isperson` | `custentity_pe_type_of_person` | `custentity_pe_document_type` |
|---|---|---|---|
| RUC que empieza en 20 | No (empresa) | 2 Jurídico | 4 RUC |
| RUC que empieza en 10 | Sí (persona) | 1 Natural | 4 RUC |
| DNI | Sí (persona) | 1 Natural | 2 DNI |

**La dirección.** No son campos de la cabecera del cliente: es una línea de la
lista de la pestaña "Dirección" (sublista `addressbook`) y los campos están en
su detalle (subregistro `addressbookaddress`, el que se abre con el lápiz).
Una sola línea, con "Envío predeterminado" y "Facturación predeterminada" en
Sí (`defaultshipping`, `defaultbilling`). Comprobado en
Producción el 27/11/2026: los clientes creados desde el 01/10/2026 (481 con
DNI y 288 con RUC) tienen todos estos campos llenos.

| Campo (como se ve en NetSuite) | ID | Con RUC | Con DNI |
|---|---|---|---|
| Dirección 1 | `addr1` | apiperu.dev | La escribe la vendedora |
| PE Ubigeo | `custrecord_pe_ubigeo` | Se busca por el código de ubigeo de apiperu.dev | El distrito que elige la vendedora |
| PE Cod Ubigeo | `custrecord_pe_cod_ubigeo` | El código del ubigeo | El código del ubigeo elegido |
| PE Departamento | `custrecord_pe_departamento` | Del ubigeo | Del ubigeo |
| Provincia | `city` | Del ubigeo | Del ubigeo |
| PE Distrito | `custrecord_pe_distrito` | Del ubigeo | Del ubigeo |
| País | `country` | PE (fijo) | PE (fijo) |

"PE Ubigeo" es una lista (`customrecord_pe_ubigeo`, 1,883 distritos); cada uno
tiene su código en `custrecord_pe_codigo` y su nombre es
"Departamento: Provincia: Distrito". Si apiperu.dev no devuelve el ubigeo, la
vendedora elige el distrito igual que con DNI. Al crear el primer cliente se
comprueba si NetSuite llena solo los demás campos al poner "PE Ubigeo"
(`tasks.md`); el código los manda todos.

**No se toca: lo pone NetSuite.** Estado (13 Cliente-Cerrada concretada),
moneda (Soles), términos (CONTADO), SJ - Tipo de registro de cliente
(Estandar), el ID de cliente
(`C-<documento>`, lo pone el User Event "PE UE Customer Vendor" al guardar) y
los códigos de tipo de persona, de tipo de documento y de país.

**Quedan vacíos**, porque no los tiene la mayoría de los clientes: SJ - Zona,
Departamento, Provincia y Distrito de venta (272 de 749), artículo de
impuesto, límite de crédito, celular y SJ - Registro de
empleado.

Al guardar aparecen además el PE Código recaudador y la Exención del PST, que
tienen los 749 clientes y no están llenos en el formulario nuevo: se
comprueba al crear el primer cliente (`tasks.md`).

Antes de crear se busca el documento en NetSuite, para no duplicar clientes.

**Si el cliente ya existe** (decidido el 27/11/2026) no se consulta apiperu.dev
ni se crea nada. La app muestra sus datos y solo puede cambiar dos campos:

| Campo | ID | Qué hace la app |
|---|---|---|
| Teléfono | `phone` | Muestra el que tiene. Si la vendedora lo cambia, se guarda el nuevo |
| Correo electrónico | `email` | Igual |

- Si la vendedora no cambia nada, el cliente no se modifica.
- Nunca se tocan la lista de precios, el vendedor, la categoría, la
  subcategoría, la cuenta por cobrar ni la dirección, aunque la campaña tenga
  otros valores.
- Si cambia alguno, la app avisa antes de guardar: muestra el dato anterior y
  el nuevo, con los botones "Revisar" y "Actualizar y continuar".
- El dato anterior no se pierde: queda en las Notas del sistema del cliente,
  con quién lo cambió y cuándo. Con una búsqueda sobre esas notas se listan
  los clientes que la app ajustó.
- Lo demás no se toca: categoría, subcategoría, nivel de precio, comentarios,
  dirección y vendedor quedan como están.
- La estimación usa igual la lista de precios del registro (Itinerante), no la
  del cliente.
- No se usan contactos ni otros teléfonos: el formulario de San Jorge solo
  muestra "Teléfono" (los campos Celular y Teléfono alternativo están ocultos
  y ningún cliente los tiene) y casi no hay contactos (17 en toda la cuenta).


## 4. Los precios

Un solo precio por artículo, el de la lista de precios del registro (ADR 0003).

Para mostrarlos en la tablet se leen con SuiteQL, con las mismas tablas de
`consultarListaPrecios` del proyecto 38:

```sql
SELECT i.id, i.itemid, ip.price
FROM item i
JOIN itemprice ip ON ip.item = i.id
WHERE i.id IN (<artículos del registro>)
  AND ip.pricelevel   = <lista de precios del registro>
  AND ip.currencypage = 1
  AND ip.isinactive   = 'F'
```

Probada en Producción el 26/11/2026: el artículo 0105016 da 96.61016949, que
con IGV es S/ 114.00 la caja.

La tablet muestra el precio con IGV. El total que vale es el que calcula
NetSuite al guardar la estimación.


## 5. Plan de código

Escrito y aprobado por Ernesto el 27/11/2026. Meta: terminar el sábado 28 y el domingo 29. Se sigue el
patrón de App Pedidos Recorrido (proyecto 38) y la pantalla es el mockup
`docs/diseno/mockup-app-venta-itinerante.html`, ya aprobado.

Claude escribe el código en este repositorio. Ernesto despliega, prueba en
Producción y hace los commits.

### 5.1 Archivos

```
src/FileCabinet/SuiteScripts/SanJorge_SuiteScript/Interfaces Suitelet/App Venta Itinerante/
    SJ.Suitelet.AppVentaItinerante.js    GET: la página. POST: los métodos. Crea y actualiza registros
    lib/SJ.Library.Search.js             Todas las consultas (SuiteQL y búsquedas)
    lib/SJ.Library.Helper.js             Log y errores (el mismo del Recorrido)
    template/venta-itinerante.html       La página: el mockup sin lo marcado MOCKUP y con datos reales
    template/logo.png                    El logo de San Jorge, para el PDF
src/Objects/Records/customrecord_sj_camp_venta_itin.xml
src/Objects/Scripts/customscript_sj_sl_app_venta_itin.xml
```

- Bootstrap 5.3.8 y jsPDF 4.2.1 (la versión de la PWA) se cargan por CDN.
- La página sale tal cual del File Cabinet, sin FreeMarker, y pide todo por
  POST a la misma URL con `{ method: '...' }`. Responde
  `{ status, results }` o `{ status, err }`.
- El despliegue se ejecuta como Administrador. Su audiencia son Administrador
  y los dos roles que tiene Daniela Saenz en Producción: "SJ - Vendedor"
  (`customrole_sj_vendedor`) y "SJ - Director de Ventas"
  (`customrole_sj_director_de_ventas`). Quien entre sin estar en los Usuarios
  de una campaña ve "Usuario sin campaña asignada".
- El logo (`template/logo.png`) es solo para el PDF. La barra de la app no
  lleva logo, igual que la PWA y el mockup aprobado (28/11/2026).

**Cómo se despliega** (aprendido el 28/11/2026):

- `src/manifest.xml` declara como dependencias los objetos personalizados que
  el proyecto usa pero no crea: `customrecord_sj_subcategoria`,
  `customrole_sj_vendedor` y `customrole_sj_director_de_ventas`. Las listas
  estándar (Ubicación, Departamento, Nivel de precio, Empleado, Categoría de
  cliente, Cuenta, Artículo) no van: el XML las nombra con números fijos.
- **No correr `suitecloud project:adddependencies`.** No detecta los roles
  porque van juntos en la audiencia (`ADMINISTRATOR|[scriptid=…]|…`) y, al
  rehacer el manifest, los borra. Sin ellos el despliegue falla con "Falta la
  referencia al objeto".
- Los roles no se importan al proyecto: cada despliegue volvería a escribir
  sus permisos completos, y los usan 28 empleados.
- `src/deploy.xml` sube solo `~/FileCabinet/SuiteScripts/*`. Las carpetas
  vacías que crea suitecloud (`Web Site Hosting Files`, `Templates`) ya
  existen en NetSuite y hacían fallar el despliegue.
- La audiencia con los roles se puso en NetSuite y el XML del script se volvió
  a descargar, así que el repositorio y Producción coinciden.

### 5.2 El record `customrecord_sj_camp_venta_itin`

Usa el nombre y el inactivo estándar. Campos (las listas se comprobaron en
Producción el 28/11/2026, después del primer despliegue):

| Campo | ID | Tipo | Subficha |
|---|---|---|---|
| Vigencia desde | `custrecord_sj_cvi_desde` | Fecha | App |
| Vigencia hasta | `custrecord_sj_cvi_hasta` | Fecha | App |
| Almacén de salida | `custrecord_sj_cvi_almacen` | Lista: Ubicación | Estimación |
| Departamento | `custrecord_sj_cvi_departamento` | Lista: Departamento | Estimación |
| Vigencia de la cotización (días) | `custrecord_sj_cvi_dias_vigencia` | Entero | Estimación |
| Lista de precios | `custrecord_sj_cvi_lista_precios` | Lista: Nivel de precio | Estimación y cliente |
| Vendedor asignado | `custrecord_sj_cvi_vendedor` | Lista: Empleado | Estimación y cliente |
| Categoría | `custrecord_sj_cvi_categoria` | Lista: Categoría de cliente | Cliente |
| Subcategoría | `custrecord_sj_cvi_subcategoria` | Lista: SJ - Subcategoria | Cliente |
| Cuenta por cobrar | `custrecord_sj_cvi_cuenta_cobrar` | Lista: Cuenta | Cliente |
| Artículos | `custrecord_sj_cvi_articulos` | Selección múltiple: Artículo | App |
| Usuarios | `custrecord_sj_cvi_usuarios` | Selección múltiple: Empleado | App |
| Correo obligatorio | `custrecord_sj_cvi_correo_oblig` | Check | App |
| Bloquear RUC no activo o no habido | `custrecord_sj_cvi_bloquear_ruc` | Check | App |
| Token de apiperu.dev | `custrecord_sj_cvi_token_apiperu` | Texto | App |

Las subfichas son parte del record (`<subtabs>` en el XML: `tab_sj_cvi_app`,
`tab_sj_cvi_estimacion`, `tab_sj_cvi_cliente`, `tab_sj_cvi_est_cliente`), no
un formulario personalizado: se despliegan con el proyecto. Las etiquetas son
cortas ("Categoría", no "Categoría del cliente nuevo"); que solo aplican al
cliente nuevo lo dice la subficha y la ayuda del campo.

El token nunca viaja a la tablet: solo lo lee el Suitelet.

### 5.3 Métodos del Suitelet (POST)

| Método | Recibe | Hace y devuelve |
|---|---|---|
| `getCampanas` | | Las campañas activas y vigentes hoy donde está el usuario |
| `getInicio` | `campana_id` | Datos de la campaña (sin token), los artículos con precio, unidad e imagen, y las cotizaciones de hoy |
| `getUbigeos` | | La lista PE Ubigeo (id, código, nombre). Se pide una vez, al necesitar el distrito |
| `buscarCliente` | `campana_id`, `documento` | Busca en NetSuite. Si no está, consulta apiperu.dev y devuelve nombre, dirección, ubigeo, estado y condición |
| `crearCliente` | `campana_id` y los datos de la pantalla | Crea el cliente y su dirección (sección 3). Vuelve a buscar el documento antes, para no duplicar |
| `actualizarCliente` | `cliente_id`, `celular`, `correo` | Cambia solo Teléfono y Correo electrónico |
| `crearEstimacion` | `campana_id`, `cliente_id`, `lineas` (artículo y cantidad) | Crea la estimación (sección 2) y devuelve número, líneas y totales como quedaron en NetSuite |
| `getCotizaciones` | `campana_id`, `fecha` (hoy o todas) | Las estimaciones con la nota de la app |
| `getCotizacion` | `id` | Una estimación con sus líneas, para volver a generar el PDF |

El servidor valida todo otra vez: usuario en la campaña, artículos de la
campaña, cantidades, RUC bloqueado y correo obligatorio. El precio nunca llega
desde la tablet: lo pone NetSuite con el nivel de precio.

### 5.4 La página

- El mockup, quitando lo marcado MOCKUP (barra, ejemplos, simulación y "Qué
  se guarda") y cambiando los datos de ejemplo por llamadas al Suitelet.
- El PDF lo arma jsPDF adaptando `js/datos/pedido-pdf.js` de la PWA, con los
  datos que devuelve `crearEstimacion`. En la cabecera va el logo de San
  Jorge, copiado de la PWA (`pwa-sanjorge/icons/logo.png`, 320 x 255 px).
- "Abrir chat" abre `https://wa.me/51<celular>` con un saludo. "Compartir
  PDF" usa el menú de compartir del navegador (`navigator.share`, como la
  PWA); si la tablet no lo permite, descarga el PDF.
- La autorización de uso de datos se exige en la pantalla; no se guarda en
  ningún campo.
- Botón atrás: cada paso se anota en el historial del navegador, así "atrás"
  vuelve al paso anterior. Con un pedido en curso, avisa antes de salir.
- Si falla la conexión o vence la sesión: aviso rojo con el botón
  "Reintentar", sin perder el cliente ni el carrito.
- La imagen de cada artículo es la URL del archivo de "Item Display Image".
  Sin imagen, el recuadro "Sin imagen".

### 5.5 Orden de trabajo

Cada paso termina con un despliegue de Ernesto y una prueba en Producción.

**Sábado 28**

| # | Qué se construye | Qué se prueba |
|---|---|---|
| 1 | Record, objeto del script, Suitelet con `getCampanas` y `getInicio`, y la página con el paso 2 | Ernesto crea el registro "Feria SJ 2026". La página abre en NetSuite y muestra los 8 artículos con su precio |
| 2 | `buscarCliente` y `getUbigeos`, con el paso 1 completo en pantalla | Cliente existente; RUC y DNI nuevos; que apiperu.dev responda desde el Suitelet y traiga el ubigeo |
| 3 | `crearCliente` y `actualizarCliente` | Primer cliente de prueba: código, estado, moneda, condiciones, código recaudador, dirección con ubigeo, etiqueta y destinatario. Cambio de teléfono en las Notas del sistema |

**Domingo 29**

| # | Qué se construye | Qué se prueba |
|---|---|---|
| 4 | `crearEstimacion` | Primera estimación: total igual al de la tablet, equipo de ventas, departamento de la línea. Convertirla en orden de venta |
| 5 | PDF, "Abrir chat" y "Compartir PDF" | En la tablet real, con WhatsApp |
| 6 | `getCotizaciones`, `getCotizacion` y el listado | Ver y volver a compartir una cotización |
| 7 | Botón atrás, errores y repaso final | Recorrido completo en tablet horizontal y vertical. Dejar inactivos o borrar los registros de prueba |

### 5.6 Riesgos

| Riesgo | Qué se hace |
|---|---|
| La estimación nunca se usó en Producción: puede fallar un script de la localización o el equipo de ventas | Es el paso 4, el domingo temprano, para tener el día de margen |
| La dirección por código (lista de direcciones y su detalle) o los scripts de cliente se comportan distinto que en pantalla | Paso 3, con la lista de comprobaciones de `tasks.md` |
| apiperu.dev no responde desde el Suitelet o no trae el ubigeo | Paso 2. Si falla, la vendedora escribe los datos y elige el distrito: la venta sigue |
| La tablet no deja compartir el archivo | Queda "Descargar PDF" y se adjunta a mano en WhatsApp |
| Las pruebas crean clientes y estimaciones reales | Se hacen con datos propios y se dejan inactivos o se borran al final |
