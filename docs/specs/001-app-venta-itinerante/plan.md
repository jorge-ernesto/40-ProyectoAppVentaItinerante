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
| Vendedor de respaldo | Lista: Empleado | Solo si quien usa la app no es representante de ventas: va de vendedor en la estimación y el cliente nuevo (ADR 0010) | E-1619 Daniela Saenz |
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
`spec.md` y la sección 5.2). Lista de precios y Vendedor de respaldo van en
"Estimación y cliente" porque son los únicos que se usan en los dos: en la
estimación (nivel de precio de cada línea y equipo de ventas) y en el cliente
nuevo (`pricelevel` y `salesrep`).

**Al cliente que ya existe no se le aplica nada del registro.** Su lista de
precios, vendedor, categoría, subcategoría y cuenta por cobrar se quedan como
están; solo se le puede cambiar Teléfono y Correo (sección 3). El precio
Itinerante igual se cobra porque va en las líneas de la estimación.

**El vendedor es quien usa la app (ADR 0010).** "Usuarios" son quienes pueden
entrar. Si el que genera la cotización es representante de ventas en NetSuite,
la estimación y el cliente nuevo salen a su nombre; si no (un supervisor, o
quien prueba), salen a nombre del "Vendedor de respaldo". Antes este campo se
llamaba "Vendedor asignado" (`custrecord_sj_cvi_vendedor`) y era el vendedor de
todas las ventas: con varias vendedoras, todas salían a nombre de una.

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
| SJ Campaña Venta Itinerante | `custbody_sj_camp_venta_itin` (campo nuevo, lista del record de la campaña) | La campaña en la que está la vendedora (ADR 0005, 28/11/2026) | Tablet |
| Subsidiaria | `subsidiary` | 3 PANADERIA SAN JORGE S.A. | Fijo |
| Ubicación | `location` | Almacén de salida. **Obligatorio** | Ficha |
| Departamento | `department` | Departamento. **Obligatorio** | Ficha |
| Representante de ventas | Pestaña "Equipo de ventas" | Quien usa la app, o el Vendedor de respaldo (ADR 0010) | Usuario / Ficha |
| Formulario | `customform` | 236 PE Estimación (como la App Pedidos usa el 225 de la OV) | Fijo |
| ID externo | `externalid` | `APP-VIT-<quien usa la app>-<8 caracteres>` (ADR 0011) | Fijo / Tablet |
| Línea: artículo | `item` | El elegido | Tablet |
| Línea: cantidad | `quantity` | La elegida | Tablet |
| Línea: nivel de precio | `price` | Lista de precios | Ficha |
| Línea: código de impuesto | `taxcode` | IGV_PE:S-PE, 18 % | Fijo |
| Línea: ubicación | `location` | Almacén de salida | Ficha |
| Línea: unidad, tarifa, importe, departamento | | Los pone NetSuite desde el artículo y la lista de precios | NetSuite |
| Número, estado, probabilidad, totales | | | NetSuite |

- **Número de la estimación** (29/11/2026): lo pone NetSuite con el prefijo **"COT-"**,
  configurado por Ernesto en Configuración → Empresa → Números generados
  automáticamente → Números de documento → Cotización (sin mínimo de dígitos, igual que
  "OV-" en la orden de venta). La primera con prefijo fue COT-5; la app y el PDF lo
  muestran tal cual.
- El departamento de cada línea no se toca: NetSuite pone el del artículo
  ("Negocio"). San Jorge lo revisa en sus pruebas e indica si así está bien.
- El representante de ventas no está en la cabecera del formulario: está en la
  pestaña "Equipo de ventas". El código quita la línea que NetSuite pone sola y deja
  una: el vendedor (ADR 0010), rol representante de ventas, principal y 100 %. El
  campo `salesrep` de la cabecera lo llena NetSuite desde esa línea (comprobado con
  las estimaciones de prueba del 29/11/2026).
- La dirección de facturación y envío la pone NetSuite: la predeterminada del
  cliente. El cliente nuevo de la app tiene una sola, marcada como las dos.
