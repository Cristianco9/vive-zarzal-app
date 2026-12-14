# Acta de Planificación del Sprint 2

## 1. Información general

| Campo | Información |
|---|---|
| Código del documento | ACT-SP-002 |
| Proyecto | Vive Zarzal App |
| Sprint | Sprint 2 |
| Fecha de reunión | 2026-11-23 |
| Hora de inicio | 7:00 p. m. |
| Hora de finalización | 8:30 p. m. |
| Modalidad | Remota |
| Duración del Sprint | 2026-11-23 al 2026-12-01 |
| Scrum Master | Felipe Nuñez Navarro (2460817) |
| Product Owner | Cristian Camilo Cortes Ortiz |
| Repositorio de referencia | `https://github.com/Cristianco9/vive-zarzal-app` |
| Repositorio central del equipo | `https://github.com/FelOnCrackZ/vive-zarzal-app` |
| GitHub Project | `https://github.com/users/FelOnCrackZ/projects/2` |

## 2. Participantes

| Nombre completo | Identificación | Rol | Asistencia |
|---|---|---|---|
| Cristian Camilo Cortes Ortiz | No aplica | Product Owner | Presente |
| Felipe Nuñez Navarro | 2460817 | Scrum Master | Presente |
| Jorge Humberto Leyes Rojas | 2460809 | Developer | Presente |
| Manuel Alejandro Mera Ruiz | 2460971 | Developer | Presente |
| Jesus Gabriel Ortiz Saac | 2369566 | Developer | Presente |

## 3. Objetivo del Sprint

**Sprint Goal:** consolidar los módulos funcionales de administración y moderación (roles, categorías, etiquetas y cola de reportes), habilitar la gestión de identidad y ubicaciones de usuario (documentos, direcciones y catálogo de Colombia), y enriquecer la exploración del foro mediante etiquetas, filtros, favoritos en perfil, notificaciones automáticas y paginación del feed.

## 4. Punto de partida y flujo de trabajo acordado

- **Flujo de repositorios:** Los desarrolladores trabajan sobre forks derivados del repositorio central del Scrum Master (`FelOnCrackZ/vive-zarzal-app`), integrando cada historia mediante Pull Request revisado antes de generar el Pull Request único de cierre hacia `Cristianco9/vive-zarzal-app`.
- **Acciones de mejora incorporadas (de `ACT-RET-001`):** Asignación explícita de responsables desde el Planning (`ACT-001`), revisión cruzada obligatoria en cada PR (`ACT-002`) y bitácora periódica de Dailies (`ACT-003`).

## 5. Elementos seleccionados (Sprint Backlog)

| ID | Issue / PR | Épica | Tipo | Historia / elemento | Responsable | Prioridad | SP |
|---|---|---|---|---|---|---|---|
| US-201 | `#2` (`PR #39`) | EP-02 | Historia de Usuario | Panel de administración: gestión de roles de usuarios | Felipe Nuñez Navarro | Alta | 3 |
| US-202 | `#3` (`PR #38`) | EP-02 | Historia de Usuario | Panel de administración: CRUD de categorías y etiquetas | Jorge Humberto Leyes Rojas | Alta | 3 |
| US-203 | `#5` (`PR #40`, `#41`) | EP-02 | Historia de Usuario | Reportes: cola de revisión para moderadores | Felipe Nuñez Navarro | Alta | 3 |
| US-204 | `#6` (`PR #45`, `#50`) | EP-03 | Historia de Usuario | Etiquetas en publicaciones | Jesus Gabriel Ortiz Saac | Alta | 2 |
| US-205 | `#7` (`PR #51`) | EP-03 | Historia de Usuario | Filtros y páginas por etiqueta | Jesus Gabriel Ortiz Saac | Alta | 2 |
| US-206 | `#9` (`PR #20`) | EP-03 | Historia de Usuario | Favoritos: listado en el perfil | Felipe Nuñez Navarro | Alta | 2 |
| US-207 | `#10` (`PR #42`) | EP-04 | Historia de Usuario | Formulario de documentos de usuario | Manuel Alejandro Mera Ruiz | Media | 2 |
| US-208 | `#11` (`PR #44`) | EP-04 | Historia de Usuario | Carga de soportes de documentos | Jorge Humberto Leyes Rojas | Media | 3 |
| US-209 | `#12` (`PR #49`) | EP-04 | Historia de Usuario | Verificación de documentos por administrador | Felipe Nuñez Navarro | Media | 3 |
| US-210 | `#13` (`PR #47`) | EP-04 | Historia de Usuario | Gestión de direcciones de usuario | Felipe Nuñez Navarro | Media | 2 |
| US-211 | `#14` (`PR #46`) | EP-04 | Historia de Usuario | Selectores dependientes país $\rightarrow$ departamento $\rightarrow$ ciudad | Manuel Alejandro Mera Ruiz | Media | 2 |
| US-212 | `#15` (`PR #43`) | EP-04 | Historia Técnica | Ampliar el seeder de ubicaciones | Felipe Nuñez Navarro | Media | 2 |
| US-213 | `#16` | EP-05 | Historia Técnica | Restauración y verificación de seeders base (`fix(db): restore seeders`) | Jorge Humberto Leyes Rojas | Alta | 1 |
| US-214 | `#17` | EP-05 | Historia Técnica | Restauración y verificación de código base del foro (`fix: restore forum code`) | Manuel Alejandro Mera Ruiz | Alta | 1 |
| US-215 | `#23` (`PR #48`) | EP-05 | Historia Técnica | Notificaciones: creación automática | Jorge Humberto Leyes Rojas | Media | 2 |
| US-216 | `#24` | EP-03 | Historia de Usuario | Paginación del feed | Manuel Alejandro Mera Ruiz | Alta | 2 |

