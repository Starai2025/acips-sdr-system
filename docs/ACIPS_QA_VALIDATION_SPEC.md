# 🧪 A.C.I.P.S. QA Validation Specification — Vega System

---

## 🎯 Purpose

The **Vega QA Validator** ensures **every agent** (Playwright, Claude, Storage, and UI) operates accurately before output is displayed or stored.

It functions as a **self-auditing system**, continuously verifying data integrity, completeness, and reliability in real time.

Vega is the **heartbeat** of A.C.I.P.S. — if any stage fails, it halts the pipeline, logs the reason, and instructs the developer where to fix the issue.

---

## 🧩 Core Objectives

| Goal | Description |
|------|-------------|
| **1. Continuous Validation** | Every stage (scraping → persona → email → storage → UI) validated in sequence. |
| **2. Self-Debugging** | Automatically retries failing modules and logs specific agent errors. |
| **3. Transparency** | Provides readable PASS/FAIL reports both in console and UI. |
| **4. Modular Independence** | Can run in isolation to debug only one subsystem. |
| **5. Frontend Visibility** | Displays live system health in the dashboard. |

---

## ⚙️ Vega Architecture

### Location
`/src/agents/vega.js`

### Core Functions
```js
async function validate(step, data)
async function runFullCheck(finalData)
function writeLog(step, result)
function getStatusColor(status)
```

### Dependencies
- `fs-extra` for log storage
- `console.table()` for developer display
- Shared `timestamp()` function for consistency

---

## 🧩 Validation Flow Overview

```mermaid
flowchart TD
A[Pipeline Step Start] --> B[Run Vega.validate step data]
B -->|Pass| C[Proceed to Next Step]
B -->|Fail| D[Retry 1x]
D -->|Pass| C
D -->|Fail| E[Log Error → Halt Pipeline → Display Alert]
E --> F[UI Red Indicator ❌ Fail]
```

---

## 🔍 Validation Steps

| Step | Trigger | Expected Data | Criteria | Vega Output |
|------|---------|---------------|----------|-------------|
| Init | On pipeline start | Company name | String present | "Init PASS ✅" |
| LinkedIn | linkedinAgent complete | ≥1 profile | Object array valid | "LinkedIn PASS ✅" |
| CompanyPage | companySiteAgent complete | ≥1 name/title | Object array valid | "Company Page PASS ✅" |
| News | newsAgent complete | ≥1 headline | Array valid | "News PASS ✅" |
| Reddit | redditAgent complete | ≥1 topic | Array valid | "Reddit PASS ✅" |
| Personas | Claude personaBuilder complete | Exactly 7 personas | Object count check | "Personas PASS ✅" |
| Emails | emailGenerator complete | ≥3 per persona | Word length <150 | "Emails PASS ✅" |
| Storage | Data written | JSON saved | fs.existsSync == true | "Storage PASS ✅" |
| UI | UI load complete | Rendered elements | DOM element check | "UI PASS ✅" |

---

## 🧱 Sample Validation Snippet

```javascript
export async function validate(step, data) {
  const start = Date.now();
  try {
    let result = "FAIL ❌";

    switch (step) {
      case "LinkedIn":
        result = Array.isArray(data) && data.length > 0 ? "PASS ✅" : "FAIL ❌";
        break;
      case "Personas":
        result = data.length === 7 ? "PASS ✅" : "FAIL ❌";
        break;
      case "Emails":
        result = data.every(p => p.emails?.length >= 3) ? "PASS ✅" : "FAIL ❌";
        break;
      default:
        result = "PASS ✅";
    }

    console.log(`[${step}] ${result} (${Date.now() - start}ms)`);
    await writeLog(step, result);

    if (result.includes("FAIL")) throw new Error(`${step} failed`);
    return true;

  } catch (err) {
    console.error(`Vega Error at ${step}:`, err.message);
    await writeLog(step, `FAIL ❌ - ${err.message}`);
    return false;
  }
}
```

---

## 🧩 Error Code Standards

| Code | Type | Description | Recommended Action |
|------|------|-------------|-------------------|
| VEGA_01 | Init | Missing baseline company | Confirm input or re-analyze |
| VEGA_02 | LinkedIn | No profiles found | Check Playwright selectors |
| VEGA_03 | CompanyPage | Site missing or invalid HTML | Retry or update selector |
| VEGA_04 | News | Google blocked result | Wait and retry |
| VEGA_05 | Reddit | No threads found | Expand keyword scope |
| VEGA_06 | Personas | <7 personas | Re-run Claude prompt |
| VEGA_07 | Emails | Missing subject/body | Re-run generation |
| VEGA_08 | Storage | Save failed | Check file permissions |
| VEGA_09 | UI | Render failure | Inspect DOM or path issue |