- La primera transacción de un cliente le pone a NetSuite su "Fecha de inicio"
  (pestaña Finanzas). La app no lo toca.
- La estimación no reserva stock. El stock se compromete en la orden de venta.
- **SJ Campaña Venta Itinerante** (Ernesto, 28/11/2026): campo de cuerpo de
  transacción de venta que apunta al registro de la campaña. Guarda el id, así que
  sigue enlazado aunque renombren la campaña. Etiqueta "SJ Campaña Venta
  Itinerante", igual que el nombre del registro. Es editable (Normal), para poder
  asignarlo a mano si hace falta, y va en Principal (`<subtab>TRANSACTIONMAIN`, como
  los campos del TMS): así el formulario 236 lo muestra solo, en el grupo
  Clasificación (probado el 29/11/2026, estimación N.° 2).
- Al convertir la estimación en orden de venta, NetSuite copia los campos de cuerpo
  que existen en las dos (este se aplica a todas las ventas). No se prueba: la
  conversión ya no es parte de la app (Ernesto, 29/11/2026).
- **El nombre del artículo sale tal cual está en NetSuite**, también en el PDF,
  aunque tenga espacios dobles ("PANETON CASITA X  6  X 900 GR"): así San Jorge ve
  el error y lo corrige en el artículo (Ernesto, 29/11/2026).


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
| Nombre de la empresa (RUC), o nombre y apellido (DNI) | `companyname`, o `firstname` y `lastname` | apiperu.dev, o lo escribe la vendedora |
| PE Nombre legal | `custentity_pe_legal_name` | apiperu.dev |
| Dirección | Dirección predeterminada | Ver la tabla de la dirección, más abajo |
| Tipo | `isperson` | Regla, según el documento |
| PE Tipo persona | `custentity_pe_type_of_person` | Regla, según el documento |
| PE Tipo documento | `custentity_pe_document_type` | Regla, según el documento |

La regla (RUC 10 corregido el 28/11/2026):

| Documento | `isperson` | `custentity_pe_type_of_person` | `custentity_pe_document_type` |
|---|---|---|---|
| RUC que empieza en 20 | No (empresa) | 2 Jurídico | 4 RUC |
| RUC que empieza en 10 | **No (empresa)** | 1 Natural | 4 RUC |
| DNI | Sí (persona) | 1 Natural | 2 DNI |

**El nombre** (decidido el 28/11/2026, revisando cómo están creados en Producción):

