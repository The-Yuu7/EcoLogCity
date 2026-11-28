[⬅️ Volver al README Principal](../../README.md)

# Tableros de Control Híbridos (Hybrid Dashboards)

* **Proyecto:** EcoLogCity — Optimizador de Rutas Sostenibles para DistriRápido S.A.C. (`PFA-TP2-ECOLOG-2026`) | **Frecuencia de Actualización:** Quincenal (por cierre de Sprint) y Semanal en fase de cierre | **Versión:** 1.0.0

---

## 1. Justificación de Métricas (Principio *Less is More*)

* **Necesidades de los interesados:**
  * *Patrocinador y Gerencia (DistriRápido S.A.C.):* Visibilidad ejecutiva sobre cumplimiento de metas operativas (distancia, puntualidad, CO₂ mitigado), costo dentro del presupuesto y fecha de entrega sin jerga técnica excesiva.
  * *Docente Asesor y Jurado (Taller de Proyectos 2):* Trazabilidad cuantitativa EVM (`SPI`, `CPI`, `EAC`), control de riesgos, calidad verificable (SonarQube, OWASP, WCAG, Playwright, SUS) y cumplimiento de la metodología híbrida (PMI + Scrum).
  * *Equipo Técnico (Albornoz, Landa, Quispe):* Detección temprana de cuellos de botella en el flujo de historias, regresiones en navegadores y deuda técnica.
* **Criterios de selección de KPIs:** Bajo el principio ***less is more***, se seleccionaron únicamente **7 KPIs de alto valor decisional** (evitando saturar con métricas vanidosas): (1) Estado RAG por componente, (2) Curva EVM (`PV/EV/AC`), (3) Flujo Acumulado Ágil (`CFD`), (4) Matriz `SPI vs CPI` con tamaño `CSI`, (5) Cobertura y éxito de pruebas (`Jest` + `Playwright`), (6) Rendimiento y sostenibilidad (`Lighthouse` + `CO₂`) y (7) Usabilidad (`SUS`). Cada gráfico responde directamente a una pregunta de negocio o de calidad técnica.

---

## 2. Tabla Semáforo (RAG Chart) por Componente

| Componente / Entregable | Enfoque (Predictivo / Adaptativo) | Estado (🟢 Verde / 🟡 Ámbar / 🔴 Rojo) | Observación / Umbral |
| :--- | :---: | :---: | :--- |
| **Gobernanza, Acta, Presupuesto y Cierre PMBOK** | Predictivo | 🟢 **Verde** | `SPI = 0.99` (umbral ≥ 0.95); `CPI = 1.12` (umbral ≥ 1.00); 100% de documentos base y cierre trazables. |
| **Motor de Optimización VRPTW + Green VRP** | Adaptativo (Scrum) | 🟢 **Verde** | Respuesta `< 2 s` (umbral ≤ 45 s); factor altitud 3,250 msnm y cálculo CO₂ operativos; 100% tests `rutas.test.js`. |
| **Frontend Cartográfico (Leaflet/OSRM) y Green IT** | Adaptativo (Scrum) | 🟢 **Verde** | Lighthouse **97/100** (umbral ≥ 90); peso `index.html` `-72%`; **SUS = 85.42 pts** (umbral ≥ 68). |
| **Seguridad, BD PostGIS y CI/CD Render** | Híbrido (Enabler + Scrum) | 🟢 **Verde** | **0 vulns críticas** OWASP; rate limit `429` + audit log; **50/50 Jest** (83% cob.) + **60/60 Playwright**. |
| **Deuda Técnica Menor y Evidencia Audiovisual Final** | Híbrido (Cierre) | 🟢 **Verde** *(cierre 28/11)* | Video `.mp4` (5:00 min) entregado en [EcoLogCity_Video_Cierre.mp4](../05%20Video%20proyecto/EcoLogCity_Video_Cierre.mp4); `DEB-001` (sinónimos de jirones) documentado como deuda menor no bloqueante. |

---

## 3. Gráficos de Desempeño Predictivo y Ágil

* **3.1 Tendencias de Variación y Valor Ganado (Líneas):**  
  ![Gráfico EVM](../../assets/images/cierre/01_evm_tendencia.png)  
  **Interpretación:** La curva de Valor Ganado (`EV`, verde) sigue estrechamente al Valor Planificado (`PV`, gris punteado), evidenciando una ligera separación en Sprint 3 (`-$800.61`) que se corrige prácticamente en su totalidad al corte del 24/11 (`-$200.15`, `SPI = 0.99`). La curva de Costo Real (`AC`, azul) se mantiene consistentemente por debajo del `EV` gracias al uso de infraestructura y licencias académicas gratuitas (`$0.00 USD` en Render/GitHub/SonarCloud), proyectando un cierre de **`$17,740.00 USD`** muy inferior al `BAC` (`$20,015.30 USD`).

* **3.2 Flujo Acumulado / Áreas Apiladas:**  
  ![Flujo Acumulado](../../assets/images/cierre/02_flujo_acumulado.png)  
  **Interpretación:** El Diagrama de Flujo Acumulado (CFD) muestra una expansión controlada del alcance de 10 ítems iniciales a 18 ítems en Sprint 3–4 (incorporación de `US-010` a `US-017`). Se observa un ligero ensanchamiento de la franja `In Review / QA` en el Sprint 3 (2 ítems retenidos por validaciones de SonarQube y contrato JWT `IMP-005`), cuello de botella que desaparece completamente en el Sprint 4 al alcanzar **18/18 ítems en estado `Done`**.

* **3.3 Relación Costo-Cronograma (SPI vs. CPI con tamaño CSI):**  
  ![Gráfico de Burbujas](../../assets/images/cierre/03_burbujas_spi_cpi_csi.png)  
  **Interpretación:** El gráfico de burbujas ubica la trayectoria completa del proyecto dentro del cuadrante favorable de costos (`CPI > 1.07` en todos los cortes). Solo el Sprint 3 se desplazó temporalmente fuera de la zona óptima en el eje horizontal (`SPI = 0.94`), retornando en el corte actual del 24/11 hacia la zona óptima (`SPI = 0.99`, `CPI = 1.12`, **`CSI = 1.11`**), confirmando estabilidad conjunta de plazo y presupuesto.

* **3.4 Medidores de Estado (Gauges) / Gráficos de Barras:**  
  ![Medidores y Barras](../../assets/images/cierre/04_medidores_y_barras.png)  
  **Interpretación:** Los medidores ejecutivos confirman los tres pilares en rango sobresaliente: `SPI = 0.99` (meta `≥ 0.95`), `CPI = 1.12` (meta `≥ 1.00`) y `SUS = 85.42/100` (meta `≥ 68`, Grade A). En las barras de calidad técnica, **100% de cumplimiento** en Playwright E2E (60/60) y Jest (50/50), **97%** en Lighthouse Performance, **83%** en cobertura backend (superando el 80% DoD) y **72%** de reducción de peso transferido en `index.html`.

---
[⬅️ Volver al README Principal](../../README.md)
