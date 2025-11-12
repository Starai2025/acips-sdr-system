# 🧠 A.C.I.P.S. (Agentic Competitive Intelligence Prospecting System)

## 🚀 Overview

**A.C.I.P.S.** is a Claude-powered, Playwright-driven SaaS research system that automatically analyzes companies, identifies their real buyer personas, and generates hyper-personalized outreach emails — all **without paid APIs or tokens**.

It uses free web access (Playwright + Claude API) to pull information from:
- LinkedIn
- Company websites
- Google News
- Reddit discussions

Then it uses Claude to generate:
- 7 verified buyer personas (with first + last names)
- Real pain points and recent activity
- 3 contextual outreach emails per persona

The app includes a built-in QA validator agent (**Vega**) that tests and verifies every step, ensuring accurate, real-time results.

---

## 🎯 Core Features

✅ **Set a Baseline Company**
- Enter your own company name once.
- A.C.I.P.S. automatically scrapes its public data and defines it as your *standard baseline*.

✅ **Compare Any Company**
- Search any competitor.
- Playwright and Claude run real-time scans to compare industries, ICPs, pain points, and personas.

✅ **Generate Personas Automatically**
- 7 full buyer personas (name, title, recent activity, pain points).
- Pulled from LinkedIn + company data.

✅ **Personalized Outreach Emails**
- 3 email variants per persona: Trigger-based, Pain-point, and Value-proposition angles.
- Each includes subject line + first sentence based on recent LinkedIn posts or news.

✅ **Vega QA Validation**
- Checks every step of the pipeline: scraping → persona → email → storage → UI.
- Auto-logs all passes/fails with time stamps.

✅ **No API Registrations Required**
- Uses free Playwright browsing instead of API calls.
- 100% token-free; only requires Claude's local API key.

✅ **Full Local Storage**
- Data saved in `/data/`
- Validation logs saved in `/logs/`
- No cloud dependency or external API storage.

---

## 🧩 Tech Stack

| Layer | Tool | Purpose |
|-------|------|----------|
| **Core Logic** | Claude API | AI reasoning + email + persona generation |
| **Automation** | Playwright (Chromium) | Free web scraping from public data |
| **UI / UX** | HTML + TailwindCSS | Dashboard and comparison interface |
| **Validation** | Vega (Internal Agent) | Ensures data integrity and debug clarity |
| **Storage** | JSON + Local Logs | Offline persistence |
| **Dev Environment** | Cursor + Claude Code | Agent-based build + execution |

---

## ⚙️ Installation & Setup

### 1. Clone / Create Project
```bash
mkdir acips && cd acips
```

### 2. Initialize Package
```bash
npm init -y
```

### 3. Install Dependencies
```bash
npm install playwright axios fs-extra tailwindcss dotenv
npx playwright install chromium
```

### 4. Project Structure
```
/acips
  ├── src/
  │   ├── agents/
  │   │   ├── linkedinAgent.js
  │   │   ├── companySiteAgent.js
  │   │   ├── newsAgent.js
  │   │   ├── redditAgent.js
  │   │   ├── claudeProcessor.js
  │   │   └── vega.js
  │   ├── utils/
  │   │   ├── storage.js
  │   │   └── testRun.js
  │   └── orchestrator.js
  ├── public/
  │   ├── dashboard.html
  │   ├── styles/
  │   │   └── tailwind.css
  │   └── scripts/
  │       └── dashboard.js
  ├── data/
  ├── logs/
  ├── docs/
  ├── package.json
  └── README.md
```

### 5. Claude Setup
Ensure Claude API key is available in your Cursor environment.

Create a `.env` file:
```env
CLAUDE_API_KEY=your_claude_api_key_here
```

### 6. Run Local Test
```bash
node src/utils/testRun.js
```

Vega QA should return "PASS 100%" for mock data.

---

## 💻 Usage

### Basic Workflow

1. **Open Dashboard**
   - Open `public/dashboard.html` in your browser
   - Or use: `npx http-server public -p 8080`

2. **Set Baseline Company**
   - In the **Search Company** bar, enter your baseline company name
   - Click **"Analyze Company"**
   - Once analyzed, click **"Set as Standard"**

3. **Analyze Competitor**
   - Add any competitor in the comparison field
   - Click **"Analyze & Compare"**
   - View side-by-side comparison

4. **Review Personas**
   - Navigate to **Personas Tab**
   - View 7 buyer personas with details
   - Click persona cards for full information

5. **Access Emails**
   - Go to **Messaging Tab**
   - View 3 personalized emails per persona (21 total)
   - Copy or export results

6. **Check Validation**
   - Open **QA Report Tab**
   - Review Vega validation results
   - Check for any warnings or errors

---

## 🔍 Agent Overview

| Agent | Role | Output |
|-------|------|--------|
| **linkedinAgent** | Scrapes public LinkedIn company page + people list | Names + titles |
| **companySiteAgent** | Pulls team and about-us info | Founders, execs |
| **newsAgent** | Fetches recent Google News articles | Trigger events |
| **redditAgent** | Searches Reddit for relevant pain points | Intent topics |
| **claudeProcessor** | Creates personas + emails from raw data | JSON persona set |
| **vegaValidator** | QA check for every pipeline stage | Log + report |

---

## 🧠 Data Example

```json
{
  "company": "Datumate",
  "personas": [
    {
      "first_name": "Alex",
      "last_name": "Brown",
      "title": "Director of Operations",
      "pain_points": ["data silos", "slow field reporting"],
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

## 🧪 QA Validation

Every pipeline run produces `/logs/[timestamp]_qa.json` with detailed results:

```
✅ LinkedIn OK
✅ Company Page OK
✅ News OK
✅ Reddit OK
✅ Personas OK (7)
✅ Emails OK (21)
✅ Storage OK
Overall PASS 100%
```

---

## 📜 Disclaimer

A.C.I.P.S. only collects publicly available information from the open web for educational and professional sales-research use. No private APIs or restricted data are accessed.

---

## 🧩 Next Steps

After installation:

1. Configure your standard company baseline.
2. Add comparison companies to test data accuracy.
3. Review results in `/data/`.
4. Debug or verify via `/logs/`.
5. Move on to implementing Playwright Agents.

---

## 📚 Additional Documentation

- [ACIPS_ARCHITECTURE.md](ACIPS_ARCHITECTURE.md) - Complete system architecture and data flow
- [ACIPS_IMPLEMENTATION_GUIDE.md](ACIPS_IMPLEMENTATION_GUIDE.md) - 8 build phases with code specs
- [ACIPS_USER_JOURNEY.md](ACIPS_USER_JOURNEY.md) - Complete UX flow
- [ACIPS_WIREFRAME_GUIDE.md](ACIPS_WIREFRAME_GUIDE.md) - Visual layouts and Tailwind
- [ACIPS_QA_VALIDATION_SPEC.md](ACIPS_QA_VALIDATION_SPEC.md) - Vega validator system
- [ACIPS_RUNBOOK_LOCAL.md](ACIPS_RUNBOOK_LOCAL.md) - Operations and maintenance
- [ACIPS_DEPLOY_GUIDE_LOCAL.md](ACIPS_DEPLOY_GUIDE_LOCAL.md) - Deployment and automation

---

**Built with Claude Code 🤖**
**Version:** 1.0.0
**Last Updated:** 2025-11-07