---

## 🔁 Retry Logic

Each validation failure triggers a single automatic retry before halting.

```javascript
if (!await validate(step, data)) {
  console.warn(`Retrying ${step}...`);
  await new Promise(res => setTimeout(res, 1500));
  if (!await validate(step, data)) throw new Error(`Retry failed for ${step}`);
}
```

✅ Ensures resilience without creating infinite loops.

---

## 🧩 Log Format

Stored at `/src/logs/[timestamp]_qa.json`

**Example:**

```json
{
  "timestamp": "2025-11-07T15:22:40Z",
  "steps": {
    "Init": "PASS ✅",
    "LinkedIn": "PASS ✅",
    "CompanyPage": "PASS ✅",
    "News": "PASS ✅",
    "Reddit": "PASS ✅",
    "Personas": "PASS ✅",
    "Emails": "PASS ✅",
    "Storage": "PASS ✅",
    "UI": "PASS ✅"
  },
  "overall": "PASS ✅ 100%",
  "runtime_ms": 3421
}
```

---

## 🧠 Frontend Integration

### Vega QA Indicator

**File:** `/public/scripts/dashboard.js`

```javascript
function updateVegaStatus(status) {
  const indicator = document.getElementById("vegaIndicator");
  const color = status.includes("PASS") ? "bg-green-500" :
                status.includes("Partial") ? "bg-yellow-500" :
                "bg-red-500";
  indicator.className = `rounded-full px-3 py-1 text-white text-xs font-bold ${color}`;
  indicator.textContent = `QA ${status}`;
}
```

### Live Update Flow

```
Backend → writeLog() → readLogs() → dashboard.js → updateVegaStatus()
```

---

## 🧩 UI Validation Modal

### Trigger
QA Summary button opens Vega report overlay.

### Layout

```
┌─────────────────────────────┐
│ 🧪 Vega QA Report            │
│─────────────────────────────│
│ ✅ LinkedIn OK               │
│ ✅ Personas OK (7)           │
│ ✅ Emails OK (21)            │
│ ✅ Overall PASS 100%         │
│─────────────────────────────│
│ [Download Log] [Close]      │
└─────────────────────────────┘
```

### Tailwind Example

```html
<div id="qaModal" class="fixed inset-0 bg-black/40 hidden justify-center items-center">
  <div class="bg-white p-6 rounded-2xl shadow-xl w-80">
    <h2 class="text-lg font-bold mb-4">🧪 Vega QA Report</h2>
    <pre id="qaResults" class="text-sm text-gray-700"></pre>
    <div class="mt-4 flex justify-end gap-2">
      <button id="downloadLogBtn" class="bg-indigo-600 text-white rounded-lg px-3 py-1">Download Log</button>
      <button id="closeModalBtn" class="bg-gray-300 rounded-lg px-3 py-1">Close</button>
    </div>
  </div>
</div>
```

---

## 🧰 Developer Commands

| Command | Action |
|---------|--------|
| `node src/utils/testRun.js` | Runs full QA on sample company |
| `cat src/logs/latest.json` | View QA report |
| `grep FAIL src/logs/*` | Search recent errors |
| `tail -f src/logs/latest.json` | Live monitoring |

---

## 🧩 Best Practices

✅ Run Vega after every agent addition.
✅ Always commit `/logs/` folder (for debugging transparency).
✅ Add a QA timestamp footer in UI.
✅ Display the Vega indicator persistently in navigation bar.
✅ Store no sensitive or private data in logs.
✅ Use emojis for visual clarity in CLI logs.

---

## ✅ Success Criteria

| Stage | PASS Condition |
|-------|----------------|
| Data Scraping | All 4 sources return valid data |
| Persona Building | 7 distinct personas generated |
| Email Generation | 3 variants per persona created |
| Storage | JSON + Log files saved |
| Validation | All Vega checks return PASS ✅ |
| UI | Indicator = Green, Modal displays results |
| Retry | No stage exceeds 1 retry before pass |

---

**Last Updated:** 2025-11-07
**Version:** 1.0.0
