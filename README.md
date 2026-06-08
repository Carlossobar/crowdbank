# 🏦 Bot Auditor de Bancos (Chile)

Bot Auditor es una plataforma web autónoma y colaborativa desarrollada para monitorear en tiempo real el estado de los servicios bancarios en Chile. La plataforma permite a los usuarios evaluar su experiencia, reportar caídas y comparar beneficios, basándose 100% en retroalimentación de la comunidad (crowdsourcing).

## 🚀 Tecnologías y Stack

- **Runtime & Framework:** [Deno 2](https://deno.land/) con [Fresh](https://fresh.deno.dev/) (Server-Side Rendering + Islands Architecture).
- **Frontend / UI:** [Preact](https://preactjs.com/) (Hooks y Signals) + [Bootstrap 5.3](https://getbootstrap.com/).
- **Backend as a Service:** [Supabase](https://supabase.com/) (Base de Datos PostgreSQL y Autenticación).
- **Lenguaje:** TypeScript.

## 🎯 Objetivos Cumplidos (Fases 1, 2 y Backend de Fase 3)

- ✅ **Setup del Proyecto:** Inicialización del entorno Deno + Fresh con integración nativa de Bootstrap.
- ✅ **Arquitectura de Base de Datos:** Diseño y despliegue del modelo relacional en Supabase (`banks`, `reports`, `ux_evaluations`, `benefits`).
- ✅ **Autenticación (SSO):** Implementación exitosa de Single Sign-On mediante Google (Supabase Auth).
- ✅ **Seguridad (RLS):** Configuración de Row Level Security (RLS) en Postgres para proteger la integridad de los reportes.
- ✅ **Server-Side Rendering:** Conexión exitosa del servidor con la base de datos para el renderizado inicial y estático del catálogo de bancos.
- ✅ **API REST Completa:** 5 endpoints con autenticación JWT, validaciones y lógica de negocio para Banks, Reports, UX Evaluations y Benefits.
- ✅ **Algoritmo de Semáforo:** Lógica de estado en vivo de bancos (≥3 reportes en 30 min = caído 🔴, caso contrario = operativo 🟢).
- ✅ **Gestión de Bancos:** Endpoint para agregar bancos con deduplicación automática por nombre (case-insensitive).

## 🔌 API REST Endpoints

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/api/banks` | ❌ | Lista todos los bancos |
| POST | `/api/banks` | ✅ | Agrega banco si no existe (dedup por nombre) |
| GET | `/api/banks/status` | ❌ | Estado en vivo de todos los bancos (semáforo 🟢🔴) |
| GET | `/api/reports?bank_id=X` | ❌ | Lista reportes de caídas |
| POST | `/api/reports` | ✅ | Crea reporte de caída (`service_type`: web/app/cajero) |
| GET | `/api/ux-evaluations?bank_id=X` | ❌ | Lista evaluaciones UX + promedios |
| POST | `/api/ux-evaluations` | ✅ | Crea evaluación UX (scores 1-5) |
| GET | `/api/benefits?bank_id=X&month=Y&year=Z` | ❌ | Lista beneficios con filtros |
| POST | `/api/benefits` | ✅ | Crea beneficio comunitario |

## 🚧 En Desarrollo (Requerimientos Pendientes)

- ⏳ **Formularios Interactivos (Islands):** Frontend para enviar reportes de caídas, encuestas UX y beneficios consumiendo la API REST.
- ⏳ **Dashboard Visual con Semáforo:** Interfaz que consume `GET /api/banks/status` para mostrar estado en vivo (verde/rojo).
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

5. **Probar la API:**
   ```bash
   # Ver estado de bancos
   curl http://localhost:8000/api/banks/status

   # Listar reportes
   curl http://localhost:8000/api/reports
   ```
