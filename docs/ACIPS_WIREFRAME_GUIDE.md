# 🧱 A.C.I.P.S. Wireframe & Design Guide

---

## 🎯 Purpose

This guide defines the **visual structure and component layout** for the A.C.I.P.S. interface.

It provides ASCII-based wireframes, Tailwind design guidance, and detailed descriptions of every interactive element.

Use this as your **reference blueprint** for building `/public/dashboard.html`, `/public/scripts/dashboard.js`, and `/public/styles/tailwind.css`.

---

## 🧩 UI Philosophy

| Principle | Description |
|------------|-------------|
| **Simplicity** | Clean, minimal layout; focus on data clarity. |
| **Emotional Flow** | Interface mirrors user confidence and momentum. |
| **Speed** | One-click transitions; preloaded tabs. |
| **Validation Visibility** | Vega QA status always visible on screen. |
| **Accessibility** | High contrast, readable fonts, and keyboard navigable. |

---

## 💻 Top-Level Dashboard Layout

### ASCII Layout

```
┌───────────────────────────────────────────────────────────┐
│ 🧠 A.C.I.P.S. — Agentic Competitive Intelligence System │
├───────────────────────────────────────────────────────────┤
│ 🔍 Search / Set Standard Company    []     [Analyze]     │
│ 🔁 Compare Another Company           []     [Compare]     │
├───────────────────────────────────────────────────────────┤
│ [Overview] [Comparison] [Personas] [Messaging] [QA Report]│
├───────────────────────────────────────────────────────────┤
│                                                           │
│  ┌─────────────────────────────────────────────────────┐ │
│  │         MAIN CONTENT AREA                           │ │
│  │         Dynamic Section Updates per Tab             │ │
│  └─────────────────────────────────────────────────────┘ │
│                                                           │
│  Footer: Vega QA ✅ PASS  |  Data Refreshed: 5 min ago   │
└───────────────────────────────────────────────────────────┘
```

---

## 🏠 Home / Overview Tab

### Purpose
The starting point where users set or update their baseline company.

### Layout

```
┌──────────────────────────────┐
│  Standard Company: Datumate  │
├──────────────────────────────┤
│ Industry: Civil Engineering  │
│ Size: 200-500 Employees      │
│ Founded: 2013                │
│ Recent Triggers: Series B,   │
│   New Product Launch         │
│ ICP Alignment Score: 92%     │
└──────────────────────────────┘
```

### Components

| Component | Description |
|------------|-------------|
| `#standardCompanyCard` | Shows current baseline company data |
| `#refreshButton` | Re-scrapes and refreshes baseline data |
| `#vegaIndicator` | Live status pill showing QA health |

---

## 📊 Comparison Tab

### Purpose
Show real-time comparison between standard company and a searched competitor.

### Layout

```
┌────────────────────────────────────────────┐
│  Datumate (Baseline)  |  Trimble (Target)  │
├────────────────────────────────────────────┤
│ Industry: Civil Eng. SW | Construction Tech│
│ ICP Score: 92%          | 88%              │
│ Shared Personas: 5/7                       │
│ Common Pain Points:                        │
│  - Slow reporting       | ✅ Shared        │
│  - Integration issues   | ✅ Shared        │
└────────────────────────────────────────────┘
```

### Components

| ID | Function |
|----|-----------|
| `#comparisonPanel` | Dynamic two-column layout |
| `#refreshComparisonBtn` | Reloads data for both companies |
| `#compareChart` | Optional: bar graph or radial gauge visualization |

---

## 👥 Personas Tab

### Purpose
Display seven buyer persona cards generated from LinkedIn + web sources.

### Layout

```
┌────────────────────────────────────────────┐
│ 👤 Alex Brown                              │
│ Director of Operations                     │
│ Datumate | San Francisco, CA               │
│ Pain Points: Data silos, field delays      │
│ Recent Activity: "Wrapped a BIM project"   │
│ [View Emails]                              │
└────────────────────────────────────────────┘
(repeated 7 times)
```

### Components

| Component | Description |
|------------|-------------|
| `.personaCard` | Individual persona container |
| `#personasGrid` | Responsive grid layout (3 columns desktop, 1 mobile) |
| `#viewEmailsBtn` | Opens Messaging Tab filtered for that persona |

### Tailwind Hints

```html
<div class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
  <div class="bg-white rounded-2xl shadow p-4 hover:shadow-lg transition">
    <h3 class="text-lg font-bold">Alex Brown</h3>
    <p class="text-sm text-gray-500">Director of Operations</p>
  </div>
</div>
```

---

## 💌 Messaging Tab

### Purpose
Show generated outreach emails for each persona, including real subject lines and first sentences.

### Layout

