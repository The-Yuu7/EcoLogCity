[⬅️ Volver al README Principal](../../README.md)

# Reporte de Análisis de Valor Ganado - EVM (Earned Value Analysis Report)

* **Proyecto:** EcoLogCity — Optimizador de Rutas Sostenibles para DistriRápido S.A.C. (`PFA-TP2-ECOLOG-2026`) | **Presupuesto hasta la Conclusión (BAC):** $20,015.30 USD | **Estado General:** 🟢 En Control (SPI = 0.99 | CPI = 1.12) | **Versión:** 1.0.0

> *Nota metodológica:* De acuerdo con [04 Presupuesto del proyecto V_1_1_0.md](../02%20Planificación/04%20Presupuesto%20del%20proyecto%20V_1_1_0.md), la línea base financiera (`BAC = $20,015.30 USD`) modela el esfuerzo de ingeniería con tarifa horaria académica simulada (`$25–$30 USD/h`, `640 h`), licencias (`$245.80`), infraestructura cloud (`$425.00`) y reserva de contingencia del 12% (`$2,144.50`). En la ejecución real, los gastos de nube y licencias fueron `$0.00 USD` por uso de planes gratuitos/open-source (Render Free Tier, GitHub Free, SonarCloud Open Source, Jira Free y OSM/OSRM). **Fecha de corte:** 24/11/2026 *(Periodo anterior: cierre Sprint 3 al 28/10/2026; Periodo actual: Sprint 4 + cierre técnico del 29/10/2026 al 24/11/2026)*.

---

## 1. Métricas de Desempeño EVM

| Métrica / Indicador | Periodo Actual *(29/10 – 24/11)* | Acumulado Periodo Actual *(al 24/11/2026)* | Acumulado Periodo Anterior *(al 28/10/2026)* |
| :--- | :---: | :---: | :---: |
| **Valor Planificado (PV)** | **$5,003.82 USD** | **$19,014.53 USD** | $14,010.71 USD |
| **Valor Ganado (EV)** | **$5,604.28 USD** | **$18,814.38 USD** | $13,210.10 USD |
| **Costo Real (AC)** | **$4,680.00 USD** | **$16,830.00 USD** | $12,150.00 USD |
| **Variación del Cronograma (SV = EV - PV)** | **+$600.46 USD** | **-$200.15 USD** | -$800.61 USD |
| **Variación del Costo (CV = EV - AC)** | **+$924.28 USD** | **+$1,984.38 USD** | +$1,060.10 USD |
| **Índice de Desempeño del Cronograma (SPI = EV / PV)** | **1.120** *(1.12)* | **0.989** *(0.99)* | 0.943 *(0.94)* |
| **Índice de Desempeño del Costo (CPI = EV / AC)** | **1.197** *(1.20)* | **1.118** *(1.12)* | 1.087 *(1.09)* |

---

## 2. Porcentajes de Avance Acumulado (Respecto al BAC = $20,015.30 USD)

* **Porcentaje Planificado (PV / BAC):** `19,014.53 / 20,015.30` = **95.00%**
* **Porcentaje Ganado (EV / BAC):** `18,814.38 / 20,015.30` = **94.00%**
* **Porcentaje Gastado (AC / BAC):** `16,830.00 / 20,015.30` = **84.09%**

---

## 3. Análisis de Desviaciones

