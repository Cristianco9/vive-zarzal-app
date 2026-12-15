# Evolución del Prototipo e Iteraciones de Diseño — Vive Zarzal

## Iteración 1: Arquitectura base y navegación principal
- **Estado inicial:** Los enlaces administrativos estaban sueltos en la barra superior, provocando que el menú se partiera en dos filas en pantallas medianas.
- **Cambio aplicado:** Se agrupó la gestión bajo un menú desplegable único (`Administración ▾`) con control de permisos por rol (visitante, miembro, moderador y administrador).

## Iteración 2: Formularios, accesibilidad y prevención de errores
- **Estado inicial:** Los `checkbox` heredaban `width: 100%` de los `input`, deformándose; los campos permitían títulos en minúscula y los botones no mostraban estado de carga.
- **Cambio aplicado:** Se estandarizaron los controles (`.checkbox-row`), se añadió capitalización automática en publicaciones y se incorporaron microcopias de carga (`"Guardando..."`, `"Publicando..."`) y confirmación antes de eliminar registros.

## Iteración 3: Jerarquía tipográfica, tarjetas y consistencia entre vistas
- **Estado inicial:** Algunas pantallas usaban `<h2>` como título principal, las tarjetas del inicio tenían alturas desalineadas según el largo del texto, el pie de página subía en vistas cortas y las vistas administrativas carecían de tarjetas de fondo.
- **Cambio aplicado:** Se unificaron todos los encabezados principales a `<h1>`, se alinearon los pies de tarjeta con Flexbox, se implementó *sticky footer* global, se compactó el espaciado entre categorías y buscador, y se unificó la voz cercana en las vistas de moderación.
