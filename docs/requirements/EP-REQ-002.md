# Especificación de Épicas y Requerimientos — Sprint 2 (Vive Zarzal App)

## 1. Épicas del Proyecto (Alcance Sprint 2)

| ID Épica | Nombre de la Épica | Descripción | Issues vinculados |
|---|---|---|---|
| EP-02 | Seguridad, Administración y Moderación | Dotar a administradores y moderadores de paneles de gestión de roles, categorías, etiquetas y cola de revisión de reportes. | `#2`, `#3`, `#5` |
| EP-03 | Descubrimiento y Exploración del Foro | Mejorar la navegación, filtrado por categorías/etiquetas, paginación del feed y consulta de favoritos en perfil. | `#6`, `#7`, `#9`, `#24` |
| EP-04 | Identidad, Documentos y Ubicaciones | Permitir a los usuarios gestionar su documentación de verificación y direcciones geográficas con catálogos completos de Colombia. | `#10`, `#11`, `#12`, `#13`, `#14`, `#15` |
| EP-05 | Notificaciones y Estabilidad de Plataforma | Automatizar notificaciones del sistema y asegurar la integridad de los seeders y código base del foro. | `#16`, `#17`, `#23` |

---

## 2. Requerimientos Funcionales (RF)

| ID | Nombre | Descripción | Issues vinculados |
|---|---|---|---|
| RF-06 | Gestión administrativa de roles de usuario | El sistema debe permitir a un administrador listar usuarios y asignar o revocar roles desde el panel administrativo. | `#2` |
| RF-07 | CRUD administrativo de categorías y etiquetas | El sistema debe permitir crear, consultar, editar y eliminar categorías y etiquetas del foro. | `#3` |
| RF-08 | Cola de moderación y ocultamiento de contenido | El sistema debe permitir a moderadores revisar reportes pendientes, resolverlos u ocultar publicaciones/comentarios infractores. | `#5` |
| RF-09 | Etiquetado, filtrado y paginación en el foro | El sistema debe permitir asociar etiquetas a publicaciones, filtrar el feed por categoría o etiqueta y navegar mediante paginación. | `#6`, `#7`, `#24` |
| RF-10 | Listado de publicaciones favoritas en perfil | El sistema debe mostrar en el perfil del usuario autenticado el listado de publicaciones marcadas como favoritas. | `#9` |
| RF-11 | Gestión y verificación de documentos de usuario | El sistema debe permitir registrar información documental, cargar archivos de soporte y permitir su validación por un administrador. | `#10`, `#11`, `#12` |
| RF-12 | Gestión de direcciones y selectores geográficos | El sistema debe permitir registrar direcciones de usuario mediante selectores dependientes (País $\rightarrow$ Departamento $\rightarrow$ Ciudad) poblados con el catálogo nacional. | `#13`, `#14`, `#15` |
| RF-13 | Creación automática de notificaciones | El sistema debe generar notificaciones automáticas ante eventos relevantes de interacción y moderación. | `#23` |
| RF-14 | Integridad de catálogos base y módulos del foro | El sistema debe mantener íntegros los seeders idempotentes y la estructura base de controladores y vistas del foro. | `#16`, `#17` |

---

## 3. Requerimientos No Funcionales (RNF)

| ID | Categoría | Descripción | Criterio de verificación |
|---|---|---|---|
| RNF-05 | Integridad de Datos y Migraciones | Toda nueva entidad o relación (etiquetas, reportes, documentos, direcciones, notificaciones) debe gestionarse mediante migraciones versionadas en Sequelize. | Ejecución limpia de `npm run migrations:run` |
| RNF-06 | Seguridad en Carga de Archivos y Rutas | La carga de soportes documentales debe validar formatos permitidos y todas las rutas administrativas deben exigir autenticación y rol autorizado. | Validado con middlewares `requireRole` / `requirePermission` |
| RNF-07 | Usabilidad y Rendimiento de Consulta | El listado del feed debe implementar paginación y filtros dinámicos sin degradar los tiempos de respuesta en PostgreSQL. | Paginación funcional en feed y vistas de etiquetas |
| RNF-08 | Confiabilidad y Cobertura de Pruebas | Todas las funcionalidades incorporadas en el Sprint 2 deben mantener el estilo ESLint y superar la suite de pruebas automatizadas. | `npm run lint` y `npm test` sin fallos |

