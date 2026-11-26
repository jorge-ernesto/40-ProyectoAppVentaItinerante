# Changelog

Formato según [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

Este proyecto no lleva número de versión. Las entradas van por fecha, la más
reciente arriba.

**Hasta hoy no hay nada desplegado en NetSuite:** el proyecto está en
definición.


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

### Comprobado en NetSuite (solo lectura)

- Los 8 artículos de la imagen existen y están activos; su código lleva un 0
  adelante (`0105016`) y su unidad de venta es la caja.
- En Producción la lista Itinerante tiene un solo precio por artículo y no hay
  tramos por cantidad configurados.
- El campo Departamento es obligatorio en la estimación.
- La función de estimaciones está habilitada en Producción, con 0
  estimaciones creadas.
- Los artículos no tienen un campo "Presentación".