- **RUC 20 y RUC 10: Empresa.** El nombre que da SUNAT va en "Nombre de la
  empresa" y en "PE Nombre legal". De los 93 RUC 10 creados desde octubre de
  2026, 52 están como Empresa y 41 como Persona (19 de estos con apellido "Sin
  Apellido", porque SUNAT da el nombre junto y no se puede separar). Los 93
  tienen PE Tipo de persona = Natural: es el tipo tributario y no depende del
  campo "Tipo" de NetSuite.
- **DNI: Persona.** "Nombre" = nombres y "Apellido" = apellido paterno y materno,
  como están los clientes con DNI (por ejemplo, ALICIA / LOZANO VILCA). "PE Nombre
  legal" = "APELLIDOS, NOMBRES" (LOZANO VILCA, ALICIA). En la pantalla, con DNI
  siempre hay dos campos, "Nombres *" y "Apellidos *": con RENIEC se llenan solos
  y quedan bloqueados; sin RENIEC los escribe la vendedora.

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

**Solo distritos de verdad** (28/11/2026): de las 1,883 filas de PE Ubigeo, 5 no
son distritos (dos direcciones de Av. Mateo Pumacahua, una de Carretera Central,
una de Nicolás de Piérola y "CHINA"). La app solo usa las que tienen un código de 6
dígitos (1,877): la lista que ve la vendedora y la revisión del servidor al guardar.
Las filas raras siguen en NetSuite; no se tocan.

**No se toca: lo pone NetSuite.** Estado (13 Cliente-Cerrada concretada),
moneda (Soles), términos (CONTADO), SJ - Tipo de registro de cliente
(Estandar), el ID de cliente
(`C-<documento>`, lo pone el User Event "PE UE Customer Vendor" al guardar: el
cliente se crea con un código temporal, siempre el mismo, `C-1791863720003`, y el
script lo cambia; visto en las Notas del sistema el 28/11/2026) y
los códigos de tipo de persona, de tipo de documento y de país.

**Quedan vacíos**, porque no los tiene la mayoría de los clientes: SJ - Zona,
Departamento, Provincia y Distrito de venta (272 de 749), artículo de
impuesto, límite de crédito, celular y SJ - Registro de
empleado.

Al guardar aparece además el PE Código recaudador (comprobado el 28/11/2026). La
Exención del PST es un impuesto de Canadá: NetSuite la pone sola y no aplica en
Perú; la app no la toca.

Antes de crear se busca el documento en NetSuite, para no duplicar clientes.

**Cómo se reconoce que el cliente existe** (28/11/2026): se busca un cliente
**activo** con "PE Número de documento" igual al RUC o DNI. No se buscan otros
casos, como clientes antiguos sin ese campo lleno (decisión de Ernesto).

**Cliente inactivo: se reactiva** (Ernesto, 28/11/2026; por qué, en el ADR 0009). Si
no hay uno activo pero sí uno inactivo con ese documento, la app lo muestra como
cliente existente, con la etiqueta amarilla "Cliente inactivo en NetSuite" y el
aviso "Este cliente está inactivo en NetSuite. Al continuar, se reactiva." La
ventana de confirmación muestra "Cliente en NetSuite: Inactivo → Activo (se
reactiva)" aunque no cambie nada más. Al confirmar, `actualizarCliente` desmarca
Inactivo (solo si la página manda `reactivar: true`) y cambia el celular o el
correo si cambiaron; queda en las Notas del sistema. Si hay más de un inactivo, se
usa el que tiene el código `C-<documento>`. `crearCliente` nunca crea otro cliente
si hay uno inactivo con ese documento.

**Campos obligatorios** (Ernesto, 28/11/2026): todo dato obligatorio del cliente
nuevo lleva `*` en la etiqueta, se pueda editar o no: Razón social o Nombres y
Apellidos, Documento, Tipo de persona, Dirección, Distrito y Celular. El correo es
opcional salvo que la campaña lo pida.

**Reglas de la dirección del cliente nuevo** (definidas el 28/11/2026; por qué, en el ADR 0008):

| # | Regla | Qué ve la vendedora |
|---|---|---|
| 1 | La dirección y el distrito son **obligatorios** (llevan `*`) | No deja guardar sin ellos |
| 2 | **RUC 20**: SUNAT da el domicilio fiscal y el distrito; quedan bloqueados | Aviso verde "Datos de SUNAT" |
| 3 | **RUC 10**: SUNAT no muestra el domicilio fiscal ni el distrito (es la casa de la persona) | Aviso amarillo "SUNAT no muestra el domicilio fiscal ni el distrito de este RUC: escríbelos con el cliente"; los campos quedan para escribir |
| 4 | **DNI**: hasta ahora RENIEC no ha dado la dirección ni el distrito; si apiperu.dev los manda, se usan con las **mismas reglas que con RUC** | Aviso verde "Datos de RENIEC" y amarillo "RENIEC no muestra la dirección ni el distrito: escríbelos con el cliente" |
| 5 | Lo que SUNAT o RENIEC no trae (razón social, nombre, dirección, distrito) se avisa en amarillo y queda editable | "SUNAT no muestra ... de este RUC: escríbelos con el cliente" |
| 6 | Si SUNAT o RENIEC manda algo que no es un dato válido, el aviso **muestra lo que llegó** y el campo queda para escribir. Vale para la razón social, el nombre, la dirección y el ubigeo. Casos conocidos: "-" (así muestra SUNAT lo que no publica), ".", espacios y combinaciones ("- . -"), y en la dirección textos de relleno como "LIMA" o "S/N"; puede haber otros, y todo lo que no cumpla las reglas cae aquí | "SUNAT envió el domicilio fiscal \"-\": no es una dirección válida. Complétala con el cliente"; con un ubigeo que no está en la lista: "SUNAT envió el ubigeo \"…\": no está en la lista de distritos. Elige el distrito con el cliente" |
| 7 | La dirección debe tener **al menos 8 caracteres** | "Escribe la dirección completa (calle y número)" |
| 8 | Al guardar, una dirección que no cumple las reglas se rechaza mostrando lo escrito | "La dirección \"S/N\" no es válida: escribe la dirección completa (calle y número)" |
| 9 | Una dirección escrita solo con guiones, puntos o espacios no se acepta | "Completa la dirección del cliente" |
| 10 | El distrito se elige de la lista PE Ubigeo; un texto que no esté en la lista no se acepta | "Elige el distrito de la lista" |

