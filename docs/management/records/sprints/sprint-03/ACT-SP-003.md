# Acta de Planificación del Sprint 3

## 1. Información general

| Campo | Información |
|---|---|
| Código del documento | ACT-SP-003 |
| Proyecto | Vive Zarzal App |
| Sprint | Sprint 3 |
| Fecha de reunión | 2026-12-02 |
| Hora de inicio | 7:00 p. m. |
| Hora de finalización | 8:30 p. m. |
| Modalidad | Remota |
| Duración del Sprint | 2026-12-02 al 2026-12-15 |
| Scrum Master | Felipe Nuñez Navarro (2460817) |
| Product Owner | Cristian Camilo Cortes Ortiz (2478542) |
| Repositorio de referencia | `https://github.com/Cristianco9/vive-zarzal-app` |
| Repositorio central del equipo | `https://github.com/FelOnCrackZ/vive-zarzal-app` |
| GitHub Project | `https://github.com/users/FelOnCrackZ/projects/2` |

## 2. Participantes

| Nombre completo | Identificación | Rol | Asistencia |
|---|---|---|---|
| Cristian Camilo Cortes Ortiz | 2478542 | Product Owner | Presente |
| Felipe Nuñez Navarro | 2460817 | Scrum Master | Presente |
| Jorge Humberto Leyes Rojas | 2460809 | Developer | Presente |
| Manuel Alejandro Mera Ruiz | 2460971 | Developer | Presente |
| Jesus Gabriel Ortiz Saac | 2369566 | Developer | Presente |

## 3. Objetivo del Sprint

**Sprint Goal:** blindar la seguridad y trazabilidad de la plataforma (protección CSRF, rate limiting, auditoría administrativa, actualización de `uuid` en Sequelize y revisión de vulnerabilidades), completar el ciclo de cuenta y notificaciones por correo (recuperación de contraseña, verificación de correo electrónico y preferencias de notificaciones), habilitar la búsqueda de publicaciones, foto de perfil, almacenamiento externo de imágenes, pruebas end-to-end con Playwright y dejar el sistema desplegado en producción con pipeline CI/CD y guía de UX/UI consolidada.

## 4. Punto de partida y flujo de trabajo acordado

- **Flujo de repositorios:** Cada historia se desarrolla en rama dedicada sobre fork derivado de `FelOnCrackZ/vive-zarzal-app`, se valida con `npm run lint` y `npm test` (incluyendo suite Playwright E2E) y se integra mediante Pull Request revisado antes de consolidar hacia `Cristianco9/vive-zarzal-app`.
- **Acciones de mejora incorporadas (de `ACT-RET-002`):**
  - `ACT-201`: Estimación de capacidad real en horas por integrante desde el Planning.
  - `ACT-202`: Secuenciación temprana de historias con migraciones compartidas (`#26`, `#27`, `#29`, `#31`).
  - `ACT-203`: Freeze de código 24 horas antes de la Sprint Review para pruebas de regresión, accesibilidad WCAG AA y despliegue en Render.

## 5. Elementos seleccionados (Sprint Backlog)

| ID | Issue / PR | Épica | Tipo | Historia / elemento | Responsable | Prioridad | SP |
|---|---|---|---|---|---|---|---|
| US-301 | `#25` (`PR #56`, `#57`) | EP-03 | Historia de Usuario | Búsqueda de publicaciones por título, descripción e ingredientes | Felipe Nuñez Navarro | Media | 2 |
| US-302 | `#26` (`PR #54`) | EP-06 | Historia de Usuario | Recuperación de contraseña por correo electrónico | Jorge Humberto Leyes Rojas | Media | 3 |
| US-303 | `#27` (`PR #68`) | EP-06 | Historia de Usuario | Verificación de correo electrónico obligatoria para publicar | Jesus Gabriel Ortiz Saac | Media | 3 |
| US-304 | `#28` (`PR #55`) | EP-02 | Historia de Usuario | Panel de métricas administrativas | Manuel Alejandro Mera Ruiz | Baja | 2 |
| US-305 | `#29` (`PR #58`) | EP-02 | Historia de Usuario | Auditoría de acciones administrativas (`audit_logs`) | Felipe Nuñez Navarro | Baja | 3 |
| US-306 | `#30` (`PR #59`) | EP-07 | Historia Técnica | Almacenamiento externo de imágenes compatible con S3 y script de migración | Felipe Nuñez Navarro | Baja | 2 |
| US-307 | `#31` (`PR #61`) | EP-06 | Historia de Usuario | Notificaciones por correo (Brevo SMTP) y preferencias de suscripción | Felipe Nuñez Navarro | Baja | 3 |
| US-308 | `#32` (`PR #62`) | EP-08 | Historia Técnica | Pruebas end-to-end de navegador con Playwright | Jorge Humberto Leyes Rojas | Baja | 3 |
| US-309 | `#33` (`PR #60`) | EP-07 | Historia Técnica | Protección CSRF en todos los formularios de la aplicación | Manuel Alejandro Mera Ruiz | Alta | 3 |
| US-310 | `#34` (`PR #64`) | EP-07 | Historia Técnica | Actualizar Sequelize / override de `uuid` (`^11.1.1`) para corregir alerta de seguridad | Felipe Nuñez Navarro | Media | 1 |
| US-311 | `#35` (`PR #65`) | EP-07 | Historia Técnica | Revisar vulnerabilidades de dependencias (`cross-spawn`) y documentar auditoría | Felipe Nuñez Navarro | Baja | 1 |
| US-312 | `#36` (`PR #63`) | EP-07 | Historia de Usuario | Límite de intentos (*rate limit*) en login y registro | Manuel Alejandro Mera Ruiz | Media | 2 |
| US-313 | `#37` (`PR #67`) | EP-08 | Historia Técnica | Seeders seguros e idempotentes separados para producción (`SEED_DEMO`) | Jorge Humberto Leyes Rojas | Media | 2 |
| US-314 | `PR #66` | EP-08 | Historia Técnica | Contenerización Docker, Docker Compose y pipeline CI/CD en GitHub Actions (GHCR) + despliegue Render | Felipe Nuñez Navarro | Alta | 3 |
| US-315 | `PR #69`–`#72` | EP-08 | Historia de Usuario | Contraste accesible WCAG AA, foto de perfil, fila de acciones en comentarios, guías UX y pulido visual final | Felipe Nuñez Navarro | Alta | 3 |

