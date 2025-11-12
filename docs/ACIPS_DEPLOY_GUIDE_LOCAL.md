# 🚀 A.C.I.P.S. Local Deployment & Automation Guide

---

## 🧭 Purpose

This guide explains how to:
- Launch A.C.I.P.S. on localhost
- Automate monitoring and validation
- Manage data and logs efficiently
- Recover from crashes or rebuild the system
- Run hands-free automation cycles

No tokens, APIs, or cloud setup required — just your local environment and Claude in Cursor.

---

## 🧩 System Prerequisites

| Tool | Version | Purpose |
|------|----------|----------|
| Node.js | 18+ | Core runtime |
| Playwright | Latest | Web scraping |
| Claude Code (Cursor) | Built-in | AI agent & validation |
| Git (optional) | Latest | Version control |
| npm | 9+ | Package manager |

---

## ⚙️ Initial Setup

### 1️⃣ Install Dependencies
```bash
npm install
npx playwright install chromium
```

This installs all required local packages (Playwright, fs-extra, etc.) and browser dependencies.

### 2️⃣ Verify Folder Structure

Your `/acips` directory should include:

```bash
/acips/
 ├── /src/
 │    ├── /agents/        # All automation and Claude logic
 │    ├── /logs/          # QA + runtime reports
 │    └── /utils/         # Helper scripts, test runners
 ├── /data/               # Local data storage
 ├── /public/             # Frontend dashboard
 └── /docs/               # Documentation
```

### 3️⃣ Quick Sanity Check

Run:
```bash
node src/utils/testRun.js
```

You should see:
```
✅ All agents active
✅ Vega PASS 100%
✅ Dashboard ready on localhost:4000
```

---

## 🧠 Local Launch Procedure

### Start the System
```bash
npm run dev
```

This launches:
- Local dashboard at `http://localhost:4000`
- File watcher for `/data/` and `/logs/`
- Claude/Playwright background pipeline

If the dashboard doesn't open automatically:
```bash
npx live-server public
```

---

## 🧩 Automation Cycle Overview

| Phase | Action | Agent | Output |
|-------|--------|-------|--------|
| 1️⃣ | User enters standard company | Playwright | `data/company.json` |
| 2️⃣ | Playwright scrapes LinkedIn, Reddit, News | Playwright | `data/raw_scrape.json` |
| 3️⃣ | Claude parses and builds personas | Claude (Cursor) | `data/personas.json` |
| 4️⃣ | Claude generates 3 custom emails per persona | Claude (Cursor) | `data/emails.json` |
| 5️⃣ | Vega validates entire cycle | Vega | `logs/[timestamp]_qa.json` |
| 6️⃣ | Dashboard displays results | UIAgent | Visual report |

---

## 🧱 How to Compare Companies

1. In the dashboard, enter a second company name.
2. Click **Compare Companies**.
3. Playwright will scrape and Claude will generate comparison data automatically.

View differences on the **Comparison Tab**:

```
Datumate vs Trimble
ICP Overlap: 86%
Shared Pain Points: 5/7
Differentiators: 3 Key Areas
```

All results saved to `/data/compare.json`.

---

## 🧪 Automated QA Validation

### Manual Run
```bash
node src/agents/vega.js --full
```

### Auto Mode (Recommended)
```bash
node src/agents/vega.js --watch
```

Vega will check:
- All 4 scrape sources
- Persona completeness (7)
- Email generation (21 total)
- UI visibility
- Storage integrity

**Status Indicators:**
- ✅ If successful, dashboard turns green
- ⚠️ If partial, yellow (retrying)
- ❌ If failed, red (review logs)

---

## 🔁 Data Refresh Loop

To automatically refresh data every hour:
```bash
npx nodemon --watch data --exec "node src/utils/testRun.js"
```

Or shorter version:
```bash
npm run watch
```

---

## 💾 Data & Log Management

| File | Description | Created By | Frequency |
|------|-------------|------------|-----------|
| `data/company.json` | Your baseline company | Playwright | Every run |
| `data/compare.json` | Competitor analysis | Playwright | On Compare |
| `data/personas.json` | 7 personas | Claude | Every run |
| `data/emails.json` | Email drafts | Claude | Every run |
| `logs/[timestamp]_qa.json` | QA summary | Vega | Every run |
| `logs/[timestamp]_run.log` | Raw events | Vega | Real-time |

