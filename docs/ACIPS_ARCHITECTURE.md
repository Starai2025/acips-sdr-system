# 🧩 A.C.I.P.S. System Architecture

---

## 🧠 Overview

The **Agentic Competitive Intelligence Prospecting System (A.C.I.P.S.)** is a modular, agent-based intelligence platform designed to automate company research, persona identification, and personalized outreach — **without using paid or tokenized APIs**.

It leverages **Claude API** for reasoning and **Playwright** for free web scraping of public data sources (LinkedIn, Google News, Reddit, and company websites).

A built-in validation agent named **Vega** supervises every stage to ensure data integrity and real-time accuracy.

---

## ⚙️ Core Design Principles

| Principle | Description |
|------------|--------------|
| **Agentic Modularity** | Each AI or scraper acts as an independent, reusable micro-agent. |
| **API Independence** | Relies entirely on free data access (Playwright) + Claude. |
| **Quality Assurance** | Every agent must pass Vega QA before results are displayed. |
| **Human-Readable Outputs** | JSON structures are clean, transparent, and easy to interpret. |
| **Debug-First Architecture** | Logs generated for every phase, not just final output. |

---

## 🧩 System Layers

| Layer | Function | Key Components |
|--------|-----------|----------------|
| **Frontend Layer** | User-facing dashboard and UI interactions. | HTML, TailwindCSS, JS |
| **Orchestrator Layer** | Manages execution flow and data pipelines. | `/src/orchestrator.js` |
| **Agent Layer** | Independent Playwright & Claude functions for each data source. | `/src/agents/*` |
| **Validation Layer** | Verifies data completeness and consistency. | `Vega` |
| **Storage Layer** | Persists clean JSON data and QA logs locally. | `/src/data/`, `/src/logs/` |

---

## 🔄 High-Level Data Flow

```mermaid
flowchart TD
A[User Input: Search or Set Company] --> B[Orchestrator]
B --> C1[LinkedIn Agent]
B --> C2[Company Site Agent]
B --> C3[News Agent]
B --> C4[Reddit Agent]

C1 --> D[Claude Processor]
C2 --> D
C3 --> D
C4 --> D

D --> E[Persona Intelligence Engine]
E --> F[Email Generator]

B --> V1[Vega QA: Source Validation]
D --> V2[Vega QA: Persona Validation]
F --> V3[Vega QA: Email Validation]

E --> G[Storage Layer]
F --> G
G --> H[Frontend Dashboard]

H -->|Displays| I[Overview, Comparison, Persona, Messaging Tabs]
I --> K[Vega QA Modal for Validation Summary]
```

---

## 🧩 Component Descriptions

### 1️⃣ Frontend Layer

**Files:** `/public/dashboard.html`, `/public/styles/tailwind.css`, `/public/scripts/dashboard.js`

**Purpose:** User interface for research, comparison, persona viewing, and email generation.

**Tabs:**

- **Overview** → Displays company-level data and baseline metrics.
- **Comparison** → Compares baseline company vs searched company.
- **Personas** → Shows 7 generated buyer persona cards.
- **Messaging** → Displays personalized email templates per persona.
- **QA Report** → Pulls Vega log summaries for transparency.

---

### 2️⃣ Orchestrator Layer

**File:** `/src/orchestrator.js`

**Responsibility:**
Coordinates agent execution and data passing between scraping, processing, validation, and storage layers.

**Key Functions:**

```javascript
async function runCompanyAnalysis(company) {
  await Vega.validate("Init", { company });

  const [linkedin, site, news, reddit] = await Promise.all([
    linkedinAgent(company),
    companySiteAgent(company),
    newsAgent(company),
    redditAgent(company)
  ]);

  Vega.validate("Scraping", { linkedin, site, news, reddit });

  const personas = await personaBuilder({ linkedin, site, news, reddit });
  Vega.validate("Personas", personas);

  const emails = await Promise.all(personas.map(p => emailGenerator(p)));
  Vega.validate("Emails", emails);

  const finalData = { company, personas, emails };
  saveData(company, finalData);
  Vega.runFullCheck(finalData);
}
```

---

### 3️⃣ Agent Layer

Each agent performs one specialized action:

| Agent | Input | Output | Description |
|-------|-------|--------|-------------|
| `linkedinAgent()` | Company name | Public profile + people data | Scrapes LinkedIn for names/titles |
| `companySiteAgent()` | Company domain | Team info | Gathers About/Leadership content |
| `newsAgent()` | Company name | Headlines + triggers | Uses Google News for events |
| `redditAgent()` | Company name + industry | Pain points | Captures Reddit thread summaries |
| `claudeProcessor()` | Combined data | Personas + emails | Builds human-level understanding |
| `vegaValidator()` | All outputs | QA report | Checks completeness & accuracy |

---

### 4️⃣ Claude Processor Layer

**File:** `/src/agents/claudeProcessor.js`

**Responsibilities:**

1. Create 7 buyer personas per company.
2. Generate 3 email variants per persona (Trigger, Pain-point, Value-prop).
3. Ensure each has a subject, first line, and CTA.

**Claude Prompt Template:**

```
Generate 7 buyer personas for [COMPANY].
Include first name, last name, title, recent LinkedIn activity, and key pain points.
Then, for each persona, write 3 short outreach emails (under 150 words)
with subject lines and first sentences referencing their current activity.
```

---

### 5️⃣ Validation Layer — Vega

**File:** `/src/agents/vega.js`

**Purpose:**
Continuous testing and self-debugging system.

Each stage must pass validation before continuing. If Vega detects missing or invalid data, it halts execution and provides an error report.

**QA Checklist:**

```
✅ LinkedIn OK
✅ Company Page OK
✅ News OK
✅ Reddit OK
✅ Personas OK (7)
✅ Emails OK (21)
✅ Storage OK
✅ UI OK
Overall PASS 100%
```

---

### 6️⃣ Storage Layer

**Files:** `/src/utils/storage.js`, `/src/data/`, `/src/logs/`

**Data Directory:** Stores company JSON with persona + email data.

**Logs Directory:** Stores Vega QA summaries for audit and history.

**Example Output:**

```json
{
  "company": "Datumate",
  "personas": [
    {
      "first_name": "Alex",
      "last_name": "Brown",
      "title": "Director of Operations",
      "emails": [
        {
          "variant": "Trigger-Based",
          "subject": "Loved your BIM integration post!",
          "first_sentence": "Saw your update about wrapping that rollout—great insight on automation."
        }
      ]
    }
  ]
}
```

---

## 🔐 Security & Compliance

- All scraping is performed via publicly visible data only.
- No credentials or authentication cookies are used.
- Raw HTML is automatically deleted post-processing.
- No storage of usernames, emails, or private data.
- Local-only persistence (no cloud, no 3rd-party APIs).

---

## 📈 Scalability Notes

- Agents run concurrently (`Promise.allSettled`) to speed up execution.
- Adding more sources (Glassdoor, YouTube, etc.) is as simple as adding new agent modules.
- System supports ~50 company analyses per day locally without rate-limiting.

---

## ✅ Summary

| Layer | Files | Description |
|-------|-------|-------------|
| Frontend | `/public/` | User interface |
| Orchestrator | `/src/orchestrator.js` | Main controller |
| Agents | `/src/agents/` | Scraping and AI modules |
| Validation | `/src/agents/vega.js` | QA and debugging |
| Storage | `/src/utils/` | Data persistence |
| Docs | `/docs/` | Documentation and references |

---

**Last Updated:** 2025-11-07
**Version:** 1.0.0