* **Causa raíz de la variación del cronograma:** Al cierre del Sprint 3 (periodo anterior) el proyecto registraba `SV = -$800.61` (`SPI = 0.943`), ligeramente por debajo del umbral `0.95`, debido a la resolución del incidente `IMP-005` (desfase en headers JWT entre frontend y backend) y la deuda de pruebas unitarias en `rutaService.js` y `geocodingController.js`. Durante el periodo actual (Sprint 4), el equipo ejecutó un sobreesfuerzo planificado de recuperación (`EV del periodo = $5,604.28` vs `PV = $5,003.82`, `SPI del periodo = 1.120`), reduciendo la brecha acumulada a apenas `-$200.15 USD` (**1.00% del BAC**), correspondiente al empaquetado final de documentación y video MP4.
* **Impacto en el cronograma:** Desviación mínima no crítica. El índice acumulado **`SPI = 0.99`** supera la meta contractual **`SPI ≥ 0.95`** (`OC-03` del Acta de Constitución), manteniendo intacta la fecha de cierre definitivo (**04/12/2026**).
* **Causa raíz de la variación del costo:** La variación positiva acumulada **`CV = +$1,984.38 USD`** (`CPI = 1.12`) responde a tres causas verificables: (1) uso exclusivo de infraestructura y herramientas en modalidad académica gratuita (`$0.00 USD` en Render Free Tier, GitHub Actions, SonarCloud Open Source, Jira Free y APIs OSM/OSRM frente a `$670.80 USD` presupuestados en OPEX/Licencias), (2) eficiencia del stack ligero HTML5 + Vanilla JS frente a React (`-72%` complejidad y carga) y (3) cero consumo de la Reserva de Contingencia (`$2,144.50 USD`).
* **Impacto en el presupuesto:** Ahorro neto sostenido sin comprometer alcance ni calidad. El remanente de trabajo (`BAC - EV = $1,200.92 USD`, 6% del BAC) cuenta con holgura financiera amplia para cerrarse muy por debajo del presupuesto autorizado.

---

## 4. Estimaciones a la Conclusión (EAC)

Tomando los valores acumulados exactos al corte del 24/11/2026 (`BAC = $20,015.30`, `EV = $18,814.38`, `AC = $16,830.00`, `CPI = 1.117907`, `SPI = 0.989474`, `CPI × SPI = 1.106140`):

* **Fórmula 1 (`EAC = BAC / CPI`):**  
  $$\text{EAC}_1 = \frac{20,015.30}{1.117907} = \mathbf{\$17,904.26\text{ USD}}$$  
  *(Supone que el desempeño de costos observado hasta la fecha se mantendrá constante en el 6% restante).*

* **Fórmula 2 (`EAC = BAC / (CPI × SPI)`):**  
  $$\text{EAC}_2 = \frac{20,015.30}{1.117907 \times 0.989474} = \frac{20,015.30}{1.106140} = \mathbf{\$18,094.73\text{ USD}}$$  
  *(Escenario conservador global que penaliza todo el presupuesto por el índice compuesto Costo-Cronograma `CSI = 1.106`).*

* **Fórmula 3 (`EAC = AC + [(BAC - EV) / (CPI × SPI)]`):**  
  $$\text{EAC}_3 = 16,830.00 + \frac{20,015.30 - 18,814.38}{1.117907 \times 0.989474} = 16,830.00 + \frac{1,200.92}{1.106140} = \mathbf{\$17,915.69\text{ USD}}$$  
  *(Conserva el costo real ya incurrido `AC` y ajusta únicamente el trabajo remanente `BAC - EV` según la eficiencia combinada `CPI × SPI`).*

* **EAC Seleccionado, Justificación y Explicación:**  
  Se selecciona la **Fórmula 3 (`EAC = $17,915.69 USD`)** como proyección oficial de control EVM, contrastada con la estimación *bottom-up* de la última semana (`$16,830.00 + $910.00 = $17,740.00 USD`). **Justificación:** A diferencia de la Fórmula 2 (que recalcula retrospectivamente el 94% ya ejecutado), la Fórmula 3 respeta los `$16,830.00 USD` reales ya consolidados en los Sprints 1–4 y pondera de forma realista el 6% de trabajo remanente (`$1,200.92`) considerando tanto la eficiencia de costo (`CPI = 1.12`) como la ligera exigencia de cierre en fecha (`SPI = 0.99`). En consecuencia, el proyecto proyecta concluir con un ahorro neto estimado de **`$2,099.61 USD` (VAC = BAC - EAC₃ = +10.49%)** bajo la línea base autorizada y **`$0.00 USD`** en gasto efectivo de nube y licenciamiento.

---
[⬅️ Volver al README Principal](../../README.md)
