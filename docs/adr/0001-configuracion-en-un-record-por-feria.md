# 0001 - La configuración va en un record por feria, sin pantalla propia

Estado: aceptada (26/11/2026)


## Contexto

El prototipo de San Jorge trae una pantalla "Configuración de la feria", solo
para el administrador de ventas o TI, con el almacén, el vendedor, la lista de
precios, la categoría del cliente, los artículos y los usuarios de tablet.

Hacer esa pantalla dentro del Suitelet es lo más caro del prototipo: un
formulario, guardar, validar y controlar permisos. El presupuesto es bajo.

Las campañas son de todos los años, y puede haber más de una feria o almacén.


## Opciones que se vieron

| | Cómo | En contra |
|---|---|---|
| A | Pantalla propia en el Suitelet, como el prototipo | 1 a 2 días más de trabajo y más lugares donde fallar |
| B | Todo fijo en el código o en parámetros del script | Cambiar el almacén o un artículo obliga a tocar el código o el despliegue |
| C | Un record con solo 2 campos y el resto fijo | Demasiado rígido: lo que cambia cada año quedaría en el código |
| D | **Un record de configuración por feria**, editado con el formulario estándar de NetSuite | El administrador lo edita en NetSuite, no en la app |


## Decisión

**D.** Un record personalizado, `customrecord_sj_conf_feria` ("SJ Feria
Itinerante"), con los mismos datos de la pantalla del prototipo. Es el mismo
patrón de "Configuración App Pedidos por Vendedor" (`customrecord_sj_conf_app_ped_vend`).

- **Va en el record lo que San Jorge puede querer cambiar** sin llamar a
  nadie: almacén, departamento, lista de precios, días de vigencia,
  vendedor asignado, categoría y subcategoría del cliente, cuenta por
  cobrar, artículos y usuarios.
- **Va fijo en el código lo que nunca cambia:** subsidiaria, moneda, país,
  impuesto y el resto (ver `plan.md`).
- **Los artículos son un campo de selección múltiple**, no un record hijo: el
  precio sale de la lista de precios y el nombre, del artículo.
- **El token de apiperu.dev va en el record**, en el campo "Token de
  apiperu.dev" (decisión de Ernesto, 27/11/2026). No se escribe en el código
  ni en ningún documento.

La app elige la ficha por el usuario que entra: busca las fichas activas y
vigentes donde aparece. Si no está en ninguna, avisa; si está en una, entra;
si está en varias, pregunta "¿En qué feria estás hoy?".


## Consecuencias

- No se programa ninguna pantalla de configuración.
- Una feria nueva, otro año u otro almacén es crear otra ficha. No se toca el
  código.
- El "orden", el "nombre en la tablet" y el "visible" de cada artículo del
  prototipo no existen: se muestra el nombre de NetSuite y, para ocultar un
  artículo, se quita de la lista.
- Quien configura necesita acceso a ese record en NetSuite.
