# 🏦 Bot Auditor de Bancos (Chile)

Bot Auditor es una plataforma web autónoma y colaborativa desarrollada para monitorear en tiempo real el estado de los servicios bancarios en Chile. La plataforma permite a los usuarios evaluar su experiencia, reportar caídas y comparar beneficios, basándose 100% en retroalimentación de la comunidad (crowdsourcing).

## 🚀 Tecnologías y Stack

- **Runtime & Framework:** [Deno 2](https://deno.land/) con [Fresh](https://fresh.deno.dev/) (Server-Side Rendering + Islands Architecture).
- **Frontend / UI:** [Preact](https://preactjs.com/) (Hooks y Signals) + [Bootstrap 5.3](https://getbootstrap.com/).
- **Backend as a Service:** [Supabase](https://supabase.com/) (Base de Datos PostgreSQL y Autenticación).
- **Lenguaje:** TypeScript.

## 🎯 Objetivos Cumplidos (Fase 1 y 2 completadas)

- ✅ **Setup del Proyecto:** Inicialización del entorno Deno + Fresh con integración nativa de Bootstrap.
- ✅ **Arquitectura de Base de Datos:** Diseño y despliegue del modelo relacional en Supabase (`banks`, `reports`, `ux_evaluations`, `benefits`).
- ✅ **Autenticación (SSO):** Implementación exitosa de Single Sign-On mediante Google (Supabase Auth).
- ✅ **Seguridad (RLS):** Configuración de Row Level Security (RLS) en Postgres para proteger la integridad de los reportes.
- ✅ **Server-Side Rendering:** Conexión exitosa del servidor con la base de datos para el renderizado inicial y estático del catálogo de bancos.

## 🚧 En Desarrollo (Requerimientos Pendientes)

- ⏳ **Formularios Interactivos (Islands):** Sistema para enviar de reportes de caídas y encuestas de UX (en progreso).
- ⏳ **Dashboard Estadístico:** Algoritmo de consolidación para calcular "estado en vivo" (verde/rojo) basado en la ventana de tiempo de los últimos reportes.
- ⏳ **Sistema Multilenguaje (i18n):** Implementación de diccionario a medida sin dependencias externas, manejado mediante *Preact Signals*.
- ⏳ **Filtros Avanzados:** Motor de búsqueda y filtrado de beneficios por banco y mes.

## 💻 Instalación y Uso Local (Developer Setup)

### Prerrequisitos
- Tener instalado [Deno](https://deno.land/) en tu sistema operativo (macOS, Linux o Windows).
- Tener un proyecto activo en [Supabase](https://supabase.com/).

### Instrucciones

1. **Clonar el repositorio:**
   ```bash
   git clone <url-del-repositorio>
   cd bot_auditor
   ```

2. **Configurar Variables de Entorno:**
   Crea un archivo llamado `.env` en la raíz del proyecto y agrega tus credenciales (puedes obtenerlas en Supabase -> Settings -> API):
   ```env
   SUPABASE_URL=https://tu-project-id.supabase.co
   SUPABASE_ANON_KEY=tu-anon-key-jwt
   ```

3. **Ejecutar el servidor en modo desarrollo:**
   Asegúrate de iniciar la tarea que ya tiene configurada la lectura del archivo `.env` en `deno.json`:
   ```bash
   deno task start
   ```

4. **Visitar la aplicación:**
   Abre tu navegador web y dirígete a [http://localhost:8000](http://localhost:8000).
