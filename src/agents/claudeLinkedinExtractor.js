const Anthropic = require('@anthropic-ai/sdk');
const { chromium } = require('playwright');
require('dotenv').config();

const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY
});

/**
 * Use Claude AI to extract LinkedIn employee data from web search results
 * @param {string} company - Company name
 * @returns {Promise<Array>} Array of employees with names and titles
 */
async function extractLinkedInEmployeesWithClaude(company) {
  let browser = null;

  try {
    console.log(`   🤖 Using Claude AI to extract LinkedIn data for ${company}...`);

    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // Search for LinkedIn company employees
    const searchQuery = `"${company}" site:linkedin.com employees OR team OR people`;
    await page.goto(`https://www.google.com/search?q=${encodeURIComponent(searchQuery)}&num=20`, {
      waitUntil: 'domcontentloaded',
      timeout: 15000
    });

    await page.waitForTimeout(3000);

    // Extract all text content from Google results
    const pageContent = await page.evaluate(() => {
      return document.body.innerText;
    });

    await browser.close();

    // Use Claude to intelligently extract employee names and titles
    console.log(`   🧠 Claude analyzing search results...`);

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: `You are an expert at extracting employee information from web search results.

Below is raw text from Google search results for "${company}" employees on LinkedIn.

Your task:
1. Extract ONLY real employee names and their job titles
2. Look for patterns like "Name - Title at ${company}" or "Name, Title at ${company}"
3. Filter out generic text, navigation elements, or non-employee information
4. Return ONLY employees who work at ${company}
5. Return a maximum of 10 employees

Return ONLY a JSON array in this exact format:
[
  {"name": "Full Name", "title": "Job Title"},
  {"name": "Full Name", "title": "Job Title"}
]

If you cannot find any real employees, return an empty array: []

Search results text:
${pageContent.substring(0, 5000)}

JSON array:`
      }]
    });

    const response = message.content[0].text.trim();

    // Extract JSON from Claude's response
    let employees = [];
    try {
      // Find JSON array in response
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        employees = JSON.parse(jsonMatch[0]);

        // Validate structure
        employees = employees.filter(emp =>
          emp.name &&
          emp.title &&
          emp.name.split(' ').length >= 2 &&
          emp.name.length > 3 &&
          emp.name.length < 50
        );

        if (employees.length >= 3) {
          console.log(`   ✅ Claude extracted ${employees.length} real LinkedIn employees`);
          return employees.map(emp => ({
            ...emp,
            _source: 'claude_linkedin_extraction'
          }));
        }
      }
    } catch (parseError) {
      console.log(`   ⚠️  Claude response parsing error: ${parseError.message}`);
    }

    return [];

  } catch (error) {
    console.error(`   ❌ Claude LinkedIn extraction error: ${error.message}`);
    if (browser) {
      try { await browser.close(); } catch (e) {}
    }
    return [];
  }
}

/**
 * Enhanced: Try multiple strategies including Claude AI extraction
 * @param {string} company - Company name
 * @returns {Promise<Array>}
 */
async function intelligentLinkedInExtraction(company) {
  console.log(`   🔍 Intelligent LinkedIn extraction for ${company}...`);

  // Strategy 1: Direct Google search with Claude analysis
  let employees = await extractLinkedInEmployeesWithClaude(company);

  if (employees.length >= 5) {
    return employees;
  }

  // Strategy 2: Try alternative search query
  let browser = null;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    const queries = [
      `"${company}" CEO CTO CFO VP Director site:linkedin.com`,
      `"${company}" founder co-founder site:linkedin.com`,
      `"${company}" leadership team site:linkedin.com`
    ];

    for (const query of queries) {
      await page.goto(`https://www.google.com/search?q=${encodeURIComponent(query)}&num=15`, {
        waitUntil: 'domcontentloaded',
        timeout: 10000
      });

      await page.waitForTimeout(2000);

      const pageContent = await page.evaluate(() => document.body.innerText);

      // Use Claude for extraction
      const message = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: `Extract employee names and titles for "${company}" from this search result text. Return JSON array format: [{"name":"Full Name","title":"Job Title"}]. Maximum 10 employees. Only real people who work at ${company}.

Text: ${pageContent.substring(0, 3000)}

JSON:`
        }]
      });

      const response = message.content[0].text.trim();
      const jsonMatch = response.match(/\[[\s\S]*\]/);

      if (jsonMatch) {
        try {
          const extracted = JSON.parse(jsonMatch[0]);
          if (extracted.length >= 3) {
            employees = employees.concat(extracted.map(emp => ({
              ...emp,
              _source: 'claude_linkedin_extraction'
            })));
          }
        } catch (e) {
          // Continue to next query
        }
      }

      if (employees.length >= 10) break;
    }

    await browser.close();

    // Remove duplicates
    const seen = new Set();
    employees = employees.filter(emp => {
      const key = emp.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    if (employees.length >= 3) {
      console.log(`   ✅ Total extracted: ${employees.length} LinkedIn employees`);
      return employees.slice(0, 10);
    }

  } catch (error) {
    if (browser) {
      try { await browser.close(); } catch (e) {}
    }
  }

  return [];
}

module.exports = {
  extractLinkedInEmployeesWithClaude,
  intelligentLinkedInExtraction
};
