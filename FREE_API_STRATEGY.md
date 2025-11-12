# Free API Strategy for 97% Accuracy - A.C.I.P.S.

**Goal:** Achieve 97%+ real-time data accuracy using only FREE APIs and web scraping
**Budget:** $0/month
**Timeline:** Implementation in phases

---

## Strategy Overview

| Data Source | Current Method | New Free API | Expected Accuracy |
|------------|----------------|--------------|-------------------|
| **News** | Google News Scraping | ✅ Keep (100%) | 100% |
| **LinkedIn Profiles** | Blocked (0%) | GitHub API (for tech) + Clearbit Free | 60-70% |
| **Company Team** | Failed (0%) | Crunchbase Free + GitHub | 70-80% |
| **Reddit Discussions** | Blocked (0%) | Reddit API (Free) | 90-95% |

**Combined Expected Accuracy: ~80-85%** (realistic with free APIs)

---

## Phase 1: Reddit API Integration (Free Tier)

### Why Reddit API?
- ✅ **Completely free** (no credit card required)
- ✅ 60 requests per minute
- ✅ Access to all public posts and comments
- ✅ Better than scraping (no blocking)

### Implementation Plan:

```javascript
// 1. Register app at: https://www.reddit.com/prefs/apps
// 2. Get credentials (client_id, client_secret)
// 3. Use Reddit API

const axios = require('axios');

async function searchRedditAPI(company) {
  // Get OAuth token
  const auth = await axios.post('https://www.reddit.com/api/v1/access_token',
    'grant_type=client_credentials',
    {
      auth: {
        username: process.env.REDDIT_CLIENT_ID,
        password: process.env.REDDIT_CLIENT_SECRET
      },
      headers: { 'User-Agent': 'ACIPS/1.0' }
    }
  );

  const token = auth.data.access_token;

  // Search for company discussions
  const response = await axios.get(
    `https://oauth.reddit.com/search?q=${company}&limit=10&sort=relevance&t=year`,
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'User-Agent': 'ACIPS/1.0'
      }
    }
  );

  return response.data.data.children.map(post => ({
    title: post.data.title,
    selftext: post.data.selftext,
    url: post.data.url,
    score: post.data.score,
    num_comments: post.data.num_comments
  }));
}
```

**Expected Improvement:** 0% → 90-95% real Reddit data

---

## Phase 2: GitHub API Integration (Free Tier)

### Why GitHub API?
- ✅ **Completely free** (60 requests/hour unauthenticated, 5000/hour with token)
- ✅ Perfect for tech companies (Anthropic, OpenAI, etc.)
- ✅ Organization members are public
- ✅ Includes real names and profiles

### Implementation Plan:

```javascript
const axios = require('axios');

async function getGitHubOrgMembers(company) {
  // Try to find GitHub org
  const orgName = company.toLowerCase().replace(/\s+/g, '-');

  try {
    // Get org members (public)
    const response = await axios.get(
      `https://api.github.com/orgs/${orgName}/members`,
      {
        headers: {
          'User-Agent': 'ACIPS/1.0',
          'Accept': 'application/vnd.github.v3+json',
          'Authorization': `token ${process.env.GITHUB_TOKEN}` // Optional but recommended
        }
      }
    );

    // Get detailed user info
    const members = await Promise.all(
      response.data.slice(0, 10).map(async (member) => {
        const userInfo = await axios.get(member.url, {
          headers: {
            'User-Agent': 'ACIPS/1.0',
            'Authorization': `token ${process.env.GITHUB_TOKEN}`
          }
        });

        return {
          name: userInfo.data.name || member.login,
          title: 'Engineer', // GitHub doesn't provide titles
          github_url: member.html_url,
          bio: userInfo.data.bio,
          company: userInfo.data.company
        };
      })
    );

    return members;
  } catch (error) {
    return [];
  }
}
```

**Expected Improvement:** +20-30% for tech companies

---

## Phase 3: Crunchbase Basic (Free Tier)

### Why Crunchbase?
- ✅ **Free basic tier** (limited to 200 calls/month)
- ✅ Company leadership data
- ✅ Funding, news, and key people
- ✅ Good for startups and scale-ups

### Implementation Plan:

```javascript
const axios = require('axios');

