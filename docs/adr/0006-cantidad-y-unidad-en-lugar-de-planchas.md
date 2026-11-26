# 0006 - Cantidad y unidad en lugar de "Planchas"

Estado: aceptada (26/11/2026)


## Contexto

La plantilla PDF de San Jorge (`src/0 NOTAS/5 Plantilla PDF.jpeg`) tiene dos
columnas que no salen directo de NetSuite:

- **"Planchas"**: la cantidad. Los 8 artículos se venden por caja (su unidad
  de venta en NetSuite es CAJAS: una caja de 6 panetones, una de 8 bolsas de
  galletas). El documento funcional y el prototipo mostraban un panetón suelto
  a S/ 20.85, que es otro artículo y no está en la lista de lo que se vende.
- **"Presentación"** (CAJA 900G, BOLSA 900G): se revisaron los artículos en
  Producción y no tienen ningún campo con ese dato.


## Decisión

- **"Planchas" pasa a ser dos columnas: "Cantidad" y "Unidad".** La unidad
  sale de la unidad de venta del artículo en NetSuite. Hoy dirá CAJAS en los
  8; si un día se agrega un artículo que se vende por unidad o por bolsa, sale
  bien sin tocar el código (Ernesto, 26/11/2026).
- **La columna "Presentación" no se usa.**
- En la tablet es igual: debajo del nombre, la unidad ("por CAJA").


## Consecuencias

- El PDF queda: Ítem, Producto, Cantidad, Unidad, Precio unitario con IGV y
  Total.
- El + y el - de la tablet suman cajas, no panetones.
