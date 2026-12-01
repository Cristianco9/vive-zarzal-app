# Bitácora de Seguimiento Diario (Daily Scrum) — Sprint 2

## 1. Información general

| Campo | Información |
|---|---|
| Código del documento | ACT-DLY-002 |
| Proyecto | Vive Zarzal App |
| Sprint | Sprint 2 |
| Modalidad de seguimiento | Asíncrona (canal del equipo) + actualización en GitHub Projects |
| Scrum Master | Felipe Nuñez Navarro (2460817) |
| GitHub Project | `https://github.com/users/FelOnCrackZ/projects/2` |

## 2. Propósito del registro

Evidenciar la sincronización periódica del equipo de desarrollo durante la ejecución del Sprint 2 (en cumplimiento de la acción de mejora `ACT-003` de la retrospectiva del Sprint 1), monitoreando el avance hacia el *Sprint Goal*, el movimiento del tablero Kanban y la resolución oportuna de impedimentos.

---

## 3. Registro de sesiones de sincronización

### Sesión 1 — Fecha: `2026-11-24` (Inicio de ejecución)

| Integrante | ¿Qué se hizo desde la última sesión? | ¿Qué se hará hoy / próximos 2 días? | Impedimentos / Bloqueos |
|---|---|---|---|
| **Felipe Nuñez Navarro** | Cierre formal del Sprint 1, configuración del Sprint Backlog en GitHub Projects y listado de favoritos en perfil (`#9`). | Iniciar panel de gestión de roles de usuarios (`#2`) y seeder de ubicaciones (`#15`). | Ninguno. |
| **Jorge Humberto Leyes Rojas** | Verificación de restauración e idempotencia de seeders (`#16`) y revisión de modelos de categorías/etiquetas. | Desarrollar CRUD administrativo de categorías y etiquetas (`#3`). | Ninguno. |
| **Manuel Alejandro Mera Ruiz** | Verificación de código base del foro (`#17`) y sincronización del fork con `FelOnCrackZ/vive-zarzal-app`. | Implementar formulario de documentos de usuario (`#10`). | Ninguno. |
| **Jesus Gabriel Ortiz Saac** | Revisión de modelos de publicaciones y relaciones muchos-a-muchos para etiquetas. | Implementar asignación y visualización de etiquetas en publicaciones (`#6`). | Ninguno. |

---

### Sesión 2 — Fecha: `2026-11-26` (Seguimiento intermedio 1)

| Integrante | ¿Qué se hizo desde la última sesión? | ¿Qué se hará hoy / próximos 2 días? | Impedimentos / Bloqueos |
|---|---|---|---|
| **Felipe Nuñez Navarro** | Completado e integrado panel de roles (`#2` / `PR #39`) y ampliación del seeder de ubicaciones (`#15` / `PR #43`). | Desarrollar cola de revisión de reportes para moderadores (`#5`). | Ninguno. |
| **Jorge Humberto Leyes Rojas** | Completado CRUD de categorías y etiquetas (`#3` / `PR #38`). | Implementar carga de soportes de documentos de usuario (`#11`). | Coordinación con Manuel por estructura del modelo de documentos (`#10` y `#11`). |
| **Manuel Alejandro Mera Ruiz** | Completado formulario de documentos de usuario (`#10` / `PR #42`). | Desarrollar selectores dependientes país $\rightarrow$ departamento $\rightarrow$ ciudad (`#14`). | Resuelta dependencia con el seeder de ubicaciones (`#15`). |
| **Jesus Gabriel Ortiz Saac** | Avance en lógica de etiquetas en publicaciones (`#6`) y preparación de pruebas unitarias. | Finalizar PR de etiquetas (`#45`) y arrancar filtros/páginas por etiqueta (`#7`). | Ninguno. |

---

### Sesión 3 — Fecha: `2026-11-29` (Seguimiento intermedio 2)

| Integrante | ¿Qué se hizo desde la última sesión? | ¿Qué se hará hoy / próximos 2 días? | Impedimentos / Bloqueos |
|---|---|---|---|
| **Felipe Nuñez Navarro** | Integrada cola de reportes (`#5` / `PR #40`, `#41`); finalizando verificación de documentos (`#12`) y direcciones (`#13`). | Hacer merge de `PR #47` y `PR #49` y revisar PRs del equipo. | Ninguno. |
| **Jorge Humberto Leyes Rojas** | Integrada carga de soportes (`#11` / `PR #44`) y desarrollada creación automática de notificaciones (`#23` / `PR #48`). | Verificar integración de notificaciones y apoyar pruebas finales. | Ninguno. |
| **Manuel Alejandro Mera Ruiz** | Integrados selectores dependientes de ubicación (`#14` / `PR #46`). | Implementar paginación del feed (`#24`). | Ninguno. |
| **Jesus Gabriel Ortiz Saac** | Integradas etiquetas en publicaciones (`#6` / `PR #45`, `PR #50`). | Finalizar filtros y páginas por etiqueta y categoría (`#7` / `PR #51`). | Ninguno. |

---

### Sesión 4 — Fecha: `2026-12-01` (Sincronización de cierre del Sprint 2)

| Integrante | ¿Qué se hizo desde la última sesión? | ¿Qué se hará hoy (cierre)? | Impedimentos / Bloqueos |
|---|---|---|---|
| **Felipe Nuñez Navarro** | Integradas direcciones (`#13` / `PR #47`) y verificación de documentos (`#12` / `PR #49`). | Integrar PR de paginación (`#24`), cerrar documentación del Sprint 2 y enviar PR único a `Cristianco9`. | Ninguno. |
| **Jorge Humberto Leyes Rojas** | Integradas notificaciones automáticas (`#23` / `PR #48`). | Validar tablero Kanban en `Done` y participar en Sprint Review y Retrospectiva. | Ninguno. |
| **Manuel Alejandro Mera Ruiz** | Finalizando implementación y pruebas de paginación del feed (`#24`). | Subir y fusionar PR de `#24` antes del cierre del sprint. | Ninguno. |
| **Jesus Gabriel Ortiz Saac** | Integrados filtros y páginas por etiqueta (`#7` / `PR #51`). | Ejecutar validación final de `npm run lint` y `npm test` en `main`. | Ninguno. |

---

## 4. Resumen de impedimentos gestionados en el Sprint

| ID | Fecha detección | Impedimento reportado | Responsable de gestión | Resolución / Estado |
|---|---|---|---|---|
| IMP-201 | 2026-11-26 | Dependencia de migraciones y campos entre formulario de documentos (`#10`) y carga de soportes (`#11`) | Manuel Alejandro Mera Ruiz y Jorge Humberto Leyes Rojas | Resuelto mediante revisión conjunta de la migración antes del merge de `PR #42` y `PR #44`. |
| IMP-202 | 2026-11-26 | Necesidad de contar con todos los departamentos y ciudades de Colombia para probar selectores dependientes (`#14`) | Felipe Nuñez Navarro | Resuelto priorizando e integrando `PR #43` (`#15`) antes de validar `#14`. |