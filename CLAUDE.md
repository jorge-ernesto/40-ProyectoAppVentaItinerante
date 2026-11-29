# Reglas de este proyecto

App de Venta Itinerante de San Jorge: un Suitelet de NetSuite para tablet. Lo
que hace y cómo está organizado está en el `README.md`. Lo que sigue son las
reglas de trabajo.


## Antes de empezar

El contexto está repartido en dos lugares: el proyecto de claude.ai
"Proyecto: Venta Itinerante San Jorge" (las preguntas abiertas para San Jorge,
en `claude/pendientes-venta-itinerante.md`) y este repositorio (el desarrollo).
**No se diseña ni se propone nada sin haber leído lo que ya está decidido.**

Leer, en este orden:

1. Este archivo y el `README.md`.
2. `claude/pendientes-venta-itinerante.md` (claude.ai): qué falta que San Jorge
   responda.
3. **La spec** de `docs/specs/001-app-venta-itinerante/`: `spec.md` (qué y por
   qué), `plan.md` (cómo) y `tasks.md` (las tareas y su estado).
4. **Todos los ADR** de `docs/adr/`: cada uno guarda una decisión de fondo y lo
   que se descartó. Así no se vuelve a proponer algo que ya se evaluó.
5. **Los mockups** de `docs/diseno/`.
6. **El material de San Jorge**, en `src/0 NOTAS/`: el documento funcional, el
   prototipo, la imagen de artículos y la plantilla PDF.

Lo que ya está definido no se vuelve a preguntar: se busca.

**El material de San Jorge no manda sobre lo conversado.** El documento
funcional y el prototipo son el punto de partida, pero varias cosas se
cambiaron después con Ernesto (ver los ADR). Vale lo último definido con
Ernesto. Si no está claro, se le pregunta.

Lo que se decide en una conversación se anota en su documento ese mismo día.

**El proyecto está en Producción (29/11/2026); falta probar con el rol de la
vendedora.** Todo lo escrito en `docs/` puede cambiar: cuando algo se redefine,
el documento se reescribe o se quita, no se le agrega un parche encima. Un ADR que deja de valer se marca como
reemplazado o se elimina.


## La regla principal: lo más fácil

El presupuesto es bajo y hay poco tiempo. **Se hace lo más fácil posible, en
el menor tiempo posible, con la funcionalidad más básica, procurando que no
haya bugs.**

- Ante dos caminos, se elige el más simple y se dice por qué.
- Sin irse a los extremos: lo que San Jorge puede querer cambiar va en el
  record de configuración; lo que nunca cambia va fijo en el código.
- No hacer cosas innecesarias. Si no se pidió, no se hace.


## Proyectos de referencia

Se sigue su forma de hacer las cosas: estructura de carpetas, librerías,
estilo del código y de la interfaz.

| Proyecto | Para qué sirve de referencia |
|---|---|
| `38-ProyectoAppPedidos` → `Interfaces Suitelet/App Pedidos API` | Lógica: crear la orden de venta (la estimación es parecida) y las consultas de precios (`lib/SJ.Library.Search.js`, `consultarListaPrecios`) |
| `38-ProyectoAppPedidos` → `Interfaces Suitelet/App Pedidos Recorrido` | Suitelet que sirve un HTML con Bootstrap: carpetas `lib/` y `template/` |
| PWA de App Pedidos (`D:\PORTABLES\laragon\www\6 JavaScript\6 pwa\1-pwa-sanjorge\pwa-sanjorge`) | La interfaz de ventas con Bootstrap, el listado de pedidos y el PDF con jsPDF (`js/datos/pedido-pdf.js`) |
| `39-ProyectoTMS` | Cómo se documenta: este `CLAUDE.md`, `README.md`, `CHANGELOG.md`, `docs/` |

Otros, solo si hace falta un patrón concreto: `22-ProyectoCampanaMarketing`,
`25-ProyectoBalanceScorecard`, `31-ProyectoChatbot-WhatsApp-API-Tracking`,
`34-Proyecto-Tracking-Pedidos-API`, `36-Proyecto-Mantenimiento-API`.

Si necesitas saber cómo está hecho algo, pide el archivo de referencia en
lugar de suponerlo.


## NetSuite solo se lee

**Este proyecto se desarrolla y se despliega en Producción** (cuenta
`6460294`). Por eso mismo:

**Claude no modifica nada en NetSuite.** Solo revisa: abre registros en modo
ver, consulta con SuiteQL.

