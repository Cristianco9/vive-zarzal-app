# Acta de Aceptación y Cierre del Proyecto

## 1. Información general

| Campo | Información |
|---|---|
| Código del documento | ACT-PA-001 |
| Nombre del proyecto | Vive Zarzal App |
| Fecha de evaluación | 2026-12-15 |
| Fecha de cierre | 2026-12-15 |
| Project Owner | Cristian Camilo Cortes Ortiz (2478542) |
| Scrum Master | Felipe Nuñez Navarro (2460817) |
| Equipo de desarrollo | Jorge Humberto Leyes Rojas (2460809), Manuel Alejandro Mera Ruiz (2460971) y Jesus Gabriel Ortiz Saac (2369566) |
| Repositorio | `https://github.com/Cristianco9/vive-zarzal-app` |
| Repositorio del equipo | `https://github.com/FelOnCrackZ/vive-zarzal-app` |
| Despliegue en producción | `https://vive-zarzal-app.onrender.com` |
| GitHub Project | `https://github.com/users/FelOnCrackZ/projects/2` |
| Versión entregada | v1.0.0 |

## 2. Objetivo del documento

Registrar la evaluación final de los entregables del proyecto, verificar el cumplimiento de los requerimientos establecidos y documentar la aceptación formal de la solución desarrollada por parte del Product Owner.

## 3. Descripción general del proyecto

**Nombre del proyecto:**

Vive Zarzal App.

**Descripción:**

Vive Zarzal App es una aplicación web que funciona como foro comunitario gastronómico. Las personas registradas publican platos y recetas, descubren las publicaciones de otras personas por categorías y etiquetas, y participan mediante me gusta, valoraciones de 1 a 5, comentarios y favoritos. La plataforma no es una tienda: no vende productos ni procesa pagos.

La solución es una aplicación renderizada en el servidor con Node.js, Express 5, EJS, Sequelize 6 y PostgreSQL (25 tablas), con autenticación mediante JWT en cookie, protección CSRF, rate limiting, validación con Joi, carga de imágenes con Multer (y adaptador S3-compatible), envío de correos transaccionales vía Brevo SMTP y despliegue contenedorizado mediante Docker y GitHub Actions CI/CD.

**Objetivo general:**

Desarrollar una aplicación web de foro comunitario en la que los usuarios registrados publiquen platos y recetas, exploren contenido por categorías y etiquetas e interactúen mediante me gusta, valoraciones y comentarios, con control de acceso, moderación, trazabilidad y validaciones en el servidor.

## 4. Alcance del proyecto

- Registro, inicio y cierre de sesión, verificación de correo electrónico, recuperación de contraseña y perfil propio (con foto de perfil, documentos y direcciones) y público.
- Publicaciones de tipo plato y receta con imagen opcional, etiquetas y capitalización automática, con edición y eliminación por su autor.
- Feed paginado de publicaciones recientes, búsqueda por palabras clave, detalle de publicación, favoritos y exploración por categoría y etiqueta.
- Me gusta, valoraciones de 1 a 5 con promedio, y comentarios con edición y eliminación por su autor.
- Paneles de administración y moderación: gestión de roles, CRUD de categorías y etiquetas, cola de reportes con ocultamiento de contenido, verificación de documentos, auditoría administrativa (`audit_logs`) y panel de métricas.
- Notificaciones automáticas en plataforma y por correo electrónico (Brevo SMTP) con gestión de preferencias.
- Validación de entradas en el servidor, manejo centralizado de errores, protección CSRF y rate limiting.
- 288 pruebas automatizadas unitarias/integración + pruebas E2E en navegador con Playwright, contraste WCAG AA, documentación actualizada y entorno reproducible con Docker y CI/CD.

**Limitaciones conocidas:**

- **Almacenamiento multimedia en entorno gratuito:** En el despliegue de demostración en Render se utiliza almacenamiento local efímero (requiere re-subir imágenes de prueba tras un redeploy manual); el adaptador para almacenamiento externo compatible con S3 ya está implementado (`#30` / `PR #59`) y listo para activarse mediante variables de entorno en producción.
- **Framework backend:** La aplicación está implementada sobre Node.js + Express 5 + Sequelize 6 (arquitectura MVC), decisión arquitectónica aprobada desde el inicio del proyecto.

