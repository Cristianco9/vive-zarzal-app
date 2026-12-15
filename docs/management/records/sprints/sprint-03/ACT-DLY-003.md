# Bitácora de Seguimiento Diario (Daily Scrum) — Sprint 3

## 1. Información general

| Campo | Información |
|---|---|
| Código del documento | ACT-DLY-003 |
| Proyecto | Vive Zarzal App |
| Sprint | Sprint 3 |
| Modalidad de seguimiento | Asíncrona (canal del equipo) + actualización en GitHub Projects |
| Scrum Master | Felipe Nuñez Navarro (2460817) |
| GitHub Project | `https://github.com/users/FelOnCrackZ/projects/2` |

## 2. Propósito del registro

Evidenciar la sincronización continua del equipo durante el Sprint 3, monitoreando el avance hacia el *Sprint Goal*, el cumplimiento de las acciones de mejora `ACT-201`, `ACT-202` y `ACT-203`, y la resolución oportuna de impedimentos técnicos antes del despliegue final en producción.

---

## 3. Registro de sesiones de sincronización

### Sesión 1 — Fecha: `2026-12-03` (Inicio de ejecución)

| Integrante | ¿Qué se hizo desde la última sesión? | ¿Qué se hará hoy / próximos 2 días? | Impedimentos / Bloqueos |
|---|---|---|---|
| **Felipe Nuñez Navarro** | Cierre formal del Sprint 2, actualización del tablero en GitHub Projects y arranque de búsqueda de publicaciones (`#25`). | Finalizar búsqueda (`#25` / `PR #56`, `#57`) e iniciar módulo de auditoría administrativa (`#29`). | Ninguno. |
| **Jorge Humberto Leyes Rojas** | Revisión de configuración de correo y flujo de tokens temporales. | Desarrollar recuperación de contraseña (`#26` / `PR #54`). | Ninguno. |
| **Manuel Alejandro Mera Ruiz** | Revisión de consultas agregadas para indicadores del sistema. | Implementar panel de métricas administrativas (`#28` / `PR #55`). | Ninguno. |
| **Jesus Gabriel Ortiz Saac** | Diseño de migración y modelo de tokens para verificación de correo (`#27`). | Implementar migración y modelo de verificación de correo (`#27`). | Ninguno. |

---

### Sesión 2 — Fecha: `2026-12-07` (Seguimiento intermedio 1)

| Integrante | ¿Qué se hizo desde la última sesión? | ¿Qué se hará hoy / próximos 2 días? | Impedimentos / Bloqueos |
|---|---|---|---|
| **Felipe Nuñez Navarro** | Integradas búsqueda (`#25` / `PR #56`, `#57`) y avanzando en auditoría administrativa (`#29`). | Cerrar auditoría (`#29` / `PR #58`) y desarrollar almacenamiento externo S3 (`#30` / `PR #59`). | Ninguno. |
| **Jorge Humberto Leyes Rojas** | Completada e integrada recuperación de contraseña (`#26` / `PR #54`). | Preparar suite de pruebas end-to-end con Playwright (`#32`). | Ninguno. |
| **Manuel Alejandro Mera Ruiz** | Completado e integrado panel de métricas administrativas (`#28` / `PR #55`). | Implementar protección CSRF global en formularios (`#33`). | Ninguno. |
| **Jesus Gabriel Ortiz Saac** | Creada migración y modelo de tokens de verificación (`#27`). | Implementar generación de tokens y envío de enlace al registrarse (`#27`). | Ninguno. |

---

### Sesión 3 — Fecha: `2026-12-10` (Seguimiento intermedio 2)

| Integrante | ¿Qué se hizo desde la última sesión? | ¿Qué se hará hoy / próximos 2 días? | Impedimentos / Bloqueos |
|---|---|---|---|
| **Felipe Nuñez Navarro** | Integradas auditoría (`#29` / `PR #58`) y almacenamiento externo S3 (`#30` / `PR #59`). | Desarrollar notificaciones por correo y preferencias (`#31` / `PR #61`), parches de seguridad (`#34`, `#35`) y Docker/CI/CD (`PR #66`). | Coordinación de tokens CSRF con formularios de preferencias y subida multipart. |
| **Jorge Humberto Leyes Rojas** | Avanzando en pruebas E2E con Playwright (`#32`). | Corregir manejo de `_csrf` en formularios `multipart` y finalizar E2E (`#32` / `PR #62`), luego seeders de producción (`#37`). | Resuelto conflicto de `_csrf` en `multipart/form-data` al publicar (`46eb7f1`). |
| **Manuel Alejandro Mera Ruiz** | Completada e integrada protección CSRF (`#33` / `PR #60`). | Implementar límite de intentos (*rate limit*) en login y registro (`#36` / `PR #63`). | Ninguno. |
| **Jesus Gabriel Ortiz Saac** | Implementadas rutas de verificación y reenvío de enlace (`#27`). | Exigir correo verificado para publicar, actualizar pruebas y diagrama ER (`#27`). | Ajuste de pruebas existentes para incluir verificación de correo. |

