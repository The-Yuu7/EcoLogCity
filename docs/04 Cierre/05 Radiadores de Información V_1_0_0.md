[⬅️ Volver al README Principal](../../README.md)

# Radiadores de Información (Information Radiators)

* **Proyecto:** EcoLogCity — Optimizador de Rutas Sostenibles para DistriRápido S.A.C. (`PFA-TP2-ECOLOG-2026`) | **Marco Ágil Utilizado:** Scrum + Tablero Kanban (Jira Software) + Git Flow | **Versión:** 1.0.0

---

## 1. Burndown Chart (Trabajo Restante)

![Burndown Chart](../../assets/images/cierre/05_burndown_chart.png)

* **Análisis de velocidad y tasa de finalización:** El proyecto ejecutó **92 Story Points (SP)** distribuidos en 17 Historias de Usuario y 1 Enabler a lo largo de 4 Sprints (`S1 = 18 SP`, `S2 = 24 SP`, `S3 = 19 SP` ejecutados + ajuste, `S4 = 28 SP` + `3 SP` de consolidación documental de cierre al 24/11). La velocidad promedio real fue de **23.0 SP/Sprint**. Entre el Sprint 2 y el Sprint 4 la curva real se mantuvo por debajo o alineada con la tasa ideal de quemado, confirmando la recuperación tras los impedimentos técnicos de Sprint 2 (`IMP-003` heurística VRP) y Sprint 3 (`IMP-005` contrato JWT).

---

## 2. Burnup Chart (Trabajo Completado y Cambios de Alcance)

![Burnup Chart](../../assets/images/cierre/06_burnup_chart.png)

* **Análisis de crecimiento de alcance vs. trabajo aceptado:** El Burnup evidencia de forma transparente dos ampliaciones de alcance aprobadas sin desbordar la fecha de cierre: el alcance inicial de **54 SP** (`US-001` a `US-009` + `EN-001`) creció a **68 SP** en Sprint 2/3 al incorporar la gestión completa de usuarios y perfil (`US-014` a `US-017`) y alcanzó **92 SP** en Sprint 3–4 al formalizar el endurecimiento de seguridad, auditoría, suite Playwright multi-navegador y CI/CD (`US-010` a `US-013`). La curva de trabajo aceptado (`Done`) convergió al **100% (92/92 SP)** al cierre técnico.

---

## 3. Task Board / Tablero Kanban

![Task Board](../../assets/images/jira_board.png)

* **Análisis de flujo y cuellos de botella identificados:** El tablero de Jira operó con 4 columnas estrictas (`To Do` → `In Progress` → `In Review / QA` → `Done`), complementado por el backlog priorizado ([ver Artefactos Jira](../02%20Planificación/02%20Artefactos%20Jira%20V_1_0_0.md)). El principal cuello de botella detectado ocurrió en la columna **`In Review / QA`** durante el Sprint 3 debido a dos causas: (1) los Pull Requests requerían validación simultánea de SonarQube + tests de integración (`auth`, `pedidos`, `endpoints`) y (2) la falta de un diccionario previo de selectores DOM retrasó las pruebas E2E iniciales. Al estandarizar los contratos API, fijar IDs del DOM (`#pedidos-tbody`, `#form-pedido`, `#modulo-rutas`) y automatizar `ci.yml`/`tests.yml`, el WIP fluyó sin bloqueos hasta vaciar las columnas activas en Sprint 4.

---

## 4. Mood Chart (Estado de Ánimo del Equipo)

| Integrante / Rol | Sprint 1 | Sprint 2 | Sprint 3 | Sprint Final (4) |
| :--- | :---: | :---: | :---: | :---: |
| **Albornoz Peña, Jeferson Bener** *(PM / Scrum Master)* | 🙂 4.0 / 5 | 🙂 4.2 / 5 | 😐 3.8 / 5 | 😄 4.8 / 5 |
| **Landa Rojas, Alexander Nelson** *(Arquitecto Cloud / Backend)* | 😄 4.5 / 5 | 🙂 4.0 / 5 | 🙂 4.2 / 5 | 😄 4.8 / 5 |
| **Quispe Aquino, Junior** *(Full-Stack / UX-UI)* | 🙂 4.0 / 5 | 🙂 4.2 / 5 | 😐 3.7 / 5 | 😄 4.7 / 5 |
| **Promedio del Equipo** | **4.17 / 5** | **4.13 / 5** | **3.90 / 5** | **4.77 / 5** |

![Mood Chart](../../assets/images/cierre/07_mood_chart.png)

* **Interpretación del clima laboral:** El ánimo del equipo se mantuvo por encima de `4.0/5` en los Sprints 1 y 2, experimentando una caída controlada en el Sprint 3 (`3.90/5` promedio; dimensión de comunicación en `3.0/5` según la retrospectiva del Sprint 3) debido a la presión por resolver `IMP-005` (contrato de token entre frontend y backend) y la concentración de carga de QA. Tras aplicar los check-ins diarios a las 15:00 h y automatizar los flujos de CI/CD con Playwright, el clima laboral repuntó hasta **`4.77 / 5`** en el Sprint Final, reflejando alta satisfacción y cohesión ante la demostración exitosa del PMV.

---

## 5. Tableros de Retrospectiva

* **Evidencia:**  
  ![Retrospectiva](../../assets/images/cierre/08_retrospectiva_board.png)
* **Lo que funcionó bien:** Arquitectura modular desacoplada (`routes` / `controllers` / `services` / `db`), 100% de consultas SQL parametrizadas (`pg` sin ORM = 0 inyecciones SQL), Git Flow con Conventional Commits y Pull Requests en verde, suites automatizadas (50/50 Jest y 60/60 Playwright) y enfoque Green IT con impacto medible (`97/100` Lighthouse).
* **Oportunidades de mejora:** Comunicar bloqueos técnicos el mismo día sin esperar a la ceremonia formal, acordar contratos API y selectores DOM antes de codificar en paralelo, adoptar herramientas de linting (`ESLint` + `Husky`) desde el Sprint 1 y balancear mejor las tareas de QA entre los tres integrantes.
* **Acciones implementadas:** Check-ins breves diarios a las 15:00 h desde el 29/10/2026; remediación completa de `BUG-001`, `BUG-002` y `SH-001`; implementación de rate limiting (`HTTP 429`) y auditoría en BD; validación psicométrica SUS con 6 usuarios de DistriRápido S.A.C.; e integración continua con PostgreSQL/PostGIS en GitHub Actions.

---
[⬅️ Volver al README Principal](../../README.md)
