[⬅️ Volver al README Principal](../../README.md)

# Reporte de Estado del Proyecto (Status Report)

* **Proyecto:** EcoLogCity — Optimizador de Rutas Sostenibles para DistriRápido S.A.C. (`PFA-TP2-ECOLOG-2026`)
* **Fecha de Corte:** 24/11/2026 *(Cierre Técnico Sprint 4 / Pre-Sustentación Final)*
* **Versión:** 1.0.0

---

## 1. Información de Alcance
* **Logros completados:** Se culminó el **100% de las 17 Historias de Usuario y 1 Enabler** (`US-001` a `US-017` + `EN-001`) del PMV en 4 Sprints: autenticación `scrypt` + JWT HS256 y RBAC (`ADMIN`/`USUARIO`), rate limiting anti fuerza bruta (`HTTP 429`), auditoría persistente en PostgreSQL/PostGIS, gestión de flota y pedidos con geocodificación Nominatim en Huancayo, motor VRPTW + Green VRP con corrección por altitud (3,250 msnm) y replanificación automática en `< 2 s`, visor Leaflet con rutas OSRM reales, optimización Green IT (**Lighthouse 97/100**, **Carbon Rating A+**), **50/50 pruebas Jest** (83% cobertura), **60/60 pruebas E2E Playwright** (Chromium, Firefox, WebKit), evaluación **SUS = 85.42 pts** ($n=6$) y pipelines CI/CD desplegados en **Render Cloud**.
* **Cambios al alcance (adiciones, eliminaciones o modificaciones):** Se adoptó **HTML5 + Vanilla JS + Tailwind CSS compilado** en lugar de React (decisión Green IT que redujo 72% el peso de `index.html`) y **OSRM + OpenStreetMap** en lugar de APIs propietarias (Waze CCP/Google Maps). Se incorporaron en Sprints 3–4 los requerimientos de seguridad y QA (`US-010` a `US-017`, +38 Story Points). El re-enrutamiento con tráfico externo en vivo, caché PWA offline (`DEB-002`) y notificaciones WhatsApp (`DEB-003`) se diferieron formalmente a la fase comercial post-PMV.
* **Información de calidad (defectos o incidentes detectados):** Los 2 bugs (`BUG-001` variable muerta en `rutaService.js`, `BUG-002` `await` faltante en `geocodingController.js`) y el hotspot `SH-001` (`JWT_SECRET` fallback) detectados por SonarQube en Sprint 3 fueron **100% remediados** en Sprint 4. Se mantiene únicamente deuda técnica menor documentada (`DEB-001`: sinónimos de jirones antiguos sin numeración).

## 2. Información de Cronograma
* **Actividades/Hitos planificados pero no completados:** Al corte del 24/11/2026 resta únicamente el **6% del trabajo total (fase de cierre formal)**: producción del video `.mp4` (5 min), etiquetado final `v1.0.0` y sustentación ante el jurado académico (programada hasta el **04/12/2026**).
* **Causa raíz de las desviaciones:** En Sprint 3 se acumuló una ligera demora (`SPI = 0.943`) ocasionada por el incidente `IMP-005` (desfase de contrato de header JWT entre frontend y backend) y la remediación de cobertura de pruebas en `rutaService.js`.
* **Impacto en próximos hitos o en la ruta crítica:** Ningún impacto en la fecha final de cierre (**04/12/2026**). Durante el Sprint 4 se recuperó el ritmo (`SPI del periodo = 1.120`), llevando el acumulado a **`SPI = 0.99`** (dentro de la tolerancia `≥ 0.95` del Acta).
* **Acciones correctivas o preventivas planificadas:** Check-ins diarios a las 15:00 h para destrabar bloqueos en el mismo día, validación anticipada de contratos REST antes de codificar y ensayo cronometrado previo de la demostración y video de cierre.

## 3. Información de Costos
* **Fondos ejecutados en este periodo:** En el periodo actual (29/10/2026 – 24/11/2026) se ejecutó un Costo Real valorizado de **`AC = $4,680.00 USD`** (176 horas de ingeniería valorizadas a tarifa académica simulada), alcanzando un acumulado de **`$16,830.00 USD`** frente a un **`BAC = $20,015.30 USD`**. El gasto monetario directo en efectivo fue de **`$0.00 USD`**.
* **Causa raíz de la variación (mano de obra, materiales o estimaciones):** Variación favorable de costo (**`CV = +$1,984.38 USD`**, **`CPI = 1.12`**) porque el proyecto académico utilizó **tiers gratuitos y open-source** para infraestructura cloud (**Render Free Tier**, Docker local, OSRM/OSM) y licenciamiento (**GitHub Free**, **SonarCloud Open Source**, **Jira Free**, **Figma Starter**), ahorrando el 100% de los $670.80 USD estimados en OPEX/Licencias.
* **Impacto en el presupuesto general o reserva de contingencia:** La **Reserva de Contingencia ($2,144.50 USD)** permanece intacta (0% consumida). El costo proyectado al cierre definitivo (`$17,740.00 USD`) se ubica **11.4% por debajo del BAC**.
* **Acciones correctivas o preventivas planificadas:** Mantener el monitoreo de límites del plan gratuito de Render (prevención de *cold start* previo a la sustentación) y conservar entorno local Docker como respaldo operativo.

## 4. Proyección (Look Ahead)
* **Logros/Entregables planificados para el próximo periodo (25/11/2026 – 04/12/2026):** Consolidación de los 7 documentos en `docs/04 Cierre/`, grabación y entrega del video MP4 (5 min) en `docs/05 Video proyecto/`, etiquetado semántico `v1.0.0` y sustentación final de 20 minutos.
* **Costos planificados para el próximo periodo:** **`$910.00 USD`** valorizados (34 horas de cierre documental, edición de video y sustentación; **`$0.00 USD`** en infraestructura/licencias).

## 5. Riesgos, Incidentes y Comentarios
* **Nuevos riesgos identificados:** `RSK-06` (fuerza bruta/secretos JWT, mitigado con `US-010`/`US-011`) y `RSK-07` (colisión de especificidad CSS `.hidden` vs `.item-rail` en navegadores, mitigado y verificado con Playwright). Riesgo residual controlado: *cold start* (~30–60 s) de Render Free Tier antes de la demo.
* **Nuevos incidentes (Issues) surgidos:** Durante Sprints 1–4 se registraron y cerraron 5 impedimentos (`IMP-001` puerto Docker PostGIS, `IMP-002` codificación `.env` UTF-16, `IMP-003` explosión combinatoria VRP, `IMP-004` superposición de polilíneas Leaflet e `IMP-005` contrato de token JWT). Cero incidentes abiertos al cierre técnico.
* **Comentarios relevantes:** Proyecto en estado **🟢 Verde / En Control** (`SPI = 0.99`, `CPI = 1.12`), listo para transición al cierre académico y sustentación final.

---
[⬅️ Volver al README Principal](../../README.md)
