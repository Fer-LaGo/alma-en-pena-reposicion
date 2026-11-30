# Alma en Pena · Retail Studio

Prototipo de presentación en español para responsables de Alma en Pena en El Corte Inglés. Sitio estático, sin servidor, paquetes ni compilación. Código portable a Azure Static Web Apps o cualquier hosting estático.

## Ejecutar

Sirve la carpeta `dist` con cualquier servidor HTTP. Con Node: `node scripts/serve.mjs`. Abre `http://localhost:4173`. Acceso de demostración: usuario **Davina**, contraseña **Alma en pena** (respeta mayúsculas y espacios).

## Recorridos

- Mi tienda: indicadores, oportunidad principal y tres productos más vendidos.
- Ranking: ventas por 7, 14 o 28 días, prioridad de reposición, búsqueda y familia.
- Sin ventas: distingue llegada reciente, curva incompleta y exposición sin respuesta.
- Detalle: stock 35–42 y propuesta por talla, con enlace al producto original.
- Mi reposición: cantidades editables, persistencia local por tienda, CSV UTF-8 con BOM para Excel e impresión/PDF.
- Tiendas: cuatro escenarios de demostración para comparar y seleccionar.

## Datos y reglas

Nombres, fotos y enlaces son del catálogo público de https://almaenpena.com. Imágenes reutilizadas del prototipo autorizado `alma-en-pena-pedidos`. Propiedad de sus titulares; uso de demostración. Los identificadores son los recursos del catálogo reutilizado, no una correspondencia verificada con referencias internas de ERP. No se incluyen precios comerciales.

Todo el dataset comercial es **sintético**, con fecha fija 30/11/2026. Incluye colores asignados para ilustración, tiendas, ventas, stock y antigüedad. No debe usarse para realizar pedidos reales. El código contiene dos ventanas de ventas previas y días de disponibilidad para demostrar ventas perdidas por rotura de stock.

Por talla: `ritmo = ventas14 / díasConStock14`; `propuesta = max(0, ceil(ritmo * 14) - stockActual)`. Cobertura aproximada: `stockTotal / sumaRitmos`. Tallas clave: 37–40. Prioridad: demanda positiva y talla clave agotada o cobertura < 7 días. La ventana de propuesta es siempre 14 días, aunque se cambie el periodo del ranking. La demo no modela stock de almacén, tránsito, plazos, mínimos, estacionalidad o restricciones de suministro. Son reglas ilustrativas para validar con negocio.

El acceso se comprueba en cliente, deliberadamente como demo solicitada. Datos de propuesta en `localStorage` por navegador y tienda; sesión de acceso en `sessionStorage`. No hay pedidos enviados ni escritura de datos corporativos. En producción, sustituir acceso por identidad corporativa y usar fuentes y persistencia de servidor.

## Estructura y entrega a Azure

`dist/index.html`, `style.css`, `app.js`, `data.js`, `assets/` y `favicon.svg` forman la aplicación completa. Publicar `dist` directamente. `.openai/hosting.json` solo configura la demo de Sites; no hace falta en Azure. Google Fonts es opcional; existen fuentes de sistema de respaldo. Las imágenes se sirven localmente, sin depender del catálogo externo.

La empresa debe conectar sus ventas y stock a nivel tienda/modelo/color/talla, validar días de disponibilidad y reglas con Davina y añadir Microsoft Entra ID, permisos y almacenamiento persistente. Conservar marca y uso de imágenes solo con la autorización correspondiente.
