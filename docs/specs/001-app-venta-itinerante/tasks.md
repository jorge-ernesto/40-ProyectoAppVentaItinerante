# 001 - App de Venta Itinerante: tareas

El detalle de cada una está en `plan.md`.

Quién: **E** es Ernesto, **C** es Claude, **SJ** es San Jorge. Todo lo que
cambia algo en NetSuite lo hace Ernesto (despliegues incluidos). Claude solo
revisa (ver `CLAUDE.md`).


## Definición

- [x] **C** Leer el material de San Jorge de `src/0 NOTAS/` (26/11).
- [x] **C** Revisar en NetSuite los artículos, los precios, los clientes de
      ejemplo, la API de RUC y DNI y el formulario de estimación (26/11).
- [x] **E** Decidir: record de configuración por campaña (ADR 0001), jsPDF (ADR
      0002), un solo precio (ADR 0003), apiperu.dev (ADR 0004), la nota (ADR
      0005) y cantidad con unidad (ADR 0006) (26/11).
- [x] **SJ** Responder: almacén ADM - La Victoria, lista Itinerante, categoría
      Institucional, vendedora Daniela Saenz, listado de estimaciones en la
      app, trabajar en Producción (26/11).
- [x] **C** Mockups del record de configuración, de la estimación y del
      cliente nuevo (26/11).
- [x] **C** Comprobar en el formulario de cliente nuevo de Producción y en
      los 749 clientes recientes qué campos hay que llenar (26/11; ADR 0007).
- [x] **C** Escribir `CLAUDE.md`, `README.md`, `CHANGELOG.md`, los ADR y esta
      spec (26/11).


## Preguntas abiertas

Las de San Jorge se llevan también en `claude/pendientes-venta-itinerante.md`
(claude.ai). Ninguna impide empezar: son valores del registro o de una
constante.

- [ ] **C** Abrir las pestañas Ventas, Finanzas y Documento electrónico del
      cliente y confirmar en cuál está cada campo del mockup.
- [x] **SJ** Departamento de la estimación: `Comercial : Moderno` (235).
      Reunión del 27/11/2026.
- [x] **SJ** Categoría: 15 INSTITUCIONALES. Subcategoría: ITINERANTE (id 42),
      creada el 27/11/2026.
- [x] **SJ** Vigencia de la cotización: 15 días.
- [x] **C** Dirección del cliente: lleva ubigeo en campos propios
      (`plan.md`, sección 3).
- [ ] **SJ** El nombre real de la campaña y sus fechas de vigencia. Se arranca
      con "Feria SJ 2026". Las fechas van en "Vigencia desde" y "Vigencia hasta"
      del record de configuración (hoy vacías: vigente siempre); con "Vigencia
      hasta" la campaña se cierra sola. No se toca código.


## Antes de programar

- [x] **C** / **E** Escribir el plan de código (`plan.md`, sección 5): archivos,
      carpetas y pantallas, siguiendo los proyectos de referencia (27/11).
- [x] **E** Aprobar el plan de código (27/11).


## Por comprobar en Producción

- [x] **E** Crear la primera estimación de prueba (29/11: N.° 2; después se
      configuró el prefijo COT- y la última fue COT-10): en Producción la función
      está habilitada pero nunca se creó una. Ver que el formulario, la
      numeración y los scripts de la localización no fallen.
- [x] **E** / **C** Ver cómo queda el representante de ventas: está en la
      pestaña "Equipo de ventas", no en la cabecera (29/11: quien usa la app si
      es representante de ventas; si no, el vendedor de respaldo, ADR 0010).
- [x] **E** Convertir esa estimación en orden de venta (29/11: no se prueba; la
      conversión no es parte de la app).
- [x] **E** / **C** Al crear el primer cliente de prueba, ver que los valores
      por defecto del formulario (estado, moneda, términos, tipo de registro)
      también se ponen cuando el cliente se crea por código, que el ID queda
      `C-<documento>` y que aparece el PE Código recaudador (28/11: OK).
- [x] **C** Exención del PST (29/11: no aplica: es un impuesto de Canadá; NetSuite
      lo pone solo y la app no lo toca).
- [x] **E** / **C** Al cambiar el teléfono de un cliente existente desde la
      app, ver que el cambio quede en las Notas del sistema del cliente
      (28/11: OK).
- [x] **E** / **C** Cliente inactivo con el mismo documento (28/11: se creaba un
      duplicado con código temporal; ahora se reactiva, ADR 0009).
- [ ] **SJ** Subir la imagen de los 8 artículos en "Item Display Image"
      (pestaña Web Store): ya la tiene 0105099 PANETON CASITA POESSIA (29/11);
      faltan los otros 7.
- [x] **C** Comprobar que el token de apiperu.dev del User Event "PE UE
      Customer Vendor" responde desde un Suitelet y que devuelve el ubigeo
      con el RUC.
