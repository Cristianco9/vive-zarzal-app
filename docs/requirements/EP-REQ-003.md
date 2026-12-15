# Especificación de Épicas y Requerimientos — Sprint 3 (Vive Zarzal App)

## 1. Épicas del Proyecto (Alcance Sprint 3)

| ID Épica | Nombre de la Épica | Descripción | Issues / PRs vinculados |
|---|---|---|---|
| EP-02 | Seguridad, Administración y Moderación | Incorporar trazabilidad completa mediante auditoría de acciones administrativas y panel de métricas del sistema. | `#28`, `#29` |
| EP-03 | Descubrimiento y Exploración del Foro | Habilitar búsqueda por palabras clave en platos, recetas e ingredientes y mejorar la experiencia visual del feed. | `#25`, `PR #69`–`#72` |
| EP-06 | Identidad, Cuentas y Notificaciones por Correo | Completar el ciclo de seguridad de cuentas mediante recuperación de contraseña, verificación de correo electrónico y preferencias de envío SMTP. | `#26`, `#27`, `#31` |
| EP-07 | Blindaje de Seguridad y Almacenamiento Escalable | Proteger formularios contra CSRF, limitar intentos de acceso, parchar alertas de dependencias y habilitar almacenamiento S3-compatible. | `#30`, `#33`, `#34`, `#35`, `#36` |
| EP-08 | Calidad E2E, Despliegue Productivo y UX/UI | Implementar pruebas E2E con Playwright, seeders seguros de producción, pipeline CI/CD Docker/GHCR, despliegue en Render y guías UX/UI. | `#32`, `#37`, `PR #66`, `PR #69`–`#72` |

---

## 2. Requerimientos Funcionales (RF)

| ID | Nombre | Descripción | Issues / PRs vinculados |
|---|---|---|---|
| RF-15 | Búsqueda de publicaciones | El sistema debe permitir buscar publicaciones por coincidencias en título, descripción o ingredientes desde el feed principal. | `#25` |
| RF-16 | Recuperación de contraseña | El sistema debe permitir a un usuario solicitar un enlace temporal por correo electrónico para restablecer su contraseña olvidada. | `#26` |
| RF-17 | Verificación de correo electrónico | El sistema debe enviar un token de verificación al registrarse o cambiar el correo y exigir correo verificado para crear publicaciones. | `#27` |
| RF-18 | Panel de métricas administrativas | El sistema debe presentar a los administradores un panel con métricas consolidadas de usuarios, publicaciones, comentarios y reportes. | `#28` |
| RF-19 | Auditoría de acciones administrativas | El sistema debe registrar en base de datos (`audit_logs`) las acciones relevantes ejecutadas por moderadores y administradores para su consulta. | `#29` |
| RF-20 | Notificaciones por correo y preferencias | El sistema debe enviar notificaciones por correo electrónico (Brevo SMTP) y permitir al usuario configurar sus preferencias o darse de baja. | `#31` |
| RF-21 | Gestión de foto de perfil y experiencia UX/UI | El sistema debe permitir subir foto de perfil, capitalizar automáticamente los textos de publicaciones y mantener contraste WCAG AA y microcopias coherentes. | `PR #69`–`#72` |

---

## 3. Requerimientos No Funcionales (RNF)

| ID | Categoría | Descripción | Criterio de verificación |
|---|---|---|---|
| RNF-09 | Seguridad contra CSRF y Fuerza Bruta | Todos los formularios deben validar token `_csrf` y las rutas de login y registro deben aplicar *rate limiting*. | Validado en `#33` (`PR #60`) y `#36` (`PR #63`) |
| RNF-10 | Gestión de Vulnerabilidades de Dependencias | Las dependencias críticas (`uuid` en Sequelize y `cross-spawn`) deben mantenerse actualizadas y auditadas. | Documentado en `ADR-SEQUELIZE-UUID.md` y `SECURITY-AUDIT.md` |
| RNF-11 | Escalabilidad de Almacenamiento e Infraestructura | El sistema debe soportar almacenamiento externo S3-compatible, seeders idempotentes de producción y despliegue contenedorizado vía CI/CD. | Validado en `#30`, `#37`, `PR #66` y despliegue en Render |
| RNF-12 | Calidad Automatizada y Accesibilidad | El aplicativo debe superar las 288 pruebas unitarias/integración, la suite E2E en Playwright y los criterios de contraste WCAG AA. | Validado con `npm test`, Playwright (`#32`) y `PR #69`–`#70` |

---

## 4. Clasificación de Historias y Tareas del Sprint 3

| ID | Issue / PR | Tipo | Épica | Requerimientos | Título | Responsable | SP |
|---|---|---|---|---|---|---|---|
| US-301 | `#25` (`PR #56`, `#57`) | Historia de Usuario | EP-03 | RF-15 | Búsqueda de publicaciones | Felipe Nuñez Navarro | 2 |
| US-302 | `#26` (`PR #54`) | Historia de Usuario | EP-06 | RF-16 | Recuperación de contraseña | Jorge Humberto Leyes Rojas | 3 |
| US-303 | `#27` (`PR #68`) | Historia de Usuario | EP-06 | RF-17 | Verificación de correo electrónico | Jesus Gabriel Ortiz Saac | 3 |
| US-304 | `#28` (`PR #55`) | Historia de Usuario | EP-02 | RF-18 | Panel de métricas | Manuel Alejandro Mera Ruiz | 2 |
| US-305 | `#29` (`PR #58`) | Historia de Usuario | EP-02 | RF-19 | Auditoría de acciones administrativas | Felipe Nuñez Navarro | 3 |
| US-306 | `#30` (`PR #59`) | Historia Técnica | EP-07 | RNF-11 | Almacenamiento externo de imágenes (S3-compatible) | Felipe Nuñez Navarro | 2 |
| US-307 | `#31` (`PR #61`) | Historia de Usuario | EP-06 | RF-20 | Notificaciones por correo y preferencias | Felipe Nuñez Navarro | 3 |
| US-308 | `#32` (`PR #62`) | Historia Técnica | EP-08 | RNF-12 | Pruebas end-to-end de navegador (Playwright) | Jorge Humberto Leyes Rojas | 3 |
| US-309 | `#33` (`PR #60`) | Historia Técnica | EP-07 | RNF-09 | Protección CSRF en formularios | Manuel Alejandro Mera Ruiz | 3 |
| US-310 | `#34` (`PR #64`) | Historia Técnica | EP-07 | RNF-10 | Actualizar Sequelize para corregir alerta de `uuid` | Felipe Nuñez Navarro | 1 |
| US-311 | `#35` (`PR #65`) | Historia Técnica | EP-07 | RNF-10 | Revisar vulnerabilidades de dependencias de desarrollo | Felipe Nuñez Navarro | 1 |
| US-312 | `#36` (`PR #63`) | Historia de Usuario | EP-07 | RNF-09 | Límite de intentos en login y registro | Manuel Alejandro Mera Ruiz | 2 |
| US-313 | `#37` (`PR #67`) | Historia Técnica | EP-08 | RNF-11 | Seeders seguros para producción | Jorge Humberto Leyes Rojas | 2 |
| US-314 | `PR #66` | Historia Técnica | EP-08 | RNF-11 | Docker, Docker Compose, GitHub Actions CI/CD (GHCR) y despliegue Render | Felipe Nuñez Navarro | 3 |
| US-315 | `PR #69`–`#72` | Historia de Usuario | EP-03, EP-08 | RF-21, RNF-12 | Accesibilidad WCAG AA, foto de perfil, guías UX y pulido visual | Felipe Nuñez Navarro | 3 |