**Total:** 35 Story Points.

## 6. Descomposición de actividades por responsable

| ID | Issue | Actividad | Responsable | Estimación |
|---|---|---|---|---|
| TASK-201 | `#2` | Implementar vista, controlador y rutas del panel de gestión de roles de usuarios. | Felipe Nuñez Navarro | 4 h |
| TASK-202 | `#5` | Desarrollar cola de revisión de reportes y ocultamiento de contenido moderado. | Felipe Nuñez Navarro | 4 h |
| TASK-203 | `#9` | Implementar vista y consulta de publicaciones favoritas en el perfil del usuario. | Felipe Nuñez Navarro | 2 h |
| TASK-204 | `#12` | Implementar flujo de verificación y aprobación/rechazo de documentos por administrador. | Felipe Nuñez Navarro | 3 h |
| TASK-205 | `#13` | Desarrollar CRUD de gestión de direcciones de usuario. | Felipe Nuñez Navarro | 3 h |
| TASK-206 | `#15` | Ampliar seeder de ubicaciones con todos los departamentos de Colombia y ciudades principales. | Felipe Nuñez Navarro | 2 h |
| TASK-207 | `#3` | Implementar CRUD completo de categorías y etiquetas en el panel administrativo. | Jorge Humberto Leyes Rojas | 4 h |
| TASK-208 | `#11` | Desarrollar carga y almacenamiento seguro de soportes documentales de usuario. | Jorge Humberto Leyes Rojas | 4 h |
| TASK-209 | `#16` | Verificar restauración e idempotencia de seeders eliminados en base de datos. | Jorge Humberto Leyes Rojas | 2 h |
| TASK-210 | `#23` | Implementar servicio de creación automática de notificaciones del sistema. | Jorge Humberto Leyes Rojas | 3 h |
| TASK-211 | `#10` | Desarrollar formulario de registro y edición de documentos de identidad de usuario. | Manuel Alejandro Mera Ruiz | 3 h |
| TASK-212 | `#14` | Implementar selectores dependientes dinámicos país $\rightarrow$ departamento $\rightarrow$ ciudad. | Manuel Alejandro Mera Ruiz | 4 h |
| TASK-213 | `#17` | Verificar restauración de controladores y vistas del foro sin conflictos en `main`. | Manuel Alejandro Mera Ruiz | 2 h |
| TASK-214 | `#24` | Implementar paginación en el controlador y vista principal del feed de publicaciones. | Manuel Alejandro Mera Ruiz | 3 h |
| TASK-215 | `#6` | Implementar asignación y visualización de etiquetas en publicaciones junto con sus pruebas. | Jesus Gabriel Ortiz Saac | 5 h |
| TASK-216 | `#7` | Desarrollar rutas y vistas de filtrado y páginas dedicadas por etiqueta y categoría. | Jesus Gabriel Ortiz Saac | 5 h |

**Total estimado:** 52 h.

## 7. Criterios de aceptación (Formato Gherkin)

### US-201 (`#2`) — Panel de administración: gestión de roles de usuarios
* **Escenario 1: Asignación o cambio de rol por administrador**
  * **Dado que** un usuario con rol `admin` accede al panel de gestión de usuarios
  * **Cuando** selecciona un usuario y actualiza sus roles asignados
  * **Entonces** el sistema persiste los cambios en `user_roles` y refleja los nuevos permisos de inmediato.

### US-202 (`#3`) — Panel de administración: CRUD de categorías y etiquetas
* **Escenario 1: Creación y edición de categorías o etiquetas**
  * **Dado que** un administrador autenticado ingresa al módulo de categorías y etiquetas
  * **Cuando** crea, edita o elimina una categoría o etiqueta válida
  * **Entonces** el catálogo se actualiza en la base de datos y queda disponible en los formularios del foro.

### US-203 (`#5`) — Reportes: cola de revisión para moderadores
* **Escenario 1: Revisión y ocultamiento de contenido reportado**
  * **Dado que** existen reportes pendientes en la cola de moderación y un moderador o administrador los inspecciona
  * **Cuando** marca un reporte como resuelto y ejecuta la acción de ocultar contenido
  * **Entonces** el estado del reporte cambia a atendido y la publicación o comentario deja de ser visible públicamente.