Por qué 8 caracteres: en los 15,594 clientes creados desde octubre de 2025, las
direcciones de menos de 5 caracteres (571) son relleno ("LIMA", "S/N"); desde 8 ya
hay direcciones reales cortas ("LIMA 504", "CUZCO 872"). Son 8 o más, no "más de 8",
para que "LIMA 504" pase.

**Dirección del cliente existente** (28/11/2026): solo se muestra, no se edita.
Se lee campo por campo de la dirección de facturación predeterminada: "Dirección
1" (`address1`) y "PE Ubigeo" con su código (`custrecord_pe_ubigeo`,
`custrecord_pe_cod_ubigeo`), y se muestra como en el cliente nuevo: Dirección y
Distrito por separado. No se usa el texto armado "Dirección", porque trae el
destinatario (a veces el nombre o el código del cliente) y otras líneas.

**Celular y correo del cliente existente** (28/11/2026): si en NetSuite el teléfono
no es un celular válido (9 dígitos, empieza en 9) o es de relleno como `+51999999999`
(569 clientes), o el correo no es válido o es de relleno
(`clientes_sin_correo@sanjorge.com.pe` 1,825 clientes activos,
`noemail@mitienda.pe` 568, `sin_correo_retenciones@sanjorge.com.pe` 37), la app avisa en amarillo
mostrando lo que encontró ("Se encontró el teléfono \"+51999999999\": no es un celular
válido. Complétalo con el cliente") y deja el campo vacío para completarlo. Si la
vendedora completa un dato, se pide confirmar el cambio; si deja vacío un correo
genérico, no se toca.

Si el correo es de **San Jorge** (`@sanjorge.com.pe`, por ejemplo de una
vendedora: `ventas.bodegas4@sanjorge.com.pe` está en 22 clientes), no se trata
como inválido: se deja en el campo y un aviso azul informa "El correo ... es de
San Jorge, no del cliente. Si el cliente tiene otro correo, cámbialo." (Ernesto,
28/11/2026).

Las reglas 7, 9 y 10 están en la página; en el paso 3 el servidor las vuelve a
validar al crear el cliente.

**SJ - Subcanal queda vacío** (Ernesto, 28/11/2026): lo tienen 50 de los 206 RUC
20 creados desde octubre; la mayoría no.

**Primer cliente de prueba** (28/11/2026): C-20100047218 (id 146393), RUC 20. Se
comparó con los 12 RUC 20 más recientes campo por campo: solo cambia la
Subcategoría (ITINERANTE, esperado). NetSuite llenó solo el código, el estado 13,
la moneda, las condiciones y el PE Código recaudador.

**Destinatario de la dirección** (28/11/2026): el nombre del cliente (razón social,
o nombres y apellidos). En los clientes recientes a veces dice "Por generar", que
no es un dato. La etiqueta la pone NetSuite (es la Dirección 1). En los 907 clientes
DNI activos no hay un estándar: 425 tienen el código del cliente, 312 "Por generar
Por generar", 86 vacío y 77 el nombre. Se queda el nombre: es lo único que dice a
quién va.

**Pruebas del paso 3 en Producción** (28/11/2026). Cada cliente se comparó campo
por campo con los 12 a 15 más recientes de su tipo:

