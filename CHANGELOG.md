# Changelog

Formato según [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

Este proyecto no lleva número de versión. Las entradas van por fecha, la más
reciente arriba.

**Desde el 29/11/2026 están desplegados y probados en Producción los pasos 1 a
7** (cliente, estimación, PDF, listado, botón atrás y recorrido final). Falta la
prueba con el rol de la vendedora.


## 2026-11-29

### Corregido

- Con el PDF del listado o la vista rápida abiertos, "atrás" solo cierra la ventana.
- El menú ☰ del celular se cierra solo al elegir una opción.
- El total del carrito no cuadraba con NetSuite por un céntimo (COT-10: S/ 6,059.99
  en el carrito, S/ 6,060.00 en NetSuite). Ahora el IGV de cada línea se calcula
  sobre cantidad × tarifa sin redondear, como NetSuite. Verificado con las 9
  estimaciones de prueba. 1 panetón de S/ 120.00 ya no sale S/ 119.99.

### Cambiado

- Mockups al día con todo lo definido (29/11):
  - `mockup-app-venta-itinerante.html` ahora es la página real de la app con NetSuite
    simulado (datos de ejemplo, sin conectarse). Mantiene la barra MOCKUP, "Ver como la
    vendedora", los ejemplos, "Qué se guarda" y "Simular escenarios", que suma: quién usa
    la app (representante o no), vendedor de respaldo, cliente inactivo y sin conexión.
  - Record: "Vendedor de respaldo", los 4 usuarios, formulario e ID externo en lo fijo.
  - Estimación: número COT-, formulario 236, campo de la campaña, equipo de ventas
    (ADR 0010) e ID externo `APP-VIT-…` (ADR 0011).
  - Cliente: el representante de ventas según ADR 0010.
  - `mockup-tarjeta-producto.html` pasa a llamarse `mockup-carrito.html` (muestra el
    paso 2 completo); la lupa en SVG azul, como en la app.
- README, `spec.md`, `plan.md`, `tasks.md`, `CLAUDE.md` (estado) y los ADR 0001, 0007,
  0010 y 0011 revisados con lo acordado. En el mockup del cliente, el PE Código
  recaudador y la exención del PST ya figuran como comprobados.
- El buscador del listado también busca por número de cotización.
- ADR 0010: el vendedor de la estimación y del cliente nuevo es quien usa la app,
  si es representante de ventas; si no, el "Vendedor de respaldo" de la campaña.
  El campo "Vendedor asignado" (`custrecord_sj_cvi_vendedor`) pasa a "Vendedor de
  respaldo" (`custrecord_sj_cvi_vendedor_respaldo`), no obligatorio. El antiguo
  se elimina en NetSuite.
- ADR 0011: el `externalid` de la estimación es `APP-VIT-<usuario>-<8 caracteres al azar>`,
  como en la PWA. "Reintentar" no duplica la cotización (probado con COT-8).


## 2026-11-28

### Agregado

- Paso 3, desplegado y probado en Producción: `crearCliente` y
  `actualizarCliente`. Clientes de prueba: RUC 20, DNI y RUC 10 nuevos, y cambio
  de celular de uno existente. Cada uno se comparó con los más recientes de su
  tipo: solo cambia lo que viene de la campaña (`plan.md`, sección 3).
- ADR 0009: el cliente inactivo se reactiva, avisando a la vendedora, en lugar
  de crear otro. La prueba mostró que el nuevo quedaba duplicado y con el código
  temporal `C-1791863720003`.
- La lista de distritos solo usa las filas de PE Ubigeo con código de 6 dígitos:
  5 filas no eran distritos (direcciones y "CHINA"). El servidor también rechaza
  las demás al guardar.

- Paso 1 del desarrollo, desplegado en Producción: el record de la campaña, el
  Suitelet con `getCampanas`, `getInicio` y `getCotizaciones`, la página
  (`template/venta-itinerante.html`, del mockup aprobado), las librerías y el
  logo. Ernesto creó el registro "Feria SJ 2026".
- Subfichas en el registro de la campaña: "App", "Estimación", "Cliente" y
  "Estimación y cliente", según dónde usa la app cada campo.

### Cambiado

- Etiquetas del registro: "Categoría" y "Subcategoría" en lugar de "... del
  cliente nuevo"; la subficha "Cliente" y la ayuda ya dicen que solo aplican
  al cliente nuevo.
- `manifest.xml` declara como dependencias los roles "SJ - Vendedor" y "SJ -
  Director de Ventas". No se corre `adddependencies` porque los borra.
- `deploy.xml` sube solo `FileCabinet/SuiteScripts`.
- ADR 0008: qué hace la app con lo que devuelve apiperu.dev (datos que faltan,
  "-", RUC mal escrito, estado y condición).
- Paso 2 (buscar cliente) desplegado y probado en Producción con 6 casos: cliente
  existente, RUC 20, RUC 10, DNI, RUC de baja y RUC que no existe.
- Validaciones: dígito verificador del RUC; dirección de 8 caracteres o más;
  datos inválidos de SUNAT o RENIEC, teléfono y correo genéricos o inválidos del
  cliente existente: el aviso muestra lo que llegó y pide completarlo.
- Etiquetas de estado y condición del RUC, en verde o rojo y con globo de ayuda.
- Con DNI, la pantalla del cliente nuevo tiene "Nombres" y "Apellidos" por separado.
- El RUC 10 se creará como Empresa, no como Persona (ajuste al ADR 0007).
- `buscarCliente` devuelve `api` (campos de apiperu.dev con su nombre original),
  `distrito` (de NetSuite) y `respuesta` (el JSON entero), para depurar fácil.

- "Feria" pasa a llamarse "campaña" en todo el proyecto, porque es más
  general. El record es `customrecord_sj_camp_venta_itin` ("SJ Campaña Venta
  Itinerante") y sus campos `custrecord_sj_cvi_*`. Cada registro puede
  llamarse como San Jorge quiera; el primero, "Feria SJ 2026".
- El ADR 0001 se renombró a `0001-configuracion-en-un-record-por-campana.md`.


## 2026-11-27

Reunión con San Jorge y revisión de la dirección y la subcategoría en
Producción.

### Cambiado

- Datos de la reunión: departamento de la estimación `Comercial : Moderno`
  (235), vigencia de la cotización 15 días, categoría 15 INSTITUCIONALES.
- El token de apiperu.dev va en la ficha de la feria, ya no en un parámetro
  del script (ADR 0001 y 0004).
- La dirección del cliente lleva ubigeo en sus campos propios; con DNI la
  vendedora elige el distrito (ADR 0007, `plan.md` sección 3).
- Marcas de los mockups: RECORD DE CONFIGURACIÓN, FIJO EN EL CÓDIGO, TABLET y
  NETSUITE. En la ficha, "Usuarios" en lugar de "Usuarios de tablet".
- Los tres mockups de `docs/diseno/` se regeneraron con todo lo anterior.

### Agregado

- Cliente existente: la app actualiza Teléfono y Correo electrónico si la
  vendedora los cambia; el dato anterior queda en las Notas del sistema
  (`plan.md`, sección 3).
- La app muestra la imagen de cada artículo, del campo "Item Display Image"
  (`storedisplayimage`); sin imagen, un recuadro "Sin imagen".
- Mockup de la app revisado en tablet horizontal y vertical, laptop y
  celular: los 8 productos se ven sin bajar en la tablet.
- El cliente nuevo lleva Comentarios = "Creado desde App Venta Itinerante",
  fijo en el código, para reconocer los clientes creados por la app.
- Mockup de la app en Bootstrap: `docs/diseno/mockup-app-venta-itinerante.html`.
- Campo "Subcategoría del cliente nuevo" en la ficha de la feria.
- En NetSuite (Producción): subcategoría ITINERANTE (id 42) en "SJ -
  Subcategoria", ligada a la categoría 15. La guardó Ernesto.


## 2026-11-26

Primer día: se leyó el material de San Jorge, se revisó NetSuite (solo
lectura) y se definió con Ernesto qué se hace.

### Agregado

- Documentación del proyecto, siguiendo la del `39-ProyectoTMS`: `CLAUDE.md`,
  `README.md`, este `CHANGELOG.md`, la spec 001 (`spec.md`, `plan.md`,
  `tasks.md`) y los ADR 0001 a 0006.
- Mockups en `docs/diseno/`: `mockup-record-configuracion.html` (la ficha de
  la feria) y `mockup-estimacion.html` (de dónde sale cada campo de la
  estimación).
- Mockup `mockup-cliente.html`: de dónde sale cada campo del cliente nuevo,
  hecho sobre el formulario de cliente de Producción.

### Decidido

- Se desarrolla y se despliega en **Producción**.
- La configuración va en un record por feria, editado con el formulario
  estándar de NetSuite, en lugar de la pantalla de configuración del prototipo
  (ADR 0001).
- El PDF se genera con jsPDF en la tablet, adaptando el de la PWA (ADR 0002).
- Un solo precio por artículo, el de la lista 14 Itinerante de Producción. La
  imagen de artículos solo dice qué se vende (ADR 0003).
- Para RUC y DNI se reutiliza apiperu.dev, la API que ya usa NetSuite al crear
  clientes (ADR 0004).
- Las estimaciones de la app llevan la nota "Creado desde App Venta
  Itinerante" (ADR 0005). La app tendrá un listado de ellas.
- En el PDF y en la tablet, "Cantidad" y "Unidad" en lugar de "Planchas"; sin
  la columna "Presentación" (ADR 0006).
- Valores de la primera feria: almacén `LIMA : ADM - LAVICTORIA` (322),
  vendedora Daniela Saenz (E-1619), nombre provisional "Feria SJ 2026".

### Cambiado

- Cliente nuevo con lo mínimo indispensable (ADR 0007): fijos en el código
  quedan solo 5 campos; estado, moneda, términos y tipo de registro los pone
  NetSuite. "Términos" y "Zona de venta" salen de la ficha de la feria. El
  celular va en "Teléfono" con `+51`. `plan.md` (sección 3) y
  los mockups del cliente y del record de configuración, rehechos.

### Comprobado en NetSuite (solo lectura)

- Los 8 artículos de la imagen existen y están activos; su código lleva un 0
  adelante (`0105016`) y su unidad de venta es la caja.
- En Producción la lista Itinerante tiene un solo precio por artículo y no hay
  tramos por cantidad configurados.
- El campo Departamento es obligatorio en la estimación.
- La función de estimaciones está habilitada en Producción, con 0
  estimaciones creadas.
- Los artículos no tienen un campo "Presentación".
- Formulario de cliente nuevo ("PE Cliente"), abierto sin guardar, y los 749
  clientes creados desde el 01/10/2026: qué es obligatorio, qué viene por
  defecto y qué se llena solo (ADR 0007).
