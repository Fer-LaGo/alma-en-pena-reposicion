# Alma en Pena · Retail Studio

Portal de consulta para equipos de El Corte Inglés. Conserva el diseño, el logo, la fotografía del espacio ECI y las fotografías reales del prototipo original. Sin operaciones de pedido o movimiento de inventario.

## Ejecución y entrega

Sitio estático sin dependencias ni compilación. Ejecutar `node scripts/serve.mjs` y abrir `http://localhost:4173`. Publicar directamente la carpeta `dist` en Azure Static Web Apps u otro hosting estático. `.openai/hosting.json` identifica el Site existente y no es necesario en Azure.

Acceso visual de demo: **Davina** / **Alma en pena**. Se conserva el acceso solicitado; para producción hay que sustituirlo por la identidad corporativa y conectar los datos reales.

## Cuatro vistas

1. **Mi centro:** solo artículos con ventas, ordenados por unidades vendidas en el centro; posición local a la izquierda y ECI a la derecha. Goya es el centro inicial en un navegador nuevo, como en el borrador.
2. **Ranking ECI:** suma de ventas en los cuatro centros de la muestra; posición ECI a la izquierda y local a la derecha. Muestra ventas locales y generales. Los artículos sin ventas locales muestran `0 ventas`, sin número de posición local.
3. **0 ventas con stock:** ventas cero en el periodo y stock positivo en el centro. Total de unidades en stock de esos artículos.
4. **Mi stock:** artículos con stock positivo en el centro, incluidos los que no vendieron. Sin cifras de ventas ni posiciones. Orden por mayor/menor stock. El resumen suma todo el catálogo filtrado: TN incluye artículos agotados en el centro, como en el borrador.

Filtros combinables de centro, temporada, sección Calzado/Textil, familia, material, color y búsqueda por referencia/modelo/color. Familia depende de temporada y sección; se restablece a Todas si deja de ser válida. No se reinician al cambiar de pestaña. Se recuerdan en `localStorage` bajo `aep-consulta-filters`; no se utilizan las listas del prototipo anterior.

Periodos: ayer (29/11/2026), últimos siete días (23–29/11/2026, por defecto), acumulado de cada temporada hasta su cierre disponible. El inventario tiene fecha independiente. El filtro de periodo no altera Mi stock.

## Posiciones y tallas

Ambas posiciones se calculan sobre **exactamente el mismo universo filtrado**, incluyendo la búsqueda. Empates de competición: 1, 2, 2, 4. La referencia estabiliza el orden de los empatados. Cambiar el centro no cambia el ranking general ECI si se conservan los filtros de producto y periodo.

Ver tallas se despliega dentro de cada ficha y muestra Talla / Mi centro / TN y sus totales. En las vistas de ventas hay otro desplegable independiente para buscar una talla en otros centros: solo muestra centros con unidades positivas, su fecha de inventario y las ventas del **modelo completo, todos sus colores**, en el periodo seleccionado. No son ventas de esa talla. La talla agotada aquí se selecciona inicialmente si existe. Los contactos `@eci.example` del borrador se muestran como ejemplos no operativos; no se han facilitado contactos reales.

TN es una fuente de inventario separada de ECI, ilustrada con datos sintéticos. No se deduce su significado operativo ni se calcula sumando centros ECI.

## Fuentes y límites

Nombres, fotos y enlaces proceden del catálogo público de https://almaenpena.com y se reutilizan del prototipo autorizado `alma-en-pena-pedidos`. Las referencias son los identificadores de esos recursos, no referencias ERP verificadas. Las imágenes pertenecen a sus titulares y se utilizan para esta demostración.

**Todos los datos comerciales son simulados**: ventas, inventario del centro y TN, temporadas, materiales, colores y tallajes. Fecha de muestra fija: 30/11/2026. ECI representa únicamente los cuatro centros de ejemplo. No existe conexión con datos corporativos. No se incluyen datos privados ni contactos inventados.

Esta versión está contrastada con `Ranking_ECI_Draft.html`, recibido el 30/11/2026 dentro del ZIP enviado por Davina. El registro de correspondencias y decisiones está en `docs/DRAFT_ALIGNMENT.md`. Se conserva la identidad visual de Retail Studio y el catálogo real existente, en lugar de copiar los nombres y referencias ficticios D001–D008 del borrador.

## Código y validación

- `dist/data.js`: nombres, fuentes y recursos de catálogo reales.
- `dist/demo-data.js`: atributos y métricas sintéticas de los centros y TN.
- `dist/retail-core.js`: filtros, rankings, totales y consulta entre centros, separados de la interfaz.
- `dist/app.js`: navegación, fichas, filtros y diálogos de consulta.
- `dist/style.css`: identidad visual original y diseño adaptable.
- `node scripts/check.mjs`: valida cuatro centros, tres periodos, selecciones combinadas, empates, orientación de posiciones, existencias sin ventas, orden de stock, tallas y ventas del modelo completo.

Para producción, integrar ventas por fecha/centro/modelo/color/talla, inventarios fechados de ECI y TN y contactos autorizados. Mantener separados los periodos de ventas y las instantáneas de stock.