| Prueba | Cliente | Resultado |
|---|---|---|
| RUC 20 nuevo | C-20100047218 (146393) | Igual a los otros RUC 20; solo cambia la Subcategoría |
| DNI nuevo | C-07273549 (146395) | Persona con Nombre y Apellido; PE Nombre legal "APELLIDOS, NOMBRES" como los demás; solo cambia la Subcategoría |
| RUC 10 nuevo, sin dirección en SUNAT | C-10295699090 (146396) | Empresa, PE Tipo persona Natural, dirección escrita a mano. Cambian Categoría, Lista de precios, Vendedor y Subcategoría: vienen de la campaña |
| Cambiar el celular de un existente | C-10295699090 | Solo cambió Teléfono; una línea en las Notas del sistema |
| DNI con un cliente inactivo (antes de la regla) | C-1791863720003 (146397) | Se creó un duplicado que se quedó con el código temporal. Llevó al ADR 0009 |
| DNI con un cliente inactivo (con la regla) | C-07273549 | Reactivado y con el celular nuevo; el duplicado no se tocó |

Sobre el RUC 10: San Jorge no tiene una regla. De los 15 más recientes, 7 son
Empresa y 8 Persona. Se queda Empresa (ADR 0007).

**Al crear, el servidor vuelve a validar todo** (28/11/2026): documento, nombre,
dirección, distrito, celular y correo con las mismas reglas que la página; vuelve
a buscar el documento para no duplicar; y con RUC y "Bloquear RUC" marcado vuelve a
consultar el estado y la condición en apiperu.dev. Si la API no responde, deja
crear el cliente (decisión por defecto: la venta sigue).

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


## 3b. El PDF y el envío por WhatsApp (decidido el 29/11/2026)

**Diseño:** la plantilla de San Jorge (`0 NOTAS/5 Plantilla PDF.jpeg`), no la de la
PWA. Mockup aprobado: `cotizacion-2-mockup.pdf`, generado con el mismo código.

- Cabecera con el logo (`template/logo.png`, el de la PWA) y "COTIZACIÓN N.°".
- Datos del cliente: Cliente, RUC o DNI, Correo, Fecha, **Contacto** (el teléfono
  del cliente) y **Vigencia: "Hasta el dd/mm/aaaa"** (la fecha Caduca).
- Detalle: Ítem, Producto / Descripción, **Unidad** y **Cantidad** (en lugar de
  "Presentación" y "Planchas", ADR 0006), Precio unit. y Total con IGV. Solo las
  filas cotizadas, sin filas vacías.
- Subtotal, IGV (18 %) y TOTAL en la barra roja; las tres condiciones comerciales.
- Pie: el vendedor | Área Comercial | Panadería San Jorge.

**Todo sale tal cual está en NetSuite** (Ernesto): los datos los devuelve
`leerEstimacion` después de guardar, no los calcula la tablet.

