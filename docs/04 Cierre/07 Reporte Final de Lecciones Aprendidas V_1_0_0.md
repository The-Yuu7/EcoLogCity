[⬅️ Volver al README Principal](../../README.md)

# Reporte Final de Lecciones Aprendidas (Final Lessons Learned Report)

* **Proyecto:** EcoLogCity — Optimizador de Rutas Sostenibles para DistriRápido S.A.C. (`PFA-TP2-ECOLOG-2026`) | **Fecha de Reunión de Cierre:** 24/11/2026 | **Versión:** 1.0.0

---

## 1. Matriz Consolidada de Aprendizajes

| Categoría de Gestión | Prácticas Efectivas (Qué mantener) | Oportunidades de Mejora (Qué evitar/ajustar) | Recomendación para Futuros Equipos |
| :--- | :--- | :--- | :--- |
| **Desempeño del Equipo** *(Dinámica ágil y general)* | Segregación clara de responsabilidades (PM/QA, Backend/Cloud, Frontend/UX) con Git Flow y check-ins diarios a las 15:00 h implementados desde el Sprint 4. | Retrasar la comunicación de bloqueos técnicos hasta el día siguiente (como ocurrió en `IMP-005`) y concentrar la carga final de QA en dos integrantes. | Distinguir explícitamente entre *"investigando (máx. 2 h)"* y *"bloqueado (aviso inmediato)"*, rotando la autoría de pruebas E2E entre todos los miembros. |
| **Evolución y Control del Alcance** *(Predictivo vs. Adaptativo)* | Mantener un núcleo fijo de objetivos SMART en el Acta (`V_1_1_0`) mientras el backlog ágil absorbió mejoras críticas (`US-010` a `US-017`) y difirió ordenadamente extras (`DEB-002`, `DEB-003`). | Dejar documentos iniciales (`README`, diagramas C4/stack) sin actualizar en el momento en que se decide sustituir tecnologías (p. ej. React/Waze por Vanilla JS/OSRM). | Actualizar y versionar (`V_1_1_0`) los artefactos de Inicio/Planificación en el mismo Sprint en que se aprueba un cambio técnico o de alcance. |
| **Desempeño e Integración del Cronograma Híbrido** | Combinar hitos predictivos (fases PMBOK) con iteraciones quincenales Scrum y pruebas automatizadas en GitHub Actions para detectar regresiones al instante. | Subestimar el tiempo de estabilización de pruebas de integración y seguridad al cierre del Sprint 3, lo que redujo temporalmente el `SPI` a `0.943`. | Incluir la redacción de escenarios BDD/Playwright dentro de la *Definition of Ready (DoR)* de cada historia antes de iniciar el Sprint. |
| **Gestión del Presupuesto y Costos** | Apalancarse en arquitectura ligera (Green IT) y servicios académicos gratuitos/open-source (Render Free Tier, PostGIS, OSRM, SonarCloud) manteniendo intacta la contingencia (`$0.00` gasto efectivo). | No diferenciar desde el primer reporte financiero entre costos académicos simulados de horas-hombre y desembolso monetario real en nube/licencias. | Llevar desde el Sprint 1 un tablero dual (valorización EVM de esfuerzo + flujo de caja real) para evitar ambigüedades al cierre. |
| **Técnicas de Estimación** *(Velocidad, duración, recursos)* | Estimación relativa con Story Points Fibonacci (`1..13`) calibrada por Sprint (velocidad estable de `~23 SP/Sprint`) y pruebas de carga progresiva (lotes de 10, 15, 20 pedidos). | Estimar algoritmos combinatorios (VRPTW) sin un *spike* previo de complejidad computacional, lo que derivó en `IMP-003` con ≥ 15 pedidos. | Ejecutar un *spike* técnico cronometrado y pruebas de estrés desde el Sprint 1 para todo componente NP-duro o integración externa. |
| **Procesos de Aseguramiento de Calidad** | Automatización integral en CI/CD (`50/50 Jest` con 83% cobertura, `60/60 Playwright` en 3 motores, SonarQube, OWASP Top 10, WCAG AA y SUS = `85.42`). | Escribir pruebas de middleware y seguridad después de implementar los endpoints, y carecer de ESLint + Husky pre-commit en los primeros dos Sprints. | Configurar ESLint, Prettier, Husky y un diccionario compartido de selectores DOM (`#id`) desde el primer commit, aplicando enfoque *Test-First* en seguridad. |
| **Involucramiento de Interesados (Stakeholders)** | Demostraciones funcionales reales al cierre de cada Sprint y pruebas de usabilidad SUS presenciales/híbridas con 6 trabajadores reales de DistriRápido S.A.C. en Huancayo. | Coordinar sesiones de validación con conductores durante horarios matutinos de despacho de alta demanda logística. | Agendar las sesiones de campo y pruebas de usuario en turnos vespertinos de consolidación y capturar actas/encuestas digitales al término de cada demo. |
| **Gestión de Riesgos, Incidentes e Impedimentos** | Registro cronológico de impedimentos (`IMP-001` a `IMP-005`) con fecha tope y trazabilidad directa al commit de solución, mitigando riesgos críticos como `RSK-03` y `RSK-06`. | Confiar en valores fallback en memoria (`JWT_SECRET`) o llamadas externas sin caché/reintentos antes de pasar a producción. | Imponer validación *fail-fast* de variables de entorno al arranque, fallback local para APIs externas (OSRM/Nominatim) y monitoreo automático post-despliegue. |

---

## 2. Conclusiones de la Retrospectiva de Cierre

1. **Sinergia del enfoque híbrido:** La combinación de gobernanza predictiva (PMBOK + EVM) con ejecución ágil (Scrum + Git Flow) permitió absorber cambios de seguridad y calidad (`US-010` a `US-017`) sin desviar la fecha límite del **04/12/2026** (`SPI = 0.99`) y cerrando bajo presupuesto (`CPI = 1.12`).
2. **Ingeniería Verde con impacto técnico y económico:** La simplificación del frontend (HTML5 + Vanilla JS + Tailwind compilado) y la optimización SQL/HTTP demostraron que las prácticas de *Green Software* no solo reducen emisiones digitales (`Carbon Rating A+`), sino que mejoran el rendimiento (`Lighthouse 97/100`, TTFB `3–5 ms`) y disminuyen la complejidad de mantenimiento.
3. **Calidad verificable como seguro del despliegue:** Contar con 110 pruebas automatizadas (50 Jest + 60 Playwright multi-navegador) y validación real de usabilidad (`SUS 85.42`) eliminó regresiones críticas en la transición hacia Render Cloud, dejando a EcoLogCity en condiciones sólidas para su sustentación final y futura evolución comercial.

---
[⬅️ Volver al README Principal](../../README.md)