### US-204 & US-205 (`#6`, `#7`) — Etiquetas en publicaciones y filtros por etiqueta/categoría
* **Escenario 1: Publicación con etiquetas y navegación filtrada**
  * **Dado que** una publicación tiene una o más etiquetas asociadas
  * **Cuando** un visitante selecciona una etiqueta o filtra por categoría en el foro
  * **Entonces** el sistema muestra únicamente las publicaciones asociadas a dicha etiqueta o categoría.

### US-206 (`#9`) — Favoritos: listado en el perfil
* **Escenario 1: Consulta de favoritos guardados en perfil**
  * **Dado que** un miembro autenticado ha marcado publicaciones como favoritas
  * **Cuando** accede a la sección de favoritos dentro de su perfil
  * **Entonces** visualiza el listado actualizado de sus publicaciones guardadas con enlace directo a cada una.

### US-207, US-208 & US-209 (`#10`, `#11`, `#12`) — Documentos, soportes y verificación
* **Escenario 1: Registro y carga de soporte documental por usuario**
  * **Dado que** un miembro autenticado completa el formulario de documentos y adjunta un archivo de soporte válido
  * **Cuando** envía el formulario
  * **Entonces** el sistema almacena los datos y el archivo en estado pendiente de verificación.
* **Escenario 2: Verificación por administrador**
  * **Dado que** un documento se encuentra en estado pendiente
  * **Cuando** un administrador revisa el soporte y lo aprueba o rechaza
  * **Entonces** el estado del documento se actualiza y queda registrado el resultado de la verificación.

### US-210, US-211 & US-212 (`#13`, `#14`, `#15`) — Ubicaciones, selectores dependientes y direcciones
* **Escenario 1: Selección jerárquica de ubicación y guardado de dirección**
  * **Dado que** la base de datos cuenta con los departamentos y ciudades de Colombia sembrados (`#15`)
  * **Cuando** un usuario selecciona un país, luego un departamento y una ciudad en los selectores dependientes y guarda su dirección
  * **Entonces** el sistema filtra dinámicamente cada nivel y registra la dirección asociada al usuario.

### US-213 & US-214 (`#16`, `#17`) — Integridad de seeders y código base del foro
* **Escenario 1: Ejecución consistente de seeders y rutas del foro**
  * **Dado que** se han restaurado los seeders y archivos del foro
  * **Cuando** se ejecutan migraciones, seeders y pruebas automatizadas
  * **Entonces** el sistema opera sin errores de integridad ni regresiones.

### US-215 (`#23`) — Notificaciones: creación automática
* **Escenario 1: Generación automática de notificación**
  * **Dado que** ocurre un evento relevante para un usuario (como interacción o resolución sobre su contenido)
  * **Cuando** el controlador procesa la acción
  * **Entonces** se crea automáticamente un registro de notificación visible para el usuario destinatario.

### US-216 (`#24`) — Paginación del feed
* **Escenario 1: Navegación paginada de publicaciones**
  * **Dado que** existen más publicaciones en el feed que el límite configurado por página
  * **Cuando** un usuario navega entre las páginas del feed (`?page=2`, etc.)
  * **Entonces** el sistema muestra el subconjunto correspondiente de publicaciones y los controles de página anterior/siguiente.

## 8. Definición de terminado (Definition of Done)

- [x] Cumple criterios de aceptación en formato Gherkin.
- [x] `npm run lint` y `npm test` pasan sin errores.
- [x] Pull Request integrado en `FelOnCrackZ/vive-zarzal-app` con revisión cruzada.
- [x] Documentación y diagramas actualizados si hubo cambios de modelo/migración.
- [x] Issue cerrado y movido a `Done` en GitHub Projects.

## 9. Plan de trabajo

| Fecha | Actividad |
|---|---|
| 2026-11-23 | Sprint Planning, sincronización de forks y asignación de issues en tablero |
| 2026-11-24 al 2026-11-26 | Desarrollo de administración (`#2`, `#3`), reportes (`#5`), favoritos en perfil (`#9`) y base (`#16`, `#17`) |
| 2026-11-27 al 2026-11-29 | Etiquetas/filtros (`#6`, `#7`), documentos (`#10`, `#11`, `#12`) y ubicaciones/direcciones (`#13`, `#14`, `#15`) |
| 2026-11-30 al 2026-12-01 | Notificaciones (`#23`), paginación del feed (`#24`), pruebas, revisión de PRs y cierre del Sprint 2 |

## 10. Aprobación

| Participante | Rol | Fecha |
|---|---|---|
| Cristian Camilo Cortes Ortiz | Product Owner | 2026-11-23 |
| Felipe Nuñez Navarro | Scrum Master | 2026-11-23 |
| Jorge Humberto Leyes Rojas | Developer | 2026-11-23 |
| Manuel Alejandro Mera Ruiz | Developer | 2026-11-23 |
| Jesus Gabriel Ortiz Saac | Developer | 2026-11-23 |