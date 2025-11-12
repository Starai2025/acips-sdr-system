const { chromium } = require('playwright');

/**
 * GitHub Agent - Scrapes public GitHub organizations
 * No API needed - scrapes HTML directly
 */

/**
 * Scrape GitHub organization members (public data)
 * @param {string} company - Company name
 * @returns {Promise<Array>} Array of GitHub members
 */
async function scrapeGitHub(company) {
  let browser = null;

  try {
    console.log(`🐙 GitHub Agent: Searching for ${company} organization...`);

    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // Try common GitHub org name patterns
    const orgPatterns = [
      company.toLowerCase().replace(/\s+/g, ''),      // "Anthropic" → "anthropic"
      company.toLowerCase().replace(/\s+/g, '-'),     // "Open AI" → "open-ai"
      `${company.toLowerCase().replace(/\s+/g, '')}ai`, // "Anthropic" → "anthropicai"
      `${company.toLowerCase().replace(/\s+/g, '')}-ai` // "Anthropic" → "anthropic-ai"
    ];

    for (const orgName of orgPatterns) {
      try {
        const orgUrl = `https://github.com/${orgName}`;
        console.log(`   Trying: ${orgUrl}`);

        await page.goto(orgUrl, { waitUntil: 'domcontentloaded', timeout: 8000 });
        await page.waitForTimeout(2000);

        // Check if organization exists
        const is404 = await page.evaluate(() => {
          return document.body.textContent.includes('404') ||
                 document.body.textContent.includes('Not Found');
        });

        if (is404) {
          continue;
        }

        // Try people page
        const peopleUrl = `https://github.com/orgs/${orgName}/people`;
        console.log(`   Checking people: ${peopleUrl}`);

        await page.goto(peopleUrl, { waitUntil: 'domcontentloaded', timeout: 8000 });
        await page.waitForTimeout(2000);

        // Extract members from public people page
        const members = await page.evaluate(() => {
          const people = [];
          const seen = new Set();

          // GitHub org people selectors
          const memberElements = document.querySelectorAll('[data-hovercard-type="user"]');

          memberElements.forEach(el => {
            try {
              const username = el.getAttribute('data-hovercard-url')?.split('/').pop();
              const name = el.textContent?.trim() || username;

              if (name && username && !seen.has(username)) {
                people.push({
                  name: name,
                  username: username,
                  github_url: `https://github.com/${username}`,
                  title: 'Engineer' // GitHub doesn't show titles
                });
                seen.add(username);
              }
            } catch (e) {
              // Skip
            }
          });

          return people;
        });

        if (members.length >= 3) {
          console.log(`   ✅ Found ${members.length} GitHub organization members`);
          await browser.close();
          return members.slice(0, 10);
        }

      } catch (orgError) {
        continue;
      }
    }

    // If no org found, try searching GitHub
    await browser.close();
    return await searchGitHubForCompany(company);

  } catch (error) {
    console.error(`   ❌ GitHub scraping error: ${error.message}`);

    if (browser) {
      try { await browser.close(); } catch (e) {}
    }

    return [];
  }
}

/**
 * Search GitHub for company
 * @param {string} company - Company name
 * @returns {Promise<Array>}
 */
async function searchGitHubForCompany(company) {
  let browser = null;

  try {
    console.log(`   🔎 Searching GitHub for ${company}...`);

    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    const searchUrl = `https://github.com/search?q=${encodeURIComponent(company)}&type=users`;
    await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 10000 });
    await page.waitForTimeout(2000);

    const users = await page.evaluate(() => {
      const people = [];
      const seen = new Set();

      // Extract users from search results
      const userElements = document.querySelectorAll('[data-testid="results-list"] .search-title');

      userElements.forEach(el => {
        try {
          const link = el.querySelector('a');
          const username = link?.getAttribute('href')?.split('/').pop();
          const name = link?.textContent?.trim() || username;

          if (name && username && !seen.has(username)) {
            people.push({
              name: name,
              username: username,
              github_url: `https://github.com/${username}`,
              title: 'Engineer'
            });
            seen.add(username);
          }
        } catch (e) {
          // Skip
        }
      });

      return people.slice(0, 10);
    });

    await browser.close();

    if (users.length >= 3) {
      console.log(`   ✅ Found ${users.length} GitHub users via search`);
      return users;
    }

    console.log(`   ⚠️  No GitHub data found`);
    return [];

  } catch (error) {
    if (browser) {
      try { await browser.close(); } catch (e) {}
    }
    console.log(`   ⚠️  GitHub search failed`);
    return [];
  }
}

/**
 * Main GitHub agent function
 * @param {string} company - Company name
 * @returns {Promise<Array>}
 */
async function githubAgent(company) {
  try {
    const members = await scrapeGitHub(company);
    return members;
  } catch (error) {
    console.error(`❌ GitHub Agent failed: ${error.message}`);
    return [];
  }
}

module.exports = { githubAgent, scrapeGitHub };