---

## 4. Clasificación de Historias y Tareas del Sprint 2

| ID | Issue / PR | Tipo | Épica | Requerimientos | Título | Responsable | SP |
|---|---|---|---|---|---|---|---|
| US-201 | `#2` (`PR #39`) | Historia de Usuario | EP-02 | RF-06, RNF-06 | Panel de administración: gestión de roles de usuarios | Felipe Nuñez Navarro | 3 |
| US-202 | `#3` (`PR #38`) | Historia de Usuario | EP-02 | RF-07, RNF-06 | Panel de administración: CRUD de categorías y etiquetas | Jorge Humberto Leyes Rojas | 3 |
| US-203 | `#5` (`PR #40`, `#41`) | Historia de Usuario | EP-02 | RF-08, RNF-05 | Reportes: cola de revisión para moderadores | Felipe Nuñez Navarro | 3 |
| US-204 | `#6` (`PR #45`, `#50`) | Historia de Usuario | EP-03 | RF-09, RNF-08 | Etiquetas en publicaciones | Jesus Gabriel Ortiz Saac | 2 |
| US-205 | `#7` (`PR #51`) | Historia de Usuario | EP-03 | RF-09, RNF-07 | Filtros y páginas por etiqueta | Jesus Gabriel Ortiz Saac | 2 |
| US-206 | `#9` (`PR #20`) | Historia de Usuario | EP-03 | RF-10 | Favoritos: listado en el perfil | Felipe Nuñez Navarro | 2 |
| US-207 | `#10` (`PR #42`) | Historia de Usuario | EP-04 | RF-11, RNF-05 | Formulario de documentos de usuario | Manuel Alejandro Mera Ruiz | 2 |
| US-208 | `#11` (`PR #44`) | Historia de Usuario | EP-04 | RF-11, RNF-06 | Carga de soportes de documentos | Jorge Humberto Leyes Rojas | 3 |
| US-209 | `#12` (`PR #49`) | Historia de Usuario | EP-04 | RF-11, RNF-06 | Verificación de documentos por administrador | Felipe Nuñez Navarro | 3 |
| US-210 | `#13` (`PR #47`) | Historia de Usuario | EP-04 | RF-12, RNF-05 | Gestión de direcciones de usuario | Felipe Nuñez Navarro | 2 |
| US-211 | `#14` (`PR #46`) | Historia de Usuario | EP-04 | RF-12, RNF-07 | Selectores dependientes país $\rightarrow$ departamento $\rightarrow$ ciudad | Manuel Alejandro Mera Ruiz | 2 |
| US-212 | `#15` (`PR #43`) | Historia Técnica | EP-04 | RF-12, RNF-05 | Ampliar el seeder de ubicaciones (departamentos y ciudades de Colombia) | Felipe Nuñez Navarro | 2 |
| US-213 | `#16` | Historia Técnica | EP-05 | RF-14, RNF-05 | Restauración y verificación de seeders base (`fix(db): restore seeders`) | Jorge Humberto Leyes Rojas | 1 |
| US-214 | `#17` | Historia Técnica | EP-05 | RF-14, RNF-08 | Restauración y verificación de código base del foro (`fix: restore forum code`) | Manuel Alejandro Mera Ruiz | 1 |
| US-215 | `#23` (`PR #48`) | Historia Técnica | EP-05 | RF-13, RNF-05 | Notificaciones: creación automática | Jorge Humberto Leyes Rojas | 2 |
| US-216 | `#24` | Historia de Usuario | EP-03 | RF-09, RNF-07 | Paginación del feed | Manuel Alejandro Mera Ruiz | 2 |