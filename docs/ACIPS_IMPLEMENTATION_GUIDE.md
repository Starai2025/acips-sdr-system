# 🔧 A.C.I.P.S. Implementation Guide

## 📋 Build Phases Overview

This guide provides detailed implementation instructions for building each component of the A.C.I.P.S. system.

---

## 🧩 Phase 0: Project Setup

### Initial Setup
```bash
mkdir acips && cd acips
npm init -y
npm install playwright axios fs-extra tailwindcss dotenv
npx playwright install chromium
```

### Create Directory Structure
```bash
mkdir -p src/agents src/utils public/styles public/scripts data logs docs
```

### Environment Configuration
Create `.env`:
```env
CLAUDE_API_KEY=your_claude_api_key_here
```

---

## 🕷️ Phase 2: Build Playwright Scraping Agents

### 1️⃣ linkedinAgent.js

**Location:** `src/agents/linkedinAgent.js`

**Requirements:**
- Navigate to `https://www.linkedin.com/company/[company-name]`
- Extract visible people profiles (first name, last name, title)
- Return an array of up to 10 profiles
- Handle rate limits gracefully
- Send `Vega.validate("LinkedIn", { count: profiles.length })`

**Expected Output:**
```json
[
  { "name": "Alex Brown", "title": "Director of Operations" },
  { "name": "Sarah Green", "title": "VP of Product" }
]
```

**Implementation Checklist:**
- [ ] Initialize Playwright browser
- [ ] Navigate to LinkedIn company page
- [ ] Wait for page load
- [ ] Extract employee data from visible profiles
- [ ] Handle "login wall" gracefully
- [ ] Implement rate limiting (2-second delays)
- [ ] Return structured JSON
- [ ] Trigger Vega validation
- [ ] Close browser properly

---

### 2️⃣ companySiteAgent.js

**Location:** `src/agents/companySiteAgent.js`

**Requirements:**
- Search Google: `"[company] leadership team site:[company-domain]"`
- Extract names/titles from About or Team pages
- Returns structured JSON for Vega QA validation

**Expected Output:**
```json
[
  { "name": "Sarah Green", "title": "VP of Product" },
  { "name": "John Doe", "title": "CTO" }
]
```

**Implementation Checklist:**
- [ ] Build Google search query
- [ ] Navigate to search results
- [ ] Extract top relevant URLs (about, team, leadership pages)
- [ ] Visit each URL and scrape team information
- [ ] Parse HTML for names and titles
- [ ] Deduplicate results
- [ ] Return structured JSON
- [ ] Trigger Vega validation

---

### 3️⃣ newsAgent.js

**Location:** `src/agents/newsAgent.js`

**Requirements:**
- Search Google News for `[company]`
- Extract top 3 recent headlines + dates
- Returns structured array
- Send `Vega.validate("News", { headlines: headlines.length })`

**Expected Output:**
```json
[
  "Datumate raises $15M for drone automation",
  "Datumate partners with Trimble",
  "Construction tech startup Datumate expands to US market"
]
```

**Implementation Checklist:**
- [ ] Navigate to Google News
- [ ] Search for company name
- [ ] Extract headline text
- [ ] Extract publication dates
- [ ] Extract article summaries (optional)
- [ ] Limit to top 3 most recent
- [ ] Return structured array
- [ ] Trigger Vega validation

---

### 4️⃣ redditAgent.js

**Location:** `src/agents/redditAgent.js`

**Requirements:**
- Search Reddit for posts mentioning `[company]` or related industry keywords
- Capture post titles and top comments about challenges or pain points
- Clean data of usernames
- Return structured JSON for Claude

**Expected Output:**
```json
[
  {
    "title": "Anyone using Datumate?",
    "pain_point": "Data inconsistencies between field and office"
  },
  {
    "title": "Best construction software 2025?",
    "pain_point": "Poor mobile experience on job sites"
  }
]
```

**Implementation Checklist:**
- [ ] Search Reddit using multiple keywords
- [ ] Extract post titles
- [ ] Extract top comments (upvoted)
- [ ] Identify pain point keywords
- [ ] Remove usernames/PII
- [ ] Deduplicate pain points
- [ ] Return structured JSON
- [ ] Trigger Vega validation

---

## 🧠 Phase 3: Create Claude Processor Agent

### 1️⃣ personaBuilder

**Location:** `src/agents/claudeProcessor.js`

**Function:** `personaBuilder(data)`

**Input:**
```javascript
{
  linkedin: [...],
  site: [...],
  news: [...],
  reddit: [...]
}
```

**Requirements:**
Using Claude API, generate 7 buyer personas with:
- `first_name`, `last_name`, `title`
- `company`
- `key_pain_points` (from Reddit + news)
- `recent_activity` (from LinkedIn)

