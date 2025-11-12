# 🧭 A.C.I.P.S. Local Operation Guide — Runbook

---

## 🚀 System Purpose

A.C.I.P.S. (Agentic Competitive Intelligence & Persona System) runs entirely **on your local machine** using:
- **Claude Code** for reasoning, persona building, and email generation.
- **Playwright** for data scraping from LinkedIn, Reddit, Google News, and company websites.
- **Local JSON storage** for all data (no external databases).
- **Vega QA** for automatic system validation.
- **Static dashboard** for visual output (HTML + JS + Tailwind).

No API keys, no accounts, no tokens, no external network calls required.

---

## 🧩 System Overview

### Architecture Summary

```
/acips/
├── /public/              # Frontend dashboard files
│   ├── dashboard.html
│   ├── scripts/
│   └── styles/
│
├── /src/
│   ├── agents/           # Claude + Playwright + Vega agents
│   │   ├── playwrightAgent.js
│   │   ├── personaAgent.js
│   │   ├── emailAgent.js
│   │   └── vega.js
│   ├── utils/            # Helper scripts, validators, etc.
│   └── logs/             # QA + run history
│
├── /data/
│   ├── company.json      # Current session data
│   ├── compare.json      # Comparison data
│   └── history.json      # Archived runs
└── /docs/
```

---

## ⚙️ Environment Setup

### 1️⃣ Install Dependencies
```bash
npm install playwright fs-extra concurrently
```

Playwright will install Chromium automatically for scraping:
```bash
npx playwright install chromium
```

### 2️⃣ Verify Folder Structure
Run this in Cursor terminal:
```bash
mkdir -p src/agents src/logs data public
```

### 3️⃣ Launch Dev Environment
```bash
npm run dev
```

This will:
- Start a lightweight Node.js server on `localhost:4000`
- Open your dashboard automatically in browser

If not:
```bash
npx live-server public
```

---

## 🧠 How A.C.I.P.S. Works

### Core Flow

```
1️⃣ Input your standard company →
2️⃣ Playwright scrapes LinkedIn, Reddit, News, website
3️⃣ Claude (inside Cursor) generates 7 buyer personas
4️⃣ Claude generates 3 personalized email variants per persona
5️⃣ Vega QA validates each stage
6️⃣ Dashboard displays results instantly
```

Each step outputs logs into `/src/logs/[timestamp]_run.log`.

---

## 🧪 Manual QA Run

Run Vega validation manually at any time:
```bash
node src/agents/vega.js --full
```

Expected output:
```
✅ LinkedIn OK
✅ Reddit OK
✅ Personas OK (7)
✅ Emails OK (21)
✅ Storage OK
✅ Overall PASS 100%
```

You can also run Vega in loop mode (auto QA every 10 mins):
```bash
node src/agents/vega.js --watch
```

---

## 🧰 Key Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start app locally |
| `npx playwright test` | Validate scraper health |
| `node src/agents/playwrightAgent.js` | Run web scrape manually |
| `node src/agents/personaAgent.js` | Generate personas |
| `node src/agents/emailAgent.js` | Generate emails |
| `node src/agents/vega.js` | Run QA validation |
| `node src/utils/testRun.js` | End-to-end system test |

---

## 🔍 Monitoring System Health

| Check | How to Verify | Location |
|-------|---------------|----------|
| LinkedIn / Reddit scrape | `data/company.json` | `/data/` |
| Personas (7) | console.log() or dashboard | `/public/dashboard.html` |
| Emails (21) | Under each persona card | `/public/dashboard.html` |
| QA logs | `src/logs/` | `/src/logs/` |

Use the in-app **QA Summary Modal** for real-time results.

---

