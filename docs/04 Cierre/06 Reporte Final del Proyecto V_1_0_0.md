[⬅️ Volver al README Principal](../../README.md)

# Reporte Final del Proyecto (Final Project Report)

* **Proyecto:** EcoLogCity — Optimizador de Rutas Sostenibles para DistriRápido S.A.C. (`PFA-TP2-ECOLOG-2026`) | **Fecha de Cierre:** 04/12/2026 *(Corte técnico documentado al 24/11/2026)* | **Versión:** 1.0.0

---

## 1. Descripción General del Proyecto

**EcoLogCity** es una plataforma web desarrollada como Producto Mínimo Viable (PMV) para resolver la planificación logística de última milla de **DistriRápido S.A.C.** en **Huancayo, Junín (3,250 msnm)** —cubriendo Huancayo Cercado, El Tambo, Chilca, Pilcomayo y San Agustín de Cajas— bajo un enfoque de gestión híbrida (gobernanza predictiva PMBOK® 7.ª Edición combinada con ejecución iterativa Scrum en 4 Sprints). El sistema integra geocodificación automática con OpenStreetMap/Nominatim, gestión de pedidos y flota vehicular, control de acceso por roles (`ADMIN` y `USUARIO`), un motor de optimización VRPTW con criterio ambiental Green VRP (penalización por altitud del +12% y cálculo de $CO_2$ mitigado), trazado vial real con OSRM en visor Leaflet y analítica operativa sostenible.

---

## 2. Resumen de Desempeño

* **2.1 Alcance (Predictivo y Adaptativo):**  
  * **Objetivos y criterios de éxito:** En la capa **predictiva**, el Acta de Constitución (`OA-01` a `OA-04`) exigía implementar ≥ 70% de los requerimientos funcionales mínimos (`RF-01` a `RF-07`), entregar las 5 carpetas documentales PMBOK en `docs/` y etiquetar el release `v1.0.0`. En la capa **adaptativa**, el backlog ágil (`01 Transformando a ágil V_1_2_0.md`) comprometió 17 Historias de Usuario (`US-001` a `US-017`) y 1 Enabler (`EN-001`) sumando **92 Story Points**.  
  * **Evidencia de cumplimiento:** Se completaron **18/18 ítems ágiles (100% / 92 SP)** y los **7 módulos core del PMV**, validados mediante demostración ante gerencia de DistriRápido S.A.C. y el docente asesor el 15/11/2026, 50 pruebas Jest, 60 pruebas Playwright E2E y despliegue productivo en Render Cloud (`https://ecologcity.onrender.com`).  
  * **Variaciones, causas y su impacto:** Se realizaron dos ajustes técnicos aprobados y versionados (`02. Acta de constitución V_1_1_0.md`): (a) adopción de **HTML5 + Vanilla JS + Tailwind CSS compilado** en lugar de React por eficiencia energética Green IT, y (b) uso de **OSRM/Nominatim abiertos** y replanificación automática (`US-015`) en lugar de APIs propietarias (Waze CCP). Asimismo, se acordó diferir a la fase comercial post-PMV la exportación PDF avanzada, caché PWA offline (`DEB-002`) y mensajería WhatsApp (`DEB-003`), sin afectar la entrega de valor del PMV.

* **2.2 Calidad:**  
  * **Requisitos y criterios de aceptación:** El Definition of Done (DoD) exigía cobertura Jest ≥ 80%, 100% E2E en Chromium/Firefox/WebKit, 0 vulnerabilidades críticas OWASP Top 10, WCAG 2.1 AA ≥ 90%, usabilidad SUS ≥ 68 pts, tiempo de optimización VRP ≤ 45 s y Lighthouse ≥ 90.  
  * **Resultados de verificación y validación:** **50/50 pruebas unitarias/integración Jest** aprobadas (**83% cobertura**); **60/60 pruebas Playwright E2E** aprobadas (`100%` en Chromium, Firefox y WebKit, TTFB `3–5 ms` y latencia API `< 500 ms`); **0 bugs y 0 vulnerabilidades críticas** tras remediar `BUG-001`, `BUG-002` y `SH-001` de SonarQube; **WCAG 2.1 AA ≥ 90%**; **SUS = 85.42 pts** (Grade A, $n=6$ usuarios reales de DistriRápido); **Lighthouse = 97/100** (Carbon Rating **A+**, `-72%` peso en `index.html`); y motor VRPTW ejecutándose en **`< 2 s`**.  
  * **Requisitos eximidos o variaciones:** Únicamente se mantiene como deuda técnica menor no bloqueante **`DEB-001`** (diccionario de sinónimos para jirones antiguos sin numeración municipal en Huancayo), mitigada operativamente mediante el ajuste manual de pin en el mapa Leaflet.

