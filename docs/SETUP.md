# KisanSetu AI – Project Setup & Execution Guide

This document describes how to install, configure, run, and test the **KisanSetu AI** platform for development and evaluation.

---

## 1. Prerequisites

- **Node.js:** v18.0.0 or later (Recommended: v20 LTS or v24)
- **npm:** v9.0.0 or later
- **Git**

---

## 2. Project Directory Structure

```text
KisanSetuAI/
├── client/                     # Frontend SPA (React + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/layout/  # Layout, Navbar, Mobile navigation
│   │   ├── pages/              # Main route views
│   │   ├── services/           # API fetch helpers & Supabase client
│   │   ├── App.jsx             # React Router route definitions
│   │   ├── main.jsx            # React root mount
│   │   └── index.css           # Tailwind CSS directives
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env.example
├── server/                     # Backend API Gateway (Node.js + Express)
│   ├── src/
│   │   ├── config/             # Supabase & Gemini configurations
│   │   ├── middleware/         # Centralized error handler
│   │   └── routes/             # REST API routers (/api/health)
│   ├── server.js               # Express entrypoint
│   ├── package.json
│   └── .env.example
└── docs/
    ├── PROJECT_SPEC.md         # Approved Master Technical Specification
    └── SETUP.md                # This setup guide
```

---

## 3. Installation

Run installation for both frontend and backend directories:

### Backend Setup
```bash
cd server
npm install
```

### Frontend Setup
```bash
cd client
npm install
```

---

## 4. Environment Variables Configuration

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env`:

**On Windows (PowerShell):**
```powershell
cd server
Copy-Item .env.example .env
```

**On Linux / macOS (Bash):**
```bash
cd server
cp .env.example .env
```

Populate the values:
```env
PORT=5001
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Supabase Credentials (from Supabase Dashboard -> Project Settings -> API)
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.0-flash
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

**On Windows (PowerShell):**
```powershell
cd client
Copy-Item .env.example .env
```

**On Linux / macOS (Bash):**
```bash
cd client
cp .env.example .env
```

Populate the values:
```env
VITE_API_URL=http://localhost:5001

# Supabase Public Anon Configuration (Safe for browser; restricted by RLS)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> **Security Note:** Never commit `.env` files. Both are listed in the root `.gitignore`. Frontend code must only ever receive `VITE_SUPABASE_ANON_KEY`. The `SUPABASE_SERVICE_ROLE_KEY` is strictly confined to the backend.

---

## 5. Running the Application

### Running the Backend
In the `server` directory:
```bash
cd server
npm start
```
*Server runs on:* `http://localhost:5001`

### Running the Frontend
In the `client` directory:
```bash
cd client
npm run dev
```
*Frontend runs on:* `http://localhost:5173`

---

## 6. Testing Health Endpoints

### 1. General API Health
```bash
curl http://localhost:5001/api/health
```
**Expected Response (200 OK):**
```json
{
  "status": "ok",
  "service": "KisanSetu AI API Gateway",
  "timestamp": "2026-11-29T...",
  "uptimeSeconds": 12,
  "environment": "development"
}
```

### 2. Database (Supabase) Health & Connection States
```bash
curl http://localhost:5001/api/health/db
```

The database health check strictly distinguishes between **credential presence** and **active database connectivity**:

| State | `configured` | `connected` | Description |
| :--- | :--- | :--- | :--- |
| **Pending Config** | `false` | `false` | `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` are empty or placeholder values in `server/.env`. |
| **Configured, Connection Failed** | `true` | `false` | Credentials are provided, but PostgREST query rejected authentication or server unreachable. |
| **Configured & Verified Connected** | `true` | `true` | Successful authenticated round-trip query to Supabase PostgreSQL. |

**Example response when credentials are not yet configured (200 OK):**
```json
{
  "service": "KisanSetu AI Database",
  "timestamp": "2026-11-29T...",
  "connected": false,
  "configured": false,
  "message": "Supabase credentials are not configured in server/.env (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY required)."
}
```

**Example response when credentials are configured and connected (200 OK):**
```json
{
  "service": "KisanSetu AI Database",
  "timestamp": "2026-11-29T...",
  "connected": true,
  "configured": true,
  "message": "Successfully connected to Supabase PostgreSQL database."
}
```

### 3. All Services Status
```bash
curl http://localhost:5001/api/health/services
```
Provides a consolidated snapshot of the server, database connectivity, and AI configuration readiness.

### 4. AI Assistant Endpoints
#### Check Assistant Status:
```bash
curl http://localhost:5001/api/assistant/status
```
**Expected Response (200 OK):**
```json
{
  "service": "KisanSetu AI Assistant",
  "configured": false,
  "model": "gemini-2.0-flash",
  "activeLanguage": "en-IN",
  "supportedLanguages": ["en-IN"],
  "upcomingLanguages": ["kn-IN", "hi-IN"]
}
```

#### Send Assistant Query:
```bash
curl -X POST http://localhost:5001/api/assistant/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What subsidies are available for drip irrigation?", "conversationHistory": [], "language": "en-IN"}'
```

---

## 7. Connecting Supabase (Simplified 5-Table Prototype)

KisanSetu AI uses a streamlined **five-table architecture** optimized for the hackathon prototype:
1. `farmers` — Farmer profile and authentication linkage.
2. `farms` — Landholdings, location, acreage, irrigation type, and crop array (JSONB).
3. `government_schemes` — Verified agricultural subsidies catalog with criteria & documents (JSONB).
4. `applications` — Voice-drafted demo applications and status tracking.
5. `farm_transactions` — Income & expense bookkeeping with deterministic backend arithmetic.

### Step-by-Step Setup:
1. Create a project at [supabase.com](https://supabase.com).
2. Go to **Project Settings** ➔ **API**.
3. Copy **Project URL** into `SUPABASE_URL` in `server/.env` and `VITE_SUPABASE_URL` in `client/.env`.
4. Copy the public **anon key** into `VITE_SUPABASE_ANON_KEY` in `client/.env`.
5. Copy the secret **service_role key** into `SUPABASE_SERVICE_ROLE_KEY` in `server/.env`.
6. **Apply Schema:** Go to the **SQL Editor** in your Supabase dashboard, paste the contents of [`supabase/schema.sql`](../supabase/schema.sql), and click **Run**.
7. **Load Verified Schemes:** In the SQL Editor, paste the contents of [`supabase/seed.sql`](../supabase/seed.sql) and click **Run** to load initial verified schemes (PM-KISAN, PMKSY Drip Subsidy, PMFBY Insurance, SMAM Machinery).
8. Restart the backend server (`npm run server`).
9. Verify connection via:
```bash
curl http://localhost:5001/api/health/db
```
When successfully connected, the endpoint returns:
```json
{
  "service": "KisanSetu AI Database",
  "connected": true,
  "configured": true,
  "message": "Successfully connected to Supabase PostgreSQL database."
}
```