**Backup weekly:**
```bash
cp -r data backups/
```

---

## 🧩 Restart & Rebuild

### Full Reset
```bash
npm run rebuild
```

Equivalent to:
```bash
rm -rf data/*.json src/logs/* && node src/utils/testRun.js
```

This clears all old runs and initializes a clean session.

### Partial Restart (just one agent)
```bash
node src/agents/playwrightAgent.js
node src/agents/personaAgent.js
node src/agents/emailAgent.js
```

---

## 🧠 Debugging Inside Cursor

If any step breaks:
```bash
!debug:claude src/agents/playwrightAgent.js
```

Claude will:
- Review the file
- Identify broken logic
- Suggest or apply fixes in real time

You can repeat for `vega.js`, `personaAgent.js`, etc.

---

## ⚠️ Common Issues + Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| Empty Persona Set | Claude prompt timeout | Re-run `personaAgent.js` |
| Missing Reddit Data | No matching posts | Try different keyword set |
| QA Partial | One scrape incomplete | Check `/src/logs/` for "FAIL" |
| UI Not Updating | Browser cached | Reload (Ctrl + Shift + R) |
| "Browser closed" Error | Chromium timeout | Re-run Playwright |

---

## 🧰 Useful Local Commands

| Command | Action |
|---------|--------|
| `npm run dev` | Start local app |
| `npm run watch` | Auto-refresh when data changes |
| `node src/utils/testRun.js` | Full end-to-end test |
| `node src/agents/vega.js --full` | Full QA validation |
| `node src/agents/vega.js --watch` | Continuous monitoring |
| `find src/logs -mtime +7 -delete` | Clean old logs |

---

## 📊 Dashboard Tabs Overview

```
Dashboard (localhost:4000)
│
├── Overview
├── Comparison
├── Personas
├── Messaging
├── QA Summary
├── Logs
└── Settings
```

Each tab auto-updates when `/data/` changes.

---

## ⚙️ Automation Enhancements (Optional)

| Feature | Description | Setup |
|---------|-------------|-------|
| Auto-save | Automatically saves results after QA PASS | Toggle in `/public/scripts/dashboard.js` |
| Time-stamped sessions | Creates folder `/data/sessions/[timestamp]` | Add in `testRun.js` |
| Nightly refresh | Re-runs all agents at midnight | Cron: `0 0 * * * npm run rebuild` |

---

## 🧩 Local System Shortcuts

| Shortcut | Action |
|----------|--------|
| ⌘ + R | Refresh dashboard |
| ⌘ + S | Save log manually |
| ⌘ + Q | Run Vega QA |
| ⌘ + P | Open Personas tab |
| ⌘ + C | Compare Companies |
| ⌘ + M | Messaging view |

---

## 🧱 Performance Optimization

✅ Limit Playwright concurrency:
```javascript
process.env.PLAYWRIGHT_MAX_CONCURRENCY = 2
```

✅ Disable animations for faster rendering:
```javascript
// tailwind.config.js → add "motion-safe:reduce"
```

✅ Compress logs after 7 days:
```bash
gzip src/logs/*.json
```

---

## 🔐 Security Notes

- All operations are local only.
- No data leaves your computer.
- Scraping only public web info.
- No login credentials stored.
- Always back up `/data/` before updates.

---

## ✅ Successful Local Deployment Checklist

| Check | Status |
|-------|--------|
| Node + Playwright installed | ✅ |
| Folder structure verified | ✅ |
| Dashboard loads on localhost | ✅ |
| 7 Personas generated | ✅ |
| 21 Emails generated | ✅ |
| Vega QA PASS ✅ 100% | ✅ |
| Logs saved successfully | ✅ |

---

## 🧠 Final Notes

You are now running a fully offline, agentic intelligence app powered by:
- **Claude reasoning**
- **Playwright data extraction**
- **Vega self-validation**
- **Local HTML dashboard**

Every insight, persona, and email is produced and verified 100% locally.

---

**Congratulations! Your A.C.I.P.S. system is ready to use! 🎉**

**Last Updated:** 2025-11-07
**Version:** 1.0.0
