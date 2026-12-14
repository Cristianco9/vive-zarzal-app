# Acta de Retrospectiva del Sprint 2

## 1. Información general

| Campo | Información | 
| ----- | ----- | 
| Código del documento | ACT-RET-002 | 
| Proyecto | Vive Zarzal App | 
| Sprint | Sprint 2 | 
| Fecha de retrospectiva | 2026-12-01 | 
| Hora de inicio | 12:20 p. m. | 
| Hora de finalización | 12:50 p. m. | 
| Modalidad | Remota | 
| Scrum Master | Felipe Nuñez Navarro (2460817) | 
| Repositorio central del equipo | `https://github.com/FelOnCrackZ/vive-zarzal-app` | 
| GitHub Project | `https://github.com/users/FelOnCrackZ/projects/2` | 

## 2. Objetivo de la reunión

Evaluar el desempeño del equipo durante el Sprint 2, verificar la efectividad de las acciones de mejora adoptadas tras el Sprint 1, dejar constancia de la gestión de capacidad del equipo y definir compromisos de mejora continua para el siguiente ciclo de desarrollo.

## 3. Participantes

| Nombre completo | Rol | Asistencia | 
| ----- | ----- | ----- | 
| Felipe Nuñez Navarro (2460817) | Scrum Master | Presente | 
| Jorge Humberto Leyes Rojas (2460809) | Developer | Presente | 
| Manuel Alejandro Mera Ruiz (2460971) | Developer | Presente | 
| Jesus Gabriel Ortiz Saac (2369566) | Developer | Presente | 

## 4. Evaluación general del Sprint

* **Nivel de cumplimiento del Sprint Goal:** 100% (16 de 16 elementos completados; 35 Story Points entregados).
* **Evaluación de acciones del Sprint anterior:**
  * `ACT-001` (asignación de responsables desde el Planning): **Cumplida.** Cada issue (`#2` a `#24`) tuvo un dueño claro desde el inicio.
  * `ACT-002` (revisión cruzada de PRs): **Cumplida.** Todos los PRs (`#38` al `#51`) fueron revisados e integrados en el fork central del Scrum Master.
  * `ACT-003` (bitácora de Dailies): **Cumplida.** Documentada en `ACT-DLY-002.md`.

### Gestión de capacidad y distribución de carga del equipo

Durante la planificación y ejecución del Sprint 2 se ajustó la asignación de historias conforme a la disponibilidad horaria real de cada integrante:

| Integrante | Rol | Issues asignados | SP | Horas est. | Observación de capacidad y aporte |
|---|---|---|---|---|---|
| **Felipe Nuñez Navarro** | Scrum Master / Dev | `#2`, `#5`, `#9`, `#12`, `#13`, `#15` | 15 SP | 18 h | Asumió la mayor carga técnica del sprint para absorber el alcance comprometido y liderar la revisión, integración y centralización de PRs en el repositorio del equipo. |
| **Jorge Humberto Leyes Rojas** | Developer | `#3`, `#11`, `#16`, `#23` | 9 SP | 13 h | Cumplió con los módulos de administración de catálogos, soportes documentales, seeders y notificaciones automáticas. |
| **Manuel Alejandro Mera Ruiz** | Developer | `#10`, `#14`, `#17`, `#24` | 7 SP | 12 h | Ejecutó formularios documentales, selectores dependientes de ubicación, base del foro y paginación del feed. |
| **Jesus Gabriel Ortiz Saac** | Developer | `#6`, `#7` | 4 SP | 10 h | Informó oportunamente al equipo que labora de forma simultánea a sus estudios, por lo cual su disponibilidad semanal fue reducida; cumplió al 100% con el módulo de etiquetas, filtros y sus pruebas (`PR #45`, `#50`, `#51`). |

## 5. ¿Qué funcionó bien?

| ID | Aspecto positivo | Impacto en el equipo | 
| ----- | ----- | ----- | 
| POS-201 | Flujo de forks centralizado en `FelOnCrackZ/vive-zarzal-app` con PRs pequeños por issue | Evitó conflictos graves en `main` y facilitó la revisión de código antes de entregar al Product Owner | 
| POS-202 | Adaptación transparente de la carga de trabajo según disponibilidad real de cada integrante | Permitió cubrir los 35 SP sin cuello de botella, respaldando el Scrum Master los módulos críticos mientras cada miembro cumplía su cuota acordada | 
| POS-203 | Formalización de requerimientos con Épicas, RF/RNF y criterios Gherkin | Mejoró la claridad de lo que debía validarse antes de cerrar cada issue | 

## 6. ¿Qué dificultades encontramos?

| ID | Dificultad identificada | Causa probable | Impacto | 
| ----- | ----- | ----- | ----- | 
| IMP-201 | Dependencias cruzadas entre migraciones de un mismo módulo (ej. documentos `#10`/`#11` y ubicaciones `#14`/`#15`) | Desarrollo en paralelo de historias secuenciales | Requirió sincronización adicional para evitar colisiones en archivos de migración | 
| IMP-202 | Disponibilidad horaria diferenciada en el equipo por compromisos laborales externos de uno de los integrantes (Jesus Gabriel Ortiz Saac) | Cruce de horario laboral con el calendario académico | Requirió que el Scrum Master absorbiera una proporción mayor de historias (`15 SP`) y tareas de integración para mantener la velocidad del sprint | 
| IMP-203 | Algunas historias quedaron para integración el último día del sprint (`#24`) | Concentración de carga en cierre de sprint | Mayor presión de pruebas finales el día de la Sprint Review | 

## 7. Acciones de mejora para el Sprint 3

| ID | Acción de mejora | Responsable | Fecha límite | Estado | 
| ----- | ----- | ----- | ----- | ----- | 
| ACT-201 | Estimar desde el Sprint Planning la capacidad real en horas de cada integrante antes de comprometer Story Points | Felipe Nuñez Navarro | 2026-12-04 | Pendiente | 
| ACT-202 | Identificar en el Planning las historias con dependencia de migraciones y secuenciar su orden de merge en los primeros 3 días | Felipe Nuñez Navarro | 2026-12-04 | Pendiente | 
| ACT-203 | Establecer fecha límite interna 24 horas antes de la Sprint Review para el freeze de código y pruebas de regresión | Todo el equipo | 2026-12-08 | Pendiente | 

## 8. Validación del acta

| Participante | Rol | Fecha | 
| ----- | ----- | ----- | 
| Felipe Nuñez Navarro | Scrum Master | 2026-12-01 | 
| Jorge Humberto Leyes Rojas | Developer | 2026-12-01 | 
| Manuel Alejandro Mera Ruiz | Developer | 2026-12-01 | 
| Jesus Gabriel Ortiz Saac | Developer | 2026-12-01 | 