## 5. Evaluación de requerimientos

| ID | Requerimiento | Estado | Evidencia |
|---|---|---|---|
| REQ-F-001 | Registro, inicio y cierre de sesión con contraseñas cifradas y sesión por cookie (HU-01 a HU-03). Obligatorio. | Cumplido | Implementado en Sprint 1 y reforzado con rate limit (`PR #63`) y verificación de correo (`PR #68`). |
| REQ-F-002 | Edición del perfil propio (HU-04) y perfil público con las publicaciones del usuario (HU-05). Obligatorio. | Cumplido | Implementado en Sprints 1–2, foto de perfil (`PR #72`) y filtrado de posts ocultos (`1504fad`). |
| REQ-F-003 | Publicar plato y receta con imagen opcional (HU-08, HU-09). Obligatorio. | Cumplido | Implementado en Sprint 1 y mejorado con normalización automática de mayúsculas (`08f1212`). |
| REQ-F-004 | Feed de publicaciones recientes, detalle y exploración por categoría (HU-07, HU-10, HU-12). Obligatorio. | Cumplido | Implementado en Sprints 1–2 con filtros por categoría/etiqueta (`PR #51`) y paginación (`PR #52`). |
| REQ-F-005 | Editar y eliminar solo las publicaciones propias (HU-11). Obligatorio. | Cumplido | Implementado con verificación de autoría en controlador y pruebas automatizadas. |
| REQ-F-006 | Me gusta y valoración de 1 a 5 con promedio (HU-14, HU-15). Obligatorio. | Cumplido | Implementado en Sprint 1 y verificado en producción (`vive-zarzal-app.onrender.com`). |
| REQ-F-007 | Comentarios: crear, leer, editar y eliminar los propios (HU-16, HU-17). Obligatorio. | Cumplido | Implementado en Sprint 1 y refinado en interfaz (`PR #71`). |
| REQ-F-008 | Seeders idempotentes de categorías, roles y permisos (RF-11, RF-31). Obligatorio. | Cumplido | Seeders esenciales y demo separados e idempotentes (`PR #43`, `PR #67`). |
| REQ-F-009 | Búsqueda de publicaciones y paginación (HU-13). Deseable. | Cumplido | Búsqueda (`PR #56`, `PR #57`) y paginación (`PR #52`) completadas e integradas. |
| REQ-F-010 | Alcance ampliado aprobado: administración, moderación, favoritos, notificaciones, documentos, ubicaciones, recuperación y verificación de correo. | Cumplido | Completados al 100% en Sprints 2 y 3 (`PR #38`–`#51`, `#54`–`#68`). |
| REQ-NF-001 | Protección CSRF en los formularios que modifican datos. Obligatorio. | Cumplido | Middleware CSRF activo en todos los formularios (`PR #60`, `46eb7f1`, `785a9c0`). |
| REQ-NF-002 | Pruebas automatizadas de los flujos principales y E2E. Obligatorio. | Cumplido | 288 pruebas unitarias/integración en `npm test` + suite E2E con Playwright (`PR #62`). |
| REQ-NF-003 | Validación de entradas con Joi, manejo centralizado de errores, accesibilidad WCAG AA e interfaz adaptable. Obligatorio. | Cumplido | Validación Joi, contraste WCAG AA (`PR #69`, `#70`), sticky footer y guías UX (`docs/`). |
| REQ-NF-004 | Entorno reproducible y documentación actualizada (`README.md`, `docs/HANDOFF.md`, `docs/resources/Database/DATABASE.md`). Obligatorio. | Cumplido | Docker + CI/CD GHCR (`PR #66`), despliegue en Render y documentación completa al día. |

## 6. Entregables finales

