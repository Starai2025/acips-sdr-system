# 🧭 A.C.I.P.S. User Journey Map

---

## 🎯 Purpose

This document visualizes the **entire user experience** of the A.C.I.P.S. platform — from initial setup to generating hyper-personalized buyer emails.

It's used by both **designers (UI/UX)** and **engineers (logic validation)** to align behavior, automation, and emotional resonance at every stage.

---

## 🌍 User Persona

**Primary User:**
- SDR, BDR, or recruiter
- Needs to analyze competitors or potential clients
- Wants instant personalization for outreach
- Has minimal technical setup time

**Emotional Goal:**
> "I want to type in a company name and instantly understand who the key decision-makers are and how to talk to them — without doing manual research."

---

## 🧩 Experience Stages

| Phase | Action | System Behavior | Emotional Response |
|--------|---------|-----------------|-------------------|
| **1️⃣ Discovery** | Opens A.C.I.P.S. | Tutorial overlay explains "Set your standard company." | Curious & empowered |
| **2️⃣ Set Baseline** | Enters their own company name | Playwright scans LinkedIn, Google News, Reddit | Confidence in automation |
| **3️⃣ Data Validation** | Vega QA runs validation on scrape | QA modal pops up — all green check marks | Trust in reliability |
| **4️⃣ Compare Competitor** | Searches another company | System scrapes and compares against baseline | Excitement & curiosity |
| **5️⃣ Persona Generation** | Views 7 buyer personas | Cards animate in with names, titles, and pain points | Discovery & insight |
| **6️⃣ Email Generation** | Clicks "Generate Emails" | Claude generates 3 emails per persona in real time | Power & control |
| **7️⃣ QA Summary** | Vega QA modal confirms data accuracy | Pass/fail list shown | Relief & confidence |
| **8️⃣ Save or Refresh** | User refreshes or compares again | System saves both runs with timestamps | Satisfaction & mastery |

---

## 💡 Stage-by-Stage Breakdown

### 🌱 1️⃣ Discovery / Onboarding

**Entry Point:** `dashboard.html`

**Purpose:** Introduce the system and its unique value.

**Interface:**
- Center modal: "Welcome to A.C.I.P.S."
- Input field for baseline company name
- Animated "Analyze Company" button

**Logic:**
```js
await Vega.validate("Init", { company });
```

**Emotion:** Curiosity → Empowerment

---

### 🏢 2️⃣ Setting the Standard Company

**Action:** User types in a company name (e.g., "Datumate") and clicks Analyze.

**Behind the Scenes:**
- Playwright scrapes LinkedIn, News, Reddit
- Claude extracts 7 buyer personas
- Vega validates all agents

**UI Feedback:**
"✅ Datumate successfully set as your Standard Company."

---

### 🔍 3️⃣ Comparing Another Company

**Action:** User enters a competitor's name (e.g., "Trimble") → Compare Companies.

**System Flow:**
- Executes Playwright scrapes concurrently
- Claude compares personas, ICP overlap, pain points, and messaging tone
- Dashboard updates side-by-side metrics

**Output Example:**
```
Datumate vs Trimble
ICP Match: 88%
Pain Point Similarity: 72%
Buyer Overlap: 5 of 7 personas
```

**Emotion:** Excitement — seeing instant strategic insight.

---

### 👥 4️⃣ Persona Visualization

**Action:** User clicks "View Personas."

**UI:** Grid of 7 persona cards (real names, titles, activity, pain points).

**Example:**
```
👤 Alex Brown | Director of Operations
🗣️ "Just wrapped a 3-month BIM integration project."
🔥 Pain Points: data silos, poor collaboration tools
```

**Behind the Scenes:**
- Claude uses scraped data + AI inference to fill persona objects
- Each card validated by Vega before rendering

**Emotion:** Surprise → Confidence

---

### 💌 5️⃣ Personalized Email Generation

**Action:** User clicks "Generate Emails."

**System:**
- Claude produces 3 outreach variants per persona:
  - Variant A: Trigger-based
  - Variant B: Pain-point-based
  - Variant C: Value-prop-based
- Each includes subject, first sentence, and body (<150 words)
- Vega verifies completeness

**UI Display Example:**
```
Subject: Loved your BIM integration post!

Hi Alex,
Saw your update about the rollout—impressive insights on automation.
We help engineering teams like yours cut 30% off project timelines.
Worth a quick 10-min chat this week?
```

**Emotion:** Satisfaction — "I could send this right now."

---

### 🧪 6️⃣ Vega QA Modal

**Action:** User clicks "QA Summary."

**System Output:**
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

**UI:** Green modal overlay with timestamp and "Save Log" button.

**Emotion:** Relief & confidence.

---

### 🔁 7️⃣ Refresh / Continuous Research

**Action:** User clicks "Refresh Data."

**Behavior:**
- System re-scrapes sources
- New timestamp assigned
- Vega logs differences between last and current run

**UI:** "Data refreshed successfully (5 min ago)."

**Emotion:** Satisfaction → Mastery

---

## 🧠 Mermaid Journey Diagram

```mermaid
journey
    title A.C.I.P.S. User Journey
    section Discovery
      User opens app: 5: Curious
      Reads intro modal: 4: Informed
    section Baseline
      Sets standard company: 5: Confident
      Vega validates data: 4: Assured
    section Comparison
      Compares target company: 5: Excited
      Sees ICP overlap results: 5: Interested
    section Personas
      Views 7 personas: 5: Impressed
    section Emails
      Generates personalized emails: 5: Satisfied
    section QA
      Reviews Vega QA report: 4: Trusting
    section Refresh
      Runs new analysis: 5: Empowered
```

---

## 🧱 UI Navigation Map

```
[Home Page]
  ├── Input: Set Standard Company
  └── Button: "Analyze Company"
       ↓
[Dashboard]
  ├── Tabs:
  │   ├── Overview
  │   ├── Comparison
  │   ├── Personas
  │   ├── Messaging
  │   └── QA Report
  ├── Floating Buttons:
  │   ├── 🔁 Refresh
  │   ├── 💾 Save
  │   └── 🧪 QA Summary
  └── Footer: "Data refreshed X min ago"
```

---

## 💬 Emotional Flow Summary

| Stage | User Emotion | System Reinforcement |
|-------|-------------|---------------------|
| Discovery | Curiosity | Onboarding overlay |
| Baseline | Confidence | Fast scanning feedback |
| Comparison | Excitement | Real-time metrics |
| Persona | Empathy | Human names + stories |
| Email | Power | Copy-ready templates |
| QA | Relief | Vega's green checks |
| Refresh | Mastery | Self-updating data |

---

## ✅ Validation Summary

After full journey completion, user should see:

```
Baseline Company: Datumate
Compared Company: Trimble
Personas: 7
Emails Generated: 21
QA: PASS 100%
Logs: Saved successfully
```

---

## 🧩 UX Goals Checklist

- [ ] 5-click journey (max from start to outreach)
- [ ] 0 manual data uploads
- [ ] 7 persona cards minimum
- [ ] 3 email variants per persona
- [ ] QA modal always visible
- [ ] Clear back / refresh buttons
- [ ] Real-time comparison metrics
- [ ] Emotional satisfaction arc (curiosity → mastery)

---

**Last Updated:** 2025-11-07
**Version:** 1.0.0
