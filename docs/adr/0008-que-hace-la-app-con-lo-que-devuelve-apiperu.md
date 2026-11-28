# 0008 - Qué hace la app con lo que devuelve apiperu.dev

Estado: aceptada (28/11/2026)


## Contexto

El ADR 0004 decidió consultar apiperu.dev para traer los datos del cliente
nuevo. En las pruebas del paso 2 en Producción (28/11/2026) se vio que la
respuesta no siempre trae todo:

| Documento | Qué devolvió | Ejemplo |
|---|---|---|
| RUC 20 (empresa) | Razón social, domicilio fiscal, distrito (ubigeo), estado y condición | 20100047218, BANCO DE CREDITO DEL PERU, La Molina |
| RUC 10 (persona) | Nombre, estado y condición, **sin domicilio fiscal ni distrito** | 10001163367 |
| DNI | Nombres y apellidos. RENIEC **nunca** da dirección ni distrito | 06276784 |
| RUC de baja | Todo, con estado BAJA DEFINITIVA y condición HABIDO | 20100035392 |
| RUC con el último dígito mal | HTTP 400 "El RUC es incorrecto" | 20999999999 |
| RUC bien escrito que no existe | No encontrado | 20999999990 |

Con DNI, la respuesta de apiperu.dev **sí trae campos de dirección**
(`direccion`, `direccion_completa`, `ubigeo_reniec`, `ubigeo_sunat`, `ubigeo`),
pero en los 3 DNI probados (28/11/2026) llegaron vacíos. Son los mismos nombres
que con RUC, así que la app los lee igual.

En el RUC 10 la dirección existe (por eso es HABIDO), pero SUNAT no la publica:
es la casa de la persona. Lo mismo pasa con RENIEC.

SUNAT manda dos datos del RUC por separado: el **estado** (¿sigue funcionando
el negocio? ACTIVO, BAJA DEFINITIVA, BAJA DE OFICIO, SUSPENSIÓN TEMPORAL...) y
la **condición** (¿lo ubica en su dirección? HABIDO, NO HABIDO, NO HALLADO...).
Son independientes: BAJA DEFINITIVA con HABIDO es una empresa cerrada que sí
se ubicaba en su dirección.


### Formato de la respuesta (visto en Producción el 28/11/2026)

Hay dos formatos: uno para DNI y otro para RUC. RUC 10 y RUC 20 usan el mismo;
solo cambia si los campos vienen llenos o vacíos.

| Dato | DNI | RUC (10 y 20) |
|---|---|---|
| Número | `numero` | `ruc` |
| Nombre | `nombres`, `apellido_paterno`, `apellido_materno`, `nombre_completo` | `nombre_o_razon_social` |
| Estado y condición | — | `estado`, `condicion` |
| Dirección | `direccion`, `direccion_completa` | `direccion`, `direccion_completa` |
| Ubigeo | `ubigeo_sunat`, `ubigeo`, `ubigeo_reniec` | `ubigeo_sunat`, `ubigeo` |
| Departamento, provincia y distrito en texto | — | `departamento`, `provincia`, `distrito` |
| Otros | `codigo_verificacion` | `es_agente_de_retencion`, `es_agente_de_percepcion`, `es_agente_de_percepcion_combustible`, `es_buen_contribuyente` |

**Dirección.** Llegan las dos a la vez:

