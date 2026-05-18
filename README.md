# BankAudit – Bank Outage Tracker

TICS316-1-2026 · Universidad Adolfo Ibáñez
Proyecto P03: Plataforma de Auditoría y Reporte de Caídas Bancarias
A crowdsourced auditing platform that tracks bank outages through real-time user reports, built with Deno + Fresh + TypeScript.

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Runtime** | Deno 1.43+ |
| **Framework** | Fresh 1.6 |
| **Auth** | Google OAuth2 via `@deno/kv-oauth` |
| **Styling** | Tailwind CSS 3 |
| **Storage** | Deno KV (sessions & outage reports) |

## Google OAuth2 Setup

### 1. Configure Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth 2.0 Client ID**
5. Choose **Web application**
6. Set **Authorized redirect URIs**:
   - Development: `http://localhost:8000/api/auth/callback`
   - Production: `https://your-app.deno.dev/api/auth/callback`
7. Copy the **Client ID** and **Client Secret**

### 2. Configure environment variables

```bash
# Copy the example file
cp .env.example .env

# Edit .env and fill in your credentials
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
BASE_URL=http://localhost:8000
```
> ⚠️ **Never commit `.env` to Git.** It is already in `.gitignore`.

### 3. Install Deno

**macOS / Linux**
```bash
curl -fsSL https://deno.land/install.sh | sh
```

**Windows (PowerShell)**
```powershell
irm https://deno.land/install.ps1 | iex
```

### 4. Run the development server

```bash
deno task start
```
Open `http://localhost:8000` y click **Sign in with Google**.

## Authentication Flow

```text
User clicks "Sign in with Google"
       │
       ▼
GET /api/auth/signin
  → signIn(req)           ← @deno/kv-oauth generates PKCE state + redirects
       │
       ▼
Google Consent Screen
       │
       ▼
GET /api/auth/callback?code=...&state=...
  → handleCallback(req)   ← exchanges code for tokens, sets session in KV
  → redirect /
       │
       ▼
GET /api/auth/signout
  → signOut(req)          ← clears session from KV and browser, redirects /
```

## Project Structure

```text
P03_bot_audit/
├── routes/
│   ├── _app.tsx           # HTML document shell
│   ├── _middleware.ts     # Global session detection
│   ├── index.tsx          # Landing page (public/dashboard)
│   ├── admin/
│   │   ├── _middleware.ts # Protected route middleware
│   │   └── index.tsx      # Admin dashboard for managing reports
│   └── api/
│       └── auth/
│           ├── signin.ts  # Initiates Google OAuth2 flow
│           ├── callback.ts# Handles OAuth2 redirect from Google
│           └── signout.ts # Clears session and signs out
├── components/
│   ├── Navbar.tsx         # Responsive nav with auth state
│   └── AuthButton.tsx     # Dynamic login/logout button
├── utils/
│   └── auth.ts            # @deno/kv-oauth configuration
├── types/
│   └── auth.ts            # TypeScript interfaces for session state
├── static/
│   └── logo.svg           # Application assets
├── deno.json              # Deno config + tasks
├── main.ts                # Production entry point
├── dev.ts                 # Development entry point (hot reload)
└── .env                   # Environment variables
```

## Available Tasks

```bash
deno task start    # Development server with hot reload
deno task build    # Production build
deno task preview  # Preview production build
deno task check    # Lint + format check + type check
```

## Contributing

- All code must be written in English following Deno best practices.
- Commit at least once per week (Monday–Sunday) to the course GitHub Organization.