## ⚠️ Common Issues + Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| No LinkedIn data | Playwright blocked or selector outdated | Update Playwright query |
| Fewer than 7 personas | Claude skipped incomplete profiles | Re-run `personaAgent.js` |
| Emails not generating | Persona object incomplete | Rerun `emailAgent.js` |
| Dashboard not refreshing | Missing file watcher | Reload browser or re-run `npm run dev` |
| Vega QA FAIL | Partial agent response | Check `/src/logs/` for error code |

---

## 🧩 Local File Storage

| File | Description | Updates |
|------|-------------|---------|
| `/data/company.json` | Current company scan | Each run |
| `/data/compare.json` | Comparison company | On "Compare" click |
| `/data/history.json` | Full run log | End of each session |
| `/src/logs/*.json` | QA + runtime logs | Every 5–10 min |

Back up manually:
```bash
cp data/*.json backups/
```

---

## 🧱 Auto Refresh File Watcher

Add this to your `scripts` section in `package.json`:

```json
"scripts": {
  "watch": "nodemon --watch data --exec 'npx live-server public'"
}
```

This ensures dashboard updates every time new persona or email data is written.

---

## 🧩 Vega QA Debugging Reference

| Step | Test Command | Pass Criteria |
|------|--------------|---------------|
| Init | `node src/agents/vega.js Init` | Company loaded |
| LinkedIn | `node src/agents/vega.js LinkedIn` | > 3 profiles |
| Reddit | `node src/agents/vega.js Reddit` | > 1 valid thread |
| Personas | `node src/agents/vega.js Personas` | 7 unique |
| Emails | `node src/agents/vega.js Emails` | ≥ 3 per persona |
| UI | `node src/agents/vega.js UI` | Dashboard visible |

---

## 🧠 System Logic Debug Mode

To test each agent in isolation:
```bash
node src/utils/debugAgent.js --agent=playwright
```

Or use Cursor's Claude command:
```bash
!debug:claude src/agents/emailAgent.js
```

Claude will test logic, suggest fixes, and correct syntax inside Cursor.

---

## 📊 Local Dashboard Structure

```
Dashboard Tabs:
  - Overview
  - Company Compare
  - Personas (7 cards)
  - Messaging (emails)
  - QA Summary
  - Logs
```

Floating controls:
- 🔁 Refresh
- 🧪 Run QA
- 💾 Save Data
- 📁 Open Logs

Back + Home buttons always visible in header.

---

## 🧱 Performance Tips (Local)

✅ Run in Chrome headless to save CPU:
```bash
npx playwright test --browser=chromium --headless
```

✅ Limit concurrency to 2 scrapes at a time.

✅ Clear logs weekly:
```bash
find src/logs -mtime +7 -delete
```

✅ Run `npm audit fix` once per month to update dependencies.

---

## 🔐 Local Security

- Playwright only loads public pages.
- Reddit + LinkedIn scrapes avoid personal identifiers.
- All files remain on your local disk — nothing leaves your machine.
- Recommended backup folder: `/acips/backups/`.

---

## 🧭 Restart & Recovery

### To restart clean:
```bash
npm run rebuild
```

Equivalent to:
```bash
rm -rf src/logs/* data/*.json && node src/utils/testRun.js
```

### To recover from failed QA:
1. Run `vega.js --full`
2. Identify failed step
3. Re-run the specific agent manually
4. Recheck logs and reload dashboard

---

## ✅ Success State Summary

| Check | Status |
|-------|--------|
| Standard Company set | ✅ |
| 7 Personas generated | ✅ |
| 21 Emails generated | ✅ |
| QA PASS | ✅ |
| Dashboard refreshed | ✅ |
| All logs saved | ✅ |

---

## 🧠 Next Step

When your local system runs stable and passes Vega QA ✅:
→ Proceed to [ACIPS_DEPLOY_GUIDE_LOCAL.md](ACIPS_DEPLOY_GUIDE_LOCAL.md)

That guide will finalize your setup, including startup shortcuts, file syncing, and lightweight monitoring automation.

---

**Last Updated:** 2025-11-07
**Version:** 1.0.0
