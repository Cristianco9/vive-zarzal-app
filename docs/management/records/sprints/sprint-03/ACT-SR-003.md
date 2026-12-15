# Acta de Revisión del Sprint 3

## 1. Información general

| Campo | Información |
|---|---|
| Código del documento | ACT-SR-003 |
| Proyecto | Vive Zarzal App |
| Sprint | Sprint 3 |
| Fecha de revisión | 2026-12-15 |
| Hora de inicio | 10:00 a. m. |
| Hora de finalización | 11:00 a. m. |
| Modalidad | Remota |
| Scrum Master | Felipe Nuñez Navarro (2460817) |
| Product Owner | Cristian Camilo Cortes Ortiz (2478542) |
| Repositorio de referencia | `https://github.com/Cristianco9/vive-zarzal-app` |
| Repositorio central del equipo | `https://github.com/FelOnCrackZ/vive-zarzal-app` |
| Entorno desplegado en producción | `https://vive-zarzal-app.onrender.com` |
| GitHub Project | `https://github.com/users/FelOnCrackZ/projects/2` |

## 2. Objetivo de la reunión

Inspeccionar el Incremento final desarrollado durante el Sprint 3, verificar el cumplimiento de los criterios de aceptación en formato Gherkin de todos los issues comprometidos (`#25` al `#37` y mejoras de despliegue/UX), y validar la puesta en producción en Render conectada a PostgreSQL y Brevo SMTP.

## 3. Participantes

| Nombre completo | Rol | Asistencia |
|---|---|---|
| Cristian Camilo Cortes Ortiz | Product Owner | Presente |
| Felipe Nuñez Navarro (2460817) | Scrum Master | Presente |
| Jorge Humberto Leyes Rojas (2460809) | Developer | Presente |
| Manuel Alejandro Mera Ruiz (2460971) | Developer | Presente |
| Jesus Gabriel Ortiz Saac (2369566) | Developer | Presente |

## 4. Resultado general del Sprint

**Sprint Goal establecido:**

Blindar la seguridad y trazabilidad de la plataforma, completar el ciclo de cuenta y notificaciones por correo, habilitar la búsqueda de publicaciones, foto de perfil, almacenamiento externo de imágenes, pruebas end-to-end con Playwright y dejar el sistema desplegado en producción con pipeline CI/CD y guía de UX/UI consolidada.

**Nivel de cumplimiento:**

**100% completado (15 de 15 elementos planificados completados; 36 Story Points entregados).**

## 5. Revisión de los elementos del Sprint Backlog

| ID | Issue | Elemento seleccionado | Responsable | Estado | SP | PR asociado |
|---|---|---|---|---|---|---|
| US-301 | `#25` | Búsqueda de publicaciones | Felipe Nuñez Navarro | Completado | 2 | `PR #56`, `PR #57` |
| US-302 | `#26` | Recuperación de contraseña | Jorge Humberto Leyes Rojas | Completado | 3 | `PR #54` |
| US-303 | `#27` | Verificación de correo electrónico | Jesus Gabriel Ortiz Saac | Completado | 3 | `PR #68` |
| US-304 | `#28` | Panel de métricas | Manuel Alejandro Mera Ruiz | Completado | 2 | `PR #55` |
| US-305 | `#29` | Auditoría de acciones administrativas | Felipe Nuñez Navarro | Completado | 3 | `PR #58` |
| US-306 | `#30` | Almacenamiento externo de imágenes (S3-compatible) | Felipe Nuñez Navarro | Completado | 2 | `PR #59` |
| US-307 | `#31` | Notificaciones por correo y preferencias | Felipe Nuñez Navarro | Completado | 3 | `PR #61` |
| US-308 | `#32` | Pruebas end-to-end de navegador (Playwright) | Jorge Humberto Leyes Rojas | Completado | 3 | `PR #62` |
| US-309 | `#33` | Protección CSRF en formularios | Manuel Alejandro Mera Ruiz | Completado | 3 | `PR #60` |
| US-310 | `#34` | Actualizar Sequelize para corregir alerta de `uuid` | Felipe Nuñez Navarro | Completado | 1 | `PR #64` |
| US-311 | `#35` | Revisar vulnerabilidades de dependencias de desarrollo | Felipe Nuñez Navarro | Completado | 1 | `PR #65` |
| US-312 | `#36` | Límite de intentos en login y registro | Manuel Alejandro Mera Ruiz | Completado | 2 | `PR #63` |
| US-313 | `#37` | Seeders seguros para producción | Jorge Humberto Leyes Rojas | Completado | 2 | `PR #67` |
| US-314 | N/A | Docker, Docker Compose, GitHub Actions CI/CD (GHCR) y Render | Felipe Nuñez Navarro | Completado | 3 | `PR #66` |
| US-315 | N/A | Accesibilidad WCAG AA, foto de perfil, guías UX y pulido visual | Felipe Nuñez Navarro | Completado | 3 | `PR #69`–`PR #72` |

