[⬅️ Volver al README Principal](../../README.md)

# Reporte de Variación (Variance Report)

* **Proyecto:** EcoLogCity — Optimizador de Rutas Sostenibles para DistriRápido S.A.C. (`PFA-TP2-ECOLOG-2026`) | **Periodo Reportado:** Sprints 1–4 y Cierre Técnico (24/08/2026 – 24/11/2026) | **Fecha de Corte:** 24/11/2026 | **Versión:** 1.0.0

---

## 1. Variación de Cronograma

| Métrica / Aspecto | Detalle |
| :--- | :--- |
| **Resultados Planificados** | Al corte del 24/11/2026 (Semana 13.5 de 15 del horizonte 24/08/2026 – 04/12/2026), la línea base contemplaba un Valor Planificado acumulado de **`PV = $19,014.53 USD` (95.00% del BAC)**, con las 4 iteraciones de desarrollo cerradas, pruebas integrales aprobadas y documentación de cierre iniciada. |
| **Resultados Reales** | Se completó el 100% de los incrementos funcionales del PMV (`US-001` a `US-017`, `EN-001`, `EN-002`) con demostración aprobada el 15/11/2026 y cierre de backlog el 17/11/2026, alcanzando un Valor Ganado acumulado de **`EV = $18,814.38 USD` (94.00% del BAC)** y quedando pendiente el 6% final (video MP4 y sustentación). |
| **Variación Obtenida** | **`SV = -$200.15 USD`** (**`-1.00%`** respecto al BAC; **`SPI = 0.989 ≈ 0.99`**). En el Sprint 3 la variación alcanzó `SV = -$800.61 USD` (`SPI = 0.943`), recuperándose en `+0.046` puntos de SPI durante el Sprint 4 (`SPI del periodo = 1.120`). |
| **Causa Raíz** | El desfase temporal en Sprint 3 se originó por: (1) el impedimento `IMP-005` (inconsistencia en el formato del header `Authorization` entre `session.js` y `auth.js`), (2) la refactorización de fuerza bruta a heurística constructiva en `rutaService.js` (`IMP-003`) y (3) la ampliación del backlog con historias de endurecimiento (`US-010` a `US-013`). El 1% remanente al 24/11 responde a la ventana reservada para producir el video `.mp4` sin afectar el hito final. |
| **Respuesta Planificada** | Se instauraron check-ins diarios de 15 minutos a las 15:00 h, contratos API explícitos previos a la codificación y ejecución paralela de pruebas Playwright en CI/CD, logrando recuperar el cronograma dentro del umbral del Acta (`SPI ≥ 0.95`) sin afectar la fecha de cierre del **04/12/2026**. |

---

## 2. Variación de Costo

| Métrica / Aspecto | Detalle |
| :--- | :--- |
| **Resultados Planificados** | Presupuesto acumulado planificado (Valor Ganado esperado para el avance logrado) de **`EV = $18,814.38 USD`** sobre un **`BAC = $20,015.30 USD`** (`$17,200.00` RRHH en 640 h académicas simuladas + `$245.80` licencias + `$425.00` infraestructura cloud + `$2,144.50` reserva de contingencia 12%). |
| **Resultados Reales** | Costo Real acumulado valorizado **`AC = $16,830.00 USD`** (626 horas de ingeniería valorizadas al 24/11/2026) y **`$0.00 USD`** de desembolso monetario real en nube y software. Proyección total al 04/12/2026: **`$17,740.00 USD`** (660 h valorizadas, 0% de contingencia consumida). |
| **Variación Obtenida** | **`CV = +$1,984.38 USD`** favorable (**`+10.55%`** bajo costo respecto al trabajo ganado; **`CPI = 1.118 ≈ 1.12`**). Ahorro proyectado final de **`-$2,275.30 USD` (-11.37%)** respecto al BAC total. |
| **Causa Raíz** | Tres factores estructurales explican la variación favorable: (1) Al ser un proyecto académico, se empleó **Render Free Tier**, **GitHub Actions Free**, **SonarCloud Open Source**, **Jira Free**, **Figma Starter** y APIs cartográficas abiertas (**OpenStreetMap / Nominatim / OSRM**), eliminando el 100% de los `$670.80 USD` previstos en OPEX y licencias; (2) la decisión arquitectónica de usar HTML5 + Vanilla JS + Tailwind CSS redujo horas de configuración respecto a React; y (3) no se requirió activar la Reserva de Contingencia (`$2,144.50 USD`) porque `IMP-003` se resolvió dentro de la jornada ordinaria. |
| **Respuesta Planificada** | Documentar formalmente en `04 Presupuesto del proyecto V_1_1_0.md` la distinción entre horas académicas valorizadas y gasto efectivo `$0.00 USD`, y redirigir 20 horas finales (dentro del margen ahorrado) a fortalecer la suite E2E multi-navegador, auditoría Green IT y pruebas de usabilidad SUS. |