- `direccion`: solo la calle y el número ("JR. CENTENARIO NRO. 156 URB. LADERAS
  DE MELGAREJO").
- `direccion_completa`: lo mismo más departamento, provincia y distrito ("…,
  LIMA - LIMA - LA MOLINA").

**Ubigeo.** Son tres formas del mismo dato:

- `ubigeo_sunat`: el código del distrito, 6 dígitos ("150114").
- `ubigeo`: el mismo código partido: departamento, provincia, distrito
  (["15", "1501", "150114"]); `[null, null, null]` si no hay.
- `ubigeo_reniec` (solo DNI): el código según RENIEC, que numera distinto que
  SUNAT e INEI.

**Lo que se vio en los casos probados:** con RUC 20 todo llega lleno. Con RUC
10 y con los 3 DNI probados, los campos de dirección y ubigeo llegan vacíos.

### Campos que usa la app

| Campo de apiperu.dev | Para qué | Por qué ese |
|---|---|---|
| `nombre_o_razon_social` (RUC) | Nombre de la empresa y PE Nombre legal | Es el único nombre del RUC |
| `nombres` (DNI) | Nombre (`firstname`) | RENIEC los da separados |
| `apellido_paterno` + `apellido_materno` (DNI) | Apellido (`lastname`) | Igual que los clientes con DNI que ya existen |
| `nombre_completo` (DNI) | Solo si no llegan las partes | Respaldo |
| `estado`, `condicion` (RUC) | La regla ACTIVO y HABIDO | |
| `direccion` | Dirección 1 (`addr1`) | Sin departamento, provincia ni distrito: esos van en sus campos y saldrían repetidos con `direccion_completa` |
| `ubigeo_sunat` | PE Ubigeo y los campos que salen de él | Coincide con la lista PE Ubigeo de NetSuite (150114 = Lima: Lima: La Molina) |
| último valor de `ubigeo` | Solo si `ubigeo_sunat` viene vacío | Es el mismo código |

No se usan: `direccion_completa`, `ubigeo_reniec` (otra numeración, no
coincide con la lista de NetSuite), `departamento`, `provincia` y `distrito` en
texto (salen del ubigeo), `codigo_verificacion` y los `es_agente_*`.


### Qué devuelve el Suitelet a la página (decidido el 28/11/2026)

Para poder revisar fácil en el futuro qué mandó apiperu.dev y evitar errores,
`buscarCliente` devuelve, cuando el cliente no existe:

```
{
  existe: false,
  api:       { ...solo los campos que usa la app, con el mismo nombre que en apiperu.dev... },
  distrito:  { id, codigo, nombre } o null,
  respuesta: { ...el JSON entero de apiperu.dev, tal cual llegó... },
  api_error: true o false
}
```

- **`api`**: una versión corta de la respuesta, con los **nombres originales**,
  para que se vea al tiro de dónde sale cada dato. RUC: `nombre_o_razon_social`,
  `estado`, `condicion`, `direccion`, `ubigeo_sunat`. DNI: `nombres`,
  `apellido_paterno`, `apellido_materno`, `nombre_completo`, `direccion`,
  `ubigeo_sunat`. Sin espacios a los lados y **sin validar**: la página valida y
  muestra lo que llegó. Si `ubigeo_sunat` viene vacío se toma el último valor de
  `ubigeo`.
- **`distrito`**: no viene de apiperu.dev. Es el distrito de la lista PE Ubigeo
  de NetSuite que corresponde a `ubigeo_sunat`, o null si no está. Va aparte para
  no mezclar lo que mandó la API con lo que agrega NetSuite.
- **`respuesta`**: el JSON entero, siempre, también cuando no encontró el
  documento (con el código HTTP en `http_code`). La página no lo usa: se revisa
  en el navegador (`S.cliente.respuesta`) si algo falla o apiperu.dev cambia.
- **`api_error`**: true si la API falló; false si respondió, aunque no haya
  encontrado el documento.

La elección de qué campo se usa está en un solo lugar, el servidor, y el paso 3
la reutiliza al crear el cliente.


## Decisión

1. **Lo que no llega, se avisa y se escribe.** Si falta la razón social, el
   nombre, el domicilio fiscal o el distrito, la app lo dice en amarillo
   ("SUNAT no muestra ... escríbelos con el cliente", "RENIEC no muestra ...")
   y deja el campo editable. Lo que sí llega queda bloqueado.
2. **Mismos colores en RUC y DNI.** Verde: de dónde salieron los datos ("Datos
   de SUNAT", "Datos de RENIEC"). Amarillo: lo que falta. Rojo: el RUC no está
   ACTIVO y HABIDO.
3. **Lo inválido se muestra y se pide completar** (Ernesto, 28/11/2026). El
   servidor manda los datos tal cual llegaron y la página los revisa. Si algo no
   es un dato válido, el aviso amarillo muestra lo que llegó, dice que no es
   válido y el campo queda para escribir. Vale para la razón social, el nombre,
   la dirección y el ubigeo. Casos conocidos: "-" (así muestra SUNAT lo que no
   publica), ".", espacios y combinaciones ("- . -"), y en la dirección textos
   de relleno como "LIMA" o "S/N". Puede haber otros: todo lo que no cumpla las
   reglas cae en el mismo aviso. Un ubigeo que no está en la lista PE Ubigeo se
   muestra y se pide elegir el distrito. Con DNI se aplican las mismas reglas a
   la dirección y al ubigeo, si apiperu.dev los manda (la localización también
   lee `ubigeo_sunat` en la consulta de DNI).
4. **Una dirección de menos de 8 caracteres no es una dirección.** Ver las
   reglas de la dirección en `plan.md` (sección 3).
5. **El RUC se valida antes de consultar.** La página y el servidor revisan el
   dígito verificador (módulo 11 de SUNAT). Un RUC mal escrito se avisa al
   momento ("el último dígito no corresponde") sin gastar una consulta.
6. **"No encontrado" no es "no respondió".** HTTP 400, 404 o `success: false`
   es que no lo encontró: aviso amarillo sin más. Falta de token, 401, 429, 5xx
   o error de conexión es que la API falló: el aviso agrega "(apiperu.dev no
   respondió)". En los dos casos la vendedora escribe los datos y la venta
   sigue.
7. **Estado y condición, una sola regla.** Pasa solo si llega exactamente
   ACTIVO y HABIDO; cualquier otro valor, aunque sea nuevo, falla. Con "Bloquear
   RUC" marcado en la campaña no deja guardar; desmarcado, solo avisa. Los dos
   datos se muestran tal como los manda SUNAT, como etiquetas verdes (correcto)
   o rojas (no), y al tocarlas un globo explica qué son (como en la PWA).
8. **El token va en el registro de la campaña** (ADR 0001). Se copió del User
   Event `PE_UE_Customer_Vendor.js`, que lo tiene en el código. Sin token, la
   consulta se trata como que la API falló.


## Consecuencias

- La vendedora siempre sabe de dónde salió cada dato y qué le falta preguntar.
- Con RUC 10 y DNI siempre tendrá que preguntar la dirección y el distrito.
- Si apiperu.dev cae, no se puede saber el estado del RUC y el cliente se puede
  crear igual, aunque la campaña bloquee RUC (pendiente de decisión de Ernesto).
- Si SUNAT cambia la forma de responder, lo raro cae en "vacío" o en "no
  encontrado", y la venta sigue.
