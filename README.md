# 🏦 CrowdBank (Banks Auditor Bot - Chile)

**CrowdBank** is an autonomous, collaborative web platform designed to monitor the real-time status of banking services in Chile. Its main vision is to **democratize and bring transparency to banking information**, allowing users to report system outages, objectively evaluate their User Experience (UX), and discover benefits shared by the community. All content is 100% generated through *crowdsourcing*.

## 🚀 Technologies & Architecture

The project uses a decoupled (Client / Server) architecture:

- **Frontend (SPA):** [React 18](https://react.dev/) bundled with [Vite](https://vitejs.dev/). Routing is handled by [Wouter](https://github.com/molefrog/wouter) and native styling by [Bootstrap 5.3](https://getbootstrap.com/).
- **Backend (REST API):** [Deno 2](https://deno.land/) running with the [Hono](https://hono.dev/) framework.
- **Database & Auth:** [Supabase](https://supabase.com/) (PostgreSQL and Single Sign-On authentication via Google).
- **Core Language:** Strict TypeScript.

## 🎯 Completed Features

- ✅ **Incident Reporting (Semaphore):** Real-time algorithm that marks a bank as "🔴 Down" if it accumulates multiple citizen reports within a 30-minute window.
- ✅ **UX Evaluation:** System to rate banks on General Usability, Fair Pricing, Quality of Service, and Ease of Unsubscription.
- ✅ **Benefit Sharing:** Categorized community repository for credit/debit card discounts and benefits (Supermarkets, Health, Retail, etc.).
- ✅ **Dynamic Ranking:** Leaderboard that aggregates evaluation data to rank banks across different categories (Most Stable, Best Prices, etc.).
- ✅ **Multilanguage System (i18n):** Custom translation implementation (ES/EN) using React Context, without relying on heavy external libraries.
- ✅ **Secure Authentication (SSO):** Secure Google Login using Supabase and Row Level Security (RLS) policies to protect the database from spam.
- ✅ **Professional Architecture (SRP/DRY):** React components refactored under Single Responsibility principles and shared layouts for maximum maintainability.
- ⚙️ **API-Only Features:** The platform's backend supports adding new banks (`POST /api/banks`) and listing raw individual reports/evaluations (`GET /api/reports`, `GET /api/ux-evaluations`). These are currently managed via API without a public frontend UI to maintain data integrity and focus the UI on aggregated statistics.

## 🔌 REST API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/banks` | ❌ | List all registered banks |
| POST | `/api/banks` | ✅ | Add a new bank (API only, no UI) |
| GET | `/api/banks/status` | ❌ | Live status (semaphore) based on recent reports |
| GET | `/api/banks/:id/stats` | ❌ | Returns calculated uptime and historical UX averages |
| GET | `/api/reports?bank_id=X` | ❌ | List raw individual outage reports (API only) |
| POST | `/api/reports` | ✅ | Create an outage report (web/app/atm) |
| GET | `/api/rankings` | ❌ | Aggregated and sorted data for all ranking leaderboards |
| POST | `/api/ux-evaluations` | ✅ | Submit a user experience survey |
| GET | `/api/ux-evaluations?bank_id=X` | ❌ | List raw individual UX evaluations (API only) |
| GET | `/api/benefits?bank_id=X` | ❌ | List filtered benefits |
| POST | `/api/benefits` | ✅ | Publish a new monthly benefit |

## 💻 Local Installation & Setup

### Prerequisites
- Have [Node.js / npm](https://nodejs.org/) installed for the frontend.
- Have [Deno 2](https://deno.land/) installed for the backend.
- Have an active project on [Supabase](https://supabase.com/).

### Instructions

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd bot_auditor
   ```

2. **Configure Environment Variables (Frontend and Backend):**
   Create a `.env` file in the `client/` folder and another one in the root of the project for Deno:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key

   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key
   ```

3. **Start the Backend (Deno):**
   ```bash
   deno task dev
   ```
   *The server will run on `http://localhost:8000`*

4. **Start the Frontend (Vite):**
   Open a second terminal and run:
   ```bash
   cd client
   npm install
   npm run dev
   ```
   *The app will be available at `http://localhost:5173`*

5. **Build for Production:**
   ```bash
   cd client
   npm run build
   ```
   *This will generate the static files ready for deployment in the `dist/` folder.*