---

## 3. Variación de Calidad

| Métrica / Aspecto | Detalle |
| :--- | :--- |
| **Resultados Planificados (Métricas/Criterios)** | Metas del Acta y DoD Global: cobertura Jest backend **≥ 80%**, tasa de éxito E2E **100%** en 3 navegadores, **0 vulnerabilidades críticas** OWASP Top 10, conformidad WCAG 2.1 AA **≥ 90%**, puntaje de usabilidad **SUS ≥ 68 pts** ($n \ge 5$), tiempo de motor VRP **≤ 45 s** y Lighthouse Performance **≥ 90**. |
| **Resultados Reales (Defectos/Pruebas)** | **50/50 pruebas Jest** aprobadas (**83% cobertura** en backend); **60/60 pruebas Playwright E2E** aprobadas (20 casos × Chromium, Firefox, WebKit); **0 bugs y 0 vulnerabilidades críticas** tras remediación de Sprint 4; WCAG 2.1 AA **≥ 90%** en flujos críticos; **SUS = 85.42 pts** (Grade A, $n=6$ trabajadores reales); motor VRPTW operando en **`< 2 s`**; **Lighthouse 97/100** y Carbon Rating **A+** (`0.0113 g CO₂e/visita`). Se registraron 2 bugs en Sprint 3 (`BUG-001`, `BUG-002`) y 1 hotspot (`SH-001`), todos cerrados en Sprint 4. |
| **Variación Obtenida** | **Variación positiva superando las metas:** **+3.0 p.p.** en cobertura backend (83% vs 80%), **+17.42 pts** sobre el umbral SUS (85.42 vs 68), **+7 pts** sobre meta Lighthouse (97 vs 90) y **-95%** en tiempo de cómputo VRP (`< 2 s` vs `≤ 45 s`). Como variación de alcance menor, 1 ítem de calidad complementario (`DEB-001`: sinónimos de jirones antiguos sin numeración) quedó clasificado como deuda técnica no bloqueante. |
| **Causa Raíz** | En Sprint 3 la cobertura inicial fue del 78% (por debajo del 80%) y aparecieron `BUG-001`, `BUG-002` y `SH-001` debido a falta de ESLint automatizado y mocks incompletos en `rutaService.js` y `geocodingController.js`. En Sprint 4 se corrigieron los hallazgos, se añadieron `rutas.test.js` y `geocoding.test.js` con mocks completos, se aplicaron 8 mejoras Green IT y se automatizó el Quality Gate en GitHub Actions. |
| **Respuesta Planificada** | Mantener la ejecución automática de `ci.yml` y `tests.yml` (PostgreSQL 16 + PostGIS) en cada Pull Request hacia `main`, conservar las pruebas de resiliencia HTTP (`500`, `401`, offline) en Playwright y registrar `DEB-001` en el backlog de mantenimiento post-cierre. |

---
[⬅️ Volver al README Principal](../../README.md)