### 2.3 Cronograma

| Hito / Entrega | Enfoque | Fecha Planificada | Fecha Real | Variación / Impacto |
| :--- | :---: | :---: | :---: | :--- |
| **Inicio, Acta y Planificación Base** (`01 Inicio`, `02 Planificación`) | Predictivo | 11/09/2026 | 10/09/2026 | `-1 día` (Adelantado). Línea base aprobada sin atrasos. |
| **Sprint 1 — Base PostGIS, Geocodificación y Pedidos** (`US-001`, `US-002`, `US-006`, `EN-001`) | Adaptativo | 18/09/2026 | 18/09/2026 | `0 días`. 18 SP completados en plazo tras resolver puertos Docker (`IMP-001`). |
| **Sprint 2 — Motor VRPTW/Green VRP, OSRM, Flota y Roles** (`US-003`..`US-005`, `US-007`..`US-009`) | Adaptativo | 09/10/2026 | 09/10/2026 | `0 días`. 24 SP completados; mitigación de explosión combinatoria (`IMP-003`). |
| **Sprint 3 — Hardening RBAC, SonarQube, OWASP y WCAG** (`EN-002` + QA) | Adaptativo | 28/10/2026 | 30/10/2026 | `+2 días` (`SPI = 0.943`) por `IMP-005` (contrato JWT) y pruebas de integración. |
| **Sprint 4 — E2E Playwright, Green IT, SUS y CI/CD Render** (`US-010`..`US-017`) | Adaptativo | 17/11/2026 | 17/11/2026 | `0 días`. Recuperación total del cronograma (`SPI acum. = 0.99`); demo aprobada el 15/11. |
| **Cierre Formal, Video MP4, Tag `v1.0.0` y Sustentación** | Predictivo | 04/12/2026 | 28/11/2026 *(Video entregado; sustentación 04/12)* | `0 días` proyectados al cierre definitivo: [EcoLogCity_Video_Cierre.mp4](../05%20Video%20proyecto/EcoLogCity_Video_Cierre.mp4) integrado (5:00 min). |

* **2.4 Costo:**  
  * **Presupuesto aprobado (y rango de tolerancia):** **`BAC = $20,015.30 USD`** (`$17,200.00` en 640 h académicas simuladas + `$245.80` licencias + `$425.00` nube + `$2,144.50` reserva de contingencia 12%), con tolerancia de desviación `CV ≤ 5%` (`OK-02`) y consumo de contingencia `≤ 100%` (`OK-03`).  
  * **Costo final real del proyecto:** Al corte del 24/11/2026, **`AC = $16,830.00 USD`** (626 h valorizadas) y proyección final al 04/12/2026 de **`$17,740.00 USD`** (660 h valorizadas). El desembolso monetario efectivo en efectivo fue **`$0.00 USD`** (uso de Render Free Tier, GitHub Free, SonarCloud Open Source, Jira Free y APIs abiertas).  
  * **Análisis de variaciones e impacto:** Variación favorable **`CV = +$1,984.38 USD`** (`CPI = 1.12`) y ahorro proyectado final de **`-$2,275.30 USD` (-11.37% bajo el BAC)**, con **0% de reserva de contingencia utilizada**, cumpliendo con holgura los objetivos `OK-01`, `OK-02` y `OK-03`.

---

## 3. Resumen de Riesgos, Incidentes e Impedimentos

