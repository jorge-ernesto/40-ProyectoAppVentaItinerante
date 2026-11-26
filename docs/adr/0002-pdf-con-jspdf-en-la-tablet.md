# 0002 - El PDF se genera con jsPDF en la tablet

Estado: aceptada (26/11/2026)


## Contexto

La cotización se le envía al cliente en PDF, por WhatsApp, desde la tablet.

El documento funcional pide una plantilla PDF avanzada de NetSuite. La PWA de
App Pedidos ya genera su PDF en el navegador con jsPDF
(`js/datos/pedido-pdf.js`).


## Opciones que se vieron

| | jsPDF en la tablet | Plantilla avanzada de NetSuite |
|---|---|---|
| Trabajo | Se adapta el de la PWA | Hay que crearla (FreeMarker) y generarla en el servidor |
| Compartir por WhatsApp | Directo: el archivo ya está en la tablet | Hay que descargarlo primero |
| Queda adjunto a la estimación | No | Sí |


## Decisión

**jsPDF en la tablet**, adaptando `pedido-pdf.js` de la PWA. Es lo más fácil.

El contenido sigue la plantilla PDF de San Jorge (`src/0 NOTAS/5 Plantilla
PDF.jpeg`) con los cambios del ADR 0006.

Del PDF de la PWA se toman estas ideas: una fila por producto, el precio
unitario con IGV, el total igual al de NetSuite y solo la fecha, sin hora.


## Consecuencias

- El PDF **no queda adjunto** a la estimación. No hace falta: la estimación
  tiene todos los datos y el PDF se puede volver a generar desde el listado.
- No se crea ninguna plantilla en NetSuite.
- La librería jsPDF va copiada en el proyecto, no desde un CDN.
- El envío por correo desde NetSuite queda fuera.