- El nombre del artículo, aunque tenga espacios dobles: así San Jorge lo ve y lo corrige.
- El vendedor con su nombre completo, como está en el empleado ("DANIELA VALERIA
  SAENZ PERALTA"); no se corta a nombre y apellido.
- El correo que tenga el cliente, aunque sea genérico.

**Cómo se envía** (igual que la PWA, `js/ui/pedido-detalle.js`):

- **Abrir chat:** abre `wa.me` con el teléfono del cliente y un saludo con el número,
  el total y la vigencia. En la laptop abre WhatsApp Web.
- **Compartir PDF:** el menú de compartir del dispositivo (`navigator.share` con el
  archivo), donde está WhatsApp. Si el dispositivo no puede compartir archivos (casi
  siempre en una laptop), se descarga el PDF y se avisa.
- **Descargar PDF:** guarda el archivo `Cotizacion-<número>-<cliente>.pdf`.
- **Ver PDF:** abre el PDF en una pestaña nueva, sin descargarlo, con el visor del
  dispositivo (como "Ver" en la PWA). El cuadro de la derecha es una vista previa
  en HTML del mockup de la app y se queda así (Ernesto, 29/11/2026).
- jsPDF 2.5.2 se carga por CDN, como Bootstrap.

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
NetSuite al guardar la estimación, y el carrito lo calcula igual: por línea,
importe = cantidad × tarifa y IGV = cantidad × tarifa × 0.18 (sobre la tarifa
**sin redondear**), cada uno redondeado a 2 decimales, y el total es la suma.
Verificado el 29/11/2026 con las 9 estimaciones de prueba (2 a COT-10): coincide
línea por línea. Antes el carrito sacaba el IGV del importe ya redondeado: 1
panetón de S/ 120.00 salía S/ 119.99 y COT-10 S/ 6,059.99, cuando NetSuite
guardó S/ 120.00 y S/ 6,060.00. Con esto queda resuelto el pendiente del
redondeo de S/ 119.99.

También se comparó con 6 cotizaciones armadas en el formulario de NetSuite **sin
guardar** (los 8 productos con cantidades impares, solo galletas, 9999 cajas,
mezclas grandes): el carrito da el mismo subtotal, IGV y total en todas. Con el
cálculo anterior, una de ellas salía 2 céntimos abajo (S/ 5,207.48 en vez de
S/ 5,207.50).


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
| Vendedor de respaldo | `custrecord_sj_cvi_vendedor_respaldo` | Lista: Empleado | Estimación y cliente |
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
| `getCampanas` | | El usuario y las campañas activas y vigentes hoy donde está |
| `getInicio` | `campana_id` | Datos de la campaña (sin token), los artículos con precio, unidad e imagen, las cotizaciones de hoy, el vendedor (`{ id, nombre, respaldo }`, para el aviso amarillo, ADR 0010) y la URL del logo |
| `getUbigeos` | | La lista PE Ubigeo (id, código, nombre). Se pide una vez, al necesitar el distrito |
| `buscarCliente` | `campana_id`, `documento` | Busca en NetSuite (activo, o si no, inactivo: `cliente.inactivo`). Si no está, consulta apiperu.dev y devuelve nombre, dirección, ubigeo, estado y condición |
| `crearCliente` | `campana_id` y los datos de la pantalla | Crea el cliente y su dirección (sección 3), con el vendedor de ADR 0010. Vuelve a buscar el documento antes, para no duplicar |
| `actualizarCliente` | `cliente_id`, `celular`, `correo`, `reactivar` | Cambia solo Teléfono y Correo electrónico; con `reactivar`, también desmarca Inactivo (ADR 0009) |
| `crearEstimacion` | `campana_id`, `cliente_id`, `identificador` (8 caracteres), `lineas` (artículo y cantidad) | Si ya hay una con ese `externalid`, la devuelve (ADR 0011). Si no, crea la estimación (sección 2) y devuelve número, líneas y totales como quedaron en NetSuite |
| `getCotizaciones` | `campana_id`, `fecha` (hoy o todas) | Las estimaciones de esa campaña (campo "SJ Campaña Venta Itinerante") con la nota de la app (ADR 0005, 29/11/2026) |
| `getCotizacion` | `campana_id`, `id` | Una estimación con sus líneas, para volver a generar el PDF. Solo si es de la app y de esa campaña |

El servidor valida todo otra vez: usuario en la campaña, artículos de la
campaña, cantidades, RUC bloqueado y correo obligatorio. El precio nunca llega
desde la tablet: lo pone NetSuite con el nivel de precio.

### 5.4 La página

- Se hizo desde el mockup, quitando lo marcado MOCKUP (barra, ejemplos, simulación y
  "Qué se guarda") y cambiando los datos de ejemplo por llamadas al Suitelet. Desde el
  29/11/2026 es al revés: `docs/diseno/mockup-app-venta-itinerante.html` es esta página
  con NetSuite simulado (datos de ejemplo, sin conectarse) y los bloques "SOLO MOCKUP",
  así que se ve y funciona igual que la app.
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
  Cómo quedó (29/11/2026): "atrás" vuelve a la pantalla anterior (Cotización → Cliente,
  Cliente → documento; el listado también se anota). Después de crear la estimación,
  "atrás" desde el envío empieza una venta nueva: no vuelve al carrito, para no generar
  otra estimación igual. Un cliente nuevo ya creado vuelve como cliente existente. Con un
  cliente elegido o productos en el carrito y sin estimación, el navegador pregunta antes de
  cerrar, recargar o salir.
  Recorrido completo (29/11/2026, tablet horizontal y vertical, y celular). Se corrigió:
  - Con una ventana abierta (el PDF del listado o la vista rápida), "atrás" solo la cierra y
    deja la pantalla de abajo; antes la cerraba y además volvía a la venta (Ernesto).
  - El menú ☰ del celular se cierra solo al elegir una opción, como la PWA.
  - El buscador del listado también busca por número (COT-8): "Número, cliente o documento".
  - El total del carrito no cuadraba con NetSuite por un céntimo (sección 4).
  La apariencia se deja como está (Ernesto): en la tablet horizontal la segunda fila de
  productos queda cortada (con 1024 × 697 visibles) y el aviso amarillo del vendedor de
  respaldo ocupa espacio. "Compartir PDF" abre el menú de compartir del dispositivo (en
  Windows también); falta probarlo en el celular (opcional). Falta probar con el rol de
  Daniela (SJ - Vendedor), el lunes 30/11: que entre, que no vea el aviso amarillo y que
  la cotización salga a su nombre (`APP-VIT-80973-…`).
- Si falla la conexión o vence la sesión: aviso rojo con el botón
  "Reintentar", sin perder el cliente ni el carrito.
  Probado el 29/11/2026 simulando el error: sin conexión sale el mensaje del navegador
  ("Failed to fetch") y se deja así (Ernesto); con la sesión vencida, "NetSuite no devolvió
  datos…". **"Reintentar" no duplica la estimación:** cada cotización lleva un identificador
  `APP-VIT-<usuario>-<8 caracteres al azar>` (ej. `APP-VIT-266-3f8a2c14`), el mismo formato
  que la PWA (`PWA-<vendedor>-…`). La página genera los 8 caracteres (los primeros de
  `crypto.randomUUID()`), el servidor pone a quien inició sesión (ADR 0010 y 0011), y va al `externalid`
  de la estimación. No se muestra en pantalla: la vendedora usa el número COT-. Si el reintento trae un identificador que ya existe, el
  servidor devuelve esa estimación en vez de crear otra. Si la vendedora cambia el carrito,
  es otra cotización y lleva otro identificador.
- La imagen de cada artículo es la URL del archivo de "Item Display Image". Sin imagen,
  el recuadro "Sin imagen".
  Probado el 29/11/2026 con 0105099 PANETON CASITA POESSIA: Ernesto subió la foto al
  campo (pestaña Web Store, con "+"); NetSuite marca el archivo "Disponible sin iniciar
  sesión" por defecto, así que también la ve la vendedora. Faltan los otros 7 artículos:
  los sube San Jorge. Imagen de ejemplo, de la web
  de San Jorge (por si se necesita otra vez):
  https://sanjorge.com.pe/wp-content/uploads/2022/09/PanetonPoessiaSanJorge.jpg
- **Tarjeta de producto** (Ernesto, 29/11/2026): la versión **B, "Foto entera"**, de
  `docs/diseno/mockup-carrito.html`. Foto entera en fondo blanco 4:3, sin
  margen gris y con esquinas redondeadas; fila [−] cantidad [+] con el "+" rojo ancho
  (agregar es la acción principal). Tocar la foto abre la vista rápida (foto grande,
  precio y − / + Agregar). Al agregar: borde rojo, burbuja con la cantidad que da un
  salto y destello en el total. En la laptop, zoom suave al pasar el mouse. Sin foto:
  "Sin imagen" en blanco. Se descartaron la A (como estaba) y la C (foto que llena el
  recuadro y puede recortarse).
  **Mejoras (versión D del mockup, 29/11/2026):** nombre en 3 líneas (se lee la
  presentación); tocar la foto o el nombre abre la vista rápida, también sin foto; la
  cantidad es una casilla con borde para escribir cantidades grandes; el destello pinta
  toda la fila del total ("Total" y el monto).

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
| 4 | `crearEstimacion` | Primera estimación: total igual al de la tablet, equipo de ventas, departamento de la línea (la conversión a orden de venta quedó fuera) |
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
