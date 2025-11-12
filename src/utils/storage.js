const fs = require('fs-extra');
const path = require('path');

/**
 * Storage utility for A.C.I.P.S.
 * Handles all file I/O operations for data and logs
 */

const DATA_DIR = path.join(__dirname, '../../data');
const LOGS_DIR = path.join(__dirname, '../../logs');

// Ensure directories exist
fs.ensureDirSync(DATA_DIR);
fs.ensureDirSync(LOGS_DIR);

/**
 * Save company analysis data
 * @param {string} company - Company name
 * @param {object} data - Analysis data
 * @returns {Promise<boolean>}
 */
async function saveData(company, data) {
  try {
    const slug = company.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const timestamp = new Date().toISOString();
    const dataPath = path.join(DATA_DIR, `${slug}.json`);

    const dataWithMetadata = {
      ...data,
      company,
      analyzed_at: timestamp,
      metadata: {
        total_personas: data.personas?.length || 0,
        total_emails: data.personas?.reduce((sum, p) => sum + (p.emails?.length || 0), 0) || 0,
        data_sources: {
          linkedin: !!data.linkedin,
          company_site: !!data.site,
          news: !!data.news,
          reddit: !!data.reddit
        }
      }
    };

    await fs.writeJson(dataPath, dataWithMetadata, { spaces: 2 });
    console.log(`✅ Data saved: ${dataPath}`);
    return true;
  } catch (error) {
    console.error('❌ Save data failed:', error.message);
    return false;
  }
}

/**
 * Read saved company data
 * @param {string} company - Company name
 * @returns {Promise<object|null>}
 */
async function readData(company) {
  try {
    const slug = company.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const dataPath = path.join(DATA_DIR, `${slug}.json`);

    if (await fs.pathExists(dataPath)) {
      const data = await fs.readJson(dataPath);
      console.log(`📖 Data loaded: ${company}`);
      return data;
    }

    console.log(`⚠️  No saved data for: ${company}`);
    return null;
  } catch (error) {
    console.error('❌ Read data failed:', error.message);
    return null;
  }
}

/**
 * Write log entry
 * @param {string} step - Validation step name
 * @param {object} result - Validation result
 * @returns {Promise<boolean>}
 */
async function writeLog(step, result) {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const logPath = path.join(LOGS_DIR, `${timestamp}_${step.toLowerCase()}.json`);

    const logData = {
      timestamp: new Date().toISOString(),
      step,
      result,
      success: typeof result === 'string' ? result.includes('PASS') : result.success
    };

    await fs.writeJson(logPath, logData, { spaces: 2 });
    return true;
  } catch (error) {
    console.error('❌ Write log failed:', error.message);
    return false;
  }
}

/**
 * Read latest QA log
 * @returns {Promise<object|null>}
 */
async function readLatestLog() {
  try {
    const files = await fs.readdir(LOGS_DIR);
    const logFiles = files.filter(f => f.endsWith('.json')).sort().reverse();

    if (logFiles.length > 0) {
      const latestPath = path.join(LOGS_DIR, logFiles[0]);
      return await fs.readJson(latestPath);
    }

    return null;
  } catch (error) {
    console.error('❌ Read log failed:', error.message);
    return null;
  }
}

/**
 * Clean old logs (older than 7 days)
 * @returns {Promise<number>} Number of files deleted
 */
async function cleanOldLogs() {
  try {
    const files = await fs.readdir(LOGS_DIR);
    const now = Date.now();
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    let deleted = 0;

    for (const file of files) {
      const filePath = path.join(LOGS_DIR, file);
      const stats = await fs.stat(filePath);

      if (now - stats.mtimeMs > sevenDays) {
        await fs.remove(filePath);
        deleted++;
      }
    }

    if (deleted > 0) {
      console.log(`🗑️  Cleaned ${deleted} old log files`);
    }

    return deleted;
  } catch (error) {
    console.error('❌ Clean logs failed:', error.message);
    return 0;
  }
}

/**
 * Get all saved companies
 * @returns {Promise<string[]>}
 */
async function listCompanies() {
  try {
    const files = await fs.readdir(DATA_DIR);
    const companies = files
      .filter(f => f.endsWith('.json'))
      .map(f => f.replace('.json', '').replace(/-/g, ' '))
      .map(name => name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));

    return companies;
  } catch (error) {
    console.error('❌ List companies failed:', error.message);
    return [];
  }
}

module.exports = {
  saveData,
  readData,
  writeLog,
  readLatestLog,
  cleanOldLogs,
  listCompanies,
  DATA_DIR,
  LOGS_DIR
};