```
┌────────────────────────────────────────────┐
│ 📫 Variant A — Trigger-Based               │
│ Subject: Loved your BIM integration post!  │
│ Hi Alex,                                   │
│ Saw your update about wrapping that        │
│ rollout...                                 │
│ [ Copy Full Email ]                        │
├────────────────────────────────────────────┤
│ 📫 Variant B — Pain-Point Focused          │
│ Subject: Solving data silos for scaling    │
│ teams                                      │
│ [ Copy Full Email ]                        │
├────────────────────────────────────────────┤
│ 📫 Variant C — Value Proposition           │
│ Subject: How Datumate saves 30% time...    │
│ [ Copy Full Email ]                        │
└────────────────────────────────────────────┘
```

### Components

| Component | Description |
|-----------|-------------|
| `.emailCard` | One per variant |
| `#copyEmailBtn` | Copies email text to clipboard |
| `#generateEmailsBtn` | Triggers Claude to regenerate emails |
| `#personaSelectDropdown` | Filters emails by persona |

---

## 🧪 QA Report Tab

### Purpose
Displays Vega QA results in human-readable and downloadable format.

### Layout

```
┌────────────────────────────────────────────┐
│ 🧪 Vega Validation Summary                 │
├────────────────────────────────────────────┤
│ ✅ LinkedIn OK                             │
│ ✅ Company Page OK                         │
│ ✅ News OK                                 │
│ ✅ Reddit OK                               │
│ ✅ Personas OK (7)                         │
│ ✅ Emails OK (21)                          │
│ ✅ Storage OK                              │
│ ✅ UI OK                                   │
│ ──────────────────────────────────────────│
│ ✅ Overall PASS 100%                       │
│ 📅 Run Time: 11/07/2025 — 10:45 AM        │
│ [ Download Log ]                           │
└────────────────────────────────────────────┘
```

### Components

| ID | Function |
|----|----------|
| `#qaResultsContainer` | Lists all validation results |
| `#downloadLogBtn` | Exports QA JSON log |
| `#rerunQA` | Re-runs Vega QA live |

---

## 🧭 Navigation Controls

| Control | Location | Function |
|---------|----------|----------|
| 🔙 Back | Top left | Returns to previous tab |
| 🔁 Refresh | Top right | Re-scrape and refresh data |
| 💾 Save Data | Footer | Saves to `/data/company.json` |
| 🧪 QA Summary | Persistent button | Opens Vega report modal |

---

## 🪄 Vega QA Status Indicator

Always visible in top nav bar. Colors indicate global system health:

| Status | Color | Meaning |
|--------|-------|---------|
| ✅ PASS | Green | All agents valid |
| ⚠️ Partial | Yellow | One or more retries |
| ❌ Fail | Red | Halted at a broken stage |

**Example Tailwind component:**

```html
<span id="vegaIndicator" class="rounded-full bg-green-500 px-3 py-1 text-white text-xs font-bold">
  QA PASS
</span>
```

---

## 🎨 Style Guide

| Element | Tailwind Utility | Description |
|---------|-----------------|-------------|
| Background | `bg-gray-50` | Soft neutral tone |
| Cards | `bg-white shadow-lg rounded-2xl p-4` | Consistent structure |
| Headings | `text-xl font-bold text-gray-800` | Hierarchical clarity |
| Buttons | `bg-indigo-600 text-white rounded-xl hover:bg-indigo-700` | Call-to-action clarity |
| Modal | `fixed inset-0 bg-black/40 flex justify-center items-center` | For Vega QA popups |

---

## 🧠 Interactive States

| Action | Effect |
|--------|--------|
| Hover on persona card | Elevates + shadow hover effect |
| Click "View Emails" | Auto-switches to Messaging Tab |
| Copy email | Temporary toast "Copied!" |
| Refresh data | Spinner + fade animation |
| QA Modal open | Locks background scroll |

---

## 🧩 Component Hierarchy

```
AppRoot
 ├── Header
 │    ├── Logo
 │    ├── QA Status Indicator
 │    └── Refresh Button
 ├── SearchBar
 │    ├── Standard Input
 │    └── Compare Input
 ├── TabContainer
 │    ├── OverviewTab
 │    ├── ComparisonTab
 │    ├── PersonasTab
 │    ├── MessagingTab
 │    └── QATab
 ├── Footer
 │    ├── Save Button
 │    ├── Last Refresh Timestamp
 │    └── Vega Summary Button
```

---

## 🧩 Mobile View Adjustments

| Screen Size | Behavior |
|-------------|----------|
| <640px | Tabs collapse into dropdown |
| <768px | Persona grid → 1 column |
| <1024px | Email cards → stacked layout |
| >1024px | Full dashboard visible |

---

## ✅ UI Build Checklist

- [ ] Global navigation bar + Vega status
- [ ] Search input + analyze buttons
- [ ] Overview tab with company summary
- [ ] Comparison table with ICP overlap
- [ ] Persona grid (7 cards)
- [ ] Messaging tab with 3 email variants each
- [ ] QA report modal
- [ ] Responsive Tailwind layout
- [ ] Persistent save + refresh buttons
- [ ] Light mode baseline

---

**Last Updated:** 2025-11-07
**Version:** 1.0.0