**Total de Story Points planificados:** 36  
**Total de Story Points completados:** 36 (Velocidad del Sprint 3: 36 SP)

## 6. Incremento desarrollado

Funcionalidades entregadas, integradas en `main` y desplegadas en `https://vive-zarzal-app.onrender.com`:

| ID | Módulo / Funcionalidad | Descripción | Evidencia |
|---|---|---|---|
| INC-301 | Seguridad y Auditoría | Protección CSRF (`#33`), rate limiting en auth (`#36`), auditoría de acciones administrativas (`#29`) y parches de dependencias (`#34`, `#35`) | `PR #58`, `#60`, `#63`, `#64`, `#65`, `SECURITY-AUDIT.md` |
| INC-302 | Cuentas y Correo Electrónico | Recuperación de contraseña (`#26`), verificación de correo obligatoria para publicar (`#27`) y preferencias de notificación SMTP (`#31`) | `PR #54`, `#61`, `#68`, Brevo SMTP en vivo |
| INC-303 | Descubrimiento y Perfil | Búsqueda de publicaciones (`#25`), foto de perfil de usuario (`PR #72`), capitalización automática y filtrado de posts ocultos | `PR #56`, `#57`, `#72`, `418cb1f` |
| INC-304 | Infraestructura, DevOps y Métricas | Almacenamiento externo S3-compatible (`#30`), panel de métricas (`#28`), seeders de producción (`#37`), Docker + GHCR CI/CD (`PR #66`) | `PR #55`, `#59`, `#66`, `#67`, Render Live |
| INC-305 | Calidad E2E y Diseño UX/UI | Pruebas end-to-end Playwright (`#32`), contraste accesible WCAG AA (`PR #69`, `#70`), jerarquía `<h1>`, microcopias y guías UX | `PR #62`, `#69`–`#71`, `docs/guia-voz-y-tono.md`, `docs/evolucion-prototipo.md` |

## 7. Validación de criterios de aceptación y evidencias técnicas

- **Criterios Gherkin:** Validados satisfactoriamente para las 15 historias/tareas (`US-301` a `US-315`).
- **Calidad y pruebas automatizadas:** Ejecución exitosa de `npm run lint`, `npm test` (288 pruebas unitarias y de integración en verde) y suite end-to-end con Playwright (`#32`).
- **Base de datos y documentación:** Esquema actualizado a 25 tablas (`DATABASE.md`, diagramas ER/relacional), `ADR-SEQUELIZE-UUID.md`, `SECURITY-AUDIT.md`, `docs/guia-voz-y-tono.md` y `docs/evolucion-prototipo.md`.
- **Despliegue productivo:** Aplicación operando en `https://vive-zarzal-app.onrender.com` con PostgreSQL en la nube y envío transaccional de correos vía Brevo SMTP.

## 8. Retroalimentación del Product Owner y acuerdos

**Aspectos destacados:**
- Cumplimiento del 100% del roadmap acumulado en los tres Sprints (Sprint 1, Sprint 2 y Sprint 3), cerrando los 37 issues del backlog del proyecto.
- Solidez técnica demostrada mediante pruebas automatizadas, controles de seguridad (CSRF, rate limit, auditoría), pipeline CI/CD y despliegue productivo real.

**Acuerdos de cierre:**

| ID | Acuerdo o decisión | Responsable | Fecha límite |
|---|---|---|---|
| AC-301 | Consolidar las actas del Sprint 3 (`ACT-SP-003`, `ACT-DLY-003`, `ACT-SR-003`, `ACT-RET-003`), `EP-REQ-003.md` y `project-acceptance.md` en el repositorio | Felipe Nuñez Navarro | 2026-12-15 |
| AC-302 | Realizar la sustentación final de la aplicación desplegada y su documentación | Todo el equipo | 2026-12-17 |

## 9. Validación y aprobación

| Participante | Rol | Fecha |
|---|---|---|
| Cristian Camilo Cortes Ortiz | Product Owner | 2026-12-15 |
| Felipe Nuñez Navarro | Scrum Master | 2026-12-15 |
| Jorge Humberto Leyes Rojas | Developer | 2026-12-15 |
| Manuel Alejandro Mera Ruiz | Developer | 2026-12-15 |
| Jesus Gabriel Ortiz Saac | Developer | 2026-12-15 |