Add `Vega.validate("Personas", { count: personas.length })`

**Expected Output:**
```json
[
  {
    "first_name": "Alex",
    "last_name": "Brown",
    "title": "Director of Operations",
    "company": "Datumate",
    "key_pain_points": [
      "data silos between field and office",
      "slow field reporting cycles"
    ],
    "recent_activity": "Posted about BIM integration challenges"
  }
]
```

**Output Check:**
```
✅ Personas OK (7)
```

**Claude Prompt Template:**
```javascript
const prompt = `
You are a B2B sales research AI. Given the following data about ${company}:

LINKEDIN DATA:
${JSON.stringify(data.linkedin, null, 2)}

COMPANY WEBSITE:
${JSON.stringify(data.site, null, 2)}

RECENT NEWS:
${JSON.stringify(data.news, null, 2)}

REDDIT DISCUSSIONS:
${JSON.stringify(data.reddit, null, 2)}

Generate exactly 7 buyer personas. For each persona:
1. Use real names from LinkedIn data
2. Include accurate job title
3. List 2-3 specific pain points based on Reddit/news
4. Mention recent activity or trigger event
5. Output as valid JSON array

Format:
[
  {
    "first_name": "...",
    "last_name": "...",
    "title": "...",
    "company": "${company}",
    "key_pain_points": ["...", "..."],
    "recent_activity": "..."
  }
]
`;
```

**Implementation Checklist:**
- [ ] Set up Claude API client
- [ ] Build comprehensive prompt
- [ ] Send request to Claude
- [ ] Parse JSON response
- [ ] Validate 7 personas returned
- [ ] Ensure all required fields present
- [ ] Trigger Vega validation
- [ ] Handle errors gracefully

---

### 2️⃣ emailGenerator

**Location:** `src/agents/claudeProcessor.js`

**Function:** `emailGenerator(persona)`

**Requirements:**
For each persona, generate 3 emails (Trigger, Pain-point, Value-prop).

Each email includes:
- Subject line (personalized)
- First sentence referencing LinkedIn activity or news
- Body (under 150 words)
- CTA (soft)

Return structure:
```javascript
[
  { variant, subject, first_sentence, body }
]
```

Add `Vega.validate("Emails", { total: personas.length * 3 })`

**Expected Output:**
```json
[
  {
    "variant": "Trigger-Based",
    "subject": "Loved your BIM integration post!",
    "first_sentence": "Saw your update about wrapping that rollout—great insight on automation.",
    "body": "Hi Alex,\n\nSaw your update about wrapping that rollout—great insight on automation.\n\nI work with construction ops leaders who've hit similar walls with data silos between field and office. One Director at [Similar Company] cut reporting time by 40% by connecting their field capture directly to their project management stack.\n\nWould a 15-min call next week make sense to share what worked for them?\n\nBest,\n[Your Name]",
    "cta": "15-min call next week"
  }
]
```

**Claude Prompt Template:**
```javascript
const emailPrompt = `
Generate 3 personalized outreach emails for this buyer persona:

PERSONA:
Name: ${persona.first_name} ${persona.last_name}
Title: ${persona.title}
Company: ${persona.company}
Pain Points: ${persona.key_pain_points.join(', ')}
Recent Activity: ${persona.recent_activity}

Create 3 email variants:
1. TRIGGER-BASED: Reference their recent activity
2. PAIN-POINT: Address their specific challenges
3. VALUE-PROPOSITION: Lead with concrete benefits

Each email must:
- Be under 150 words
- Include a compelling subject line (under 60 characters)
- Start with a personalized first sentence
- Include a soft CTA
- Sound natural and conversational

Output as JSON array with fields: variant, subject, first_sentence, body, cta
`;
```

**Implementation Checklist:**
- [ ] Iterate through all 7 personas
- [ ] Generate 3 emails per persona
- [ ] Validate email length (< 150 words)
- [ ] Validate subject length (< 60 chars)
- [ ] Ensure personalization elements present
- [ ] Total emails should equal 21 (7 × 3)
- [ ] Trigger Vega validation
- [ ] Return structured array

---

## 🧪 Phase 4: Vega QA Validation System

**Location:** `src/agents/vega.js`

**Functions to Implement:**

