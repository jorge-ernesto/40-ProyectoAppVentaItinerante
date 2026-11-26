# 001 - App de Venta Itinerante: tareas

El detalle de cada una está en `plan.md`.

Quién: **E** es Ernesto, **C** es Claude, **SJ** es San Jorge. Todo lo que
cambia algo en NetSuite lo hace Ernesto (despliegues incluidos). Claude solo
revisa (ver `CLAUDE.md`).


## Definición

- [x] **C** Leer el material de San Jorge de `src/0 NOTAS/` (26/11).
- [x] **C** Revisar en NetSuite los artículos, los precios, los clientes de
      ejemplo, la API de RUC y DNI y el formulario de estimación (26/11).
- [x] **E** Decidir: record de configuración por feria (ADR 0001), jsPDF (ADR
      0002), un solo precio (ADR 0003), apiperu.dev (ADR 0004), la nota (ADR
      0005) y cantidad con unidad (ADR 0006) (26/11).
- [x] **SJ** Responder: almacén ADM - La Victoria, lista Itinerante, categoría
      Institucional, vendedora Daniela Saenz, listado de estimaciones en la
      app, trabajar en Producción (26/11).
- [x] **C** Mockups del record de configuración, de la estimación y del
      cliente nuevo (26/11).
- [x] **C** Escribir `CLAUDE.md`, `README.md`, `CHANGELOG.md`, los ADR y esta
      spec (26/11).


## Preguntas abiertas

Las de San Jorge se llevan también en `claude/pendientes-venta-itinerante.md`
(claude.ai). Ninguna impide empezar: son valores de la ficha o de una
constante.

- [ ] **E** ¿Quedan fijos "Tipo de registro = Nuevo" y "Zona de venta = Casco
      Urbano" para todos los clientes nuevos?
- [ ] **E** El formulario de cliente tiene "SJ - Departamento de venta", "SJ -
      Provincia de venta" y "SJ - Distrito de venta". ¿Se dejan vacíos en el
      cliente nuevo? Llenarlos pide la tabla de equivalencias que se dejó
      fuera.
- [ ] **C** Abrir las pestañas Ventas, Finanzas y Documento electrónico del
      cliente y confirmar en cuál está cada campo del mockup.
- [ ] **SJ** ¿El departamento de la estimación es `Comercial : Institucional`
      (238)? Se propuso por la categoría del cliente.
- [ ] **SJ** ¿La categoría es 15 INSTITUCIONALES o 24 INSTITUCIONALES2? Se
      arranca con 15.
- [ ] **SJ** El nombre real de la feria y sus fechas de vigencia. Se arranca
      con "Feria SJ 2026".


## Antes de programar

- [ ] **C** / **E** Escribir el plan de código (`plan.md`, sección 5): archivos,
      carpetas y pantallas, siguiendo los proyectos de referencia.
- [ ] **E** Aprobar el plan de código.


## Por comprobar en Producción

- [ ] **E** Crear la primera estimación de prueba: en Producción la función
      está habilitada pero nunca se creó una. Ver que el formulario, la
      numeración y los scripts de la localización no fallen.
- [ ] **E** / **C** Ver cómo queda el representante de ventas: está en la
      pestaña "Equipo de ventas", no en la cabecera.
- [ ] **E** Convertir esa estimación en orden de venta con el botón estándar.
- [ ] **C** Comprobar que el token de apiperu.dev del User Event "PE UE
      Customer Vendor" responde desde un Suitelet.


## Desarrollo

Se detalla cuando esté aprobado el plan de código.

- [ ] Record de configuración `customrecord_sj_conf_feria` y la ficha de la
      primera feria.
- [ ] Paso 1: cliente (buscar, consultar apiperu.dev, crear).
- [ ] Paso 2: cotización (tarjetas de artículos con precio).
- [ ] Paso 3: crear la estimación.
- [ ] PDF con jsPDF y compartir por WhatsApp.
- [ ] Listado de estimaciones de la app.
- [ ] Prueba en la tablet real.