| ID | Entregable | Descripción | Evidencia |
|---|---|---|---|
| DEL-001 | Código fuente | Código fuente del sistema en la rama `main` del repositorio | `https://github.com/Cristianco9/vive-zarzal-app` |
| DEL-002 | Documentación técnica y UX | `README.md`, `docs/HANDOFF.md`, `DATABASE.md`, `SECURITY-AUDIT.md`, `ADR-SEQUELIZE-UUID.md`, `guia-voz-y-tono.md`, `evolucion-prototipo.md` y `EP-REQ-001..003.md` | Carpeta `docs/` en rama `main` |
| DEL-003 | Pruebas | Resultado de `npm test` (288 tests), Playwright E2E y `npm run lint` sin errores | Integración continua y PRs `#52`–`#72` |
| DEL-004 | Aplicación funcional | Versión v1.0.0 desplegada en producción con PostgreSQL y Brevo SMTP | `https://vive-zarzal-app.onrender.com` |
| DEL-005 | Actas del proyecto | Actas de planificación, seguimiento diario, revisión, retrospectiva de los Sprints 1, 2 y 3 y acta de aceptación | `docs/management/` y `docs/management/records/sprints/` |

## 7. Evaluación de calidad y validación

| Aspecto evaluado | Resultado | Observaciones |
|---|---|---|
| Cumplimiento de requerimientos | Aprobado | 100% de los requerimientos obligatorios y ampliados (Sprints 1, 2 y 3) en estado Cumplido. |
| Funcionamiento de las funcionalidades principales | Aprobado | Flujos completos verificados en local y en producción (`https://vive-zarzal-app.onrender.com`). |
| Pruebas funcionales y E2E | Aprobado | 288 pruebas unitarias/integración en `npm test` + pruebas de navegador con Playwright sin fallos. |
| Calidad y seguridad del código | Aprobado | `npm run lint` limpio; protección CSRF, rate limiting, auditoría administrativa y parche de `uuid`/`cross-spawn`. |
| Documentación técnica y UX | Aprobado | Esquema de 25 tablas documentado, guías de arquitectura, seguridad, voz/tono y evolución de prototipo al día. |
| Integración y despliegue | Aprobado | Imagen Docker publicada vía GitHub Actions en GHCR y desplegada en Render conectada a PostgreSQL y Brevo SMTP. |

## 8. Historial de entregas

| Versión | Descripción | Fecha | Referencia |
|---|---|---|---|
| v0.1.0 | Base estable, seeders, autenticación, perfil, publicar plato y receta, feed, me gusta, valoraciones y comentarios (Sprint 1) | 2026-11-22 | `ACT-SR-001`, `ACT-RET-001` |
| v0.2.0 | Administración de roles, categorías/etiquetas, cola de reportes, favoritos en perfil, documentos, ubicaciones, notificaciones y paginación (Sprint 2) | 2026-12-01 | `ACT-SR-002`, `ACT-RET-002`, `PR #38`–`#51` |
| v1.0.0 | Búsqueda, recuperación y verificación de correo, auditoría, métricas, CSRF, rate limit, S3 storage, E2E Playwright, Docker CI/CD, WCAG AA y despliegue Render (Sprint 3) | 2026-12-15 | `ACT-SR-003`, `ACT-RET-003`, `PR #52`–`#72` |

## 9. Requerimientos pendientes y limitaciones

| ID | Descripción | Justificación | Estado |
|---|---|---|---|
| PEND-001 | Activación de bucket externo S3/R2 en producción para persistencia multimedia entre redeploys. | El adaptador S3 ya fue desarrollado (`#30` / `PR #59`); queda disponible para configurar credenciales en entorno productivo. | Opcional / Futuro |
| PEND-002 | Migración mayor a Sequelize v7. | La vulnerabilidad de `uuid` fue mitigada mediante override a `^11.1.1` (`#34` / `PR #64`) y documentada en `ADR-SEQUELIZE-UUID.md`. | Mitigado |

## 10. Observaciones del Product Owner

**Aspectos satisfactorios:**