- [x] **E** / **C** Al crear el primer cliente, ver si al poner "PE Ubigeo"
      NetSuite llena solo PE Cod Ubigeo, PE Departamento, Provincia y PE
      Distrito (28/11: el código los manda todos y quedan bien).
- [ ] **SJ** Departamento de la línea: la app no lo toca y NetSuite pone el
      del artículo ("Negocio"); la cabecera lleva Comercial : Moderno. San
      Jorge lo revisa en sus pruebas e indica si así está bien (Ernesto, 29/11).


## Desarrollo

El detalle y lo que se prueba en cada paso está en `plan.md`, sección 5.5.
Claude escribe el código; Ernesto despliega, prueba y hace los commits.

- [x] **E** Aprobar el plan de código (27/11).
- [x] **C** Rol de la vendedora: tiene "SJ - Vendedor" y "SJ - Director de
      Ventas"; la audiencia del despliegue son los dos (27/11).

Sábado 28/11:

- [x] 1. Record, objeto del script, `getCampanas`, `getInicio` y la página con
      el paso 2: código listo (28/11).
- [x] 1b. **E** despliega (con los roles en el manifest y `deploy.xml` solo
      con SuiteScripts) y crea el registro "Feria SJ 2026" (28/11).
- [x] 1c. Subfichas del registro: App, Estimación, Cliente, Estimación y
      cliente; etiquetas "Categoría" y "Subcategoría" (28/11).
- [x] 1d. Probar que la página carga la campaña, los artículos con precio y
      unidad, la imagen y las cotizaciones de hoy (28/11: OK; ningún artículo
      tiene imagen aún; la carga tardó de 3 a 7 s).
- [x] 2. `buscarCliente` y `getUbigeos`, con el paso 1 en pantalla (28/11: probado
      en Producción con 6 casos; ver ADR 0008 y `plan.md`, sección 3).
- [x] 3. `crearCliente` y `actualizarCliente` (28/11: probado en Producción con
      RUC 20, DNI y RUC 10 nuevos, cambio de celular y cliente inactivo; ver
      `plan.md`, sección 3, y ADR 0009). Además: la lista de distritos solo usa
      códigos de 6 dígitos.
- [x] 3b. **E** Eliminar los 4 clientes de prueba: C-20100047218 (146393),
      C-07273549 (146395), C-10295699090 (146396) y el duplicado
      C-1791863720003 (146397) (28/11: eliminados).

Domingo 29/11:

- [x] 4. `crearEstimacion`, con el campo nuevo "SJ Campaña Venta Itinerante"
      (`custbody_sj_camp_venta_itin`, ADR 0005) (29/11: estimación de prueba
      N.° 2 correcta: campo, formulario 236, equipo de ventas, almacén,
      departamento, caduca, precios e IGV. La conversión a orden de venta no
      se prueba: no es parte de la app).
- [x] 4b. **E** Eliminar las estimaciones de prueba: 2, 3, 4 y COT-5 a COT-10
      (29/11: eliminadas, motivo "Otro", nota "PRUEBA"; la campaña quedó sin
      estimaciones). También se eliminó el cliente de prueba C-20100047218 (BCP),
      creado al probar el vendedor de respaldo. LGMG MAQUINARIAS se queda: es un
      cliente real (lo creó E-1409 a mano el 28/11); NetSuite le puso "Fecha de
      inicio" 29/11/2026 con la primera estimación y se deja así.
- [x] 5. PDF, "Abrir chat" y "Compartir PDF" (29/11: plantilla de San Jorge
      aprobada, `plan.md` sección 3b; código listo. Se prueba en la laptop y en el
      celular: no hay tablet. Probado en la laptop: Ver, Descargar, Compartir
      (descarga) y Abrir chat funcionan. Falta probar Compartir en un celular).
- [x] 6. `getCotizaciones`, `getCotizacion` y el listado (29/11: probado en
      Producción; filtra por campaña y nota, ADR 0005. "Ver PDF" en cada fila y
      en "Hoy" abre la cotización con Ver, Descargar y Compartir PDF. El buscador
      busca por número, cliente o documento).
- [x] 7. Botón atrás, errores, recorrido final y limpieza de las pruebas (29/11:
      ver `plan.md`, sección 5.4. Además salieron y se resolvieron:
      - el vendedor es quien usa la app, con vendedor de respaldo (ADR 0010);
      - "Reintentar" no duplica: `externalid` `APP-VIT-<usuario>-<8>` (ADR 0011);
      - el total del carrito se calcula como NetSuite (resuelve el S/ 119.99);
      - "atrás" con el PDF o la vista rápida abiertos solo los cierra, y el menú
        ☰ del celular se cierra solo.
      La apariencia en tablet horizontal se deja como está.)

Pendiente:

- [ ] **E** Probar con el rol de Daniela (SJ - Vendedor): que entre, que no vea
      el aviso amarillo y que la cotización salga a su nombre
      (`APP-VIT-80973-…`). El lunes.
- [ ] **E** Probar "Compartir PDF" en el celular (opcional).
