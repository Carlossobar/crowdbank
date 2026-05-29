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

### Fase 2: Arquitectura de Datos y Lógica Core (Backend) [ACTUAL]
*   **Base de datos:** Creación de las tablas principales en Supabase (`Banks`, `Reports`, `UX_Evaluations`, `Benefits`).
*   **Seguridad (RLS):** Configurar políticas de seguridad para que solo usuarios autenticados puedan escribir reportes.
*   **Integración:** Crear funciones en TypeScript para leer y escribir en estas tablas desde Deno.

### Fase 3: Construcción de Interfaces y Funcionalidad (Frontend)
*   **Dashboard (Inicio):** Vista consolidada del estado de los bancos (semáforo verde/rojo).
*   **Página de Reportes:** Formulario interactivo para reportar caídas de servicios.
*   **Página de Ranking y UX:** Formularios de evaluación y tabla comparativa de beneficios.
*   *Nota: En esta fase usaremos texto "en duro" (español) para programar rápido y validar la lógica y la experiencia de usuario.*

### Fase 4: Capas Transversales (i18n) y Refinamiento
*   **Sistema Multilenguaje (i18n):** Una vez que las vistas están estables, extraer todos los textos al diccionario (`utils/i18n.ts`) e inyectarlos reactivamente con Signals.
*   **Filtros Avanzados:** Implementación de filtros por mes para los beneficios.
*   **Refinamiento de UI/UX:** Mejoras visuales y validación de responsividad total.
*   **Preparación DEMO y Despliegue.**

## Diseño de Base de Datos (Supabase - Esquema Inicial)
1.  **Users:** Gestionado por Supabase Auth.
2.  **Banks:** `id`, `name`, `logo_url`.
3.  **Reports (Incidentes):** `id`, `bank_id`, `user_id`, `service_type` (web, app, cajero), `created_at`.
4.  **UX_Evaluations:** `id`, `bank_id`, `user_id`, `usability_score`, `accessibility_score`, `unsubscribe_ease_score`, `created_at`.
5.  **Benefits:** `id`, `bank_id`, `month`, `year`, `description`.

## Verification Plan

### Automatizado y Pruebas Unitarias
*   Verificar que las funciones del sistema multilenguaje retornen la cadena correcta según el idioma actual sin fallos.
*   Probar la conexión correcta a Supabase mediante Deno.

### Verificación Manual (Preparación DEMO)
*   **Responsividad:** Probar la aplicación redimensionando la ventana del navegador y utilizando herramientas de desarrollo para simular vistas móviles y tablets. Asegurar que Bootstrap colapsa la información correctamente.
*   **SSO:** Intentar iniciar sesión, verificar que los datos del usuario se guarden en contexto y probar el cierre de sesión.
*   **Multilenguaje:** Cambiar el idioma desde la UI y validar que todos los textos (incluyendo modales y alertas) se traduzcan inmediatamente.
*   **Flujo de Reporte:** Crear un reporte de caída con un usuario de prueba y observar cómo se refleja instantáneamente en el Dashboard de disponibilidad.
