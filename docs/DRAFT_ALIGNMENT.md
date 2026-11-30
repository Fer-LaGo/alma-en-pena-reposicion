# Contraste con el borrador de Davina

Referencia: `Ranking_ECI_Draft.html`, dentro de `Ranking_ECI_Draft.zip`, recibido por correo de Davina el 30/11/2026 a las 11:32 (Europe/Madrid). SHA-256 del HTML: `5c6365f08b0d54ee2188d48fd96887ff1c1d90cd47576c615f8b3c487811af7d`.

El original se conserva como referencia del proyecto activo, fuera de OneDrive y de la carpeta publicada. No se incorporan mensajes ni firmas de correo al repositorio.

| Función del HTML | Implementación en Retail Studio |
| --- | --- |
| Cuatro pestañas | Mi centro / Ranking ECI / 0 ventas con stock / Mi stock. |
| Mi centro solo con ventas | Se excluyen los artículos con cero unidades vendidas en el periodo. |
| Artículo sin ventas locales | Se muestra «0 ventas», sin posición local inventada, en las otras vistas. |
| Orden de las posiciones | Local a la izquierda en Mi centro; ECI a la izquierda en Ranking ECI. Dos bloques diferenciados, después de la imagen. |
| Datos de Ranking ECI | Ventas del centro, ventas generales ECI y stock actual del centro en cada ficha. |
| Desplegables por ficha | Ver tallas y Buscar talla en otros centros son independientes y se abren dentro de cada ficha. |
| Tabla por talla | Talla / Mi centro / TN, con totales e inventarios fechados. |
| Consulta entre centros | Solo centros con stock positivo de la talla; unidades, fecha, ventas del modelo completo y contacto. |
| Contactos de demostración | Se reutilizan goya@eci.example, castellana@eci.example y diagonal@eci.example, etiquetados como ficticios y no operativos. El asunto del enlace es una consulta de disponibilidad. |
| Mi stock | Todos los artículos con stock local, incluidas ventas cero; sin cifras de venta ni posiciones; mayor/menor stock. |
| Resumen de stock | Centro y TN sumados sobre todo el catálogo filtrado. TN puede incluir modelos sin stock local, aunque no tengan ficha en Mi stock. |
| Cero ventas | Stock positivo local y ventas cero del periodo, con suma de sus unidades en stock. |
| Familias dependientes | Familias limitadas a temporada y sección seleccionadas; se conserva la selección si sigue siendo válida. |
| Centro y periodo iniciales | Goya y últimos siete días en un navegador sin preferencias guardadas. |

Se conserva el requisito anterior del usuario de que ambas posiciones usen todos los mismos filtros, incluida la búsqueda. El HTML original calculaba las posiciones antes de aplicar la búsqueda; aquí se recalculan sobre la selección completa solicitada.

Los empates comparten posición y la referencia estabiliza el orden. Las ventas ECI se suman de los cuatro centros de esta demo. Se mantienen los nombres, fotografías y referencias reales existentes; los datos de negocio continúan siendo ficticios y están señalados como tales.

Se mantiene el alcance de consulta solicitado: sin listas, recomendaciones de cantidades ni ejecución de pedidos o movimientos de stock.

Validación: `node scripts/check.mjs`, revisión en navegador de las cuatro vistas, filtros combinados, totales TN con artículo agotado local, desplegables de calzado y textil, fecha de stock y contacto de ejemplo.
