# 0003 - Un solo precio, el de la lista Itinerante

Estado: aceptada (26/11/2026)


## Contexto

La imagen de artículos que mandó San Jorge
(`src/0 NOTAS/4 Articulos que se venderan en el app venta itinerante.jpeg`)
trae tres precios por artículo, según la cantidad: "0 - 50", "50 - 200" y
"200 a más".

Lo que hay en NetSuite, en **Producción** (revisado el 26/11/2026, precios sin
IGV de la lista 14 Itinerante):

| Código | Artículo | Itinerante | Con IGV | En la imagen es |
|---|---|---|---|---|
| 0105016 | Panetón en caja x 6 | 96.61016949 | 114.00 | "200 a más" |
| 0105008 | Panetón en bolsa x 6 | 81.3559322 | 96.00 | "200 a más" |
| 0105080 | Panetón Casita x 6 | 101.6949153 | 120.00 | "200 a más" |
| 0105099 | Casita Poessia x 6 | 101.6949153 | 120.00 | "200 a más" |
| 0105111 | Gran Panetón 3 cj | 86.44067797 | 102.00 | "200 a más" |
| 0101367 | Galleta 25 pq | 12.20338983 | 14.40 | 14.37 |
| 0101361 | Galleta 8 bls | 13.81355932 | 16.30 | 16.25 |
| 0101366 | Galleta 12 dp | 32.03389831 | 37.80 | 37.78 |

- Cada artículo tiene **un solo precio** en la lista Itinerante.
- En Producción no hay tramos por cantidad: ningún artículo tiene columnas de
  cantidad llenas ni un "Quantity Pricing Schedule".
- Los precios "0 - 50" y "50 - 200" de la imagen no están en esa lista.


## Opciones que se vieron

| | Cómo | En contra |
|---|---|---|
| a | Columnas de cantidad de la lista de precios (estándar de NetSuite) | San Jorge tendría que configurarlas; hoy no las usa nadie |
| b | Las promociones propias de San Jorge ("Promociones SJ") | Hay que ver si aplican a una estimación; más trabajo |
| c | Precios propios en un record de la app | Precios duplicados que pueden no cuadrar con NetSuite |
| d | **Un solo precio, el que ya está en la lista** | No hay precio por volumen |


## Decisión

**d.** Se usa el precio configurado en Producción en la lista **14
Itinerante**, uno por artículo (Ernesto, 26/11/2026).

**La imagen solo sirve para saber qué artículos se venden.** Sus precios no se
usan.

La lista de precios es un campo del registro de la campaña (ADR 0001). El precio
se lee con SuiteQL de la tabla `itemprice`, igual que `consultarListaPrecios`
del proyecto 38: esa tabla trae el precio completo, sin redondear a cinco
decimales.


## Consecuencias

- No se programa ningún cálculo de precios: en la estimación se pone el nivel
  de precio y NetSuite pone el precio.
- Si San Jorge cambia un precio en la lista, la app lo toma sin tocar nada.
- Si más adelante quieren precio por volumen, la opción **a** es la que menos
  cuesta: la estimación lo aplica sola. En la tabla `itemprice` el campo
  `priceqty` es el número de columna (1, 2, 3), no la cantidad; la cantidad
  desde la que aplica cada columna está en el "Quantity Pricing Schedule" del
  artículo y se lee con `record.load` (sublista `leveledit`, campo
  `levelcount`). Se comprobó en Sandbox con el artículo 0101004.
