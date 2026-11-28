# 0009 - El cliente inactivo se reactiva, no se crea otro

Estado: aceptada (28/11/2026)


## Contexto

La app busca el cliente por "PE Número de documento" entre los clientes
activos. Primero se decidió que un cliente inactivo contara como no registrado:
la app dejaba crear uno nuevo.

El 28/11/2026 se probó en Producción: se inactivó el cliente de prueba
C-07273549 y se volvió a buscar el DNI 07273549 en la app.

- La app creó el cliente nuevo (id 146397).
- NetSuite crea todo cliente con un código temporal, siempre el mismo:
  `C-1791863720003`. Al guardar, el User Event "PE UE Customer Vendor" lo cambia
  a `C-<documento>`.
- Ese código ya lo tenía el inactivo, así que el script no lo cambió y **no
  avisó**. El nuevo quedó con `C-1791863720003`.

Problemas:

- Dos clientes de la misma persona, uno con un código raro.
- Si pasa de nuevo, dos clientes podrían quedar con el mismo código temporal, o
  NetSuite podría dar error. No se probó.


## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Crear otro (lo de antes) | La venta sigue | Duplicado con código temporal |
| Bloquear: "pide a San Jorge que lo reactive" | Seguro | La venta se detiene en la feria |
| **Reactivar el inactivo, avisando a la vendedora** | Un solo cliente, con su código e historial; la venta sigue | Se reactiva aunque San Jorge lo haya desactivado a propósito |


## Decisión

Se reactiva (Ernesto, 28/11/2026), siempre que se avise a la vendedora.

- `buscarCliente`: si no hay uno activo, busca uno inactivo y lo devuelve como
  cliente existente con `inactivo: true`. Si hay varios, usa el que tiene el
  código `C-<documento>` (no el duplicado con código temporal).
- La página lo muestra como existente, con la etiqueta amarilla "Cliente
  inactivo en NetSuite" y el aviso "Este cliente está inactivo en NetSuite. Al
  continuar, se reactiva." La ventana de confirmación sale siempre, con
  "Cliente en NetSuite: Inactivo → Activo (se reactiva)".
- `actualizarCliente` desmarca Inactivo solo si la página manda
  `reactivar: true`. También cambia el celular o el correo si cambiaron. No toca
  nada más (categoría, precios, vendedor, dirección), igual que con cualquier
  cliente existente.
- `crearCliente` no crea un cliente si hay uno inactivo con ese documento.
- El cambio queda en las Notas del sistema: "Inactivo T → F, Script
  (Suitelet)", con el usuario.


## Consecuencias

- Probado el 28/11/2026: C-07273549 quedó activo y con el celular nuevo, y el
  duplicado C-1791863720003 no se tocó.
- San Jorge puede ver en las Notas del sistema qué clientes reactivó la app.
- Si San Jorge desactivó un cliente a propósito (por ejemplo, por deuda), la app
  lo reactiva igual. Conviene que lo sepan.
