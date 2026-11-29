# 0007 - El cliente nuevo se crea con lo mínimo indispensable

Estado: aceptada (26/11/2026)


## Contexto

El documento funcional pide llenar 28 campos del cliente. Ernesto pidió que
sea lo mínimo indispensable, pero respetando cómo se vienen creando los
clientes.

Se comprobó en Producción el 26/11/2026, de dos formas:

- **El formulario de cliente nuevo** ("PE Cliente", 206), abierto sin guardar:
  qué campos son obligatorios, cuáles ya vienen con valor y cuáles se llenan
  solos al elegir otro.
- **Los 749 clientes creados desde el 01/10/2026**: qué campos tienen llenos.

| Campo | En el formulario nuevo | En los 749 clientes |
|---|---|---|
| Estado | Ya viene "CLIENTE-Cerrada concretada" | |
| Moneda principal | Ya viene "Soles" | |
| Términos | Ya viene "CONTADO" | 534 CONTADO, 201 crédito a 1 día |
| SJ - Tipo de registro de cliente | Ya viene "Estandar" | 748 con "Estandar" |
| PE Generación Automática | Ya viene desmarcado | 311 marcado |
| ID de cliente | "A generar" | `C-<documento>`: lo pone el User Event "PE UE Customer Vendor" al guardar |
| PE Código de tipo de persona, de tipo de documento y de país | Se llenan solos (probado: 2, 6 y 9589) | |
| Subsidiaria | Obligatorio, vacío | 749 con PANADERIA SAN JORGE S.A. |
| PE País entidad | Obligatorio, vacío | 748 con Perú |
| PE Método de pago | Obligatorio, vacío | 749 con "Depósito en cuenta" |
| Paquete de documentos electrónicos | Obligatorio, vacío | 749 con "PE Facturación Electrónica" |
| Categoría, Nivel de precio | Obligatorios, vacíos | 749 llenos |
| Cuenta por cobrar | Ya viene "Utilizar preferencia del sistema" | 533 con la de Lima, 58 con la de Trujillo |
| Representante de ventas | No obligatorio | 733 llenos |
| SJ - Zona de venta | No obligatorio | 272 llenos |
| SJ - Departamento, Provincia y Distrito de venta | No obligatorios | 272 llenos |
| Tipo, PE Tipo persona, PE Tipo documento | No se llenan solos | |
| Nro. de registro fiscal | Obligatorio; no se llena al escribir el documento | |
| Teléfono / Celular | | 472 con Teléfono, 0 con Celular |
| Límite de crédito, SJ - Registro de empleado | | 0 y 12 |
| Dirección: Dirección 1, PE Ubigeo, PE Cod Ubigeo, PE Departamento, Provincia, PE Distrito, País | | Todos los que tienen dirección (27/11/2026: 481 con DNI y 288 con RUC) |
| SJ - Subcategoria | No obligatorio; solo acepta subcategorías de la categoría del cliente | Ningún cliente institucional la tenía |


## Decisión

La app solo pone lo que NetSuite no pone solo:

- **Fijo en el código (6 campos):** Comentarios = "Creado desde App Venta
  Itinerante", para reconocer los clientes de la app (decidido el 27/11/2026); subsidiaria, PE País entidad, PE Método de
  pago y Paquete de documentos electrónicos, que son obligatorios, vienen
  vacíos y tienen el mismo valor en todos los clientes; y **PE Generación
  Automática, siempre desmarcado**.
- **Del registro de la campaña:** categoría, nivel de precio, cuenta por cobrar y
  representante de ventas, que son los que tiene la mayoría de los clientes (el
  representante es quien usa la app o el vendedor de respaldo, ADR 0010); y
  la **subcategoría**, que pidió San Jorge en la reunión del 27/11/2026
  (ITINERANTE, id 42, ligada a la categoría 15 INSTITUCIONALES).
- **De la tablet:** el documento, el celular (va en el campo "Teléfono") y el
  correo (el celular con `+51` adelante, como están 470 de 472); el nombre y la dirección, que trae apiperu.dev; y el tipo, el tipo
  de persona y el tipo de documento, que el código decide según sea RUC o DNI.
- **No se toca**, porque NetSuite ya lo pone: estado, moneda, términos, tipo
  de registro, ID de cliente y los códigos.

**PE Generación Automática no se deja al valor por defecto**, aunque ya venga
desmarcado. Marcado, el User Event "PE UE Customer Vendor" vuelve a consultar
apiperu.dev al guardar y sobrescribe el nombre y la dirección (así se crearon
311 de los 749 clientes). Desmarcado, solo pone el ID de cliente. Como la app
ya consultó la API, el código lo pone en falso siempre: si alguien cambiara
el valor por defecto del formulario, se gastaría una segunda consulta y se
pisarían los datos.
- **Quedan vacíos**, porque no los tiene la mayoría: SJ - Zona, Departamento,
  Provincia y Distrito de venta (272 de 749; en los institucionales, 236 de
  765), artículo de impuesto (412, pero 408 vienen de una carga automática
  con comentario "None"), límite de crédito, celular y SJ -
  Registro de empleado.

La regla que se siguió: **se llena lo que tiene más de la mitad de los 749
clientes recientes**. La lista completa, con los números, está al final de
`docs/diseno/mockup-cliente.html`.


## Consecuencias

- **"Términos" y "Zona de venta" salen del registro de la campaña**: el cliente
  nace con CONTADO por defecto y la zona no la tiene la mayoría.
- El tipo de registro queda en "Estandar", no en "Nuevo" como pedía el
  documento funcional.
- **La dirección lleva ubigeo**, porque lo tienen todos los clientes: con RUC
  sale del código que da apiperu.dev; con DNI la vendedora elige el distrito
  en la tablet. La app necesita la lista "PE Ubigeo" (1,883 distritos). El
  detalle está en `plan.md`, sección 3.
- Si San Jorge cambia un valor por defecto del formulario, la app lo hereda.
- Falta comprobar al crear el primer cliente que los valores por defecto del
  formulario también se aplican cuando el cliente se crea por código, y que
  aparecen el PE Código recaudador y la Exención del PST.


## Ajuste (28/11/2026)

El RUC 10 se crea como **Empresa** (nombre de SUNAT en "Nombre de la empresa"),
no como Persona: así están 52 de los 93 RUC 10 creados desde octubre de 2026, y
SUNAT da el nombre junto, sin separar nombres y apellidos. PE Tipo de persona
sigue siendo Natural. El DNI se crea como Persona, con nombres y apellidos en
campos separados también en la pantalla. Detalle en `plan.md`, sección 3.
