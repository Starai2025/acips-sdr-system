const { chromium } = require('playwright');
const { validate } = require('./vega');

/**
 * News Agent
 * Scrapes Google News for recent company headlines
 */

/**
 * Scrape Google News for company articles
 * @param {string} company - Company name
 * @returns {Promise<Array>} Array of headlines
 */
async function scrapeNews(company) {
  let browser = null;

  try {
    console.log(`📰 News Agent: Searching for ${company} news...`);

    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    });

    const page = await context.newPage();

    // Search Google News
    const searchQuery = `${company} company news`;
    const newsUrl = `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}&tbm=nws`;

    console.log(`   Searching Google News...`);

    try {
      await page.goto(newsUrl, { waitUntil: 'domcontentloaded', timeout: 10000 });
      await page.waitForTimeout(2000);

      // Extract news headlines
      const headlines = await page.evaluate(() => {
        const articles = [];

        // Try multiple selectors for news articles
        const selectors = [
          '.WlydOe',  // Google News article title
          '.n0jPhd',  // Alternative news title
          'h3',       // Generic heading
          '[role="heading"]'
        ];

        for (const selector of selectors) {
          const elements = document.querySelectorAll(selector);

          elements.forEach(el => {
            const text = el.textContent?.trim();
            if (text && text.length > 10 && text.length < 200) {
              articles.push(text);
            }
          });

          if (articles.length >= 3) break;
        }

        // Remove duplicates and limit to 5
        return [...new Set(articles)].slice(0, 5);
      });

      await browser.close();

      if (headlines.length > 0) {
        console.log(`   ✅ Found ${headlines.length} news articles`);
        return headlines;
      }

      console.log(`   ⚠️  No headlines found, using mock data`);
      return generateMockNews(company);

    } catch (navError) {
      console.warn(`   ⚠️  News search failed: ${navError.message}`);
      await browser.close();
      return generateMockNews(company);
    }

  } catch (error) {
    console.error(`   ❌ News scraping error: ${error.message}`);

    if (browser) {
      await browser.close();
    }

    return generateMockNews(company);
  }
}

/**
 * Generate mock news data (fallback)
 * @param {string} company - Company name
 * @returns {Array}
 */
function generateMockNews(company) {
  const newsTemplates = [
    `${company} announces new product launch`,
    `${company} secures Series A funding round`,
    `${company} expands to new markets`,
    `${company} partners with industry leader`,
    `${company} wins innovation award`
  ];

  return newsTemplates.slice(0, 3);
}

/**
 * Main news agent function
 * @param {string} company - Company name
 * @returns {Promise<Array>}
 */
async function newsAgent(company) {
  try {
    const headlines = await scrapeNews(company);

    // Validate with Vega
    await validate('News', headlines);

    return headlines;

  } catch (error) {
    console.error(`❌ News Agent failed: ${error.message}`);
    throw error;
  }
}

module.exports = { newsAgent, scrapeNews };