---

### Sesión 4 — Fecha: `2026-12-12` (Seguimiento de integración y despliegue)

| Integrante | ¿Qué se hizo desde la última sesión? | ¿Qué se hará hoy / próximos 2 días? | Impedimentos / Bloqueos |
|---|---|---|---|
| **Felipe Nuñez Navarro** | Integrados notificaciones por correo (`#31` / `PR #61`), parches de seguridad (`#34` / `PR #64`, `#35` / `PR #65`) y Docker + CI/CD con GHCR (`PR #66`). | Integrar verificación de correo (`#27` / `PR #68`), mejorar contraste WCAG AA (`PR #69`, `#70`) e implementar foto de perfil (`PR #72`). | Ninguno. |
| **Jorge Humberto Leyes Rojas** | Integradas pruebas E2E (`#32` / `PR #62`) y seeders seguros de producción (`#37` / `PR #67`). | Validar ejecución de seeders en entorno productivo y pruebas de regresión. | Ninguno. |
| **Manuel Alejandro Mera Ruiz** | Integrado *rate limit* en login y registro (`#36` / `PR #63`). | Apoyar verificación visual de formularios y navegación en producción. | Ninguno. |
| **Jesus Gabriel Ortiz Saac** | Actualizado diagrama de base de datos (25 tablas), `DATABASE.md` y pruebas de verificación (`#27`). | Hacer merge de `PR #68` (`#27`) en `main` tras sincronizar con `upstream/main`. | Ninguno. |

---

### Sesión 5 — Fecha: `2026-12-14` (Sincronización de cierre del Sprint 3)

| Integrante | ¿Qué se hizo desde la última sesión? | ¿Qué se hará hoy (cierre)? | Impedimentos / Bloqueos |
|---|---|---|---|
| **Felipe Nuñez Navarro** | Integrados `PR #68` (`#27`), contraste WCAG AA (`PR #69`, `#70`), botones de comentarios en fila (`PR #71`), foto de perfil (`PR #72`), despliegue en Render + Brevo SMTP y ajustes finales de UX/UI. | Subir actas y documentación de cierre del Sprint 3, generar PR final hacia `Cristianco9` y validar entorno productivo para sustentación. | Ajuste de autorización de IP en Brevo SMTP resuelto en Render. |
| **Jorge Humberto Leyes Rojas** | Verificación de despliegue en Render y pruebas funcionales de autenticación y publicaciones. | Revisar y aprobar actas del Sprint 3 (`ACT-SR-003`, `ACT-RET-003`). | Ninguno. |
| **Manuel Alejandro Mera Ruiz** | Verificación de formularios, direcciones y protección CSRF en entorno desplegado. | Revisar y aprobar actas del Sprint 3 y cierre del proyecto. | Ninguno. |
| **Jesus Gabriel Ortiz Saac** | Verificación de flujo de verificación de correo en producción con Brevo SMTP. | Revisar y aprobar actas del Sprint 3 y cierre del proyecto. | Ninguno. |

---

## 4. Resumen de impedimentos gestionados en el Sprint

| ID | Fecha detección | Impedimento reportado | Responsable de gestión | Resolución / Estado |
|---|---|---|---|---|
| IMP-301 | 2026-12-11 | Campo `_csrf` en peticiones `multipart/form-data` rechazado por validación al crear publicaciones | Jorge Humberto Leyes Rojas | Resuelto ajustando el orden/filtrado del campo `_csrf` en el cuerpo multipart (`46eb7f1`). |
| IMP-302 | 2026-12-11 | Asociaciones redundantes en modelo de direcciones y ejecución paralela de pruebas con SQLite/PostgreSQL | Felipe Nuñez Navarro | Resuelto limpiando asociaciones duplicadas, agregando alias de revisor y ejecutando pruebas secuencialmente (`ff36aed`). |
| IMP-303 | 2026-12-14 | Bloqueo inicial de envío SMTP en Brevo por IP dinámica de salida en Render | Felipe Nuñez Navarro | Resuelto autorizando la IP del contenedor en Brevo SMTP y validando entrega real de correos de verificación. |
