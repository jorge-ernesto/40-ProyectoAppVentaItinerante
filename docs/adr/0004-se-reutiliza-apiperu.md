# 0004 - Para RUC y DNI se reutiliza apiperu.dev

Estado: aceptada (26/11/2026)


## Contexto

Cuando el cliente no existe en NetSuite, la app necesita su nombre o razón
social y su dirección a partir del RUC o del DNI.

No hay una API oficial gratuita: la consulta RUC de SUNAT es una página con
captcha y RENIEC no tiene API pública. Los servicios de terceros dan entre 100
y 150 consultas gratis al mes, y solo Villa Navideña tuvo 571 ventas en la
campaña 2025. No hay presupuesto para contratar otro servicio.

NetSuite ya consulta **apiperu.dev**. Lo hace el User Event "PE UE Customer
Vendor" (`PE_UE_Customer_Vendor.js`), desplegado en Cliente y Proveedor: al
guardar un cliente con el check "PE Generación Automática" marcado, consulta
el documento y llena la razón social o los nombres, la dirección, el
departamento, la provincia y el distrito.

Existen también dos RESTlets, "PE RT ConsultaRuc" y "PE RT CosultarDNI", que
hacen la misma llamada. No se encontró ningún script que los use, y traen
otro token.


## Decisión

**Se reutiliza apiperu.dev con el token del User Event**, sin restricción de
uso (Ernesto, 26/11/2026).

El Suitelet hace la llamada él mismo, desde el servidor, igual que el User
Event:

```
GET https://apiperu.dev/api/ruc/<ruc>      (o /api/dni/<dni>)
Authorization: Bearer <token>
```

Con RUC responde `nombre_o_razon_social`, `direccion`, `distrito`,
`provincia`, `departamento`, `estado` y `condicion`. Con DNI, `nombres`,
`apellido_paterno` y `apellido_materno`.

El cliente se crea con "PE Generación Automática" **desmarcado**: la app ya
trajo los datos y así no se gasta una segunda consulta.


## Consecuencias

- No se contrata nada.
- La vendedora ve el nombre antes de guardar al cliente.
- **El token va en el record de configuración** (ADR 0001). No se escribe en
  el código ni en ningún documento.
- Si la API falla o no encuentra el documento, la vendedora escribe el nombre
  y la dirección a mano y la venta sigue.
- Con RUC la API da la dirección y el código de ubigeo. Con DNI no da
  dirección: la vendedora la escribe y elige el distrito (ADR 0007).
- Depende de un servicio que también usa la creación de clientes de NetSuite:
  si se agota la cuota, fallan los dos.
