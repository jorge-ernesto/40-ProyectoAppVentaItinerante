# 001 - App de Venta Itinerante: cómo se hace

Qué se hace y por qué está en `spec.md`. Aquí está el cómo.

**Estado (26/11/2026):** están definidos los datos (secciones 1 a 4). **El plan
de código (sección 5) todavía no se escribe**: se hace con Ernesto antes de
programar.


## 1. La ficha de la feria

Record personalizado `customrecord_sj_conf_feria`, "SJ Feria Itinerante". Uno
por feria. Se edita con el formulario estándar de NetSuite (ADR 0001).

Los IDs de los campos se definen al crear el record.

| Campo | Tipo | Se usa en | Primera feria |
|---|---|---|---|
| Nombre | Texto (el `name` del record) | La app: "¿En qué feria estás hoy?" | Feria SJ 2026 |
| Inactivo | Check (el del record) | La app: solo fichas activas | No |
| Vigencia desde | Fecha | La app: solo fichas vigentes hoy | Por definir |
| Vigencia hasta | Fecha | La app: solo fichas vigentes hoy | Por definir |
| Almacén de salida | Lista: Ubicación | Estimación: `location`, cabecera y líneas | 322 `LIMA : ADM - LAVICTORIA` |
| Departamento | Lista: Departamento | Estimación: `department`, cabecera | 238 `Comercial : Institucional` (por confirmar) |
| Vigencia de la cotización (días) | Número | Estimación: `duedate` = hoy + días | 7 |
| Lista de precios | Lista: Nivel de precio | Precio en la tablet; estimación: `price` de cada línea; cliente nuevo: `pricelevel` | 14 Itinerante |
| Términos | Lista: Términos | Estimación y cliente nuevo: `terms` | CONTADO |
| Vendedor asignado | Lista: Empleado | Representante de ventas de la estimación y del cliente nuevo | E-1619 Daniela Saenz |
| Categoría del cliente nuevo | Lista: Categoría de cliente | Cliente nuevo: `category` | 15 INSTITUCIONALES (por confirmar: 15 o 24) |
| Cuenta por cobrar | Lista: Cuenta | Cliente nuevo: `receivablesaccount` | 11747 (1213101 Lima) |
| Zona de venta por defecto | Lista: SJ Zona de venta | Cliente nuevo: `custentity_sj_zona_venta` | 1 CASCO URBANO |
| Correo obligatorio | Check | La app: no deja guardar al cliente sin correo | No |
| Bloquear RUC no activo o no habido | Check | La app: marcado, no deja guardar; sin marcar, solo avisa en rojo | Sí |
| Artículos | Selección múltiple: Artículo | La app: las tarjetas de la tablet | Los 8 de la spec |
| Usuarios de tablet | Selección múltiple: Empleado | La app: quién puede usar esta feria | E-1619 Daniela Saenz |

**Cómo elige la app la ficha.** Busca las fichas activas, vigentes hoy, donde
el usuario que entró está en "Usuarios de tablet":

- Ninguna: mensaje "Usuario sin feria asignada".
- Una: entra directo.
- Dos o más: desplegable "¿En qué feria estás hoy?".

**"Vendedor asignado" no es lo mismo que "Usuarios de tablet".** El primero es
a quién se le atribuye la venta en NetSuite; los segundos, quienes usan la
app. En la primera feria es la misma persona.

**El token de apiperu.dev** no va en la ficha: va en un parámetro del script
(ADR 0004).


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

Valores que van **fijos en el código**. Se validaron con los dos clientes de
ejemplo del documento funcional (C-20609360560 y C-70784856).

| Campo | ID | Valor |
|---|---|---|
| ID del cliente | `entityid` | `C-<documento>` |
| Subsidiaria | `subsidiary` | 3 PANADERIA SAN JORGE S.A. |
| Estado | `entitystatus` | 13 Cliente-Cerrada concretada |
| Moneda | `currency` | 1 Soles |
| País | `custentity_pe_entity_country` | 269 Perú |
| Método de pago | `custentity_pe_payment_method` | 1 Depósito en cuenta |
| Documentos electrónicos | `custentity_psg_ei_entity_edoc_standard` | 2 PE Facturación Electrónica |
| Tipo de registro | `custentity_sj_tipo_registro_cliente` | 2 Nuevo (por confirmar) |
| PE Generación Automática | `custentity_pe_crear_cliente_auto` | Desmarcado (ADR 0004) |
| Límite de crédito | `creditlimit` | Vacío: nace al contado |
| SJ - Registro de empleado | `custentity_sj_registro_empleado` | El usuario que usa la tablet |

Por regla, según el documento:

| Documento | `isperson` | `custentity_pe_type_of_person` | `custentity_pe_document_type` |
|---|---|---|---|
| RUC que empieza en 20 | No (empresa) | 2 Jurídico | 4 RUC |
| RUC que empieza en 10 | Sí (persona) | 1 Natural | 4 RUC |
| DNI | Sí (persona) | 1 Natural | 2 DNI |

De la ficha: categoría, lista de precios, términos, cuenta por cobrar, zona de
venta y representante de ventas (sección 1).

De apiperu.dev: razón social o nombres y apellidos, y la dirección. Con DNI la
dirección se escribe a mano.

De la vendedora: el documento, el celular (obligatorio, es por donde se envía
el PDF) y el correo.

Antes de crear se busca el documento en NetSuite, para no duplicar clientes.


## 4. Los precios

Un solo precio por artículo, el de la lista de precios de la ficha (ADR 0003).

Para mostrarlos en la tablet se leen con SuiteQL, con las mismas tablas de
`consultarListaPrecios` del proyecto 38:

```sql
SELECT i.id, i.itemid, ip.price
FROM item i
JOIN itemprice ip ON ip.item = i.id
WHERE i.id IN (<artículos de la ficha>)
  AND ip.pricelevel   = <lista de precios de la ficha>
  AND ip.currencypage = 1
  AND ip.isinactive   = 'F'
```

Probada en Producción el 26/11/2026: el artículo 0105016 da 96.61016949, que
con IGV es S/ 114.00 la caja.

La tablet muestra el precio con IGV. El total que vale es el que calcula
NetSuite al guardar la estimación.


## 5. Plan de código

Pendiente. Se escribe con Ernesto antes de programar, siguiendo los proyectos
de referencia (`CLAUDE.md`).
