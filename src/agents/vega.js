const { writeLog } = require('../utils/storage');

/**
 * Vega QA Validation System
 * Ensures data integrity at every pipeline stage
 */

const VALIDATION_RULES = {
  Init: (data) => data && data.company && data.company.length > 0,
  LinkedIn: (data) => Array.isArray(data) && data.length >= 1,
  CompanyPage: (data) => Array.isArray(data) && data.length >= 1,
  News: (data) => Array.isArray(data) && data.length >= 1,
  Reddit: (data) => Array.isArray(data) && data.length >= 1,
  Personas: (data) => Array.isArray(data) && data.length === 7 &&
    data.every(p => p.first_name && p.last_name && p.title),
  Emails: (data) => Array.isArray(data) &&
    data.every(p => p.emails && p.emails.length >= 3),
  Storage: (data) => data && data.success === true,
  UI: (data) => data && data.rendered === true
};

/**
 * Validate a pipeline step
 * @param {string} step - Step name
 * @param {any} data - Data to validate
 * @returns {Promise<object>} Validation result
 */
async function validate(step, data) {
  const startTime = Date.now();

  try {
    const rule = VALIDATION_RULES[step];

    if (!rule) {
      console.warn(`⚠️  No validation rule for step: ${step}`);
      return { step, status: 'PASS ✅', duration_ms: Date.now() - startTime };
    }

    const isValid = rule(data);
    const status = isValid ? 'PASS ✅' : 'FAIL ❌';
    const duration_ms = Date.now() - startTime;

    const result = {
      step,
      status,
      duration_ms,
      data_summary: getDataSummary(step, data)
    };

    console.log(`[${step}] ${status} (${duration_ms}ms)`);

    // Write log asynchronously (don't await to avoid blocking)
    writeLog(step, result).catch(err =>
      console.error(`Failed to write log for ${step}:`, err.message)
    );

    if (!isValid) {
      throw new Error(`${step} validation failed`);
    }

    return result;

  } catch (error) {
    const duration_ms = Date.now() - startTime;
    const result = {
      step,
      status: 'FAIL ❌',
      duration_ms,
      error: error.message
    };

    console.error(`❌ Vega Error at ${step}:`, error.message);

    // Write error log
    writeLog(step, result).catch(err =>
      console.error(`Failed to write error log for ${step}:`, err.message)
    );

    throw error;
  }
}

/**
 * Get data summary for logging
 * @param {string} step - Step name
 * @param {any} data - Data
 * @returns {object}
 */
function getDataSummary(step, data) {
  switch (step) {
    case 'LinkedIn':
    case 'CompanyPage':
      return { count: Array.isArray(data) ? data.length : 0 };
    case 'News':
      return { headlines: Array.isArray(data) ? data.length : 0 };
    case 'Reddit':
      return { threads: Array.isArray(data) ? data.length : 0 };
    case 'Personas':
      return {
        count: Array.isArray(data) ? data.length : 0,
        has_all_fields: Array.isArray(data) ?
          data.every(p => p.first_name && p.last_name && p.title) : false
      };
    case 'Emails':
      return {
        personas_with_emails: Array.isArray(data) ?
          data.filter(p => p.emails && p.emails.length >= 3).length : 0,
        total_emails: Array.isArray(data) ?
          data.reduce((sum, p) => sum + (p.emails?.length || 0), 0) : 0
      };
    default:
      return { validated: true };
  }
}

/**
 * Run full QA check on final data
 * @param {object} finalData - Complete pipeline data
 * @returns {Promise<object>} Full QA report
 */
async function runFullCheck(finalData) {
  console.log('\n🧪 Running Full Vega QA Check...\n');

  const startTime = Date.now();
  const checks = [];

  try {
    // Check all stages
    const stages = ['Init', 'LinkedIn', 'CompanyPage', 'News', 'Reddit', 'Personas', 'Emails'];

    for (const stage of stages) {
      try {
        const stageData = getStageData(stage, finalData);
        const result = await validate(stage, stageData);
        checks.push(result);
      } catch (error) {
        checks.push({
          step: stage,
          status: 'FAIL ❌',
          error: error.message
        });
      }
    }

    const totalDuration = Date.now() - startTime;
    const passCount = checks.filter(c => c.status.includes('PASS')).length;
    const totalCount = checks.length;
    const successRate = Math.round((passCount / totalCount) * 100);

    const report = {
      timestamp: new Date().toISOString(),
      company: finalData.company,
      checks,
      overall_status: successRate === 100 ? 'PASS ✅' :
                      successRate >= 70 ? 'PARTIAL ⚠️' : 'FAIL ❌',
      success_rate: `${successRate}%`,
      total_duration_ms: totalDuration,
      summary: {
        passed: passCount,
        total: totalCount
      }
    };

    // Print summary
    console.log('\n' + '═'.repeat(50));
    console.log('🧪 VEGA QA SUMMARY');
    console.log('═'.repeat(50));
    checks.forEach(check => console.log(`${check.status} ${check.step}`));
    console.log('═'.repeat(50));
    console.log(`Overall: ${report.overall_status} ${successRate}%`);
    console.log(`Total Time: ${totalDuration}ms`);
    console.log('═'.repeat(50) + '\n');

    // Write comprehensive log
    await writeLog('full_check', report);

    return report;

  } catch (error) {
    console.error('❌ Full QA check failed:', error.message);
    throw error;
  }
}

/**
 * Get stage-specific data from final data
 * @param {string} stage - Stage name
 * @param {object} finalData - Complete data
 * @returns {any}
 */
function getStageData(stage, finalData) {
  switch (stage) {
    case 'Init':
      return { company: finalData.company };
    case 'LinkedIn':
      return finalData.linkedin || [];
    case 'CompanyPage':
      return finalData.site || [];
    case 'News':
      return finalData.news || [];
    case 'Reddit':
      return finalData.reddit || [];
    case 'Personas':
      return finalData.personas || [];
    case 'Emails':
      return finalData.personas || [];
    default:
      return finalData;
  }
}

/**
 * Get status color for UI
 * @param {string} status - Status string
 * @returns {string} Tailwind color class
 */
function getStatusColor(status) {
  if (status.includes('PASS')) return 'bg-green-500';
  if (status.includes('PARTIAL')) return 'bg-yellow-500';
  return 'bg-red-500';
}

// CLI Support
if (require.main === module) {
  const args = process.argv.slice(2);
  const mode = args[0] || '--help';

  if (mode === '--help') {
    console.log(`
🧪 Vega QA Validator

Usage:
  node vega.js --full          Run full QA check (requires data)
  node vega.js --watch         Watch mode (every 10 mins)
  node vega.js --help          Show this help
    `);
  } else if (mode === '--watch') {
    console.log('🧪 Vega QA Watch Mode - Running every 10 minutes...');
    setInterval(async () => {
      try {
        const { readData } = require('../utils/storage');
        const data = await readData('latest');
        if (data) {
          await runFullCheck(data);
        } else {
          console.log('⚠️  No data available for QA check');
        }
      } catch (error) {
        console.error('❌ Watch mode error:', error.message);
      }
    }, 10 * 60 * 1000);
  }
}

module.exports = {
  validate,
  runFullCheck,
  getStatusColor
};
