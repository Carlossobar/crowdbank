# Plan de Desarrollo: Bot Auditor de Bancos

Este plan describe la arquitectura, stack tecnológico y las fases de desarrollo para el sistema de monitoreo y comparación de servicios bancarios en Chile.

## Objetivo del Proyecto
Crear una plataforma web autónoma que permita a los usuarios reportar caídas de servicios bancarios, evaluar la experiencia de usuario (UX) de sus plataformas, y comparar distintos bancos en base a la disponibilidad, calidad de servicio y beneficios, alimentándose exclusivamente de la retroalimentación de los usuarios.

## Stack Tecnológico Propuesto

*   **Runtime & Lenguaje:** Deno + TypeScript.
*   **Framework Web:** Fresh (el framework nativo de Deno) o Deno + Hono/Oak para el backend y un frontend de Single Page Application (Vite + React) servido estáticamente. (Recomiendo **Fresh** por ser nativo de Deno y requerir menos configuración).
*   **Base de Datos & Backend as a Service:** Supabase (PostgreSQL).
*   **Autenticación:** Supabase Auth para SSO (Single Sign-On).
*   **Estilos y UI:** Bootstrap para asegurar responsividad total.
*   **Multilenguaje (i18n):** Implementación a medida mediante un sistema de diccionarios JSON estáticos gestionados desde el frontend/backend (sin llamadas a APIs externas como Google Translate).
*   **Control de Versiones:** GitHub (Organización oficial del curso).

## Resoluciones de Diseño

*   **Framework Web con Deno:** Se utilizará **Fresh** (el framework full-stack nativo de Deno que usa Preact).
*   **SSO (Single Sign-On):** Se implementará utilizando **Google** a través de Supabase Auth.
*   **Recopilación de Beneficios por Mes:** Serán reportados y cargados por la misma comunidad de usuarios.

## Fases de Desarrollo (Ruta Eficiente Actualizada)

Una ruta de desarrollo de software eficiente exige que primero construyamos los cimientos (Base de Datos) y la estructura (Vistas y Funcionalidad Core), antes de aplicar capas transversales como la Internacionalización (i18n). Si implementamos i18n prematuramente, perderemos mucho tiempo sincronizando diccionarios mientras la UI sigue cambiando.

### Fase 1: Setup y Autenticación (Fundamentos) [COMPLETADA]
*   Inicialización del repositorio y configuración de Deno + Fresh.
*   Integración de Bootstrap y layout principal.
*   Configuración inicial de Supabase y SSO con Google.

### Fase 2: Arquitectura de Datos y Lógica Core (Backend) [COMPLETADA]
*   **Base de datos:** Creación de las tablas principales en Supabase (`Banks`, `Reports`, `UX_Evaluations`, `Benefits`).
*   **Seguridad (RLS):** Configuración de políticas de seguridad para que solo usuarios autenticados puedan escribir reportes.
*   **Integración:** 12 funciones TypeScript en `utils/db.ts` para leer y escribir en todas las tablas.
*   **API REST:** 5 endpoints en `routes/api/` con autenticación JWT y validaciones:
    *   `GET/POST /api/banks` — Listar y agregar bancos (dedup por nombre).
    *   `GET /api/banks/status` — Semáforo de estado en vivo (≥3 reportes en 30 min = 🔴).
    *   `GET/POST /api/reports` — Listar y crear reportes de caídas.
    *   `GET/POST /api/ux-evaluations` — Listar y crear evaluaciones UX (scores 1-5).
    *   `GET/POST /api/benefits` — Listar y crear beneficios (filtros por banco/mes/año).
*   **Autenticación de API:** Helper `utils/auth.ts` que valida JWT del header `Authorization: Bearer <token>` en todos los endpoints POST.

### Fase 3: Construcción de Interfaces y Funcionalidad (Frontend) [ACTUAL]
*   **Dashboard (Inicio):** Vista consolidada del estado de los bancos consumiendo `GET /api/banks/status` (semáforo verde/rojo).
*   **Página de Reportes:** Formulario interactivo (Island) que consume `POST /api/reports`.
*   **Página de Ranking y UX:** Formularios de evaluación con `POST /api/ux-evaluations` y tabla comparativa de beneficios.
*   **Gestión de Bancos:** Formulario para agregar bancos via `POST /api/banks`.
*   *Nota: En esta fase usaremos texto "en duro" (español) para programar rápido y validar la lógica y la experiencia de usuario.*

### Fase 4: Capas Transversales (i18n) y Refinamiento
*   **Sistema Multilenguaje (i18n):** Una vez que las vistas están estables, extraer todos los textos al diccionario (`utils/i18n.ts`) e inyectarlos reactivamente con Signals.
*   **Filtros Avanzados:** Implementación de filtros por mes para los beneficios.
*   **Refinamiento de UI/UX:** Mejoras visuales y validación de responsividad total.
*   **Preparación DEMO y Despliegue.**

## Diseño de Base de Datos (Supabase - Esquema Inicial)
1.  **Users:** Gestionado por Supabase Auth.
2.  **Banks:** `id`, `name`, `logo_url`.
3.  **Reports (Incidentes):** `id`, `bank_id`, `user_id`, `service_type` (web, app, cajero), `description`, `created_at`.
4.  **UX_Evaluations:** `id`, `bank_id`, `user_id`, `usability_score`, `accessibility_score`, `unsubscribe_ease_score`, `created_at`.
5.  **Benefits:** `id`, `bank_id`, `user_id`, `month`, `year`, `description`, `created_at`.

## Arquitectura de la API REST

```
routes/api/
├── banks/
│   ├── index.ts       → GET (listar) + POST (agregar si no existe)
│   └── status.ts      → GET (semáforo de estado en vivo)
├── reports.ts         → GET (listar) + POST (crear reporte)
├── ux-evaluations.ts  → GET (listar + promedios) + POST (crear evaluación)
└── benefits.ts        → GET (listar + filtros) + POST (crear beneficio)

utils/
├── supabase.ts        → Cliente Supabase (conexión)
├── auth.ts            → Validación JWT para endpoints protegidos
└── db.ts              → 12 funciones CRUD + algoritmo semáforo
```

## Verification Plan

### Automatizado y Pruebas Unitarias
*   Verificar que las funciones del sistema multilenguaje retornen la cadena correcta según el idioma actual sin fallos.
*   Probar la conexión correcta a Supabase mediante Deno.
*   Verificar que los endpoints API retornen los códigos de estado HTTP correctos (200, 201, 400, 401, 500).
*   Verificar que los endpoints POST rechacen peticiones sin autenticación (401).
*   Verificar validaciones de campos (scores entre 1-5, service_type válido, campos obligatorios).

### Verificación Manual (Preparación DEMO)
*   **Responsividad:** Probar la aplicación redimensionando la ventana del navegador y utilizando herramientas de desarrollo para simular vistas móviles y tablets. Asegurar que Bootstrap colapsa la información correctamente.
*   **SSO:** Intentar iniciar sesión, verificar que los datos del usuario se guarden en contexto y probar el cierre de sesión.
*   **Multilenguaje:** Cambiar el idioma desde la UI y validar que todos los textos (incluyendo modales y alertas) se traduzcan inmediatamente.
*   **Flujo de Reporte:** Crear un reporte de caída con un usuario de prueba y observar cómo se refleja instantáneamente en el Dashboard de disponibilidad.
*   **Semáforo:** Crear 3+ reportes para un banco en 30 minutos y verificar que `GET /api/banks/status` lo muestre como "down".