Todo cambio lo hace Ernesto: desplegar, crear un record, cambiar un precio,
guardar una transacción.

Al abrir un registro, usa el enlace sin `&e=T`. Los formularios de transacción
nueva no tienen modo ver: si hay que mirar uno, se sale con Cancelar, sin
guardar.

**Claude no ingresa contraseñas ni credenciales.** Cuando haga falta iniciar
sesión, deja la pantalla lista y Ernesto las escribe.

**El token de apiperu.dev no se copia a ningún archivo**: ni al código, ni al
README, ni a una spec, ni a un comentario. Va en un parámetro del script.


## Antes de escribir código

**Primero el plan, y confirmado.** No empieces a crear ni a editar archivos
porque el pedido parezca claro. Explica qué vas a tocar, pregunta lo que no
sepas -una pregunta a la vez- y espera el visto bueno.

Si una decisión tiene varias salidas razonables, exponlas y deja elegir.

**Los commits los hace Ernesto.** Claude no hace commits.


## Cómo se escribe aquí

- SuiteScript 2.1.
- HTML y JavaScript vanilla en la interfaz, con Bootstrap. Las librerías van
  copiadas en el proyecto, nunca desde un CDN.
- **La menor cantidad de código posible**, y lo más fácil de entender posible.
- Lo nuestro lleva el prefijo `sj`: `customrecord_sj_*`, `custrecord_sj_*`,
  `customscript_sj_*`.
- Toda regla se valida también en el servidor: la tablet no decide precios ni
  impuestos.
- No dejes archivos innecesarios en el proyecto.


## Formato

- **CRLF** en los archivos del proyecto.
- **4 espacios** de indentación.
- Sin tildes en comentarios ni en textos de la interfaz (como en la PWA).
- Los XML de `src/Objects` se quedan como los entrega NetSuite.
- **Las carpetas nuevas van sin tildes.**


## Comentarios

- **Solo cuando hacen falta.**
- **Explican lo que el código hace AHORA.** Nunca lo que había antes ni por qué
  se cambió. Para eso están el `CHANGELOG.md` y los ADR.
- **Comprobados, no afirmados.** Un número que no se midió no se escribe.
- **Los ejemplos tienen que ser reales**, con artículos, clientes o
  estimaciones que existan.


## `src/0 NOTAS/1 Notas.txt`

Es el archivo de Ernesto. **Solo se agrega algo cuando Ernesto lo pide.** Si no
lo pide, todo va a la documentación del desarrollo, en `docs/`.


## Explicar

Ernesto quiere entender lo que se hace. Las respuestas van **cortas y fáciles
de leer**, en palabras simples y con sus datos reales -sus artículos, sus
precios, sus records-, no con ejemplos genéricos. Un punto a la vez.

Las preguntas para San Jorge se escriben así: un título corto en forma de
pregunta y debajo una o dos líneas de contexto.

En los mockups se usan **solo cuatro marcas**: RECORD DE CONFIGURACIÓN (el
record de la campaña), FIJO EN EL CÓDIGO, TABLET (lo elige la vendedora en la
tablet) y NETSUITE (lo pone NetSuite solo). No se agregan más. En el mockup
del record cada campo dice dónde se usa: ESTIMACIÓN, CLIENTE, AMBOS o APP. Dentro de TABLET se
aclara entre paréntesis "(API)" si lo trae apiperu.dev y "(regla)" si el
código lo decide según el documento. **NETSUITE solo se pone a lo que se
comprobó en el navegador que se llena solo.**

Nombres que se usan: **"plantilla PDF"** es el diseño de cotización que mandó
San Jorge; **"registro de la campaña"** es el record de configuración.

Los campos se nombran **como se ven en la pantalla de NetSuite** (por ejemplo
"Provincia", no "Ciudad"); el id interno (`city`) va al lado, solo para el
código.


## Al terminar un cambio

1. Anotar el cambio en el `CHANGELOG.md`.
2. Marcar la tarea en el `tasks.md` de la spec.
3. Si la decisión fue de fondo, agregar un ADR en `docs/adr/`.
4. Si se cerró o apareció una pregunta para San Jorge, actualizar
   `claude/pendientes-venta-itinerante.md` en claude.ai.
5. Solo si Ernesto lo pide, anotarlo en `1 Notas.txt`.


## Specs

Una carpeta por funcionalidad en `docs/specs/`, con `spec.md` (qué y por qué),
`plan.md` (cómo) y `tasks.md` (las tareas y su estado).

**No se escriben specs de lo que todavía no está definido.**
