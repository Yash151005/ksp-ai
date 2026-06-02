# 🛡️ KSP Crime Intelligence System
### Karnataka State Police — Datathon 2026 | Challenge 01

> **Intelligent Conversational AI for KSP Crime Database** — A fully local, privacy-first intelligence platform powered by Ollama + Llama3. Zero cloud dependencies. Zero API costs. Zero data leaves your device.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Usage](#-usage)
- [Role-Based Access Control](#-role-based-access-control)
- [API Reference](#-api-reference)
- [Database Schema](#-database-schema)
- [Project Structure](#-project-structure)
- [AI & Fallback Behaviour](#-ai--fallback-behaviour)
- [Security & Privacy](#-security--privacy)
- [Accessibility](#-accessibility)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 Overview

The **KSP Crime Intelligence System** is a production-grade conversational AI application built for the Karnataka State Police Datathon 2026. It enables police officers, analysts, and supervisors to query a local SQLite crime database using plain English — or Kannada — without writing a single line of SQL.

The system translates natural language questions into SQLite queries via a locally running Llama3 model through Ollama, executes those queries against a seeded crime database, and presents results with data visualisations, AI insights, and full audit logging — all entirely on-device.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **Conversational AI** | Ask questions in plain English or Kannada; get structured answers |
| 📊 **Smart Visualisations** | Automatic bar charts, data tables, and criminal network graphs |
| 🔍 **Multi-turn Context** | Remembers up to 4 prior turns per session for follow-up questions |
| 🌐 **Bilingual Support** | Detects Kannada script (Unicode range U+0C80–U+0CFF) and responds in kind |
| 🧠 **Keyword Fallback** | Works even without Ollama running via intelligent keyword-based SQL routing |
| 📋 **Audit Logging** | Every query, generated SQL, and result count is logged with session ID |
| 📄 **PDF Export** | One-click export of the entire chat session as a confidential intelligence report |
| 🔒 **Role-Based Access** | Three roles with different data visibility levels |
| ♿ **Accessibility-First** | Large fonts, keyboard navigation, ARIA labels, screen-reader support |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Client)                     │
│  index.html → chat.html → audit.html + style.css        │
│  Chart.js visualisations + jsPDF export                  │
└───────────────────┬─────────────────────────────────────┘
                    │ HTTP (localhost:3000)
┌───────────────────▼─────────────────────────────────────┐
│                   server.js (Express)                    │
│  POST /api/chat   GET /api/audit   GET /api/suggestions  │
└───────────┬──────────────────────────┬───────────────────┘
            │                          │
┌───────────▼──────────┐  ┌────────────▼──────────────────┐
│      llm.js          │  │         audit.js               │
│  • Prompts Ollama    │  │  • logAudit()                  │
│  • Parses JSON       │  │  • getAuditLog()               │
│  • Executes SQL      │  └───────────────────────────────-┘
│  • Role filtering    │
│  • Keyword fallback  │
└───────────┬──────────┘
            │ HTTP (localhost:11434)
┌───────────▼──────────┐     ┌──────────────────────────┐
│   Ollama / Llama3    │     │    crime.db (SQLite)      │
│   (local, free)      │     │  crimes · criminals       │
│   optional           │     │  hotspots · audit_log     │
└──────────────────────┘     └──────────────────────────┘
```

All computation is local. No data is ever transmitted to external servers.

---

## 🔧 Prerequisites

### Required

| Requirement | Version | Notes |
|---|---|---|
| **Node.js** | v18 or higher | [nodejs.org](https://nodejs.org) |
| **npm** | v9 or higher | Bundled with Node.js |

### Recommended (for AI features)

| Requirement | Notes |
|---|---|
| **Ollama** | [ollama.ai](https://ollama.ai) — free, runs locally |
| **Llama3 model** | Pull with `ollama pull llama3` (~4.7 GB download) |

> ⚠️ Without Ollama, the system still works via keyword-based SQL fallback. All core features remain functional.

---

## 🚀 Installation

### Step 1 — Clone or Download

```bash
git clone <repository-url>
cd ksp-ai
```

Or simply unzip the project folder and navigate into it.

### Step 2 — Install Dependencies

```bash
npm install
```

This installs: `express`, `better-sqlite3`, `dotenv`, `cors`, `uuid`, and `node-fetch@2`.

### Step 3 — Seed the Database

```bash
node seed.js
```

Expected output:
```
Database seeded successfully. 300 crimes, 50 criminals, 20 hotspots inserted.
```

This creates `crime.db` in the project root with fully randomised Karnataka crime data. Running seed again is safe — it drops and recreates all tables.

### Step 4 — (Recommended) Set Up Ollama

```bash
# Install Ollama from https://ollama.ai, then:
ollama pull llama3
ollama serve
```

Leave Ollama running in a separate terminal window.

### Step 5 — Start the Server

```bash
npm start
```

Expected output:
```
KSP Intelligence System running on http://localhost:3000
```

### Step 6 — Open the Application

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🖥️ Usage

### Logging In

Select one of the three roles on the login screen. No password is required — this is a demo system with role simulation only.

### Asking Questions

Type a question in the input box and press **Send Query** or hit **Enter**. Use **Shift+Enter** for a newline.

**Example questions:**

```
Show all theft cases in Bengaluru Urban
Which district has the most murder cases?
List open cases in Mysuru
Show criminals with risk score above 7
How many cases are closed versus open?
List all cybercrime cases in 2024
Show hotspots with high risk level
Find cases where accused age is below 25
```

**In Kannada:**
```
ಬೆಂಗಳೂರಿನಲ್ಲಿ ಕಳ್ಳತನದ ಪ್ರಕರಣಗಳನ್ನು ತೋರಿಸಿ
```

### Exporting a Report

Click **📄 Export PDF** to download a confidential intelligence report of your current session.

### Viewing Audit Logs (Supervisor only)

Click **📋 View Audit Log** in the sidebar (visible to Supervisor role only).

---

## 🔐 Role-Based Access Control

| Feature | Investigator | Analyst | Supervisor |
|---|:---:|:---:|:---:|
| View crime records | ✅ Full | ✅ Names hidden | ✅ Max 5 rows |
| See accused/victim names | ✅ | ❌ | ✅ |
| Access audit log | ❌ | ❌ | ✅ |
| Export PDF | ✅ | ✅ | ✅ |
| View hotspots | ✅ | ✅ | ✅ |
| View criminals table | ✅ | ✅ (names hidden) | ✅ (5 rows) |

### Role Details

**🔍 Investigator**
Full access to all crime records, accused names, victim names, FIR numbers, and complete query results. Intended for officers actively working cases.

**📊 Analyst**
Access to all statistical and aggregated data. `accused_name` and `victim_name` fields are automatically stripped from all query results to protect personal data. Intended for data analysis and reporting work.

**👁️ Supervisor**
Summary-only view — results are limited to the top 5 rows per query regardless of actual result count. Has exclusive access to the audit log showing all system queries.

---

## 📡 API Reference

All endpoints are served from `http://localhost:3000`.

### `POST /api/chat`

Submit a natural language query.

**Request body:**

```json
{
  "message": "Show theft cases in Bengaluru Urban",
  "role": "investigator",
  "session_id": "abc123xyz",
  "history": [
    { "role": "user", "content": "Previous question" },
    { "role": "assistant", "content": "Previous answer" }
  ]
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `message` | string | ✅ | The natural language query |
| `role` | string | ✅ | One of: `investigator`, `analyst`, `supervisor` |
| `session_id` | string | ❌ | Session identifier (auto-generated if omitted) |
| `history` | array | ❌ | Prior conversation turns for context |

**Response:**

```json
{
  "sql": "SELECT * FROM crimes WHERE crime_type='Theft' AND district='Bengaluru Urban' LIMIT 20",
  "explanation": "Retrieves all theft crimes recorded in Bengaluru Urban district.",
  "answer": "I found 18 theft cases in Bengaluru Urban. Here are the most recent ones.",
  "insights": [
    "Theft accounts for a significant proportion of cases in urban districts.",
    "Night-time incidents dominate — consider targeted patrolling after 10 PM."
  ],
  "confidence": "high",
  "language": "en",
  "chart_type": "table",
  "data": [ { "id": 1, "fir_number": "KA-BEN-2024-0001", "..." : "..." } ]
}
```

| Field | Type | Description |
|---|---|---|
| `sql` | string | The SQLite SELECT query that was executed |
| `explanation` | string | Plain English description of what the query does |
| `answer` | string | Human-readable response for the officer |
| `insights` | string[] | Two predictive or analytical observations |
| `confidence` | string | `high` / `medium` / `low` |
| `language` | string | `en` or `kn` (Kannada) |
| `chart_type` | string | `bar` / `table` / `network` / `none` |
| `data` | array | Query result rows (filtered by role) |

---

### `GET /api/audit`

Retrieve the audit log. Restricted to Supervisor role.

**Query parameters:**

| Parameter | Value | Required |
|---|---|---|
| `role` | `supervisor` | ✅ |

**Example:** `GET /api/audit?role=supervisor`

**Response:** Array of up to 50 most recent audit entries ordered by newest first.

```json
[
  {
    "id": 42,
    "timestamp": "2024-11-15T09:23:11.000Z",
    "user_role": "investigator",
    "input_query": "Show theft cases in Bengaluru Urban",
    "sql_generated": "SELECT * FROM crimes WHERE crime_type='Theft'...",
    "result_count": 18,
    "session_id": "x7k2m9p"
  }
]
```

---

### `GET /api/suggestions`

Returns eight sample questions for the sidebar.

**Response:** `string[]`

---

### `GET /health`

Server health check.

**Response:**
```json
{ "status": "ok", "timestamp": "2024-11-15T09:00:00.000Z", "ollamaRequired": true }
```

---

## 🗄️ Database Schema

The SQLite database (`crime.db`) contains four tables.

### `crimes`

Stores individual FIR (First Information Report) records.

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER PK | Auto-increment primary key |
| `fir_number` | TEXT UNIQUE | e.g. `KA-BEN-2024-0001` |
| `district` | TEXT | One of 10 Karnataka districts |
| `police_station` | TEXT | Station name |
| `crime_type` | TEXT | e.g. Theft, Murder, Cybercrime |
| `date_of_occurrence` | TEXT | ISO date `YYYY-MM-DD` |
| `accused_name` | TEXT | Full name of accused |
| `accused_age` | INTEGER | Age 18–55 |
| `victim_name` | TEXT | Full name of victim |
| `latitude` | REAL | Geographic coordinate |
| `longitude` | REAL | Geographic coordinate |
| `status` | TEXT | Open / Closed / Under Investigation / Chargesheeted |
| `modus_operandi` | TEXT | Method used |
| `description` | TEXT | FIR summary |

**Seeded rows:** 300

---

### `criminals`

Known criminal profiles with risk scoring.

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER PK | Auto-increment primary key |
| `name` | TEXT | Full name |
| `age` | INTEGER | Age 20–60 |
| `gender` | TEXT | Male / Female |
| `district` | TEXT | Home district |
| `known_associates` | TEXT | Comma-separated names |
| `crime_history` | TEXT | Comma-separated crime types |
| `risk_score` | INTEGER | 1–10 (10 = highest risk) |

**Seeded rows:** 50

---

### `hotspots`

Geographic crime hotspot analysis by district and area.

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER PK | Auto-increment primary key |
| `district` | TEXT | Karnataka district |
| `area_name` | TEXT | Specific area within district |
| `crime_count` | INTEGER | Number of crimes recorded |
| `dominant_crime_type` | TEXT | Most frequent crime type |
| `risk_level` | TEXT | High (>100) / Medium (>50) / Low |

**Seeded rows:** 20 (2 per district × 10 districts)

---

### `audit_log`

Immutable record of all system queries.

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER PK | Auto-increment primary key |
| `timestamp` | TEXT | ISO datetime of query |
| `user_role` | TEXT | Role that made the query |
| `input_query` | TEXT | Original natural language question |
| `sql_generated` | TEXT | SQL that was executed |
| `result_count` | INTEGER | Number of rows returned |
| `session_id` | TEXT | Browser session identifier |

---

## 📁 Project Structure

```
ksp-ai/
├── package.json          # Dependencies and scripts
├── server.js             # Express HTTP server and route handlers
├── llm.js                # Ollama integration, SQL execution, role filtering
├── audit.js              # Audit log read/write functions
├── seed.js               # Database creation and data seeding
├── .env.example          # Environment variable template
├── crime.db              # SQLite database (created by seed.js)
└── public/
    ├── style.css         # Shared dark-theme design system
    ├── index.html        # Role selection / login page
    ├── chat.html         # Main chat interface with visualisations
    └── audit.html        # Supervisor-only audit log viewer
```

---

## 🧠 AI & Fallback Behaviour

### How AI Mode Works (with Ollama)

1. User submits a natural language question
2. `llm.js` builds a structured prompt containing the full database schema, the last 4 turns of conversation history, and the user's question
3. The prompt is sent to `http://localhost:11434/api/generate` using the `llama3` model with `temperature: 0.1` for consistent, factual responses
4. Ollama returns a JSON object containing the SQL query, plain English explanation, answer, insights, confidence, language, and chart type
5. The SQL is executed against `crime.db` using `better-sqlite3`
6. Results are filtered by role and returned to the client

### Fallback Mode (without Ollama)

If Ollama is unreachable, `buildFallback()` activates automatically. It analyses the user's message for keywords and routes to a pre-defined SQL query:

| Keyword Detected | SQL Executed |
|---|---|
| `theft` | All Theft crimes, newest first |
| `murder` | All Murder crimes, newest first |
| `cybercrime` / `cyber` | All Cybercrime cases |
| `robbery` | All Robbery crimes |
| `assault` | All Assault crimes |
| `open` | All Open-status cases |
| `closed` | All Closed-status cases |
| `hotspot` / `high risk` | All High risk-level hotspots |
| `criminal` / `risk` | Criminals ordered by risk score |
| `district` / `compare` / `which` | Crime counts grouped by district |
| *(default)* | Top 20 district+crime_type combinations |

The status indicator in the top bar shows `🟡 Using Keyword Search` when in fallback mode and `🟢 AI Ready (Ollama + Llama3)` when AI is available.

---

## 🔒 Security & Privacy

- **No cloud connectivity** — all processing happens on the local machine. The only external requests at runtime are to `cdn.jsdelivr.net` (Chart.js) and `cdnjs.cloudflare.com` (jsPDF) for front-end libraries.
- **No authentication system** — role selection is stored in `localStorage` only. This is a demonstration system; production deployment would require proper authentication.
- **Read-only AI queries** — the LLM prompt explicitly prohibits INSERT, UPDATE, DELETE, and DROP operations. The SQL executor only calls `db.prepare().all()` (SELECT only).
- **Role-based data masking** — analyst role has `accused_name` and `victim_name` stripped server-side, not just hidden in the UI.
- **Audit trail** — every query is logged with timestamp, role, original question, generated SQL, and result count.
- **Input validation** — the `/api/chat` endpoint validates that `message` is non-empty and `role` is one of the three permitted values before processing.

---

## ♿ Accessibility

This application was designed for police officers who may not be technically proficient. All UX decisions follow these principles:

- **Minimum font size 15px** for all body text; 18px for labels
- **Every interactive element** has both an icon and a text label
- **Keyboard navigation** works for all features — Tab, Enter, Shift+Enter
- **Focus indicators** are visible (`outline: 3px solid var(--accent-blue)`) on all interactive elements
- **ARIA labels** on all buttons and navigation landmarks
- **Screen reader support** — `.sr-only` class used for labels that are visually hidden but present in the accessibility tree
- **Error messages** explain exactly what to do, not just what went wrong
- **Loading states** show a descriptive message ("AI is analyzing your query, please wait...") rather than a silent spinner
- **Color is never the only indicator** — confidence levels use both colour and text/icon labels

---

## 🔧 Troubleshooting

### `npm install` fails with node-gyp errors

`better-sqlite3` requires native compilation. Install the build tools for your platform:

**macOS:**
```bash
xcode-select --install
```

**Ubuntu/Debian:**
```bash
sudo apt-get install -y python3 make g++
```

**Windows:**
```bash
npm install --global windows-build-tools
```

---

### Server starts but AI returns "Ollama is not running"

Ollama is not running or the Llama3 model is not downloaded.

```bash
# Start Ollama
ollama serve

# In a new terminal — pull the model if not already downloaded
ollama pull llama3
```

The system will continue to work in keyword fallback mode even without Ollama.

---

### `crime.db` does not exist

Run the seed script:
```bash
node seed.js
```

---

### Port 3000 is already in use

Edit `.env` (copy from `.env.example` first):
```
PORT=3001
```

Then restart the server with `npm start`.

---

### Audit log shows "Access restricted"

The audit log endpoint requires `role=supervisor` in the query string. Navigate to the audit page only from the Supervisor role session, or use the **View Audit Log** button which appears only for Supervisors.

---

## 📦 Dependencies

| Package | Version | Purpose |
|---|---|---|
| `express` | latest | HTTP server and routing |
| `better-sqlite3` | latest | Fast synchronous SQLite driver |
| `dotenv` | latest | Environment variable loading |
| `cors` | latest | Cross-origin request headers |
| `uuid` | latest | Unique identifier generation |
| `node-fetch` | ^2.7.0 | CommonJS-compatible HTTP client for Ollama API |

**Front-end libraries (CDN, no install required):**
- [Chart.js](https://cdn.jsdelivr.net/npm/chart.js) — bar charts and data visualisations
- [jsPDF 2.5.1](https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js) — PDF export (loaded on demand)

---

## 📜 Licence

This project was built for **KSP Datathon 2026 — Challenge 01** and is intended for demonstration and evaluation purposes.

---

## 🙏 Acknowledgements

- **Karnataka State Police** for organising the Datathon 2026
- **Meta / Ollama** for making Llama3 freely available for local inference
- **SQLite** for reliable embedded database support
- All participating officers who will use this system in the field

---

*Built with ❤️ for Karnataka State Police Datathon 2026*