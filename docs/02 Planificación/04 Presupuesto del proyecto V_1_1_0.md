# Documento 04: Presupuesto del Proyecto y Ejecución Real

[← Volver al README Principal](../../README.md)

**Versión del Documento:** V_1_1_0 (Cierre Financiero y Comparativo Real)  
**Proyecto:** EcoLogCity — DistriRápido S.A.C.  
**Fecha de Actualización:** 24/11/2026  

---

## Historial de Control de Versiones

| Versión | Fecha | Autor / Rol | Resumen de Cambios Realizados |
| :---: | :---: | :--- | :--- |
| **V_1_0_0** | 10/09/2026 | Albornoz Peña Jeferson Bener (PM) | Estimación inicial de línea base financiera: BAC = `$20,015.30 USD` (640 h técnicas + licencias + infraestructura + 12% contingencia). Ver [V_1_0_0](04%20Presupuesto%20del%20proyecto%20V_1_0_0.md). |
| **V_1_1_0** | 24/11/2026 | Albornoz Peña Jeferson Bener (PM) | Registro de ejecución real al cierre académico: valorización de horas reales ejecutadas (`634 h`), registro de **$0.00 USD** de desembolso monetario en infraestructura/licencias por uso de planes académicos gratuitos (Render Free Tier, GitHub Actions, SonarCloud Open Source, Jira Free, OSM/OSRM) y saldo intacto de Reserva de Contingencia. |

---

## 1. Línea Base Presupuestal (BAC = $20,015.30 USD)

Se mantiene la estructura analítica aprobada en `V_1_0_0` para un horizonte de **14 semanas de desarrollo + 1 semana de cierre** (24/08/2026 – 04/12/2026):
- **CAPEX Recursos Humanos (Valorizado con tarifa académica simulada):** 640 hrs → **$17,200.00 USD**
- **Licenciamiento y Herramientas:** **$245.80 USD**
- **Infraestructura Cloud y Servicios (OPEX):** **$425.00 USD**
- **Subtotal Operativo:** **$17,870.80 USD**
- **Reserva de Contingencia (12%):** **$2,144.50 USD**
- **Presupuesto Hasta la Conclusión (BAC):** **$20,015.30 USD** (≈ S/ 75,057 PEN al T.C. 3.75)

---

## 2. Comparativo Planificado vs. Ejecución Real (Corte 24/11/2026 + Proyección Cierre 04/12/2026)

| Categoría | Planificado Total (BAC) | Ejecutado Real al 24/11/2026 | Proyección Cierre (25/11–04/12) | Costo Final Proyectado | Variación vs. Plan | Explicación Técnica / Financiera |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **1. Recursos Humanos (Valorizado)** | $17,200.00 (640 h) | $16,830.00 (626 h) | $910.00 (34 h) | **$17,740.00** (660 h) | **+$540.00 (+3.1%)** | Mayor esfuerzo de QA/Hardening en Sprints 3–4 (Playwright 3 motores, OWASP, Green IT, SUS) compensado por ahorro en arquitectura. |
| **2. Licenciamiento de Software** | $245.80 | **$0.00** | $0.00 | **$0.00** | **-$245.80 (-100%)** | Uso de Jira Free, Figma Starter, GitHub Free y SonarCloud Open Source por tratarse de proyecto académico. |
| **3. Infraestructura Cloud (OPEX)** | $425.00 | **$0.00** | $0.00 | **$0.00** | **-$425.00 (-100%)** | Despliegue en **Render Free Tier** (Web Service + PostgreSQL), Docker local y APIs abiertas OSM/Nominatim/OSRM. |
| **4. Reserva de Contingencia (12%)** | $2,144.50 | **$0.00** | $0.00 | **$0.00** | **-$2,144.50 (-100%)** | El incidente `IMP-003` (heurística VRP) se resolvió dentro de la capacidad horaria ordinaria sin desembolso financiero extra. |
| **TOTAL PROYECTO (USD)** | **$20,015.30** | **$16,830.00** *(AC al corte)* | **$910.00** | **$17,740.00** | **-$2,275.30 (-11.4%)** | Desembolso monetario directo en efectivo: **$0.00 USD**; costo valorizado total dentro del BAC con ahorro de 11.4%. |

---

[← Volver al README Principal](../../README.md)
