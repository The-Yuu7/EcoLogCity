<div align="center">

# EcoLogCity
### Plataforma de Optimización de Rutas Sostenibles de Última Milla - Huancayo

[![Estado](https://img.shields.io/badge/Estado-Cierre%20Final%20PMV-2ea44f?style=flat-square)](docs/04%20Cierre/06%20Reporte%20Final%20del%20Proyecto%20V_1_0_0.md)
[![Versión](https://img.shields.io/badge/Versión-v1.0.0--final-blue?style=flat-square)](README.md)
[![CI](https://github.com/The-Yuu7/EcoLogCity/actions/workflows/ci.yml/badge.svg)](https://github.com/The-Yuu7/EcoLogCity/actions/workflows/ci.yml)
[![Tests E2E & Unit](https://github.com/The-Yuu7/EcoLogCity/actions/workflows/tests.yml/badge.svg)](https://github.com/The-Yuu7/EcoLogCity/actions/workflows/tests.yml)
[![Deploy Production](https://github.com/The-Yuu7/EcoLogCity/actions/workflows/deploy-production.yml/badge.svg)](https://github.com/The-Yuu7/EcoLogCity/actions/workflows/deploy-production.yml)
[![Metodología](https://img.shields.io/badge/Metodología-Scrum%20%2B%20Git%20Flow-6f42c1?style=flat-square)](docs/01%20Inicio/01.%20Selección%20del%20enfoque%20del%20proyecto%20V_1_0_0.md)
[![Curso](https://img.shields.io/badge/Asignatura-Taller%20de%20Proyectos%202-0969da?style=flat-square)](README.md)
[![Ubicación](https://img.shields.io/badge/Ubicación-Huancayo%2C%20Perú-d97706?style=flat-square)](README.md)

<p align="center">
  <b>Solución tecnológica para la gestión eficiente, económica y ecológica de flotas de distribución urbana en DistriRápido S.A.C.</b>
</p>

</div>

---

## 1. Ficha Técnica del Proyecto

| Campo | Especificación |
| :--- | :--- |
| **Proyecto / Producto** | **EcoLogCity** (Optimizador VRPTW & Green VRP) |
| **Empresa Patrocinadora** | **DistriRápido S.A.C.** |
| **Asignatura Académica** | **Taller de Proyectos 2** (Ingeniería de Sistemas e Informática) |
| **Docente Asesor** | **Ing. Gamarra Moreno, Job Daniel** |
| **Periodo de Ejecución** | **24/08/2026 – 05/12/2026** (14 semanas de desarrollo + 1 de cierre / 4 iteraciones) |
| **Ámbito Geográfico** | **Huancayo y Junín** (Huancayo Cercado, El Tambo, Chilca, Pilcomayo y San Agustín de Cajas) |
| **Repositorio Oficial** | `https://github.com/The-Yuu7/EcoLogCity.git` |

---

## 2. Descripción y Problemática

### 2.1. Descripción
**EcoLogCity** es una plataforma web desarrollada como Producto Mínimo Viable (PMV) enfocada en la planificación inteligente, secuenciación y seguimiento de rutas de distribución de última milla en la altitud de Huancayo.

El núcleo del sistema integra modelos matemáticos de optimización combinatoria multiobjetivo (**VRPTW** - *Vehicle Routing Problem with Time Windows*) incorporando variables de sostenibilidad ambiental (**Green VRP**) para minimizar distancias, tiempos de traslado, consumo de combustible y la emisión de dióxido de carbono ($CO_2$) generada por el transporte en altitud (3,250 msnm).

### 2.2. Problemática en DistriRápido S.A.C.
La operativa logística en el valle del Mantaro presenta retos críticos que impactan en la rentabilidad y sostenibilidad de la empresa:
1. **Sobrecostos de combustible:** Recorridos redundantes, cruces innecesarios de avenidas principales y desbalance de carga entre vehículos en Huancayo.
2. **Incumplimiento de ventanas horarias:** Dificultad para garantizar entregas en horarios concertados ante variaciones de tráfico urbano (especialmente en horas punta de Huancayo).
3. **Huella de carbono no mitigada:** Carencia de herramientas analíticas para cuantificar y reducir las emisiones de gases de efecto invernadero a gran altura.
4. **Baja capacidad de respuesta:** Falta de re-optimización dinámica en tiempo real ante cancelaciones o nuevos pedidos urgentes durante la jornada.

### 2.3. Objetivo General
Desarrollar e implementar un PMV web que optimice las rutas de distribución urbana de DistriRápido S.A.C. en Huancayo, reduciendo la distancia total recorrida en al menos un **15%**, elevando la puntualidad al menos al **92%** y calculando la reducción efectiva de emisiones de $CO_2$ en 14 semanas de desarrollo y una semana de cierre.

---

## 3. Capacidades y Módulos Funcionales

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        MÓDULOS DE ECOLogCity                           │
├────────────────────────────────────────────────────────────────────────┤
│  [1] Acceso y Usuarios      : Login, roles y gestión de cuentas.       │
│  [2] Gestión de Pedidos     : Registro, geocodificación y ventanas.    │
│  [3] Gestión de Flota       : Alta, baja y capacidades de vehículos.   │
│  [4] Motor de Optimización  : Rutas automáticas VRPTW / Green VRP.     │
│  [5] Visor Cartográfico     : Mapa interactivo (Leaflet/OSM Huancayo). │
│  [6] Dashboard Analítico    : KPIs logísticos y calculadora de CO₂.    │
│  [7] Replanificación        : Ajuste automático ante cambios (US-015). │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Equipo de Trabajo y Responsabilidades

| Integrante | Rol en el Proyecto | Responsabilidad Principal |
| :--- | :--- | :--- |
| **Albornoz Peña Jeferson Bener** | **Scrum Master y Analista de Negocio** | Encargado de liderar la adopción del marco de trabajo ágil Scrum, facilitando las ceremonias y eliminando impedimentos del equipo. Asimismo, es responsable de la ingeniería de requisitos, levantamiento de información con stakeholders, gestión presupuestal del proyecto y elaboración de la documentación técnica y estratégica para asegurar el alineamiento con los objetivos de negocio de DistriRápido S.A.C. |
| **Landa Rojas Alexander Nelson** | **Arquitecto Cloud y Especialista Backend** | Diseña e implementa la infraestructura base de la plataforma, incluyendo el modelado de la base de datos relacional y espacial (PostGIS). Es el responsable principal de programar y calibrar el motor metaheurístico para la optimización de rutas considerando el factor de altitud en Huancayo, además de garantizar la seguridad, disponibilidad y el despliegue del sistema. |
| **Quispe Aquino Junior** | **Desarrollador Full-Stack y UX/UI** | Lidera la concepción, prototipado y desarrollo de toda la capa de interacción visual de la plataforma. Su enfoque abarca desde la creación de interfaces de usuario altamente responsivas hasta la integración asíncrona con el backend mediante APIs REST. Además, es responsable de orquestar el visor cartográfico interactivo para el monitoreo en tiempo real. |
| **Gamarra Moreno, Job Daniel** | **Docente y Asesor Técnico** | Brinda la dirección pedagógica y validación experta en las fases de arquitectura, desarrollo y despliegue, asegurando el rigor académico y la correcta aplicación de estándares de ingeniería de software. |

---

## 5. Arquitectura del Sistema y Flujos de Trabajo

### 5.1. Arquitectura de Componentes
```mermaid
graph TB
    subgraph Frontend [EcoLogCity Cliente - Frontend]
        UI[Web App HTML5 + Vanilla JS + Tailwind CSS]
        Map[Visor Cartográfico Leaflet]
        Dash[Dashboard de Sostenibilidad]
    end

    subgraph Backend [EcoLogCity Core - Backend API]
        Controller[Controladores REST Express]
        Auth[Seguridad scrypt + JWT HS256 + Rate Limit]
        subgraph Engine [Motor de Optimización VRPTW]
            VRP[Heurística Constructiva VRPTW]
            ElevFactor[Corrección por Altitud - 3,250 msnm]
            Carbon[Calculador de Huella de CO₂]
        end
    end

    subgraph External [Servicios Externos]
        OSRM[OSRM API - Rutas Viales Reales]
        OSM[OpenStreetMap / Nominatim Geocoding]
    end

    subgraph Database [Capa de Datos]
        PG[(PostgreSQL 16 + PostGIS 3.4)]
    end

    UI -->|Petición JSON| Controller
    Map -->|Renderizado de Rutas| UI
    Dash -->|Solicitud de KPIs| Controller
    Controller -->|Filtro de Token| Auth
    Controller -->|Invocar Optimización| VRP
    VRP -->|Corrección de Esfuerzo en Altura| ElevFactor
    VRP -->|Conversión de Consumo a CO₂| Carbon
    OSM -->|Capas Cartográficas y Geocodificación| Map
    OSRM -->|Trazado Vial Real + Fallback| Map
    Controller -->|Consultas SQL Parametrizadas| PG
```

### 5.2. Flujo del Proceso de Optimización de Rutas (VRPTW & Green VRP)
```mermaid
flowchart TD
    Start([Inicio: Carga de Pedidos Diarios]) --> Parse[Geocodificación y Ventanas Horarias]
    Parse --> CheckPlaca{¿Restricción Vehicular?}
    CheckPlaca -- Sí --> Exclude[Excluir Vehículo de Flota Activa]
    CheckPlaca -- No --> InitGA[Generar Población Inicial de Rutas]
    Exclude --> InitGA
    InitGA --> Eval[Evaluar Fitness: Distancia + Tiempo + Emisiones]
    Eval --> FactorAlt[Aplicar Penalización por Altura en Huancayo]
    FactorAlt --> Select[Selección de Padres y Cruce]
    Select --> Mutate[Mutación de Secuencia de Ruta]
    Mutate --> CheckTermination{¿Criterio de Parada Alcanzado?}
    CheckTermination -- No --> Eval
    CheckTermination -- Sí --> OptimalRoute[Ruta Óptima Seleccionada]
    OptimalRoute --> RealTime{¿Evento de Tráfico Detectado?}
    RealTime -- Sí --> ReOpt[Re-optimización Dinámica en <30s]
    ReOpt --> Display[Mostrar Ruta en Leaflet Map]
    RealTime -- No --> Display
    Display --> End([Fin: Ejecución de Entrega])
```


---

## 6. Estructura del Repositorio

```text
EcoLogCity/
│
├── .github/                       # Plantillas y flujos de automatización
│   ├── workflows/                 # CI/CD GitHub Actions
│   │   ├── ci.yml                 # Build, Lint y validación de dependencias
│   │   ├── tests.yml              # Pruebas Jest + Playwright E2E + Artefactos
│   │   └── deploy-production.yml  # Despliegue continuo en Render Cloud
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── pull_request_template.md
│
├── docs/                          # Documentación formal (Estándares PMI / Ágil)
│   ├── 01 Inicio/                 # Fase de inicio y gobernanza
│   ├── 02 Planificación/          # Cronogramas, backlog y EDT/WBS
│   ├── 03 Implementación/         # Entregables de los Sprints
│   │   ├── Sprint 1/
│   │   ├── Sprint 2/
│   │   ├── Sprint 3/              # (Sprint 3) Revisión, Retrospectiva, SonarQube, OWASP, WCAG
│   │   └── Sprint 4/              # (Sprint 4) Revisión, Retrospectiva, Playwright E2E, Usabilidad SUS
│   ├── 04 Cierre/                 # Entregables de cierre híbrido, EVM, tableros y lecciones aprendidas
│   └── 05 Video proyecto/         # Evidencia audiovisual (.mp4) del proyecto (Pitch + Demo)
│
├── frontend/                      # Aplicación cliente (Web UI)
│   ├── e2e/                       # Pruebas automatizadas E2E Playwright
│   ├── public/                    # Archivos estáticos, vistas HTML y controladores
│   ├── src/                       # Estilos Tailwind CSS
│   ├── playwright.config.ts       # Configuración multiplataforma Playwright
│   └── package.json
│
├── backend/                       # Servidor API y Algoritmo de Optimización
│   ├── src/                       # Controladores, servicios y motor metaheurístico
│   └── tests/                     # Pruebas unitarias e integración Jest
│
├── database/                      # Esquemas de Base de Datos y Datos Semilla
│   ├── migrations/                # Scripts DDL y control de migraciones
│   └── seeds/                     # Datos iniciales para pruebas en Huancayo
│
├── assets/                        # Recursos gráficos y multimedia
│   ├── diagrams/                  # Diagramas de arquitectura y flujos
│   ├── mockups/                   # Diseños de interfaz UI/UX
│   └── images/                    # Capturas y recursos gráficos
│
├── .gitignore                     # Reglas de exclusión de Git
├── .env.example                   # Plantilla de variables de entorno
└── README.md                      # Documento principal del repositorio
```

---

## 7. Modelo de Ramas y Control de Versiones

Se utiliza **Git Flow** como estándar de desarrollo colaborativo:

```mermaid
gitGraph
    commit id: "Inicial"
    branch develop
    checkout develop
    commit id: "Estructura del Proyecto"
    branch feature/motor-vrptw
    checkout feature/motor-vrptw
    commit id: "Motor Algoritmo Genético"
    checkout develop
    merge feature/motor-vrptw id: "PR #1: Motor"
    branch feature/visor-leaflet
    checkout feature/visor-leaflet
    commit id: "Mapa Leaflet Huancayo"
    checkout develop
    merge feature/visor-leaflet id: "PR #2: Mapa"
    branch release/v1.0.0
    checkout release/v1.0.0
    commit id: "Release Candidate v1.0.0"
    checkout main
    merge release/v1.0.0 id: "Entrega PMV Final" tag: "v1.0.0"
    checkout develop
    merge release/v1.0.0 id: "Sync Develop v1.0.0"
```

### 7.1. Ramas Principales y de Soporte
* `main`: Código productivo, estable y auditado.
* `develop`: Rama troncal de integración continua.
* `feature/*`: Desarrollo de módulos específicos (ej. `feature/optizacion-rutas`, `feature/mapa-leaflet`).
* `release/*`: Estabilización y congelamiento de versión previa a entrega.
* `hotfix/*`: Correcciones críticas sobre `main`.

### 7.2. Convención de Commits (Conventional Commits v1.0.0)
* `feat:` Nuevas funcionalidades (`feat(pedidos): agregar validacion de ventanas horarias`).
* `fix:` Corrección de errores (`fix(motor): ajustar calculo de penalizacion por demora`).
* `docs:` Actualización de documentación (`docs(inicio): actualizar acta de constitucion`).
* `test:` Pruebas unitarias o de integración (`test(backend): agregar pruebas del servicio de rutas`).
* `refactor:` Mejoras en código sin alterar comportamiento (`refactor(api): modularizar controladores`).
* `style:` Ajustes estéticos o de formato (`style(ui): optimizar paleta accesible en dashboard`).
* `chore:` Tareas de mantenimiento o configuración (`chore(deps): actualizar dependencias`).

---

## 8. Guía de Instalación y Ejecución Local

### 8.1. Clonar el Repositorio
```bash
git clone https://github.com/The-Yuu7/EcoLogCity.git
cd EcoLogCity
```

### 8.2. Variables de Entorno
```bash
cp .env.example .env
# Configurar parámetros de base de datos y puertos en .env
```

### 8.3. Despliegue Local

#### Iniciar Backend
```bash
cd backend
npm install
npm run db:init   # crea tablas (incluye usuarios y roles) y carga datos semilla
npm run dev
```

#### Cuentas de prueba
El sistema requiere iniciar sesión en `login.html`. Los datos semilla crean dos cuentas (solo para desarrollo):

| Rol | Correo | Contraseña | Permisos |
| :--- | :--- | :--- | :--- |
| Administrador | `admin@ecologcity.pe` | `Admin2026!` | Dashboard, directorio general de pedidos, directorio de rutas (planificadas automáticamente), gestión de flota, gestión de usuarios y su perfil. |
| Usuario | `usuario@ecologcity.pe` | `Usuario2026!` | Registra pedidos y ve solo los suyos; consulta la flota activa; edita su perfil. |

> La cuenta de administrador también está definida en código (`backend/src/services/authService.js`, `ADMIN_PRUEBA`) para pruebas: permite iniciar sesión aunque la tabla `usuarios` esté vacía. Solo funciona cuando `NODE_ENV` no es `production`.

#### Iniciar Frontend (en otra terminal)
```bash
cd ../frontend
npm install
npm run dev
```

### 8.4. Pruebas Automatizadas
```bash
# Ejecutar pruebas de backend y algoritmos
cd backend
npm test

# Ejecutar pruebas de interfaz frontend
cd ../frontend
npm test
```

### 8.5. Guía de Despliegue (Docker Compose y Render Cloud)

#### Opción A: Contenedores Docker Locales (`docker-compose.yml`)
```bash
# Levanta PostgreSQL 16 + PostGIS 3.4 (puerto 5432) y Backend API + Frontend Estático (puerto 8000)
cp .env.example .env
docker compose up --build -d

# Verificar estado de salud
curl http://localhost:8000/api/v1/health
```
> El contenedor `db` ejecuta automáticamente los scripts de `database/migrations/` y `database/seeds/`, y `backend/src/server.js` invoca `autoMigrate()` al iniciar (excepto en `NODE_ENV=test`).

#### Opción B: Despliegue en Producción (Render Cloud Free Tier + CI/CD)
1. **Base de datos PostgreSQL + PostGIS en Render:** Crear una instancia PostgreSQL en Render y habilitar la extensión `postgis` (`CREATE EXTENSION IF NOT EXISTS "postgis";`).
2. **Web Service en Render:** Conectar el repositorio `The-Yuu7/EcoLogCity` (rama `main`) con:
   - **Build Command:** `npm --prefix backend install && npm --prefix frontend install && npm --prefix frontend run build:css`
   - **Start Command:** `node backend/src/server.js`
   - **Health Check Path:** `/api/v1/health`
3. **Variables de entorno requeridas en Render:**
   - `NODE_ENV=production`
   - `DATABASE_URL` (connection string SSL de PostgreSQL) y `DB_SSL=true`
   - `JWT_SECRET` (clave secreta robusta aleatoria; obligatorio en producción)
   - `CORS_ORIGIN` (URL del servicio desplegado)
4. **Automatización CD (`.github/workflows/deploy-production.yml`):** Registrar el secreto `RENDER_DEPLOY_HOOK_URL` en GitHub (`Settings > Secrets and variables > Actions`). Cada push a `main` o tag `v*` dispara el webhook y verifica HTTP 200 en `https://ecologcity.onrender.com/api`.

---

## 9. Navegación de Documentación

Acceso directo bidireccional a la documentación oficial del repositorio:

### Fase 01: Inicio y Gobernanza
* [01. Selección del enfoque del proyecto](docs/01%20Inicio/01.%20Selección%20del%20enfoque%20del%20proyecto%20V_1_0_0.md)
* [02. Acta de constitución (V_1_0_0)](docs/01%20Inicio/02.%20Acta%20de%20constitución%20V_1_0_0.md) · [**V_1_1_0 (Cierre)**](docs/01%20Inicio/02.%20Acta%20de%20constitución%20V_1_1_0.md)
* [03. Declaración de la visión](docs/01%20Inicio/03.%20Declaración%20de%20la%20visión%20V_1_0_0.md)
* [04. Registro de supuestos y restricciones](docs/01%20Inicio/04.%20Registro%20de%20supuestos%20y%20restricciones%20V_1_0_0.md)
* [05. Registro de interesados](docs/01%20Inicio/05.%20Registro%20de%20interesados%20V_1_0_0.md)
* [06. Requisitos funcionales (V_1_0_0)](docs/01%20Inicio/06.%20Requisitos%20funcionales%20V_1_0_0.md) · [**V_1_1_0 (Trazabilidad al Cierre)**](docs/01%20Inicio/06.%20Requisitos%20funcionales%20V_1_1_0.md)
* [07. Requisitos no funcionales](docs/01%20Inicio/07.%20Requisitos%20no%20funcionales%20V_1_0_0.md)
* [08. Usuarios y perfiles RBAC](docs/01%20Inicio/08.%20Usuarios%20V_1_0_0.md)
* [09. Reglas de negocio](docs/01%20Inicio/09.%20Reglas%20de%20negocio%20V_1_0_0.md)
* [10. Stack tecnológico](docs/01%20Inicio/10.%20Stack%20tecnológico%20V_1_0_0.md)
* [11. Base de datos](docs/01%20Inicio/11.%20Base%20de%20datos%20V_1_0_0.md)
* [12. Modelo C4](docs/01%20Inicio/12.%20Modelo%20C4%20V_1_0_0.md)
* [13. Restricciones multidimensionales](docs/01%20Inicio/13.%20Restricciones%20V_1_0_0.md)

### Fase 02: Planificación del Proyecto
* [01. Transformando a ágil (V_1_2_0)](docs/02%20Planificación/01%20Transformando%20a%20ágil%20V_1_2_0.md)
* [02. Artefactos Jira](docs/02%20Planificación/02%20Artefactos%20Jira%20V_1_0_0.md)
* [03. Registro de riesgos (V_1_0_0)](docs/02%20Planificación/03%20Registro%20de%20riesgos%20V_1_0_0.md) · [**V_1_1_0 (Cierre)**](docs/02%20Planificación/03%20Registro%20de%20riesgos%20V_1_1_0.md)
* [04. Presupuesto del proyecto (V_1_0_0)](docs/02%20Planificación/04%20Presupuesto%20del%20proyecto%20V_1_0_0.md) · [**V_1_1_0 (Ejecución Real)**](docs/02%20Planificación/04%20Presupuesto%20del%20proyecto%20V_1_1_0.md)


## Fase 03: Implementación (Sprint 1, 2, 3 y 4)

### Sprint 1
* [01. Informe de estado del proyecto](docs/03%20Implementaci%C3%B3n/Sprint%201/01%20Informe%20de%20estado%20del%20proyecto%20V_1_0_1.md)
* [02. Registro de impedimentos](docs/03%20Implementaci%C3%B3n/Sprint%201/02%20Registro%20de%20Impedimentos%20V_1_0_1.md)
* [03. Revisión del Sprint](docs/03%20Implementaci%C3%B3n/Sprint%201/03%20Revisi%C3%B3n%20del%20Sprint%20V_1_0_1.md)
* [04. Retrospectiva del Sprint](docs/03%20Implementaci%C3%B3n/Sprint%201/04%20Retrospectiva%20del%20Sprint%20V_1_0_1.md)

### Sprint 2
* [01. Informe de estado del proyecto](docs/03%20Implementaci%C3%B3n/Sprint%202/01%20Informe%20de%20estado%20del%20proyecto%20V_2_0_1.md)
* [02. Registro de impedimentos](docs/03%20Implementaci%C3%B3n/Sprint%202/02%20Registro%20de%20Impedimentos%20V_2_0_1.md)
* [03. Revisión del Sprint](docs/03%20Implementaci%C3%B3n/Sprint%202/03%20Revisi%C3%B3n%20del%20Sprint%20V_2_0_1.md)
* [04. Retrospectiva del Sprint](docs/03%20Implementaci%C3%B3n/Sprint%202/04%20Retrospectiva%20del%20Sprint%20V_2_0_1.md)

### Sprint 3
* [01. Revisión del Sprint](docs/03%20Implementaci%C3%B3n/Sprint%203/01%20Revisi%C3%B3n%20del%20Sprint%20V_1_0_0.md)
* [02. Retrospectiva del Sprint](docs/03%20Implementaci%C3%B3n/Sprint%203/02%20Retrospectiva%20del%20Sprint%20V_1_0_0.md)
* [03. Calidad de Código (SonarQube)](docs/03%20Implementaci%C3%B3n/Sprint%203/03%20Calidad%20de%20c%C3%B3digo%20V_1_0_0.md)
* [04. Seguridad OWASP Top 10 2025](docs/03%20Implementaci%C3%B3n/Sprint%203/04%20OWASP%20V_1_0_0.md)
* [05. Accesibilidad WCAG 2.1/2.2](docs/03%20Implementaci%C3%B3n/Sprint%203/05%20WCAG%20V_1_0_0.md)

### Sprint 4 (Cierre, E2E Playwright, Usabilidad SUS y CI/CD)
* [01. Revisión del Sprint](docs/03%20Implementaci%C3%B3n/Sprint%204/01%20Revisi%C3%B3n%20del%20Sprint%20V_1_0_0.md)
* [02. Retrospectiva del Sprint](docs/03%20Implementaci%C3%B3n/Sprint%204/02%20Retrospectiva%20del%20Sprint%20V_1_0_0.md)
* [03. Análisis Playwright](docs/03%20Implementaci%C3%B3n/Sprint%204/03%20Analisis%20PlayWrigth%20V_1_0_0.md)
* [04. Usabilidad Cuantitativa (SUS)](docs/03%20Implementaci%C3%B3n/Sprint%204/04%20Usabilidad%20V_1_0_0.md)

### Reducción del Impacto Ambiental (Green IT) y Estándares
* [01. Informe de Reducción del Impacto Ambiental](docs/03%20Implementaci%C3%B3n/reduccion%20del%20impacto%20ambiental/01%20Informe%20de%20reduccion%20del%20impacto%20ambiental%20V_1_0_0.md)
* [02. Estándares de Ingeniería de Software](docs/03%20Implementaci%C3%B3n/reduccion%20del%20impacto%20ambiental/02%20Estandares%20Ingenier%C3%ADa%20de%20software%20V_1_0_0.md)

### Fase 04: Cierre del Proyecto (`docs/04 Cierre`)
* [01. Reporte de Estado (Status Report)](docs/04%20Cierre/01%20Reporte%20de%20Estado%20V_1_0_0.md)
* [02. Reporte de Variación (Variance Report)](docs/04%20Cierre/02%20Reporte%20de%20Variación%20V_1_0_0.md)
* [03. Reporte de Análisis de Valor Ganado - EVM](docs/04%20Cierre/03%20Reporte%20de%20Análisis%20de%20Valor%20Ganado%20-%20EVM%20V_1_0_0.md)
* [04. Tableros de Control - Híbridos](docs/04%20Cierre/04%20Tableros%20de%20Control%20-%20Híbridos%20V_1_0_0.md)
* [05. Radiadores de Información](docs/04%20Cierre/05%20Radiadores%20de%20Información%20V_1_0_0.md)
* [06. Reporte Final del Proyecto](docs/04%20Cierre/06%20Reporte%20Final%20del%20Proyecto%20V_1_0_0.md)
* [07. Reporte Final de Lecciones Aprendidas](docs/04%20Cierre/07%20Reporte%20Final%20de%20Lecciones%20Aprendidas%20V_1_0_0.md)

### Fase 05: Evidencia Audiovisual (`docs/05 Video proyecto`)
* [Video de Cierre del Proyecto — Elevator Pitch + Demo Funcional (5:00 min)](docs/05%20Video%20proyecto/EcoLogCity_Video_Cierre.mp4) (`docs/05 Video proyecto/EcoLogCity_Video_Cierre.mp4`)

---
<div align="center">
  <sub>Escuela Profesional de Ingeniería de Sistemas e Informática – Taller de Proyectos 2 – 2026</sub>
</div>