### `validate(step, data)`
```javascript
async function validate(step, data) {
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

**Validation Rules:**

| Step | Pass Criteria |
|------|---------------|
| LinkedIn | `profiles.length >= 5` |
| Company Site | `team.length >= 1` |
| News | `headlines.length >= 1` |
| Reddit | `painPoints.length >= 3` |
| Personas | `personas.length === 7` AND all required fields present |
| Emails | `emails.length === 21` AND all < 150 words |
| Storage | Files written successfully |
| UI | Data renders without errors |

---

## 💾 Phase 5: Storage Layer

**Location:** `src/utils/storage.js`

**Functions to Implement:**

### `saveData(company, data)`
```javascript
async function saveData(company, data) {
  const fs = require('fs-extra');
  const path = require('path');

  const dataPath = path.join(__dirname, '../../data', `${company}.json`);

  const dataWithTimestamp = {
    ...data,
    analyzed_at: new Date().toISOString()
  };

  await fs.ensureDir(path.dirname(dataPath));
  await fs.writeJson(dataPath, dataWithTimestamp, { spaces: 2 });

  console.log(`✅ Data saved: ${dataPath}`);
  return true;
}
```

### `readData(company)`
```javascript
async function readData(company) {
  const fs = require('fs-extra');
  const path = require('path');

  const dataPath = path.join(__dirname, '../../data', `${company}.json`);

  if (await fs.pathExists(dataPath)) {
    return await fs.readJson(dataPath);
  }

  return null;
}
```

### `writeLog(step, result)`
```javascript
async function writeLog(step, result) {
  const fs = require('fs-extra');
  const path = require('path');

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const logPath = path.join(__dirname, '../../logs', `${timestamp}_qa.json`);

  const logData = {
    timestamp: new Date().toISOString(),
    step,
    result
  };

  await fs.ensureDir(path.dirname(logPath));
  await fs.writeJson(logPath, logData, { spaces: 2 });

  return true;
}
```

---

## 🎯 Phase 6: Orchestrator

**Location:** `src/orchestrator.js`

**Main Function:**
```javascript
const { linkedinAgent } = require('./agents/linkedinAgent');
const { companySiteAgent } = require('./agents/companySiteAgent');
const { newsAgent } = require('./agents/newsAgent');
const { redditAgent } = require('./agents/redditAgent');
const { personaBuilder, emailGenerator } = require('./agents/claudeProcessor');
const { validate, runFullCheck } = require('./agents/vega');
const { saveData } = require('./utils/storage');

async function runCompanyAnalysis(company) {
  try {
    console.log(`🚀 Starting analysis for: ${company}`);

    // Initialize
    await validate("Init", { company });

    // Run all scraping agents in parallel
    console.log('📊 Scraping data sources...');
    const [linkedin, site, news, reddit] = await Promise.all([
      linkedinAgent(company),
      companySiteAgent(company),
      newsAgent(company),
      redditAgent(company)
    ]);

    // Validate scraping results
    await validate("Scraping", { linkedin, site, news, reddit });

    // Build personas
    console.log('👥 Building personas...');
    const personas = await personaBuilder({ linkedin, site, news, reddit });
    await validate("Personas", personas);

    // Generate emails for all personas
    console.log('💌 Generating personalized emails...');
    const emailPromises = personas.map(p => emailGenerator(p));
    const emails = await Promise.all(emailPromises);
    await validate("Emails", emails);

    // Combine final data
    const finalData = {
      company,
      personas,
      emails,
      analyzed_at: new Date().toISOString()
    };

    // Save data
    console.log('💾 Saving data...');
    await saveData(company, finalData);

    // Run full QA check
    console.log('🧪 Running final QA check...');
    await runFullCheck(finalData);

    console.log('✅ Analysis complete!');
    return finalData;

  } catch (error) {
    console.error('❌ Analysis failed:', error);
    await writeLog('Error', { error: error.message });
    throw error;
  }
}

module.exports = { runCompanyAnalysis };
```

---

## 🚀 Build Order Summary

1. ✅ **Project Setup** - Initialize npm, install dependencies
2. ✅ **Storage Layer** - Build file I/O utilities first
3. ✅ **Vega Validator** - Create QA system early
4. ✅ **LinkedIn Agent** - Start with primary data source
5. ✅ **Company Site Agent** - Secondary data source
6. ✅ **News Agent** - Trigger events
7. ✅ **Reddit Agent** - Pain points
8. ✅ **Claude Processor** - Persona & email generation
9. ✅ **Orchestrator** - Tie everything together
10. ✅ **Frontend Dashboard** - Build UI last

---

## 🧪 Testing Strategy

### Unit Tests
Test each agent independently:
```bash
node src/agents/linkedinAgent.js "Salesforce"
```

### Integration Tests
Test full pipeline:
```bash
node src/utils/testRun.js
```

### Validation Tests
Check Vega reports:
```bash
cat logs/latest_qa.json
```

---

**Ready to build!** Start with Phase 0 (Setup), then Phase 5 (Storage) and Phase 4 (Vega), then work through the agents.

**Last Updated:** 2025-11-07
