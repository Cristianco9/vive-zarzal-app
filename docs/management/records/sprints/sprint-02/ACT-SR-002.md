# Acta de Revisión del Sprint 2

## 1. Información general

| Campo | Información |
|---|---|
| Código del documento | ACT-SR-002 |
| Proyecto | Vive Zarzal App |
| Sprint | Sprint 2 |
| Fecha de revisión | 2026-12-01 |
| Hora de inicio | 11:30 a. m. |
| Hora de finalización | 12:15 p. m. |
| Modalidad | Remota |
| Scrum Master | Felipe Nuñez Navarro (2460817) |
| Product Owner | Cristian Camilo Cortes Ortiz |
| Repositorio de referencia | `https://github.com/Cristianco9/vive-zarzal-app` |
| Repositorio central del equipo | `https://github.com/FelOnCrackZ/vive-zarzal-app` |
| GitHub Project | `https://github.com/users/FelOnCrackZ/projects/2` |

## 2. Objetivo de la reunión

Inspeccionar el Incremento desarrollado durante el Sprint 2, verificar el cumplimiento de los criterios de aceptación en formato Gherkin de todos los issues comprometidos y validar la consolidación del trabajo en el repositorio central del equipo previo al Pull Request final hacia el Product Owner.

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

Consolidar los módulos funcionales de administración y moderación (roles, categorías, etiquetas y cola de reportes), habilitar la gestión de identidad y ubicaciones de usuario (documentos, direcciones y catálogo de Colombia), y enriquecer la exploración del foro mediante etiquetas, filtros, favoritos en perfil, notificaciones automáticas y paginación del feed.

**Nivel de cumplimiento:**

**100% completado (16 de 16 elementos planificados completados; 35 Story Points entregados).**

## 5. Revisión de los elementos del Sprint Backlog

| ID | Issue | Elemento seleccionado | Responsable | Estado | SP | PR asociado |
|---|---|---|---|---|---|---|
| US-201 | `#2` | Panel de administración: gestión de roles de usuarios | Felipe Nuñez Navarro | Completado | 3 | `PR #39` |
| US-202 | `#3` | Panel de administración: CRUD de categorías y etiquetas | Jorge Humberto Leyes Rojas | Completado | 3 | `PR #38` |
| US-203 | `#5` | Reportes: cola de revisión para moderadores | Felipe Nuñez Navarro | Completado | 3 | `PR #40`, `PR #41` |
| US-204 | `#6` | Etiquetas en publicaciones | Jesus Gabriel Ortiz Saac | Completado | 2 | `PR #45`, `PR #50` |
| US-205 | `#7` | Filtros y páginas por etiqueta | Jesus Gabriel Ortiz Saac | Completado | 2 | `PR #51` |
| US-206 | `#9` | Favoritos: listado en el perfil | Felipe Nuñez Navarro | Completado | 2 | `PR #20` |
| US-207 | `#10` | Formulario de documentos de usuario | Manuel Alejandro Mera Ruiz | Completado | 2 | `PR #42` |
| US-208 | `#11` | Carga de soportes de documentos | Jorge Humberto Leyes Rojas | Completado | 3 | `PR #44` |
| US-209 | `#12` | Verificación de documentos por administrador | Felipe Nuñez Navarro | Completado | 3 | `PR #49` |
| US-210 | `#13` | Gestión de direcciones de usuario | Felipe Nuñez Navarro | Completado | 2 | `PR #47` |
| US-211 | `#14` | Selectores dependientes país $\rightarrow$ departamento $\rightarrow$ ciudad | Manuel Alejandro Mera Ruiz | Completado | 2 | `PR #46` |
| US-212 | `#15` | Ampliar el seeder de ubicaciones | Felipe Nuñez Navarro | Completado | 2 | `PR #43` |
| US-213 | `#16` | Restauración y verificación de seeders base | Jorge Humberto Leyes Rojas | Completado | 1 | `PR #16` (verificado) |
| US-214 | `#17` | Restauración y verificación de código base del foro | Manuel Alejandro Mera Ruiz | Completado | 1 | `PR #17` (verificado) |
| US-215 | `#23` | Notificaciones: creación automática | Jorge Humberto Leyes Rojas | Completado | 2 | `PR #48` |
| US-216 | `#24` | Paginación del feed | Manuel Alejandro Mera Ruiz | Completado | 2 | Integrado al cierre |

