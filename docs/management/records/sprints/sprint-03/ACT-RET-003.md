# Acta de Retrospectiva del Sprint 3

## 1. Información general

| Campo | Información |
|---|---|
| Código del documento | ACT-RET-003 |
| Proyecto | Vive Zarzal App |
| Sprint | Sprint 3 |
| Fecha de retrospectiva | 2026-12-15 |
| Hora de inicio | 11:05 a. m. |
| Hora de finalización | 11:35 a. m. |
| Modalidad | Remota |
| Scrum Master | Felipe Nuñez Navarro (2460817) |
| Repositorio central del equipo | `https://github.com/FelOnCrackZ/vive-zarzal-app` |
| GitHub Project | `https://github.com/users/FelOnCrackZ/projects/2` |

## 2. Objetivo de la reunión

Evaluar el desempeño del equipo en el Sprint 3 y el cierre global del proyecto, verificar el cumplimiento de las acciones de mejora definidas tras el Sprint 2, documentar la distribución real de capacidad y sintetizar las lecciones aprendidas de todo el desarrollo.

## 3. Participantes

| Nombre completo | Rol | Asistencia |
|---|---|---|
| Felipe Nuñez Navarro (2460817) | Scrum Master | Presente |
| Jorge Humberto Leyes Rojas (2460809) | Developer | Presente |
| Manuel Alejandro Mera Ruiz (2460971) | Developer | Presente |
| Jesus Gabriel Ortiz Saac (2369566) | Developer | Presente |

## 4. Evaluación general del Sprint

* **Nivel de cumplimiento del Sprint Goal:** 100% (15 de 15 elementos completados; 36 Story Points entregados).
* **Evaluación de acciones del Sprint anterior:**
  * `ACT-201` (estimar capacidad real en horas por integrante en Planning): **Cumplida.** Se equilibró la asignación de historias según disponibilidad horaria real.
  * `ACT-202` (secuenciar historias con migraciones compartidas en los primeros días): **Cumplida.** Las migraciones de verificación de correo (`#27`) y auditoría (`#29`) se integraron sin colisiones.
  * `ACT-203` (freeze de funcionalidades antes del cierre para pruebas y despliegue): **Cumplida.** Permitió ejecutar las 288 pruebas, validar WCAG AA, configurar Render + Brevo SMTP y pulir las microcopias UX.

### Gestión de capacidad y distribución de carga del equipo

| Integrante | Rol | Issues / PRs asignados | SP | Horas est. | Observación de capacidad y aporte |
|---|---|---|---|---|---|
| **Felipe Nuñez Navarro** | Scrum Master / Dev | `#25`, `#29`, `#30`, `#31`, `#34`, `#35`, `PR #66`, `PR #69`–`#72` | 18 SP | 22 h | Lideró la arquitectura DevOps (Docker, CI/CD GHCR, despliegue en Render y Brevo SMTP), seguridad de dependencias, almacenamiento S3, auditoría, notificaciones por correo y refinamiento UX/UI final. |
| **Jorge Humberto Leyes Rojas** | Developer | `#26`, `#32`, `#37` | 8 SP | 11 h | Implementó la recuperación de contraseña, la suite end-to-end con Playwright y la separación de seeders seguros para producción. |
| **Manuel Alejandro Mera Ruiz** | Developer | `#28`, `#33`, `#36` | 7 SP | 10 h | Desarrolló la protección CSRF global en formularios, el rate limiting en autenticación y el panel de métricas administrativas. |
| **Jesus Gabriel Ortiz Saac** | Developer | `#27` (`PR #68`) | 3 SP | 8 h | Implementó de extremo a extremo la verificación de correo electrónico obligatoria para publicar, actualizó el diagrama ER (25 tablas) y su documentación técnica. |

## 5. ¿Qué funcionó bien?

| ID | Aspecto positivo | Impacto en el equipo |
|---|---|---|
| POS-301 | Automatización completa de calidad y despliegue mediante GitHub Actions, Docker y GHCR | Redujo errores manuales al integrar 21 Pull Requests (`PR #52` a `PR #72`) y agilizó la puesta en marcha en Render |
| POS-302 | Cobertura integral de seguridad y pruebas (CSRF, rate limit, auditoría, 288 tests + Playwright E2E) | Garantizó estabilidad ante regresiones y cumplimiento de estándares de seguridad web |
| POS-303 | Revisión detallada de UX/UI, accesibilidad WCAG AA y guía de voz y tono antes del cierre | Elevó la calidad visual y la claridad de microcopias en todas las pantallas públicas y administrativas |

## 6. ¿Qué dificultades encontramos?

| ID | Dificultad identificada | Causa probable | Impacto |
|---|---|---|---|
| IMP-301 | Interacción entre el middleware CSRF y formularios `multipart/form-data` en creación de publicaciones y foto de perfil | Orden de parseo del cuerpo `multipart` antes de validar `_csrf` | Requirió ajustes específicos en controladores de publicación y avatar (`46eb7f1`, `785a9c0`) |
| IMP-302 | Almacenamiento efímero en disco en el plan gratuito de Render tras cada nuevo deploy | Naturaleza efímera de los contenedores en la nube sin bucket externo activo en demo | Requirió re-subir imágenes de prueba tras el último despliegue y documentar el soporte S3 (`#30`) |
| IMP-303 | Autorización de IP dinámica en Brevo SMTP para el envío de correos desde Render | Restricción de seguridad por IP en el proveedor SMTP | Se resolvió autorizando la IP de salida en Brevo y verificando los correos reales |

## 7. Lecciones aprendidas y recomendaciones futuras (Cierre del proyecto)

| ID | Lección aprendida / Recomendación | Alcance |
|---|---|---|
| LEC-301 | Mantener un flujo estricto de ramas por issue, revisión cruzada de PRs y CI/CD automatizado permite escalar un equipo de 4 desarrolladores sin romper `main` | Ingeniería de Software / DevOps |
| LEC-302 | Incorporar desde el diseño inicial una guía escrita de voz, tono y accesibilidad WCAG AA evita retrabajos visuales en el último sprint | Diseño de Interfaces y UX |
| LEC-303 | Activar un bucket S3/Cloudflare R2 en producción utilizando el adaptador ya implementado en `#30` garantizará persistencia permanente de archivos multimedia entre redeploys | Evolución futura de infraestructura |

## 8. Validación del acta

| Participante | Rol | Fecha |
|---|---|---|
| Felipe Nuñez Navarro | Scrum Master | 2026-12-15 |
| Jorge Humberto Leyes Rojas | Developer | 2026-12-15 |
| Manuel Alejandro Mera Ruiz | Developer | 2026-12-15 |
| Jesus Gabriel Ortiz Saac | Developer | 2026-12-15 |
