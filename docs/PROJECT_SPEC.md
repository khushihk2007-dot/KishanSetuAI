# KisanSetu AI – Complete Technical Specification & Architecture Document

> **Document Version:** 1.0.0  
> **Target Audience:** Engineering Team, Hackathon Evaluators, Project Stakeholders  
> **Project Scope:** Hackathon MVP Prototype & Production Architecture Roadmap  
> **Language & Stack Policy:** Pure JavaScript (Node.js & React/Vite). Strictly No TypeScript.  

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Problem and Solution](#2-problem-and-solution)
3. [Functional Requirements (Modules A–H)](#3-functional-requirements)
4. [Non-Functional Requirements](#4-non-functional-requirements)
5. [Complete System Architecture](#5-complete-system-architecture)
6. [Database Schema Proposal](#6-database-schema-proposal)
7. [Frontend Architecture & UI Structure](#7-frontend-architecture--ui-structure)
8. [Backend Architecture & Structure](#8-backend-architecture--structure)
9. [API Endpoint Proposal](#9-api-endpoint-proposal)
10. [AI and Voice Integration Plan](#10-ai-and-voice-integration-plan)
11. [Security & Privacy Considerations](#11-security--privacy-considerations)
12. [Development Roadmap (12 Phases)](#12-development-roadmap-12-phases)
13. [Testing Strategy](#13-testing-strategy)
14. [Deployment Strategy (Public Production Prototype)](#14-deployment-strategy)
15. [MVP Scope vs. Future Enhancements](#15-mvp-scope-vs-future-enhancements)

---

## 1. Project Overview

### 1.1 Vision & Mission
**KisanSetu AI** ("Farmer's Bridge") is a voice-first, multilingual agricultural operating system designed specifically for Indian farmers. The platform bridges the massive gap between smallholder farmers and institutional agricultural support by unifying two essential operational worlds into a single, intuitive voice interface:

1. **System A: Government Services & Application Automation** – An intelligent conduit that demystifies central and state agricultural schemes, conducts automated eligibility audits, guides voice-driven application drafting, reads back drafts for informed farmer consent, and tracks simulated submissions.
2. **System B: Farmer Management & Agricultural Intelligence** – A digital farm ledger and advisory hub that enables conversational income/expense logging, computes crop-level profitability with deterministic backend logic, and provides verified weather, mandi prices, and crop advisories.

### 1.2 The Core Integration
Unlike traditional fragmented applications that force farmers to use one app for mandi rates, another for farm bookkeeping, and a complex desktop web portal for government schemes, KisanSetu AI establishes a **Single Source of Truth**:
- A single farmer profile (demographics, location, land parcels, crops, and active seasons) drives both systems.
- When applying for a government subsidy (System A), the application auto-populates landholding, crop history, and bank eligibility metrics from the farm ledger (System B).
- When tracking profits (System B), disbursed subsidies and scheme benefits logged in System A automatically reflect in the farmer's cash flow.

### 1.3 Target Persona & Design Ethos
- **Primary Persona:** Small and marginal Indian farmers (holding < 2 hectares of land), with basic smartphone literacy, high comfort in spoken native languages, and low tolerance for dense forms or corporate dashboard clutter.
- **Interaction Ethos:** Voice-first, high contrast, warm earth-toned palette, tactile touch targets (>48px), single-question conversational pacing, and complete transparency (all math is deterministic; simulated government steps are explicitly transparent).
- **Initial Language:** Indian English (`en-IN`), with clean architectural hooks prepared for rapid expansion to Kannada (`kn-IN`), Hindi (`hi-IN`), Telugu (`te-IN`), and Tamil (`ta-IN`).

---

## 2. Problem and Solution

```
┌─────────────────────────────────────────────────────────────┐
│                     THE FARMER'S REALITY                    │
├──────────────────────────────┬──────────────────────────────┤
│ Government Schemes           │ Farm Financials & Intelligence│
├──────────────────────────────┼──────────────────────────────┤
│ • 100+ Central/State Schemes │ • 85%+ cash-based informal   │
│ • Opaque eligibility rules   │   transactions               │
│ • Complex multi-page forms   │ • Unknown true cost per crop │
│ • Middlemen exploitation     │ • Siloed weather & mandi data│
│ • Zero status visibility     │ • Literacy/typing barriers   │
└──────────────┬───────────────┴──────────────┬───────────────┘
               │                              │
               └──────────────┬───────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    KISANSETU AI PLATFORM                    │
├─────────────────────────────────────────────────────────────┤
│ • Multimodal Voice AI Agent (Gemini + Web Speech / BHASHINI)│
│ • Single Unified Farmer & Landholding Profile               │
│ • Conversational Scheme Discovery & Voice Form Auto-Filler  │
│ • Voice Ledger: "Spent ₹1200 on DAP fertilizer"             │
│ • Deterministic Financial Engine & Live Verified Advisory   │
└─────────────────────────────────────────────────────────────┘
```

### 2.1 The Core Problems
1. **The Government Welfare Paradox:** Billions of rupees in government subsidies (PM-KISAN, PMFBY, drip irrigation, solar pump subsidies) go unclaimed or delayed because farmers are unaware of specific eligibility criteria or struggle with complex bureaucratic paperwork.
2. **Invisible Farm Economics:** Most smallholder farmers do not know their net profitability per crop. They track expenses in mental notes or paper chits, underestimating diesel, labor, and pesticide costs, leading to unmanaged debt cycles.
3. **The Digital Usability Divide:** Standard government and agtech applications are designed for desktop monitors or complex smartphone forms that demand fast typing, English literacy, and multi-tier navigation menus.

### 2.2 The KisanSetu AI Solution
- **Conversational Voice Assistant:** A farmer can simply press a large microphone orb and speak naturally: *"I need a subsidy for drip irrigation"* or *"Record 800 rupees spent on tomato harvesting labor."*
- **Eligibility Engine:** Automatically evaluates the farmer's land size, state, irrigation type, and crop against scheme eligibility criteria, explaining *why* they qualify in simple, reassuring words.
- **Simulated Voice Application Assistant:** Collects missing data one question at a time, compiles an official application draft, reads the draft back over audio for farmer verification, and issues a traceable reference number upon confirmation.
- **Deterministic Financial Ledger:** Voice transactions are parsed by AI for entities (amount, category, crop), but all math (totals, net profit, margins) is calculated deterministically by server-side Node.js functions. No hallucinated math.
- **Context-Aware Agricultural Intelligence:** Live weather, district mandi commodity rates, and seasonal agronomy tips aggregated without cognitive overload.

---

## 3. Functional Requirements

### Module A: Farmer Registration and Shared Profile
- **Authentication:** Phone number / email authentication powered by Supabase Auth with session persistence.
- **Demographics:** Full name, phone number, village, taluk/block, district, state, pin code, preferred language.
- **Landholding & Farm Entity:** Total land area in acres, survey/khata number (optional), ownership status (owner, tenant, sharecropper), soil type (black, red, alluvial, sandy, clay), and irrigation facilities (borewell, canal, rainfed, drip).
- **Crops & Cycles:** Active season (Kharif, Rabi, Zaid), crop name, crop variety, sowing date, and expected harvest date.
- **Shared Access:** Both the Government Scheme Engine and the Farm Financial Management module read and mutate this single unified profile.

### Module B: AI Voice Assistant
- **Dual Input Modes:** Omnipresent floating Voice Orb (microphone) with real-time text input fallback for noisy environments.
- **Speech-to-Text (STT):** Local browser-based Web Speech API with automatic language recognition (`en-IN` default), structured to support external streaming STT (e.g., BHASHINI) via an adapter pattern.
- **Intent Classifier:** Backend AI classifies user queries into one of three primary intents:
  1. `GOVERNMENT_SERVICE` (Scheme discovery, application, tracking).
  2. `FINANCIAL_MANAGEMENT` (Expense/income logging, profit queries, summaries).
  3. `AGRICULTURAL_INTELLIGENCE` (Weather, mandi prices, crop disease/guidance).
- **Conversational Guidelines:** Responses must be concise (maximum 2–3 sentences for voice readability), empathetic, plain-language, and ask only **one question at a time** when collecting missing details.
- **Text-to-Speech (TTS):** Native Web Speech Synthesis with Indian English voice pitch and speed optimizations, with toggleable auto-play.
- **Structured Extraction:** AI translates conversational audio transcripts into structured JSON payloads for backend actions.

### Module C: Government Scheme Discovery
- **Verified Scheme Repository:** Seeded catalog of major agricultural schemes (e.g., PM-KISAN, Pradhan Mantri Fasal Bima Yojana, Sub-Mission on Agricultural Mechanization, PM Krishi Sinchayee Yojana, State Horticulture Subsidies).
- **Rule-Based Matching:** Compares farmer profile attributes (state, landholding size in acres, crop type, irrigation) against scheme eligibility constraints.
- **Transparent Qualification Explanations:**
  - *If eligible:* "You qualify because you own 2.5 acres in Karnataka and grow rabi maize."
  - *If ineligible:* "This scheme requires drip irrigation, which is not listed in your farm profile."
- **Scheme Details Display:** Clean visual cards showing financial subsidy amount, deadlines, required documents checklist (Aadhaar, RTC/Pahani, Bank Passbook), and a "Start Voice Application" button.

### Module D: Voice-Based Application Automation
- **Scheme Selection & Context Binding:** Initiates a dedicated application session linked to the selected scheme.
- **Field Auto-Fill:** Pre-populates all known details from the farmer's shared profile (name, village, land size, crop).
- **Interactive Voice Gap-Filling:** The assistant identifies missing required fields (e.g., bank account number, Aadhaar reference, specific crop variety) and asks for them sequentially, one question at a time.
- **Validation:** Validates responses (e.g., bank IFSC format, positive acreage numbers, valid phone numbers).
- **Draft Generation & Review:** Generates a structured application draft.
- **Voice Readback & Verification:** The voice assistant reads out the summarized application: *"I have prepared your application for PM Krishi Sinchayee Yojana with 3 acres in Mandya. Should I submit this now?"*
- **Explicit Consent & Simulated Submission:** Waits for explicit user confirmation ("Yes, submit it" / "Looks good"). Upon confirmation, marks the submission as `SIMULATED_SUBMITTED` and issues a unique application reference number (`KS-SIM-YYYYMMDD-XXXX`).
- **Ethical Guardrail:** Clearly displays a badge: **"Simulated Hackathon Application – No actual government submission performed"**. Never requests or stores real government OTPs or banking passwords.

### Module E: Application Tracking
- **Application History Dashboard:** Lists all past and active applications with their reference numbers, scheme names, submission dates, and current statuses.
- **State Machine:**
  - `DRAFT` ➔ `SUBMITTED` ➔ `UNDER_VERIFICATION` ➔ `APPROVED` / `CORRECTION_REQUIRED` / `REJECTED`.
- **Status Timeline:** Detailed chronological log of status transitions and verification remarks.
- **Simulated Workflow Accelerator (Hackathon Feature):** A built-in "Simulate 30-Day Follow-Up" testing button that fast-forwards the application state to showcase verification, remarks, and approval/subsidy disbursement.

### Module F: Farmer Management Dashboard
- **Unified Overview:** At-a-glance stats showing total cultivated area, active crops, current season income, expenses, and net profit.
- **Farm & Land Management:** Visual management of multiple land parcels, soil types, and water sources.
- **Crop Lifecycle Management:** Track active crops from sowing to harvesting.
- **Financial Ledger:** Visual tabular and card list of all income and expense entries with category tags, dates, and associated crops.
- **Interactive Visualizations (Recharts):**
  - Monthly cash flow bar chart (Income vs. Expense).
  - Expense breakdown donut chart (Seeds, Fertilizers, Labor, Machinery, Pesticides).
  - Crop-wise net profitability comparison.

### Module G: Voice-Based Financial Assistant
- **Voice Transaction Parser:** Farmer speaks: *"I paid 1,200 rupees for labor yesterday"* or *"Sold 10 quintals of wheat for 22,000 rupees."*
- **Information Extraction:** Backend AI extracts:
  - `type`: `EXPENSE` or `INCOME`
  - `amount`: Numeric value (e.g., `1200`)
  - `category`: `LABOR`, `FERTILIZER`, `SEEDS`, `PESTICIDES`, `MACHINERY`, `HARVEST_SALE`, etc.
  - `crop_name`: Associated crop (inferred from active crops or explicitly stated).
  - `transaction_date`: Defaults to today or parsed date ("yesterday").
- **Deterministic Math Engine:** The AI **never** computes balances or totals. All financial metrics (Total Income, Total Expense, Net Profit, Margin %) are calculated via strict arithmetic logic in backend services.
- **Confirmation Dialogue:** Assistant confirms audio record: *"Logged 1,200 rupees under Labor for Wheat. Your updated expense for this month is 5,400 rupees."*

### Module H: Agricultural Intelligence
- **Weather Advisory:** Real-time 7-day temperature, precipitation, humidity, and rainfall probability tailored to the farmer's district (via Open-Meteo API).
- **Mandi Market Prices:** Daily modal, minimum, and maximum prices for the farmer's registered crops across nearby district APMC mandis (via Data.gov.in Agmarknet API or verified agricultural market dataset).
- **Crop Advisory:** Agronomic recommendations based on crop growth stage, current season, and weather forecasts (e.g., heavy rain alerts warning against immediate pesticide spraying).
- **Agricultural Risk Alerts:** System alerts for sudden weather anomalies, scheme application deadlines, or pest alerts.
- **Human Expert Escalation:** A simple "Ask an Agronomist / Call Kisan Call Center (1800-180-1551)" emergency dialer and advisory request card.

---

## 4. Non-Functional Requirements

| Metric / Dimension | Requirement | Implementation Strategy |
| :--- | :--- | :--- |
| **Response Latency** | AI voice turn response within < 2.0s | Gemini 1.5/2.0 Flash with lightweight prompt engineering; client-side speech synthesis starts immediately upon text reception. |
| **Language & Architecture** | Strict JavaScript (No TypeScript) | Standard ES6+ JavaScript throughout frontend (`.jsx`, `.js`) and backend (`.js` with ES Modules). |
| **Accessibility (a11y)** | Usable by low-literacy users | Voice-first interaction, high-contrast text, clear iconography (Lucide), touch targets $\ge 48\text{px}$, audio confirmations. |
| **Deterministic Accuracy** | 100% financial calculation accuracy | Pure JavaScript arithmetic utility functions on the server. AI is strictly prohibited from calculating balances. |
| **Security & Privacy** | Zero client key exposure, strict tenant isolation | Supabase Row Level Security (RLS) on all tables; Gemini API keys and Supabase Service Role keys reside exclusively in backend environment variables. |
| **Device Responsiveness** | Mobile-first responsiveness | Fluid layout using Tailwind CSS, optimized for 360px width smartphones up to high-resolution desktop monitors. |
| **Resilience & Fallbacks** | Graceful degradation | If Web Speech API is unsupported or permissions are denied, text chat input seamlessly takes over without app breakage. |

---

## 5. Complete System Architecture

### 5.1 Architecture Diagram

```mermaid
flowchart TD
    subgraph Client_Layer ["Frontend Client (React + Vite + Tailwind CSS)"]
        UI["Farmer Web App (Mobile/Desktop)"]
        VOICE_CTRL["Voice Controller (Web Speech STT / TTS)"]
        STORE["Application State & Supabase Auth Client"]
        PAGES["Dashboards, Schemes, Ledger, Tracking, Agri-Intel"]
    end

    subgraph Gateway_Layer ["Express.js API Gateway (Node.js)"]
        AUTH_MW["Auth & Session Middleware (Supabase JWT)"]
        RATE_MW["Rate Limiter & CORS Guard"]
        ROUTERS["Modular Routers (/api/ai, /api/schemes, /api/transactions, etc.)"]
    end

    subgraph Service_Logic ["Backend Business Logic Services"]
        AI_SVC["Gemini AI Service (Intent, Voice Form, Entity Extractor)"]
        RULE_SVC["Deterministic Scheme Eligibility Engine"]
        MATH_SVC["Deterministic Financial Accounting Engine"]
        AGRI_SVC["Weather & Mandi Intelligence Aggregator"]
    end

    subgraph External_APIs ["External Cloud & Data Services"]
        GEMINI["Google Gemini API (gemini-1.5-flash / gemini-2.0-flash)"]
        WEATHER_API["Open-Meteo Weather API"]
        MANDI_API["Agmarknet / Mandi Market Data"]
    end

    subgraph Database_Layer ["Supabase Cloud (PostgreSQL 15)"]
        AUTH["Supabase Auth (Users & Sessions)"]
        RLS["Row Level Security Policies"]
        TABLES["Farmers, Farms, Crops, Schemes, Applications, Transactions, Alerts"]
    end

    UI <--> VOICE_CTRL
    UI <--> STORE
    STORE -->|REST API Calls (Bearer Token)| AUTH_MW
    AUTH_MW --> RATE_MW --> ROUTERS
    
    ROUTERS --> AI_SVC
    ROUTERS --> RULE_SVC
    ROUTERS --> MATH_SVC
    ROUTERS --> AGRI_SVC
    
    AI_SVC <-->|HTTPS API Key| GEMINI
    AGRI_SVC <-->|HTTPS| WEATHER_API
    AGRI_SVC <-->|HTTPS| MANDI_API
    
    ROUTERS <-->|Supabase Client / Service Role| RLS
    RLS <--> TABLES
    STORE <-->|Direct Auth & Realtime| AUTH
```

### 5.2 Layer Responsibilities
1. **Frontend Client Layer:** Single Page Application (SPA) built with React 18 and Vite. Handles user inputs, mic capture, browser audio synthesis, reactive state, and responsive visual cards. Does not hold secrets.
2. **Express.js API Gateway:** Validates incoming JWT tokens from Supabase Auth, handles CORS, sanitizes payloads, and routes requests to appropriate controllers.
3. **Service Logic Layer:** Contains pure business logic. Keeps the controller thin:
   - `geminiService.js`: Formulates prompts with strict JSON schema outputs.
   - `eligibilityService.js`: Runs deterministic boolean evaluations for government schemes.
   - `financeService.js`: Executes pure math operations for financial ledger operations.
   - `intelligenceService.js`: Fetches and caches weather and mandi market data.
4. **Data Layer (Supabase PostgreSQL):** Hosts all relational entities with strict foreign key constraints, indexes, and Row Level Security (RLS) guaranteeing that farmers can only read/write their own records.

---

## 6. Database Schema Proposal

```mermaid
erDiagram
    farmers ||--o{ farms : "owns"
    farmers ||--o{ farm_seasons : "manages"
    farmers ||--o{ applications : "submits"
    farmers ||--o{ voice_conversations : "speaks"
    farmers ||--o{ farm_transactions : "logs"
    farmers ||--o{ farm_alerts : "receives"
    
    farms ||--o{ crops : "cultivates"
    farm_seasons ||--o{ crops : "defines"
    
    government_schemes ||--o{ scheme_eligibility_rules : "specifies"
    government_schemes ||--o{ applications : "applied_for"
    
    applications ||--o{ application_fields : "contains"
    applications ||--o{ application_documents : "requires"
    applications ||--o{ application_status_history : "tracks"
    
    crops ||--o{ farm_transactions : "attributes"
```

### 6.1 Database Tables & Field Definitions

#### 1. `farmers` (Core Profile)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique farmer identifier |
| `auth_user_id` | UUID | UNIQUE, REFERENCES auth.users(id) | Supabase Auth user linkage |
| `full_name` | VARCHAR(150) | NOT NULL | Farmer's legal name |
| `phone_number` | VARCHAR(20) | NOT NULL | Primary contact mobile number |
| `village` | VARCHAR(100) | NOT NULL | Village name |
| `district` | VARCHAR(100) | NOT NULL | District name |
| `state` | VARCHAR(100) | NOT NULL | State name (e.g., Karnataka, Maharashtra) |
| `pincode` | VARCHAR(10) | NULL | Postal PIN code |
| `preferred_language`| VARCHAR(10) | DEFAULT 'en-IN' | Language code ('en-IN', 'kn-IN', 'hi-IN') |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Record creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

#### 2. `farms` (Land Parcels)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique farm parcel ID |
| `farmer_id` | UUID | NOT NULL, REFERENCES farmers(id) ON DELETE CASCADE | Owner farmer |
| `farm_name` | VARCHAR(100) | DEFAULT 'Main Farm' | Friendly parcel name |
| `total_area_acres`| NUMERIC(8,2)| NOT NULL | Total landholding in acres |
| `soil_type` | VARCHAR(50) | NULL | 'Black', 'Red', 'Alluvial', 'Clay', etc. |
| `irrigation_source`| VARCHAR(50) | NOT NULL | 'Borewell', 'Canal', 'Rainfed', 'Drip' |
| `ownership_type` | VARCHAR(30) | DEFAULT 'Owner' | 'Owner', 'Tenant', 'Sharecropper' |
| `survey_number` | VARCHAR(50) | NULL | Land registry / Khata / Survey number |
| `latitude` | NUMERIC(10,6)| NULL | Geolocation latitude |
| `longitude` | NUMERIC(10,6)| NULL | Geolocation longitude |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Timestamp |

#### 3. `farm_seasons` (Crop Seasons)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Season ID |
| `farmer_id` | UUID | NOT NULL, REFERENCES farmers(id) ON DELETE CASCADE | Associated farmer |
| `season_name` | VARCHAR(30) | NOT NULL | 'Kharif', 'Rabi', 'Zaid' |
| `year` | INTEGER | NOT NULL | Calendar year (e.g., 2026) |
| `start_date` | DATE | NOT NULL | Estimated season start date |
| `end_date` | DATE | NOT NULL | Estimated season end date |
| `is_active` | BOOLEAN | DEFAULT TRUE | Whether season is currently active |

#### 4. `crops` (Cultivated Crops)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Crop instance ID |
| `farm_id` | UUID | NOT NULL, REFERENCES farms(id) ON DELETE CASCADE | Linked farm parcel |
| `season_id` | UUID | NOT NULL, REFERENCES farm_seasons(id) ON DELETE CASCADE | Linked season |
| `crop_name` | VARCHAR(100) | NOT NULL | 'Paddy', 'Wheat', 'Tomato', 'Cotton', etc. |
| `variety` | VARCHAR(100) | NULL | Seed variety / hybrid |
| `area_acres` | NUMERIC(8,2)| NOT NULL | Area dedicated to this crop |
| `sowing_date` | DATE | NULL | Actual sowing date |
| `expected_harvest_date`| DATE | NULL | Projected harvest date |
| `status` | VARCHAR(30) | DEFAULT 'Growing' | 'Planned', 'Sown', 'Growing', 'Harvested' |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Timestamp |

#### 5. `government_schemes` (Scheme Catalog)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique scheme ID |
| `scheme_code` | VARCHAR(50) | UNIQUE, NOT NULL | Machine code (e.g., 'PM_KISAN', 'PM_KSY') |
| `scheme_name` | VARCHAR(255) | NOT NULL | Official name |
| `ministry` | VARCHAR(200) | NOT NULL | Sponsoring Ministry or Department |
| `category` | VARCHAR(50) | NOT NULL | 'Financial Support', 'Irrigation', 'Insurance', etc. |
| `description` | TEXT | NOT NULL | Plain-language description |
| `benefits_summary`| TEXT | NOT NULL | Summary of financial or equipment benefits |
| `max_benefit_amount`| NUMERIC(12,2)| NULL | Maximum financial aid (if applicable) |
| `application_deadline`| DATE | NULL | Deadline (NULL if perpetual) |
| `official_portal_url`| VARCHAR(255) | NULL | Official reference website |
| `is_active` | BOOLEAN | DEFAULT TRUE | Active flag |

#### 6. `scheme_eligibility_rules` (Rule Engine Criteria)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Rule ID |
| `scheme_id` | UUID | NOT NULL, REFERENCES government_schemes(id) ON DELETE CASCADE | Linked scheme |
| `rule_key` | VARCHAR(50) | NOT NULL | Attribute key: 'max_acres', 'min_acres', 'state', 'soil', 'crop' |
| `operator` | VARCHAR(10) | NOT NULL | '<=', '>=', '==', 'IN', 'CONTAINS' |
| `target_value` | VARCHAR(100) | NOT NULL | Target comparative value (e.g., '5.0', 'Karnataka') |
| `description` | TEXT | NOT NULL | Human-readable explanation of rule |

#### 7. `applications` (Scheme Applications)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique application ID |
| `farmer_id` | UUID | NOT NULL, REFERENCES farmers(id) ON DELETE CASCADE | Submitting farmer |
| `scheme_id` | UUID | NOT NULL, REFERENCES government_schemes(id) ON DELETE CASCADE | Target scheme |
| `reference_number` | VARCHAR(50) | UNIQUE, NOT NULL | E.g. 'KS-SIM-20261129-9821' |
| `status` | VARCHAR(40) | DEFAULT 'DRAFT' | 'DRAFT', 'SUBMITTED', 'UNDER_VERIFICATION', 'APPROVED', 'REJECTED', 'CORRECTION_REQUIRED' |
| `is_simulated` | BOOLEAN | DEFAULT TRUE | Explicit simulation indicator |
| `submission_date` | TIMESTAMPTZ | NULL | Timestamp when confirmed |
| `last_status_update`| TIMESTAMPTZ | DEFAULT NOW() | Status change timestamp |
| `farmer_confirmed` | BOOLEAN | DEFAULT FALSE | Verified by farmer voice confirmation |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Created at |

#### 8. `application_fields` (Captured Form Values)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Field entry ID |
| `application_id` | UUID | NOT NULL, REFERENCES applications(id) ON DELETE CASCADE | Linked application |
| `field_key` | VARCHAR(50) | NOT NULL | Form field key (e.g. 'aadhaar_last4', 'bank_ifsc', 'survey_no') |
| `field_label` | VARCHAR(100) | NOT NULL | Human-readable label |
| `field_value` | TEXT | NOT NULL | Captured value |
| `collected_via` | VARCHAR(20) | DEFAULT 'voice' | 'voice', 'text', or 'auto_profile' |
| `is_verified` | BOOLEAN | DEFAULT FALSE | Explicitly verified during readback |

#### 9. `application_documents` (Checklist Documents)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Document entry ID |
| `application_id` | UUID | NOT NULL, REFERENCES applications(id) ON DELETE CASCADE | Linked application |
| `document_name` | VARCHAR(100) | NOT NULL | 'Aadhaar Card', 'Land RTC Record', 'Bank Passbook' |
| `status` | VARCHAR(30) | DEFAULT 'PENDING' | 'PENDING', 'SELF_VERIFIED', 'UPLOADED' |
| `notes` | TEXT | NULL | Additional instructions |

#### 10. `application_status_history` (Audit Log)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | History ID |
| `application_id` | UUID | NOT NULL, REFERENCES applications(id) ON DELETE CASCADE | Linked application |
| `previous_status` | VARCHAR(40) | NULL | Status before update |
| `new_status` | VARCHAR(40) | NOT NULL | Status after update |
| `remarks` | TEXT | NOT NULL | Official or simulated remark |
| `updated_by` | VARCHAR(50) | DEFAULT 'System' | Agent or system responsible |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Timestamp of transition |

#### 11. `voice_conversations` (Voice & Chat History)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Message ID |
| `farmer_id` | UUID | NOT NULL, REFERENCES farmers(id) ON DELETE CASCADE | Active farmer |
| `session_id` | VARCHAR(64) | NOT NULL | Grouping conversation session ID |
| `role` | VARCHAR(20) | NOT NULL | 'user' or 'assistant' |
| `transcript` | TEXT | NOT NULL | Clean spoken or typed text |
| `intent` | VARCHAR(50) | NULL | Detected intent code |
| `extracted_entities`| JSONB | DEFAULT '{}'::jsonb | Parsed JSON entities |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Timestamp |

#### 12. `farm_transactions` (Financial Ledger)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Transaction ID |
| `farmer_id` | UUID | NOT NULL, REFERENCES farmers(id) ON DELETE CASCADE | Active farmer |
| `crop_id` | UUID | NULL, REFERENCES crops(id) ON DELETE SET NULL | Linked crop (optional) |
| `season_id` | UUID | NULL, REFERENCES farm_seasons(id) ON DELETE SET NULL | Linked season (optional) |
| `transaction_type` | VARCHAR(10) | NOT NULL | 'INCOME' or 'EXPENSE' |
| `category` | VARCHAR(50) | NOT NULL | 'SEEDS', 'FERTILIZER', 'LABOR', 'MACHINERY', 'PESTICIDES', 'SALE', 'SUBSIDY', 'OTHER' |
| `amount` | NUMERIC(12,2)| NOT NULL | Exact transaction amount in INR |
| `transaction_date` | DATE | NOT NULL | Date of financial event |
| `notes` | TEXT | NULL | Additional details or voice transcript |
| `logged_via` | VARCHAR(20) | DEFAULT 'voice' | 'voice' or 'manual' |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

#### 13. `market_prices` (Mandi APMC Records)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Record ID |
| `state` | VARCHAR(100) | NOT NULL | State name |
| `district` | VARCHAR(100) | NOT NULL | District name |
| `market_name` | VARCHAR(150) | NOT NULL | APMC Mandi market name |
| `commodity` | VARCHAR(100) | NOT NULL | Commodity (e.g. 'Tomato', 'Wheat', 'Onion') |
| `variety` | VARCHAR(100) | NULL | Variety grade |
| `min_price` | NUMERIC(10,2)| NOT NULL | Minimum price per quintal (₹) |
| `max_price` | NUMERIC(10,2)| NOT NULL | Maximum price per quintal (₹) |
| `modal_price` | NUMERIC(10,2)| NOT NULL | Modal/average market price per quintal (₹) |
| `price_date` | DATE | NOT NULL | Price recording date |

#### 14. `weather_records` (Cached District Weather)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Cache ID |
| `district` | VARCHAR(100) | NOT NULL | District name |
| `state` | VARCHAR(100) | NOT NULL | State name |
| `forecast_date` | DATE | NOT NULL | Forecast date |
| `temp_max` | NUMERIC(5,2) | NOT NULL | High temperature (°C) |
| `temp_min` | NUMERIC(5,2) | NOT NULL | Low temperature (°C) |
| `precipitation_mm` | NUMERIC(6,2)| NOT NULL | Expected rainfall in mm |
| `weather_condition`| VARCHAR(50) | NOT NULL | 'Sunny', 'Rainy', 'Cloudy', 'Thunderstorm' |
| `advisory` | TEXT | NULL | Farmer advisory generated from weather |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Timestamp |

#### 15. `farm_alerts` (Actionable Notifications)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Alert ID |
| `farmer_id` | UUID | NOT NULL, REFERENCES farmers(id) ON DELETE CASCADE | Target farmer |
| `alert_type` | VARCHAR(30) | NOT NULL | 'WEATHER', 'APPLICATION', 'SCHEME', 'FINANCE' |
| `severity` | VARCHAR(20) | DEFAULT 'INFO' | 'INFO', 'WARNING', 'URGENT' |
| `title` | VARCHAR(150) | NOT NULL | Alert title |
| `message` | TEXT | NOT NULL | Full alert message |
| `is_read` | BOOLEAN | DEFAULT FALSE | Read state |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Timestamp |

### 6.2 Row Level Security (RLS) Strategy
To guarantee multi-tenant security in Supabase:
- **`farmers` table:** `SELECT, UPDATE` allowed where `auth_user_id = auth.uid()`. `INSERT` allowed on initial profile setup.
- **`farms`, `farm_seasons`, `crops`, `farm_transactions`, `applications`, `application_fields`, `application_status_history`, `voice_conversations`, `farm_alerts`:**
  - `SELECT, INSERT, UPDATE, DELETE` permitted **only** when `farmer_id` resolves to `(SELECT id FROM farmers WHERE auth_user_id = auth.uid())`.
- **`government_schemes`, `scheme_eligibility_rules`, `market_prices`, `weather_records`:**
  - `SELECT` open to all authenticated users (read-only reference catalogs).
  - `INSERT, UPDATE, DELETE` restricted exclusively to backend service role or database administrator.

---

## 7. Frontend Architecture & UI Structure

### 7.1 Tech Stack (Pure JavaScript)
- **Framework:** React 18 + Vite (Clean `.jsx` and `.js` modules. Strict zero TypeScript).
- **Styling:** Tailwind CSS (configured with rural-friendly warm green, amber, and terracotta tokens).
- **Navigation:** React Router v6.
- **Icons:** Lucide React (clean, accessible agricultural and UI iconography).
- **Data Visualization:** Recharts (responsive financial charts, cash-flow bars, expense donuts).

### 7.2 Directory Layout
```text
client/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── assets/
    │   └── audio/              # Sound cues (chime-start, chime-success, error)
    ├── components/
    │   ├── common/
    │   │   ├── Navbar.jsx       # Global header with language pill & status
    │   │   ├── BottomNav.jsx    # Mobile bottom navigation bar
    │   │   ├── Card.jsx         # Card container with warm border & shadow
    │   │   ├── Button.jsx       # Large accessible button (>48px)
    │   │   └── Modal.jsx        # Accessible dialog wrapper
    │   ├── voice/
    │   │   ├── VoiceOrb.jsx     # Floating animated mic button (Listening/Speaking state)
    │   │   ├── VoiceDrawer.jsx  # Slide-up conversation drawer with live transcript
    │   │   └── AudioWaveform.jsx# Visual sound wave pulse animation
    │   ├── schemes/
    │   │   ├── SchemeCard.jsx   # Scheme summary, deadline, benefit badge
    │   │   ├── EligibilityBadge.jsx # Green (Eligible) / Amber (Review Needed)
    │   │   └── SchemeDetailModal.jsx
    │   ├── application/
    │   │   ├── VoiceFormWizard.jsx # One-question-at-a-time voice flow
    │   │   ├── DraftReviewCard.jsx # Draft summary with audio readback trigger
    │   │   ├── ApplicationTimeline.jsx # Visual audit history of application
    │   │   └── FastForwardSimulator.jsx # 30-day simulated progression button
    │   ├── finance/
    │   │   ├── TransactionList.jsx # Income/Expense recent log
    │   │   ├── QuickVoiceLogBar.jsx # "Tap to say expense..."
    │   │   ├── ProfitSummaryCard.jsx # Net Income, Total Spent, Margin
    │   │   └── FinancialCharts.jsx # Recharts Cash Flow & Donut charts
    │   └── intelligence/
    │       ├── WeatherCard.jsx  # 7-day forecast & rain risk advisory
    │       ├── MandiTicker.jsx  # Scrolling district mandi crop prices
    │       └── AdvisoryCard.jsx # Agronomic advice & expert helpline
    ├── context/
    │   ├── AuthContext.jsx      # Supabase Auth provider
    │   ├── FarmerContext.jsx    # Active farmer profile & farm data
    │   └── VoiceContext.jsx     # Global STT/TTS state & audio controller
    ├── hooks/
    │   ├── useSpeechRecognition.js # Browser Web Speech API hook
    │   ├── useSpeechSynthesis.js   # Browser TTS hook with Indian accent
    │   └── useVoiceAssistant.js    # Intent routing & audio feedback loop
    ├── pages/
    │   ├── LoginPage.jsx        # Simple phone/email login
    │   ├── OnboardingPage.jsx   # 3-step farmer & farm registration
    │   ├── DashboardPage.jsx    # Unified overview (System A + B)
    │   ├── SchemesPage.jsx      # Government scheme discovery
    │   ├── ApplicationDetailPage.jsx # Application drafting & tracking
    │   ├── FarmManagementPage.jsx # Land parcels & crop manager
    │   ├── FinancialLedgerPage.jsx # Voice bookkeeping & P&L reports
    │   └── AgriIntelligencePage.jsx # Weather, Mandi, Advisory
    ├── services/
    │   ├── api.js               # Central Axios/Fetch client with Auth JWT
    │   ├── supabaseClient.js    # Supabase browser client
    │   └── audioSounds.js       # Audio cues for listening/success/error
    └── utils/
        ├── formatters.js        # Currency (₹), Indian number system (Lakhs), dates
        └── constants.js         # Supported languages, scheme categories
```

### 7.3 UI/UX Design Principles for Farmers
1. **Prominent Floating Voice Orb:** A glowing, high-visibility microphone button fixed at the bottom right. Tapping it activates audio listening with immediate auditory feedback (a warm chime).
2. **Rural-Friendly Color Palette:**
   - **Primary Grass/Crop Green:** `#15803D` (Tailwind `green-700`) – signals growth and safety.
   - **Harvest Gold / Amber:** `#D97706` (Tailwind `amber-600`) – highlights subsidies and earnings.
   - **Soil Ochre / Terra Cotta:** `#9A3412` (Tailwind `orange-800`) – grounding tones.
   - **Surface Cream:** `#FDFBF7` – soft on eyes under direct sunlight.
3. **High Accessibility:** Large text (minimum 16px body, 20px buttons), oversized touch targets (minimum 48×48px), and high contrast ratios.
4. **No Jargon:** Replace "Profit and Loss Statement" with **"My Crop Earnings & Expenses"**; replace "Automated Subsidy Workflow" with **"Apply for Scheme with Voice"**.

---

## 8. Backend Architecture & Structure

### 8.1 Tech Stack (Pure JavaScript)
- **Runtime:** Node.js (v18+ or v20+).
- **Framework:** Express.js (ES Modules syntax: `import ... from '...'`).
- **Database Client:** `@supabase/supabase-js`.
- **AI SDK:** `@google/genai` (or `@google/generative-ai` with structured JSON output schema).
- **Security:** `cors`, `helmet`, `dotenv`, `express-rate-limit`.

### 8.2 Directory Layout
```text
server/
├── package.json
├── .env.example
├── server.js                    # Express app initialization & server startup
└── src/
    ├── config/
    │   ├── supabase.js          # Supabase client (service role for admin/AI operations)
    │   └── gemini.js            # Gemini API client configuration
    ├── middleware/
    │   ├── authMiddleware.js    # Validates Supabase JWT from Authorization header
    │   ├── errorHandler.js      # Centralized error handler
    │   └── rateLimiter.js       # Rate limiter for AI & public endpoints
    ├── controllers/
    │   ├── authController.js    # Profile creation and sync
    │   ├── aiController.js      # Voice transcript handling & intent dispatch
    │   ├── schemeController.js  # Scheme catalog and matching queries
    │   ├── applicationController.js # Drafting, simulated submit & tracking
    │   ├── financeController.js # Deterministic ledger math & transactions
    │   └── intelligenceController.js # Weather & Mandi price feeds
    ├── services/
    │   ├── geminiService.js     # Structured prompts and Gemini SDK calls
    │   ├── eligibilityEngine.js # Deterministic scheme evaluation logic
    │   ├── financeEngine.js     # Pure math functions for profit/loss calculation
    │   └── externalDataService.js # Open-Meteo & Mandi API integrations
    ├── routes/
    │   ├── authRoutes.js
    │   ├── aiRoutes.js
    │   ├── schemeRoutes.js
    │   ├── applicationRoutes.js
    │   ├── financeRoutes.js
    │   └── intelligenceRoutes.js
    └── utils/
        ├── referenceGenerator.js# Generates 'KS-SIM-YYYYMMDD-XXXX' reference numbers
        └── sampleSeedData.js    # Initial verified schemes and mandi rates
```

### 8.3 Deterministic Calculation Engine
Financial logic is strictly decoupled from LLM inference:
```javascript
// Example Server-Side Deterministic Accounting Function
// server/src/services/financeEngine.js

export function calculateFinancialSummary(transactions) {
  let totalIncome = 0;
  let totalExpense = 0;
  const categoryBreakdown = {};

  for (const tx of transactions) {
    const amount = Number(tx.amount) || 0;
    if (tx.transaction_type === 'INCOME') {
      totalIncome += amount;
    } else if (tx.transaction_type === 'EXPENSE') {
      totalExpense += amount;
      categoryBreakdown[tx.category] = (categoryBreakdown[tx.category] || 0) + amount;
    }
  }

  const netProfit = totalIncome - totalExpense;
  const profitMarginPercent = totalIncome > 0 
    ? Math.round((netProfit / totalIncome) * 10000) / 100 
    : 0;

  return {
    totalIncome: Math.round(totalIncome * 100) / 100,
    totalExpense: Math.round(totalExpense * 100) / 100,
    netProfit: Math.round(netProfit * 100) / 100,
    profitMarginPercent,
    categoryBreakdown,
  };
}
```

---

## 9. API Endpoint Proposal

All API endpoints are prefixed with `/api` and expect JSON payloads. Authenticated routes require `Authorization: Bearer <supabase_jwt>`.

### 9.1 Authentication & Profile
- `POST /api/auth/sync-profile`
  - *Description:* Creates or updates the `farmers` record matching authenticated user.
  - *Body:* `{ fullName, phoneNumber, village, district, state, preferredLanguage }`
- `GET /api/farmer/profile`
  - *Description:* Retrieves complete shared profile (farmer info, farms, active crops).
- `PUT /api/farmer/profile`
  - *Description:* Updates personal or landholding attributes.

### 9.2 AI Voice & Conversational Assistant
- `POST /api/ai/process-voice`
  - *Description:* Primary conversational voice endpoint. Receives raw transcript, identifies intent, and coordinates response.
  - *Body:* `{ transcript, sessionId, currentContext: { page, schemeId, cropId } }`
  - *Response:*
    ```json
    {
      "intent": "GOVERNMENT_SERVICE" | "FINANCIAL_MANAGEMENT" | "AGRICULTURAL_INTELLIGENCE" | "GENERAL_QUERY",
      "spokenResponse": "You qualify for PM Krishi Sinchayee Yojana. Would you like me to start your application?",
      "action": "START_APPLICATION" | "LOG_TRANSACTION" | "SHOW_WEATHER" | "NONE",
      "extractedData": { ... },
      "nextQuestion": null
    }
    ```
- `POST /api/ai/extract-financial`
  - *Description:* Dedicated entity extraction for voice ledger logs.
  - *Body:* `{ transcript }`
  - *Response:* `{ type: "EXPENSE", category: "FERTILIZER", amount: 2000, cropName: "Tomato", notes: "DAP fertilizer" }`

### 9.3 Government Schemes & Matching
- `GET /api/schemes`
  - *Description:* Lists all available government schemes with optional category filter.
- `GET /api/schemes/:id`
  - *Description:* Fetches complete scheme details, benefits, documents, and rules.
- `GET /api/schemes/match/my-profile`
  - *Description:* Runs deterministic eligibility engine against authenticated farmer's profile.
  - *Response:*
    ```json
    {
      "eligible": [
        { "schemeId": "...", "schemeName": "PM-KISAN", "reasons": ["You own 2.5 acres which is within the eligible range."] }
      ],
      "ineligible": [
        { "schemeId": "...", "schemeName": "Solar Pump Scheme", "reasons": ["Requires borewell irrigation facility."] }
      ]
    }
    ```

### 9.4 Voice Application Automation & Tracking
- `POST /api/applications/start`
  - *Description:* Initializes a draft application session for a specific scheme.
  - *Body:* `{ schemeId }`
  - *Response:* `{ applicationId, prefilledFields: [...], missingRequiredFields: [...] }`
- `POST /api/applications/:id/voice-step`
  - *Description:* Submits a farmer voice answer to the current missing field question.
  - *Body:* `{ transcript, fieldKey }`
  - *Response:* `{ fieldKey, validatedValue, nextMissingField: { key, label, promptQuestion } | null, isDraftComplete: boolean }`
- `GET /api/applications/:id/draft`
  - *Description:* Returns completed draft application with audio readback text script.
- `POST /api/applications/:id/confirm-submission`
  - *Description:* Registers explicit farmer consent, generates simulated reference number, marks status as `SUBMITTED`.
  - *Body:* `{ voiceConfirmationText: "Yes submit" }`
  - *Response:* `{ referenceNumber: "KS-SIM-20261129-4321", status: "SUBMITTED", submissionDate: "..." }`
- `GET /api/applications`
  - *Description:* Lists all applications for current farmer.
- `GET /api/applications/:id/tracking`
  - *Description:* Retrieves current status, timeline audit log, and simulated remarks.
- `POST /api/applications/:id/simulate-progression`
  - *Description:* (Hackathon Demo Tool) Fast-forwards status to demonstrate one-month verification & approval.

### 9.5 Farm Management & Financial Ledger
- `GET /api/farms` & `POST /api/farms`
  - *Description:* CRUD for land parcels.
- `GET /api/crops` & `POST /api/crops`
  - *Description:* CRUD for cultivated crops per season.
- `GET /api/transactions`
  - *Description:* Lists filtered income and expense records.
- `POST /api/transactions`
  - *Description:* Logs new transaction (supports manual entry and confirmed voice payload).
  - *Body:* `{ transactionType, category, amount, cropId, transactionDate, notes, loggedVia }`
- `GET /api/transactions/summary`
  - *Description:* Computes deterministic financial metrics (Total Income, Total Expense, Net Profit, Category Breakdown, Crop Profitability).

### 9.6 Agricultural Intelligence
- `GET /api/intelligence/weather`
  - *Description:* Returns 7-day forecast and agronomic rain/temperature risk warnings for farmer's district.
- `GET /api/intelligence/mandi`
  - *Description:* Fetches nearby mandi APMC prices for registered crops.
- `GET /api/intelligence/advisory`
  - *Description:* Retrieves crop protection and seasonal sowing advisory.
- `GET /api/intelligence/alerts`
  - *Description:* Lists active system notifications and warnings.

---

## 10. AI and Voice Integration Plan

### 10.1 Voice Processing Pipeline
```
[Farmer Speaks] 
       │
       ▼
Browser Web Speech STT (local, zero-latency transcription)
       │
       ▼ (Audio Transcript Text)
Backend Express API (/api/ai/process-voice)
       │
       ▼
Gemini LLM (Intent Classification & Structured Schema Extraction)
       │
       ├── Case 1: Transaction Entity ──> Validated by Finance Engine
       ├── Case 2: Form Field Step    ──> Validated against Scheme Schema
       └── Case 3: General Advisory   ──> Grounded in Verified Agri Data
       │
       ▼ (Concise Spoken Text + Action Payload)
Frontend Client UI
       │
       ├── Displays Visual Confirmation Card
       └── Web Speech Synthesis speaks response in natural en-IN accent
```

### 10.2 Gemini SDK Configuration
We use Google's Gemini SDK (`@google/genai`) on the Node.js backend. Model selection:
- **`gemini-2.0-flash`** or **`gemini-1.5-flash`**: High speed, ultra-low latency (<1.2s round trip), robust JSON schema adherence.

```javascript
// server/src/config/gemini.js
import { GoogleGenAI } from '@google/genai';

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export const FLASH_MODEL = 'gemini-2.0-flash';
```

### 10.3 Structured Prompting & Intent Categorization
The system prompt enforces strict output constraints and single-turn simplicity:

```javascript
// server/src/services/geminiService.js

export async function processVoiceInput({ transcript, farmerProfile, activeContext }) {
  const systemInstruction = `
You are KisanSetu AI, an empathetic, respectful, and expert agricultural voice assistant for Indian farmers.
Farmer Profile:
- Name: ${farmerProfile.fullName}
- District: ${farmerProfile.district}, ${farmerProfile.state}
- Landholding: ${farmerProfile.landholdingAcres} acres
- Active Crops: ${farmerProfile.activeCrops.join(', ')}

Rules:
1. Speak in plain, simple, beginner-friendly English (Indian context).
2. Keep spoken responses strictly under 2-3 sentences.
3. If information is needed, ask only ONE question at a time.
4. Categorize intent into one of: 'GOVERNMENT_SERVICE', 'FINANCIAL_MANAGEMENT', 'AGRICULTURAL_INTELLIGENCE', 'GENERAL_ASSISTANCE'.
5. Never compute complex mathematical totals yourself; extract the raw numbers so the deterministic backend can calculate.
`;

  const response = await ai.models.generateContent({
    model: FLASH_MODEL,
    contents: transcript,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          intent: { 
            type: 'STRING', 
            enum: ['GOVERNMENT_SERVICE', 'FINANCIAL_MANAGEMENT', 'AGRICULTURAL_INTELLIGENCE', 'GENERAL_ASSISTANCE'] 
          },
          spokenResponse: { type: 'STRING' },
          action: { 
            type: 'STRING', 
            enum: ['START_APPLICATION', 'SUBMIT_FIELD', 'LOG_TRANSACTION', 'CHECK_ELIGIBILITY', 'QUERY_ADVISORY', 'NONE'] 
          },
          extractedData: {
            type: 'OBJECT',
            properties: {
              amount: { type: 'NUMBER' },
              transactionType: { type: 'STRING', enum: ['INCOME', 'EXPENSE'] },
              category: { type: 'STRING' },
              cropName: { type: 'STRING' },
              schemeName: { type: 'STRING' },
              fieldKey: { type: 'STRING' },
              fieldValue: { type: 'STRING' }
            }
          }
        },
        required: ['intent', 'spokenResponse', 'action']
      }
    }
  });

  return JSON.parse(response.text);
}
```

### 10.4 BHASHINI Readiness & Indic Expansion
To allow frictionless migration to Government of India's **BHASHINI** voice services post-hackathon:
1. All STT and TTS operations are encapsulated in standard JavaScript adapter interfaces (`SpeechServiceAdapter.js`).
2. Current implementation delegates to the browser's Web Speech API.
3. Swapping to BHASHINI requires only replacing the adapter body with the BHASHINI ASR/TTS REST or WebSocket endpoints (passing the `preferred_language` code `kn-IN`, `hi-IN`, etc.), without altering any UI or business logic.

---

## 11. Security & Privacy Considerations

1. **Zero Secret Exposure:**
   - The Gemini API Key and Supabase Service Role Key are strictly declared in backend `.env` files.
   - The React frontend receives only the public Supabase Anon Key, whose access is tightly constrained by Row Level Security.
2. **Row Level Security (RLS) Enforcement:**
   - Every database query from the client is validated against the authenticated user's JWT. A farmer cannot read, modify, or delete another farmer's financial transactions or scheme applications.
3. **Simulated Submission Safeguards:**
   - Simulated applications are visibly labeled in amber/blue throughout the interface.
   - Reference numbers use an unambiguous prefix: `KS-SIM-`.
   - The application **never requests or stores** sensitive government credentials, Aadhaar OTPs, biometric data, or net-banking credentials.
4. **CORS & Rate Limiting:**
   - Backend APIs enforce CORS restrictions allowing only the deployed frontend origin.
   - Express rate limiting (`express-rate-limit`) prevents denial-of-service and runaway Gemini API billing.

---

## 12. Development Roadmap (12 Phases)

```mermaid
gantt
    title KisanSetu AI – 12-Phase Execution Roadmap
    dateFormat  YYYY-MM-DD
    section Specifications & Setup
    Phase 1: Project Specification        :done, p1, 2026-11-29, 1d
    Phase 2: Project Setup & Config       :active, p2, 2026-11-29, 1d
    Phase 3: UI Architecture & Theme      :p3, 2026-11-30, 1d
    section Core Modules
    Phase 4: Farmer Registration & Profile :p4, 2026-11-30, 1d
    Phase 5: Voice Assistant Core          :p5, 2026-12-01, 1d
    Phase 6: Scheme Discovery Engine       :p6, 2026-12-01, 1d
    Phase 7: Application Automation        :p7, 2026-12-02, 1d
    Phase 8: Application Tracking & Sim    :p8, 2026-12-02, 1d
    Phase 9: Farmer Dashboard & Farm Mgmt  :p9, 2026-12-03, 1d
    Phase 10: Voice Financial Assistant    :p10, 2026-12-03, 1d
    Phase 11: Agricultural Intelligence    :p11, 2026-12-04, 1d
    section Deployment & Submission
    Phase 12: E2E Testing & Cloud Deploy   :p12, 2026-12-04, 1d
```

---

### Phase 1: Project Specification
- **Objective:** Finalize comprehensive system blueprint, architecture, schema, and API contracts.
- **Features:** Detailed technical specification document (`docs/PROJECT_SPEC.md`).
- **Files Created:** `docs/PROJECT_SPEC.md`.
- **Dependencies:** None.
- **APIs Required:** None.
- **Testing Requirements:** Architectural review and sign-off on pure JavaScript policy and deterministic math design.
- **Completion Criteria:** Complete spec document approved by project lead.

---

### Phase 2: Project Setup & Environment Configuration
- **Objective:** Initialize monorepo or dual-directory project structure, configure tooling, dependencies, and environment files.
- **Features:**
  - Client setup with Vite + React 18 (JavaScript).
  - Server setup with Express.js (ES Modules).
  - Supabase database initialization with SQL schema migration.
  - Tailwind CSS configuration with custom agricultural color tokens.
- **Files to Create/Modify:**
  - `client/package.json`, `client/vite.config.js`, `client/tailwind.config.js`, `client/.env.example`
  - `server/package.json`, `server/server.js`, `server/.env.example`
  - `server/src/config/supabase.js`, `server/src/config/gemini.js`
  - `supabase/schema.sql`
- **Dependencies:**
  - Client: `react`, `react-dom`, `react-router-dom`, `lucide-react`, `recharts`, `@supabase/supabase-js`, `axios`.
  - Server: `express`, `cors`, `helmet`, `dotenv`, `@google/genai`, `@supabase/supabase-js`, `express-rate-limit`.
- **APIs Required:** Supabase project connectivity, Google Gemini API key.
- **Testing Requirements:** Server starts on port 5000, Vite dev server runs on port 5173, Supabase connects successfully.
- **Completion Criteria:** Both servers run concurrently and connect to Supabase without errors.

---

### Phase 3: UI Architecture & Design System
- **Objective:** Build the responsive, accessible shell, navigation systems, voice orb placeholder, and theme foundation.
- **Features:**
  - Responsive Navbar with language selector dropdown.
  - Mobile bottom navigation bar for quick module switching.
  - Floating animated Voice Orb component with pulse states.
  - Common Card, Button, and Modal primitives.
- **Files to Create/Modify:**
  - `client/src/components/common/Navbar.jsx`
  - `client/src/components/common/BottomNav.jsx`
  - `client/src/components/common/Button.jsx`
  - `client/src/components/common/Card.jsx`
  - `client/src/components/voice/VoiceOrb.jsx`
  - `client/src/App.jsx`
- **Dependencies:** `lucide-react`, Tailwind CSS.
- **APIs Required:** None.
- **Testing Requirements:** Test layout responsiveness on mobile (360px), tablet, and desktop viewports.
- **Completion Criteria:** Visual layout renders smoothly with working navigation routes.

---

### Phase 4: Farmer Registration & Shared Profile (Module A)
- **Objective:** Implement farmer onboarding, authentication, and landholding/crop profile management.
- **Features:**
  - Phone/email login with Supabase Auth.
  - 3-step farmer onboarding wizard:
    1. Demographics (Name, Village, District, State).
    2. Farm parcels (Acres, Soil type, Irrigation).
    3. Crops & Season (Crop name, variety, sowing date).
  - Shared profile context accessible by all modules.
- **Files to Create/Modify:**
  - `client/src/pages/LoginPage.jsx`, `client/src/pages/OnboardingPage.jsx`
  - `client/src/context/AuthContext.jsx`, `client/src/context/FarmerContext.jsx`
  - `server/src/controllers/authController.js`, `server/src/routes/authRoutes.js`
- **Dependencies:** `@supabase/supabase-js`.
- **APIs Required:** Supabase Auth endpoints, `/api/auth/sync-profile`.
- **Testing Requirements:** Register new farmer; verify records exist in `farmers`, `farms`, and `crops` tables in Supabase.
- **Completion Criteria:** Authenticated farmer sees their profile data populated on reload.

---

### Phase 5: AI Voice Assistant Core (Module B)
- **Objective:** Establish browser STT/TTS audio loop and backend Gemini intent classification engine.
- **Features:**
  - Web Speech API recognition hook with Indian English support.
  - Speech Synthesis hook with speech speed/pitch calibration.
  - Slide-up Voice Drawer displaying live transcript, assistant response, and audio waves.
  - Express `/api/ai/process-voice` endpoint with Gemini Flash structured intent classification.
- **Files to Create/Modify:**
  - `client/src/hooks/useSpeechRecognition.js`, `client/src/hooks/useSpeechSynthesis.js`
  - `client/src/components/voice/VoiceDrawer.jsx`, `client/src/context/VoiceContext.jsx`
  - `server/src/controllers/aiController.js`, `server/src/services/geminiService.js`, `server/src/routes/aiRoutes.js`
- **Dependencies:** `@google/genai`.
- **APIs Required:** Gemini API (`gemini-2.0-flash`).
- **Testing Requirements:** Spoken phrase "Check my tomato profit" categorizes to `FINANCIAL_MANAGEMENT`; spoken phrase "Need drip irrigation subsidy" categorizes to `GOVERNMENT_SERVICE`.
- **Completion Criteria:** Assistant audio responds through speaker within < 2 seconds of user stopping speech.

---

### Phase 6: Government Scheme Discovery (Module C)
- **Objective:** Implement verified scheme catalog, search/filter UI, and deterministic eligibility evaluation engine.
- **Features:**
  - Seed database with 5+ verified central and state agricultural schemes.
  - Scheme catalog page with category badges (Irrigation, Insurance, Direct Aid).
  - Backend `eligibilityEngine.js` matching farmer's state, acreage, and crops against scheme rules.
  - Scheme detail modal with plain-English qualification breakdown.
- **Files to Create/Modify:**
  - `server/src/utils/sampleSeedData.js`, `server/src/services/eligibilityEngine.js`
  - `server/src/controllers/schemeController.js`, `server/src/routes/schemeRoutes.js`
  - `client/src/pages/SchemesPage.jsx`, `client/src/components/schemes/SchemeCard.jsx`
  - `client/src/components/schemes/SchemeDetailModal.jsx`
- **Dependencies:** Express, Supabase.
- **APIs Required:** `/api/schemes`, `/api/schemes/match/my-profile`.
- **Testing Requirements:** Verify a 2-acre farmer in Karnataka is marked eligible for PM-KISAN, but ineligible for schemes restricted to other states.
- **Completion Criteria:** Scheme cards accurately display "Eligible" or "Not Eligible" with clear rationale.

---

### Phase 7: Voice-Based Application Automation (Module D)
- **Objective:** Implement conversational application drafting, one-question-at-a-time voice filling, audio readback, and simulated submission.
- **Features:**
  - Initiate application draft with auto-filled profile fields.
  - Voice dialog wizard querying missing fields sequentially.
  - Field validation (IFSC, survey numbers, contact details).
  - Complete application draft review card.
  - Voice readback verification and explicit consent trigger ("Yes, submit").
  - Simulated submission generating `KS-SIM-YYYYMMDD-XXXX` reference code.
- **Files to Create/Modify:**
  - `client/src/components/application/VoiceFormWizard.jsx`
  - `client/src/components/application/DraftReviewCard.jsx`
  - `server/src/controllers/applicationController.js`, `server/src/routes/applicationRoutes.js`
  - `server/src/utils/referenceGenerator.js`
- **Dependencies:** Web Speech API, Gemini Flash.
- **APIs Required:** `/api/applications/start`, `/api/applications/:id/voice-step`, `/api/applications/:id/confirm-submission`.
- **Testing Requirements:** Complete an entire application via voice only; verify simulated reference number generation.
- **Completion Criteria:** Application is stored in `applications` table with `status = 'SUBMITTED'` and `is_simulated = true`.

---

### Phase 8: Application Tracking & Simulation (Module E)
- **Objective:** Build tracking dashboard with visual status timeline and 30-day fast-forward simulator.
- **Features:**
  - Application status cards with color-coded status chips (Submitted, Under Verification, Approved).
  - Status progression timeline with audit history and official remarks.
  - "Simulate 30-Day Follow-Up" testing button that fast-forwards application state for hackathon demos.
  - Automatic notification alert created on status change.
- **Files to Create/Modify:**
  - `client/src/pages/ApplicationDetailPage.jsx`
  - `client/src/components/application/ApplicationTimeline.jsx`
  - `client/src/components/application/FastForwardSimulator.jsx`
- **Dependencies:** React, Lucide React.
- **APIs Required:** `/api/applications`, `/api/applications/:id/tracking`, `/api/applications/:id/simulate-progression`.
- **Testing Requirements:** Click simulated follow-up; verify timeline updates from `SUBMITTED` to `APPROVED` with disbursement remarks.
- **Completion Criteria:** Farmer can inspect historical and simulated audit logs cleanly.

---

### Phase 9: Farmer Management Dashboard (Module F)
- **Objective:** Build the primary farm operations dashboard, land parcel manager, and crop lifecycle tracker.
- **Features:**
  - Main Dashboard overview showing combined System A (Active Schemes/Alerts) and System B (Farm Stats & Cash Flow).
  - Farm parcel management (add/edit acreage, soil type, irrigation source).
  - Crop cycle management (add crop, sowing date, expected harvest date).
  - Quick action shortcuts to voice assistant.
- **Files to Create/Modify:**
  - `client/src/pages/DashboardPage.jsx`
  - `client/src/pages/FarmManagementPage.jsx`
  - `client/src/components/farm/FarmCard.jsx`, `client/src/components/farm/CropList.jsx`
  - `server/src/controllers/farmController.js`, `server/src/routes/farmRoutes.js`
- **Dependencies:** React, Lucide React.
- **APIs Required:** `/api/farms`, `/api/crops`, `/api/farmer/profile`.
- **Testing Requirements:** Add new 3-acre parcel and Rabi Tomato crop; ensure it reflects in dashboard stats.
- **Completion Criteria:** Land and crop changes immediately update the shared context across the app.

---

### Phase 10: Voice-Based Financial Assistant (Module G)
- **Objective:** Implement conversational income/expense logging and deterministic financial accounting.
- **Features:**
  - Voice transaction logger: parses phrases like *"Spent 1,500 rupees on Urea fertilizer"*.
  - AI extraction of `amount`, `category`, `type`, and `crop`.
  - Deterministic backend calculation of total income, total expense, net profit, and crop margins.
  - Recharts visual charts: Monthly Cash Flow (Bar) and Expense Categories (Donut).
  - Financial ledger table with filters by crop and season.
- **Files to Create/Modify:**
  - `client/src/pages/FinancialLedgerPage.jsx`
  - `client/src/components/finance/QuickVoiceLogBar.jsx`, `client/src/components/finance/FinancialCharts.jsx`
  - `server/src/services/financeEngine.js`, `server/src/controllers/financeController.js`
  - `server/src/routes/financeRoutes.js`
- **Dependencies:** `recharts`, `@google/genai`.
- **APIs Required:** `/api/ai/extract-financial`, `/api/transactions`, `/api/transactions/summary`.
- **Testing Requirements:** Log 3 voice expenses and 1 income; verify Recharts graph renders correctly and server math is exact.
- **Completion Criteria:** Balance calculations are 100% mathematically correct and never generated by the LLM.

---

### Phase 11: Agricultural Intelligence (Module H)
- **Objective:** Integrate verified district weather forecasts, APMC mandi commodity rates, and agronomic risk advisories.
- **Features:**
  - Live 7-day weather forecast with rain probability alerts via Open-Meteo API.
  - Mandi market price ticker showing min, max, and modal rates for registered crops.
  - Actionable agronomy advisory cards (e.g. pest risk, fertilizer timing).
  - Emergency Agronomist / Kisan Call Center hotline shortcut.
- **Files to Create/Modify:**
  - `client/src/pages/AgriIntelligencePage.jsx`
  - `client/src/components/intelligence/WeatherCard.jsx`, `client/src/components/intelligence/MandiTicker.jsx`
  - `server/src/services/externalDataService.js`, `server/src/controllers/intelligenceController.js`
  - `server/src/routes/intelligenceRoutes.js`
- **Dependencies:** Axios, Open-Meteo REST API.
- **APIs Required:** `/api/intelligence/weather`, `/api/intelligence/mandi`, `/api/intelligence/advisory`.
- **Testing Requirements:** Test weather loading for Mandya, Karnataka; verify APMC price ticker updates correctly.
- **Completion Criteria:** Verified agricultural data renders clearly without synthetic or fictional information.

---

### Phase 12: Comprehensive Testing & Cloud Deployment
- **Objective:** Conduct end-to-end user journey audits, optimize performance, configure production CORS and environment variables, and deploy public URL.
- **Features:**
  - Frontend deployment on Vercel.
  - Backend deployment on Render / Railway / Vercel Serverless.
  - Supabase production database migration and initial scheme seed data.
  - Public URL verification and cross-device testing.
- **Files to Create/Modify:**
  - `vercel.json` (client & server routing configuration)
  - `client/.env.production`, `server/.env.production`
  - `README.md` (Hackathon overview, demo credentials, live URL link)
- **Dependencies:** Vercel CLI / Git deployment integration.
- **APIs Required:** Production Gemini API, Supabase Production URL.
- **Testing Requirements:** Complete full voice flow on a real smartphone over public URL.
- **Completion Criteria:** Fully functioning, publicly accessible HTTPS URL ready for hackathon jury evaluation.

---

## 13. Testing Strategy

### 13.1 Testing Levels
1. **Deterministic Unit Tests (Backend Logic):**
   - Arithmetic tests verifying `financeEngine.js` (accurate sums, net profit, zero-division margin safety).
   - Rule engine tests for `eligibilityEngine.js` ensuring correct boolean evaluations for multi-condition schemes.
2. **Integration Tests (API Endpoints):**
   - Supabase RLS verification (verifying User A cannot read User B's transactions or applications).
   - Gemini structured JSON output validation (asserting JSON adheres to required schema).
3. **Voice UX & Cross-Browser Verification:**
   - Web Speech STT testing on Chromium browsers (Google Chrome, Microsoft Edge, Brave) and mobile Android Chrome.
   - Text fallback verification on unsupported browsers.
4. **End-to-End User Journey Tests:**
   - **Journey 1:** Farmer registers ➔ speaks *"I want drip irrigation subsidy"* ➔ Assistant qualifies farmer ➔ Voice fills application ➔ Draft readback ➔ Farmer confirms ➔ Ref number generated.
   - **Journey 2:** Farmer speaks *"Spent 3000 on cotton seeds"* ➔ Assistant confirms ➔ Ledger updates ➔ Recharts cash flow reflects expense.

---

## 14. Deployment Strategy (Public Production Prototype)

To satisfy the mandatory hackathon deliverable of a **publicly accessible prototype URL**:

```
[Vercel Global CDN]                  [Render / Railway Node Service]
   Frontend Client                      Backend Express.js API
(https://kisansetu.vercel.app)       (https://api-kisansetu.onrender.com)
         │                                       │
         ├───────────────────────────────────────┤
         │ CORS: origin https://kisansetu.vercel.app
         │
         ▼
[Supabase Cloud PostgreSQL + Auth]
   (Database, Realtime, RLS)
         ▲
         │
[Google Gemini API Cloud]
   (Flash 2.0 / 1.5)
```

### 14.1 Production Hosting Architecture
- **Frontend Hosting:** **Vercel**
  - Seamless Vite build (`npm run build`).
  - Rewrites in `vercel.json` for SPA routing.
  - Environment Variables:
    - `VITE_API_URL`: Backend production URL.
    - `VITE_SUPABASE_URL`: Supabase project URL.
    - `VITE_SUPABASE_ANON_KEY`: Supabase anon/public key.
- **Backend Hosting:** **Render / Railway / Vercel Serverless Functions**
  - Continuous deployment from Git repo `server/` directory.
  - Environment Variables:
    - `PORT`: 5000 (or platform assigned).
    - `GEMINI_API_KEY`: Secret Google Gemini API Key.
    - `SUPABASE_URL`: Supabase project URL.
    - `SUPABASE_SERVICE_ROLE_KEY`: Secret Supabase service role key.
    - `CLIENT_ORIGIN`: `https://kisansetu.vercel.app` (for CORS).
- **Database:** **Supabase Cloud**
  - Hosted PostgreSQL 15 database in Mumbai (`ap-south-1`) region for minimum latency.
  - Production migrations run via Supabase SQL Editor.

### 14.2 Production Readiness Checklist
- [ ] CORS headers restricted strictly to the frontend production domain.
- [ ] Rate limiting active on `/api/ai/*` endpoints.
- [ ] Gemini API key stored strictly in backend server environment variables.
- [ ] Database RLS enabled on all 15 tables.
- [ ] Audio assets and fallbacks loaded over HTTPS.
- [ ] Public URL tested on Android mobile device under 4G network.

---

## 15. MVP Scope vs. Future Enhancements

| Feature Area | Hackathon MVP Scope | Future Production Enhancements |
| :--- | :--- | :--- |
| **Interface Languages** | Indian English (`en-IN`) voice & text. Architectural adapters ready for Indic languages. | Full voice & text support in Kannada (`kn-IN`), Hindi (`hi-IN`), Telugu (`te-IN`), Tamil (`ta-IN`), Marathi (`mr-IN`). |
| **Voice Engine** | Browser Web Speech API (STT & TTS) with zero external audio latency. | Native **BHASHINI** Government of India API integration for dialect-level Indic STT and expressive TTS. |
| **Government Schemes** | 6 verified Central & State agricultural schemes with automated eligibility rules. | 100+ state and central schemes with automated weekly scraping from Vikaspedia and Agricoop. |
| **Application Submission**| Voice-guided form filling, audio readback, explicit consent, and realistic simulated submission (`KS-SIM-` reference). | Official state single-sign-on integration (e.g., Karnataka FRUITS portal, Meri Pehchan) with automated direct API/RPA submission. |
| **Application Tracking**| Timeline audit log with one-month simulated fast-forward progression tool. | Real-time SMS and WhatsApp webhook updates pulling live status from government department APIs. |
| **Farm Accounting** | Voice-driven income/expense logging, crop-level attribution, deterministic P&L charts. | OCR invoice scanner for physical fertilizer/seed shop receipts; automated bank account statement aggregation (Account Aggregator framework). |
| **Agricultural Intelligence**| Live district weather (Open-Meteo) and verified APMC mandi prices. | AI crop disease diagnosis via phone camera upload; IoT soil moisture sensor integration. |
| **Offline Support** | Online mobile-responsive web application. | Progressive Web App (PWA) with offline-first SQLite synchronization for remote rural areas with intermittent connectivity. |

---

## 16. Summary of Architectural Decisions for Approval

Before proceeding with application code generation in Phase 2, the following technical architectural decisions are submitted for user review and approval:

1. **Pure JavaScript Stack:** Strict adherence to JavaScript across React 18, Vite, Node.js, and Express.js (Zero TypeScript).
2. **Dual-Layer Voice Strategy:** Leveraging the client-side Web Speech API for the MVP to achieve instant, zero-latency speech-to-text without incurring external audio streaming costs, coupled with a backend adapter pattern designed for frictionless plug-and-play BHASHINI integration.
3. **Deterministic Math Engine:** All calculations of income, expenses, profit margins, and eligibility evaluation are executed by deterministic JavaScript algorithms on the backend. Gemini is strictly utilized for language comprehension, intent classification, and entity extraction.
4. **Transparent Simulated Submission Model:** Clear visual labeling and generation of mock reference numbers (`KS-SIM-YYYYMMDD-XXXX`) to maintain ethical integrity and avoid storing sensitive government credentials during hackathon evaluation.
5. **Deployment Target:** Deploying the client on Vercel and the Express backend on Render/Railway with a Supabase PostgreSQL instance in the Mumbai region for low-latency Indian performance.