**Total de Story Points planificados:** 35  
**Total de Story Points completados:** 35 (Velocidad del Sprint 2: 35 SP)

## 6. Incremento desarrollado

Funcionalidades entregadas e integradas en `FelOnCrackZ/vive-zarzal-app` (`main`):

| ID | Módulo / Funcionalidad | Descripción | Evidencia |
|---|---|---|---|
| INC-201 | Administración y Moderación | Gestión de roles de usuario (`#2`), CRUD de categorías y etiquetas (`#3`) y cola de moderación con ocultamiento de contenido (`#5`) | `PR #38`, `PR #39`, `PR #40`, `PR #41` |
| INC-202 | Exploración, Etiquetas y Feed | Etiquetas en publicaciones (`#6`), filtros/páginas por etiqueta (`#7`), listado de favoritos en perfil (`#9`) y paginación del feed (`#24`) | `PR #20`, `PR #45`, `PR #50`, `PR #51`, `#24` |
| INC-203 | Identidad y Documentación | Formulario de documentos (`#10`), carga de archivos de soporte (`#11`) y panel de verificación administrativa (`#12`) | `PR #42`, `PR #44`, `PR #49` |
| INC-204 | Ubicaciones y Direcciones | Seeder completo de departamentos y ciudades de Colombia (`#15`), selectores jerárquicos (`#14`) y CRUD de direcciones (`#13`) | `PR #43`, `PR #46`, `PR #47` |
| INC-205 | Notificaciones y Estabilidad | Creación automática de notificaciones (`#23`) y validación integral de seeders y foro (`#16`, `#17`) | `PR #48`, `npm test` |

## 7. Validación de criterios de aceptación y evidencias técnicas

- **Criterios Gherkin:** Validados satisfactoriamente para las 16 historias/tareas (`US-201` a `US-216`).
- **Calidad y pruebas automatizadas:** Ejecución exitosa de `npm run lint` y `npm test` (incluyendo pruebas de etiquetas y documentación en `PR #50`).
- **Trazabilidad documental:** Actas del Sprint 2 (`ACT-SP-002`, `ACT-DLY-002`, `ACT-SR-002`, `ACT-RET-002`) y especificación de épicas/requerimientos (`docs/requirements/EP-REQ-002.md`) actualizadas en el repositorio.

## 8. Retroalimentación del Product Owner y acuerdos

**Aspectos destacados:**
- Se cumplió el flujo de integración centralizada en el repositorio del Scrum Master (`FelOnCrackZ/vive-zarzal-app`) mediante Pull Requests revisados por historia antes de consolidar la entrega única al Product Owner (`Cristianco9/vive-zarzal-app`).
- Alto rendimiento del equipo al cerrar 16 ítems funcionales y técnicos en el Sprint 2.

**Acuerdos de cierre:**

| ID | Acuerdo o decisión | Responsable | Fecha límite |
|---|---|---|---|
| AC-201 | Subir actas y `EP-REQ-002.md` a `FelOnCrackZ/vive-zarzal-app` | Felipe Nuñez Navarro | 2026-12-01 |
| AC-202 | Generar el Pull Request único consolidado desde `FelOnCrackZ/vive-zarzal-app` hacia `Cristianco9/vive-zarzal-app` | Felipe Nuñez Navarro | 2026-12-01 |

## 9. Validación y aprobación

| Participante | Rol | Fecha |
|---|---|---|
| Cristian Camilo Cortes Ortiz | Product Owner | 2026-12-01 |
| Felipe Nuñez Navarro | Scrum Master | 2026-12-01 |
| Jorge Humberto Leyes Rojas | Developer | 2026-12-01 |
| Manuel Alejandro Mera Ruiz | Developer | 2026-12-01 |
| Jesus Gabriel Ortiz Saac | Developer | 2026-12-01 |