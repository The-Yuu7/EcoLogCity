# Documento 03: Registro de Riesgos e Incidentes (Actualización al Cierre)

[← Volver al README Principal](../../README.md)

**Versión del Documento:** V_1_1_0 (Cierre del Proyecto)  
**Proyecto:** EcoLogCity — DistriRápido S.A.C.  
**Fecha de Actualización:** 24/11/2026  

---

## Historial de Control de Versiones

| Versión | Fecha | Autor / Rol | Resumen de Cambios Realizados |
| :---: | :---: | :--- | :--- |
| **V_1_0_0** | 10/09/2026 | Albornoz Peña Jeferson Bener (PM) | Identificación inicial de riesgos `RSK-01` a `RSK-05` con matriz Probabilidad × Impacto (ver [V_1_0_0](03%20Registro%20de%20riesgos%20V_1_0_0.md)). |
| **V_1_1_0** | 24/11/2026 | Albornoz Peña Jeferson Bener (PM) | Seguimiento al cierre de los riesgos iniciales (`RSK-01` a `RSK-05`), incorporación de nuevos riesgos operativos detectados en Sprints 2–4 (`RSK-06`, `RSK-07`) y trazabilidad con impedimentos materializados (`IMP-001` a `IMP-005`). |

---

## 1. Fórmulas y Rangos de Evaluación
- **Severidad (Exposición)** = Probabilidad (1 a 5) × Impacto (1 a 5)
- **Rangos:** Bajo (1–6), Medio (8–12), Alto (15–25).

---

## 2. Estado Final de Riesgos Planificados y Emergentes

| ID | Descripción del Riesgo | Categoría | Prob. | Imp. | Severidad Inicial | Estado al Cierre | Resultado / Respuesta Aplicada |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **RSK-01** | Indisponibilidad o límites de cuota en servicios cloud gratuitos (Render / APIs externas). | Técnica / Infraestructura | 2 | 4 | **8 (Media)** | ✅ **Mitigado / Controlado** | Uso de caché en cliente para OSRM (`app.js`), fallback de polilínea directa y healthcheck automático en `deploy-production.yml`. Se documenta el *cold start* de Render Free Tier. |
| **RSK-02** | Curva de aprendizaje elevada en frontend o motor geográfico Leaflet. | RRHH / Capacidades | 3 | 3 | **9 (Media)** | ✅ **Cerrado (Mitigado)** | Se simplificó el stack frontend a HTML5 + Vanilla JS + Tailwind CSS (`10. Stack tecnológico`) y se ejecutaron sesiones de pair programming. |
| **RSK-03** | Inconsistencia o explosión combinatoria en el motor VRP considerando altitud en Huancayo. | Técnica / Arquitectura | 3 | 5 | **15 (Alta)** | ⚠️ **Materializado y Resuelto (`IMP-003`)** | En Sprint 2 la fuerza bruta colapsó memoria desde 15 pedidos; se reemplazó por heurística constructiva VRPTW en `rutaService.js` (< 2 s de respuesta). |
| **RSK-04** | Retraso en validación de Historias de Usuario por disponibilidad del Sponsor/Asesor. | Gestión | 2 | 3 | **6 (Baja)** | ✅ **Cerrado** | Revisiones ejecutadas al final de los Sprints 1–4; demostración híbrida validada el 15/11/2026 con conformidad firmada. |
| **RSK-05** | Pérdida de integridad del código base por conflictos de integración continua. | Técnica / Calidad | 2 | 4 | **8 (Media)** | ✅ **Cerrado (Mitigado)** | Flujo Git Flow + PRs obligatorios + workflows `ci.yml` y `tests.yml` en GitHub Actions con 100% de checks en verde. |
| **RSK-06** | Exposición de secretos (`JWT_SECRET`) o ataques de fuerza bruta en login productivo. | Seguridad (OWASP) | 2 | 5 | **10 (Media)** | ✅ **Cerrado (Mitigado en Sprint 4)** | Detectado como Hotspot SH-001 en Sprint 3; mitigado con validación estricta de `process.env.JWT_SECRET`, rate limiting (5 intentos → HTTP 429) y pista de auditoría (`US-010`, `US-011`). |
| **RSK-07** | Regresiones visuales o colisión CSS entre motores de navegador (WebKit/Firefox/Chrome). | Calidad / Frontend | 3 | 3 | **9 (Media)** | ✅ **Cerrado (Mitigado en Sprint 4)** | Detectada colisión `.hidden` vs `.item-rail` en Sprint 4; resuelta con especificidad explícita y validada mediante 60 pruebas E2E en Playwright. |

---

[← Volver al README Principal](../../README.md)