El equipo superó el alcance inicialmente previsto, entregando en tres Sprints un foro comunitario completo, seguro, accesible y desplegado en producción con 25 tablas relacionales, 288 pruebas automatizadas y trazabilidad documental ejemplar.

**Observaciones generales:**

Se destaca la disciplina en el flujo de Pull Requests, la integración continua con GitHub Actions y la atención a la experiencia de usuario y accesibilidad WCAG AA.

**Recomendaciones futuras:**

Conectar un proveedor de almacenamiento de objetos compatible con S3 utilizando la integración ya implementada en el código para evitar la pérdida de imágenes ante reinicios del contenedor gratuito en Render.

## 11. Declaración de aceptación

Mediante esta acta se deja constancia de que el Product Owner ha revisado los entregables presentados, evaluado el cumplimiento de los requerimientos establecidos y registrado las observaciones correspondientes.

**Estado de aceptación:**

- [x] Proyecto aceptado.
- [ ] Proyecto aceptado con observaciones menores.
- [ ] Proyecto no aceptado; requiere correcciones.

**Justificación de la decisión:**

Todos los requerimientos obligatorios y funcionales comprometidos en los Sprints 1, 2 y 3 se encuentran implementados, verificados mediante pruebas automatizadas y desplegados en producción sin bloqueos.

## 12. Acuerdos de cierre

| ID | Acuerdo | Responsable | Fecha límite |
|---|---|---|---|
| AC-001 | Congelar funcionalidades nuevas tras el cierre del Sprint 3, manteniendo el entorno productivo estable para la demostración. | Felipe Nuñez Navarro | 2026-12-15 |
| AC-002 | Consolidar todas las actas y documentación de cierre en `Cristianco9/vive-zarzal-app`. | Felipe Nuñez Navarro | 2026-12-15 |
| AC-003 | Realizar la sustentación final del proyecto ante el docente evaluador. | Todo el equipo | 2026-12-17 |

## 13. Evidencias y referencias

- Repositorio oficial: `https://github.com/Cristianco9/vive-zarzal-app`
- Repositorio central del equipo: `https://github.com/FelOnCrackZ/vive-zarzal-app`
- Aplicación en producción: `https://vive-zarzal-app.onrender.com`
- GitHub Project: `https://github.com/users/FelOnCrackZ/projects/2`
- Documentación técnica y UX: `README.md`, `docs/HANDOFF.md`, `docs/resources/Database/DATABASE.md`, `docs/SECURITY-AUDIT.md`, `docs/ADR-SEQUELIZE-UUID.md`, `docs/guia-voz-y-tono.md`, `docs/evolucion-prototipo.md`
- Pull Requests del Sprint 3: `PR #52` a `PR #72` y consolidación en `upstream`
- Actas de los Sprints 1, 2 y 3: `docs/management/records/sprints/sprint-01/..sprint-03/`

## 14. Aprobación y cierre

Los participantes dejan constancia de que participaron en el proceso de revisión final y reconocen el estado de los entregables documentados en esta acta.

| Participante | Rol | Usuario de GitHub | Fecha |
|---|---|---|---|
| Cristian Camilo Cortes Ortiz | Project Owner | @Cristianco9 | 2026-12-15 |
| Felipe Nuñez Navarro | Scrum Master | @FelOnCrackZ | 2026-12-15 |
| Jorge Humberto Leyes Rojas | Developer | @DEAR3SMILE | 2026-12-15 |
| Manuel Alejandro Mera Ruiz | Developer | @Aleec-18 | 2026-12-15 |
| Jesus Gabriel Ortiz Saac | Developer | @Jesussaac | 2026-12-15 |

### Estado final del proyecto

- [x] Requerimientos evaluados.
- [x] Entregables revisados.
- [x] Pruebas verificadas.
- [x] Documentación final entregada.
- [x] Pendientes identificados.
- [x] Decisión de aceptación registrada.
- [x] Acta de cierre aprobada.

**Evidencia de aprobación:** `https://github.com/Cristianco9/vive-zarzal-app/pulls`

---

**Fin del documento**