| ID / Descripción | Tipo (Riesgo / Incidente / Impedimento) | Impacto Real | Respuesta Aplicada |
| :--- | :---: | :--- | :--- |
| **IMP-001** — Conflicto de puerto 5432 al levantar contenedor PostGIS en Docker. | Impedimento | Retraso menor en migraciones iniciales durante Sprint 1. | Ajuste en `docker-compose.yml` y liberación del puerto local (resuelto 29/09/2026). |
| **IMP-002** — Codificación UTF-16 en `.env` causaba error `SASL: SCRAM` y HTTP 500. | Incidente | Caída temporal del entorno backend local en Sprint 1. | Regeneración de `.env` en UTF-8 puro y validación en `.gitignore` (resuelto 02/10/2026). |
| **RSK-03 / IMP-003** — Explosión combinatoria de fuerza bruta en VRPTW desde 15 pedidos. | Riesgo Materializado / Impedimento | Agotamiento de memoria del backend y bloqueo del optimizador. | Reemplazo por heurística constructiva en `rutaService.js` con tiempos `< 2 s` (resuelto 06/10/2026). |
| **IMP-004** — Superposición visual de polilíneas de múltiples rutas en Leaflet. | Impedimento | Imposibilidad de distinguir vehículos en el visor cartográfico. | Paleta dinámica diferenciada por vehículo sobre trazos OSRM (resuelto 09/10/2026). |
| **IMP-005** — Desajuste de formato de header `Authorization` entre `session.js` y backend. | Incidente | Bloqueo de 1 día y retraso leve en Sprint 3 (`SPI = 0.943`). | Estandarización `Bearer <token>` y adopción de check-ins diarios 15:00 h + contratos API previos. |
| **RSK-06 / SH-001** — Fallback estático de `JWT_SECRET` y exposición potencial a fuerza bruta. | Riesgo / Hallazgo SAST | Hotspot de seguridad OWASP A05/A07 reportado por SonarQube. | Validación estricta de `JWT_SECRET`, rate limit (`HTTP 429` tras 5 intentos) y `audit_log` (`US-010`, `US-011`). |
| **RSK-07** — Colisión CSS `.hidden` vs `.item-rail` entre motores de navegador. | Riesgo Materializado | Riesgo de visibilidad indebida en menú lateral para rol `USUARIO`. | Regla de especificidad explícita y verificación automatizada en Playwright sobre 3 motores (`60/60 PASS`). |

---

## 4. Evaluación del Éxito y Cierre

* **Satisfacción de los interesados (Stakeholders):** Alta aceptación verificada en la revisión del 15/11/2026 con gerencia y supervisores de DistriRápido S.A.C. (acta de conformidad digital firmada) y validación cuantitativa de usabilidad mediante escala **SUS con 85.42 pts** (*Grade A*, superior en `+17.42 pts` al estándar industrial de 68 pts) sobre $n = 6$ usuarios operativos reales de Huancayo. El docente asesor destacó la madurez del pipeline CI/CD y la suite multi-navegador Playwright.
* **Satisfacción y reconocimiento del equipo:** Evolución positiva sostenida en el Mood Chart hasta alcanzar **`4.77 / 5.0`** en el Sprint Final. Se reconoce el liderazgo de **Albornoz Peña, Jeferson Bener** en gestión híbrida, EVM y calidad SUS; de **Landa Rojas, Alexander Nelson** en arquitectura PostGIS, motor VRPTW, seguridad OWASP y CI/CD; y de **Quispe Aquino, Junior** en experiencia de usuario accesible (WCAG AA), visor Leaflet/OSRM y optimización Green IT.
* **Transición operativa y cierre administrativo:** Repositorio limpio en `main` (`The-Yuu7/EcoLogCity`), `.gitignore` validado sin credenciales ni artefactos residuales, guía de despliegue documentada (Docker Compose y Render Cloud), workflows CI/CD (`ci.yml`, `tests.yml`, `deploy-production.yml`) operativos, enlace bidireccional completo desde `README.md` hacia `docs/04 Cierre/` y backlog de mantenimiento (`DEB-001` a `DEB-003`) formalmente transferido para la etapa post-académica.

---
[⬅️ Volver al README Principal](../../README.md)