**Total:** 36 Story Points.

## 6. Descomposición de actividades por responsable

| ID | Issue / PR | Actividad | Responsable | Estimación |
|---|---|---|---|---|
| TASK-301 | `#25` | Implementar buscador en el feed principal por palabras clave en platos, recetas e ingredientes. | Felipe Nuñez Navarro | 2 h |
| TASK-302 | `#29` | Crear tabla y servicio de auditoría de acciones administrativas (`audit_logs`) y vista en `/admin`. | Felipe Nuñez Navarro | 3 h |
| TASK-303 | `#30` | Implementar adaptador de almacenamiento externo S3-compatible para imágenes y script de migración. | Felipe Nuñez Navarro | 3 h |
| TASK-304 | `#31` | Desarrollar envío de correos vía Brevo SMTP, preferencias de notificación y enlace de baja. | Felipe Nuñez Navarro | 4 h |
| TASK-305 | `#34`, `#35` | Parchear alertas de seguridad (`uuid`, `cross-spawn`) y documentar `ADR-SEQUELIZE-UUID.md` y `SECURITY-AUDIT.md`. | Felipe Nuñez Navarro | 2 h |
| TASK-306 | `PR #66`, `#69`–`#72` | Configurar Dockerfile, CI/CD con GHCR, despliegue en Render, WCAG AA, foto de perfil y guías UX (`docs/`). | Felipe Nuñez Navarro | 6 h |
| TASK-307 | `#26` | Implementar flujo completo de solicitud y restablecimiento de contraseña mediante token temporal por correo. | Jorge Humberto Leyes Rojas | 4 h |
| TASK-308 | `#32` | Configurar suite de pruebas end-to-end de navegador con Playwright y corregir manejo multipart con CSRF. | Jorge Humberto Leyes Rojas | 4 h |
| TASK-309 | `#37` | Separar seeders esenciales de producción de los datos demo (`SEED_DEMO=true`). | Jorge Humberto Leyes Rojas | 3 h |
| TASK-310 | `#28` | Implementar panel de métricas administrativas con indicadores clave del foro y moderación. | Manuel Alejandro Mera Ruiz | 3 h |
| TASK-311 | `#33` | Implementar protección CSRF global en formularios EJS y rutas POST/PUT/DELETE. | Manuel Alejandro Mera Ruiz | 4 h |
| TASK-312 | `#36` | Implementar middleware de limitación de intentos (*rate limit*) en autenticación y registro. | Manuel Alejandro Mera Ruiz | 3 h |
| TASK-313 | `#27` | Implementar migración, modelo, envío de enlace y verificación obligatoria de correo para publicar. | Jesus Gabriel Ortiz Saac | 8 h |

**Total estimado:** 51 h.

## 7. Criterios de aceptación (Formato Gherkin)

### US-301 (`#25`) — Búsqueda de publicaciones
* **Escenario 1: Filtrado por término de búsqueda**
  * **Dado que** existen publicaciones registradas en el foro
  * **Cuando** un visitante ingresa una palabra clave en la barra de búsqueda y presiona "Buscar"
  * **Entonces** el sistema filtra las publicaciones coincidentes por título, descripción o ingredientes y muestra un botón para limpiar el filtro.