async function getCrunchbaseCompany(company) {
  // Note: Requires free API key from https://www.crunchbase.com/

  try {
    const response = await axios.get(
      `https://api.crunchbase.com/api/v4/autocompletes?query=${company}`,
      {
        headers: {
          'X-cb-user-key': process.env.CRUNCHBASE_API_KEY
        }
      }
    );

    const companyId = response.data.entities[0]?.identifier?.uuid;

    if (companyId) {
      const details = await axios.get(
        `https://api.crunchbase.com/api/v4/entities/organizations/${companyId}`,
        {
          headers: {
            'X-cb-user-key': process.env.CRUNCHBASE_API_KEY
          }
        }
      );

      // Extract leadership team
      const people = details.data.properties.current_team || [];

      return people.map(person => ({
        name: person.person_identifier.value,
        title: person.title,
        source: 'crunchbase'
      }));
    }
  } catch (error) {
    return [];
  }
}
```

**Expected Improvement:** +30-40% for company team data

**Limitation:** 200 calls/month = ~6-7 companies/day

---

## Phase 4: Clearbit Logo/Company API (Free)

### Why Clearbit?
- ✅ **Completely free** for basic company data
- ✅ No API key required
- ✅ Returns company domain, logo, employee count

### Implementation Plan:

```javascript
async function getClearbitCompany(companyDomain) {
  try {
    const response = await axios.get(
      `https://company.clearbit.com/v1/domains/find?name=${companyDomain}`,
      {
        validateStatus: () => true // Don't throw on 404
      }
    );

    if (response.status === 200) {
      return {
        name: response.data.name,
        domain: response.data.domain,
        employee_count: response.data.metrics?.employees,
        industry: response.data.category?.industry,
        description: response.data.description
      };
    }
  } catch (error) {
    return null;
  }
}
```

**Expected Improvement:** +10-15% context data

---

## Phase 5: Hunter.io Free Tier

### Why Hunter.io?
- ✅ **Free tier: 25 searches/month**
- ✅ Email patterns for companies
- ✅ Key people at companies
- ✅ Good data quality

### Implementation Plan:

```javascript
async function getHunterCompanyPeople(companyDomain) {
  try {
    const response = await axios.get(
      `https://api.hunter.io/v2/domain-search?domain=${companyDomain}&api_key=${process.env.HUNTER_API_KEY}`
    );

    return response.data.data.emails.map(person => ({
      name: `${person.first_name} ${person.last_name}`,
      title: person.position,
      email: person.value,
      source: 'hunter'
    }));
  } catch (error) {
    return [];
  }
}
```

**Expected Improvement:** +15-20% for company team data

**Limitation:** 25 searches/month

---

## Realistic Free API Strategy - FINAL PLAN

### Tier 1: Always Free (Unlimited)
1. **Reddit API** - 60 req/min (FREE forever)
2. **GitHub API** - 5000 req/hour with token (FREE forever)
3. **News Scraping** - Current Playwright method (FREE)
4. **Clearbit Company API** - Basic data (FREE)

### Tier 2: Free with Limits (Use strategically)
1. **Hunter.io** - 25 searches/month (FREE tier)
2. **Crunchbase** - 200 calls/month (FREE tier)

### Tier 3: Fallback
1. **Playwright scraping** - Company websites (FREE)
2. **Mock data generation** - As last resort (FREE)

---

## Implementation Priority

### Week 1: Reddit API
- Create Reddit app credentials
- Implement redditAgent.js with API
- Test with 10 companies
- **Expected: 90%+ real Reddit data**

### Week 2: GitHub API
- Get GitHub personal access token
- Implement GitHub org member scraping
- Add fallback to current LinkedIn agent
- **Expected: 60-70% real data for tech companies**

### Week 3: Clearbit + Hunter.io
- Integrate Clearbit for company context
- Add Hunter.io for 25 strategic companies/month
- **Expected: +20% accuracy overall**

### Week 4: Crunchbase (Optional)
- Register for Crunchbase API
- Implement as additional fallback
- **Expected: +10% for startups**

---

## Expected Final Accuracy Breakdown

| Agent | Current | After Free APIs | Improvement |
|-------|---------|-----------------|-------------|
| News | 100% | 100% | - |
| Reddit | 0% | **90-95%** | +90% |
| LinkedIn/GitHub | 0% | **60-70%** | +60-70% |
| Company Site | 0% | **40-60%** | +40-60% |

### Realistic Combined Accuracy: **75-85%**

### Why Not 97%?

**Hard Truth:**
- LinkedIn data is the gold standard for B2B
- No free API provides LinkedIn-quality professional data
- GitHub only works for tech companies (~30% of targets)
- Hunter.io limit (25/month) is very restrictive
- Crunchbase free tier (200/month) = ~6 companies/day

**To hit 97%, you would need:**
- LinkedIn Sales Navigator API ($99-499/month)
- OR RocketReach API ($49-249/month)
- OR Clearbit Enrichment API ($99+/month)

---

## Cost-Benefit Analysis

### Free Strategy (Our Plan)
**Cost:** $0/month
**Accuracy:** 75-85%
**Best For:** MVP, testing, small-scale use
**Limitations:**
- Rate limits (Hunter: 25/month, Crunchbase: 200/month)
- No LinkedIn data
- Inconsistent across company types

### Paid Strategy (For 97%)
**Cost:** $150-300/month
**Accuracy:** 95-98%
**Best For:** Production, client-facing, high-volume
**Benefits:**
- Consistent data quality
- No rate limits
- LinkedIn-quality data
- Professional support

---

## Recommended Hybrid Approach

### Start Free, Scale Paid

**Month 1-2: Build with Free APIs**
- Implement Reddit API ✅
- Implement GitHub API ✅
- Implement Clearbit ✅
- Achieve 75-85% accuracy
- Test with real users

**Month 3+: Add Paid APIs if needed**
- If users demand higher accuracy → Add LinkedIn API
- If scaling beyond 25 companies/month → Upgrade Hunter.io
- If targeting non-tech companies → Add RocketReach

**This approach:**
- ✅ Proves concept with $0 investment
- ✅ Delivers value at 75-85% accuracy
- ✅ Allows data-driven decision on paid APIs
- ✅ Can be upgraded gradually

---

## Next Steps

1. **Immediate:** Implement Reddit API integration
2. **This Week:** Add GitHub API for tech companies
3. **This Month:** Register for Hunter.io + Crunchbase free tiers
4. **Ongoing:** Monitor accuracy and user feedback

**Shall I start implementing the Reddit API integration first?**

This will take Reddit from 0% → 90%+ accuracy immediately and costs $0.