### US-302 & US-303 (`#26`, `#27`) — Recuperación de contraseña y verificación de correo
* **Escenario 1: Verificación de correo electrónico**
  * **Dado que** un usuario se registra o actualiza su correo electrónico en el perfil
  * **Cuando** recibe el enlace de verificación y lo confirma
  * **Entonces** su cuenta queda marcada como verificada y se habilita la creación de nuevas publicaciones.
* **Escenario 2: Restablecimiento de contraseña**
  * **Dado que** un usuario olvidó su contraseña
  * **Cuando** solicita recuperación con su correo y abre el enlace con token válido
  * **Entonces** puede definir una nueva contraseña de forma segura.

### US-304 & US-305 (`#28`, `#29`) — Panel de métricas y auditoría administrativa
* **Escenario 1: Registro y consulta de auditoría y métricas**
  * **Dado que** un administrador o moderador ejecuta una acción crítica (cambio de rol, verificación, ocultamiento)
  * **Cuando** accede al panel de auditoría o al panel de métricas en `/admin`
  * **Entonces** visualiza el historial trazable de acciones y los indicadores actualizados de la plataforma.

### US-306, US-313 & US-314 (`#30`, `#37`, `PR #66`) — Infraestructura, seeders de producción y despliegue CI/CD
* **Escenario 1: Despliegue automatizado y seeders seguros**
  * **Dado que** se integra un cambio en `main`
  * **Cuando** se ejecuta el workflow de GitHub Actions y se despliega la imagen en Render con PostgreSQL
  * **Entonces** los seeders esenciales se ejecutan de forma idempotente sin sobreescribir datos existentes.

### US-307 (`#31`) — Notificaciones por correo y preferencias
* **Escenario 1: Gestión de preferencias de correo**
  * **Dado que** un usuario autenticado ingresa a sus preferencias de notificación
  * **Cuando** activa o desactiva alertas por correo electrónico
  * **Entonces** el sistema respeta su configuración en cada envío SMTP.

### US-308, US-309, US-310, US-311 & US-312 (`#32`–`#36`) — Seguridad y calidad E2E
* **Escenario 1: Protección CSRF, rate limiting y pruebas Playwright**
  * **Dado que** los formularios incluyen token `_csrf` y las rutas de autenticación aplican límite de intentos
  * **Cuando** se ejecuta la suite de pruebas unitarias, integración y Playwright E2E
  * **Entonces** todas las pruebas pasan sin vulnerabilidades críticas pendientes.

### US-315 (`PR #69`–`#72`) — Accesibilidad WCAG AA, foto de perfil y consistencia UX
* **Escenario 1: Experiencia accesible y consistente en producción**
  * **Dado que** el usuario navega por vistas públicas, perfil o administración
  * **Cuando** sube su foto de perfil, crea una publicación o interactúa con formularios
  * **Entonces** el contraste cumple WCAG AA, las tarjetas y encabezados `<h1>` mantienen jerarquía uniforme y los botones muestran estados de carga claros.

## 8. Definición de terminado (Definition of Done)

- [x] Cumple criterios de aceptación en formato Gherkin.
- [x] `npm run lint`, `npm test` (288 pruebas) y suite E2E Playwright pasan sin errores.
- [x] Pull Request revisado e integrado en `FelOnCrackZ/vive-zarzal-app` y consolidado en `Cristianco9/vive-zarzal-app`.
- [x] Documentación técnica, seguridad (`SECURITY-AUDIT.md`, `ADR-SEQUELIZE-UUID.md`) y guías UX actualizadas.
- [x] Issue cerrado y movido a `Done` en GitHub Projects.

## 9. Plan de trabajo

| Fecha | Actividad |
|---|---|
| 2026-12-02 | Sprint Planning, priorización de seguridad y cuentas en tablero GitHub Projects |
| 2026-12-03 al 2026-12-08 | Desarrollo de búsqueda (`#25`), recuperación de contraseña (`#26`), métricas (`#28`) y auditoría (`#29`) |
| 2026-12-09 al 2026-12-12 | Almacenamiento S3 (`#30`), CSRF (`#33`), correo/preferencias (`#31`), rate limit (`#36`), E2E (`#32`), Docker/CI/CD (`PR #66`) y seeders prod (`#37`) |
| 2026-12-13 al 2026-12-15 | Verificación de correo (`#27`), accesibilidad WCAG AA (`PR #69`–`#70`), foto de perfil (`PR #72`), pulido UX/UI, despliegue en Render y cierre del Sprint 3 |

## 10. Aprobación

| Participante | Rol | Fecha |
|---|---|---|
| Cristian Camilo Cortes Ortiz | Product Owner | 2026-12-02 |
| Felipe Nuñez Navarro | Scrum Master | 2026-12-02 |
| Jorge Humberto Leyes Rojas | Developer | 2026-12-02 |
| Manuel Alejandro Mera Ruiz | Developer | 2026-12-02 |
| Jesus Gabriel Ortiz Saac | Developer | 2026-12-02 |
