const { linkedinAgent } = require('./agents/linkedinAgent');
const { companySiteAgent } = require('./agents/companySiteAgent');
const { newsAgent } = require('./agents/newsAgent');
const { redditAgent } = require('./agents/redditAgent');
const { personaBuilder, emailGenerator } = require('./agents/claudeProcessor');
const { validate, runFullCheck } = require('./agents/vega');
const { saveData } = require('./utils/storage');

/**
 * A.C.I.P.S. Orchestrator
 * Coordinates all agents and manages the complete analysis pipeline
 */

/**
 * Run complete company analysis
 * @param {string} company - Company name
 * @returns {Promise<object>} Complete analysis data
 */
async function runCompanyAnalysis(company) {
  console.log('\n' + '═'.repeat(60));
  console.log(`🚀 A.C.I.P.S. ANALYSIS: ${company.toUpperCase()}`);
  console.log('═'.repeat(60) + '\n');

  const startTime = Date.now();

  try {
    // Phase 1: Initialize
    console.log('📋 Phase 1: Initialization');
    console.log('-'.repeat(60));
    await validate('Init', { company });
    console.log(`✅ Analysis initialized for: ${company}\n`);

    // Phase 2: Data Collection (Parallel)
    console.log('📊 Phase 2: Data Collection (Running in Parallel)');
    console.log('-'.repeat(60));

    const [linkedin, site, news, reddit] = await Promise.allSettled([
      linkedinAgent(company),
      companySiteAgent(company),
      newsAgent(company),
      redditAgent(company)
    ]);

    // Extract successful results, use empty arrays for failures
    const linkedinData = linkedin.status === 'fulfilled' ? linkedin.value : [];
    const siteData = site.status === 'fulfilled' ? site.value : [];
    const newsData = news.status === 'fulfilled' ? news.value : [];
    const redditData = reddit.status === 'fulfilled' ? reddit.value : [];

    console.log('\n📈 Data Collection Summary:');
    console.log(`   LinkedIn:     ${linkedinData.length} profiles`);
    console.log(`   Company Site: ${siteData.length} team members`);
    console.log(`   News:         ${newsData.length} articles`);
    console.log(`   Reddit:       ${redditData.length} discussions\n`);

    // Phase 3: Build Personas
    console.log('👥 Phase 3: Persona Generation');
    console.log('-'.repeat(60));

    const combinedData = {
      company,
      linkedin: linkedinData,
      site: siteData,
      news: newsData,
      reddit: redditData
    };

    const personas = await personaBuilder(combinedData);
    console.log(`✅ Generated ${personas.length} buyer personas\n`);

    // Phase 4: Generate Emails (Parallel)
    console.log('💌 Phase 4: Email Generation (Running in Parallel)');
    console.log('-'.repeat(60));

    const emailPromises = personas.map(persona => emailGenerator(persona));
    const personasWithEmailsResults = await Promise.allSettled(emailPromises);

    // Extract successful personas with emails
    const personasWithEmails = personasWithEmailsResults
      .filter(result => result.status === 'fulfilled')
      .map(result => result.value);

    const totalEmails = personasWithEmails.reduce(
      (sum, p) => sum + (p.emails?.length || 0), 0
    );

    console.log(`✅ Generated ${totalEmails} personalized emails\n`);

    // Validate emails
    await validate('Emails', personasWithEmails);

    // Phase 5: Combine Final Data
    const finalData = {
      company,
      analyzed_at: new Date().toISOString(),
      linkedin: linkedinData,
      site: siteData,
      news: newsData,
      reddit: redditData,
      personas: personasWithEmails
    };

    // Phase 6: Save Data
    console.log('💾 Phase 5: Storage');
    console.log('-'.repeat(60));

    const saved = await saveData(company, finalData);
    await validate('Storage', { success: saved });

    if (saved) {
      console.log(`✅ Data saved successfully\n`);
    }

    // Phase 7: QA Validation
    console.log('🧪 Phase 6: Quality Assurance');
    console.log('-'.repeat(60));

    const qaReport = await runFullCheck(finalData);

    // Final Summary
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('\n' + '═'.repeat(60));
    console.log('✅ ANALYSIS COMPLETE');
    console.log('═'.repeat(60));
    console.log(`Company:         ${company}`);
    console.log(`Personas:        ${personasWithEmails.length}`);
    console.log(`Emails:          ${totalEmails}`);
    console.log(`QA Status:       ${qaReport.overall_status}`);
    console.log(`Duration:        ${duration}s`);
    console.log('═'.repeat(60) + '\n');

    return finalData;

  } catch (error) {
    console.error('\n' + '═'.repeat(60));
    console.error('❌ ANALYSIS FAILED');
    console.error('═'.repeat(60));
    console.error(`Error: ${error.message}`);
    console.error(`Stack: ${error.stack}\n`);

    throw error;
  }
}

/**
 * Compare two companies
 * @param {string} baselineCompany - Baseline company
 * @param {string} targetCompany - Company to compare
 * @returns {Promise<object>} Comparison data
 */
async function compareCompanies(baselineCompany, targetCompany) {
  console.log(`\n🔄 Comparing ${baselineCompany} vs ${targetCompany}...\n`);

  const [baseline, target] = await Promise.all([
    runCompanyAnalysis(baselineCompany),
    runCompanyAnalysis(targetCompany)
  ]);

  // Calculate comparison metrics
  const comparison = {
    baseline: {
      company: baseline.company,
      personas_count: baseline.personas.length,
      emails_count: baseline.personas.reduce((sum, p) => sum + (p.emails?.length || 0), 0)
    },
    target: {
      company: target.company,
      personas_count: target.personas.length,
      emails_count: target.personas.reduce((sum, p) => sum + (p.emails?.length || 0), 0)
    },
    overlap: {
      shared_pain_points: calculateSharedPainPoints(baseline.personas, target.personas),
      similar_roles: calculateSimilarRoles(baseline.personas, target.personas)
    }
  };

  console.log('\n' + '═'.repeat(60));
  console.log('📊 COMPARISON SUMMARY');
  console.log('═'.repeat(60));
  console.log(`Baseline: ${baselineCompany}`);
  console.log(`Target:   ${targetCompany}`);
  console.log(`Shared Pain Points: ${comparison.overlap.shared_pain_points.length}`);
  console.log(`Similar Roles: ${comparison.overlap.similar_roles}`);
  console.log('═'.repeat(60) + '\n');

  return comparison;
}

/**
 * Calculate shared pain points between two companies
 * @param {Array} personas1 - First company personas
 * @param {Array} personas2 - Second company personas
 * @returns {Array}
 */
function calculateSharedPainPoints(personas1, personas2) {
  const painPoints1 = personas1.flatMap(p => p.key_pain_points || []);
  const painPoints2 = personas2.flatMap(p => p.key_pain_points || []);

  return painPoints1.filter(pp =>
    painPoints2.some(pp2 => pp2.toLowerCase().includes(pp.toLowerCase().split(' ')[0]))
  );
}

/**
 * Calculate similar roles between two companies
 * @param {Array} personas1 - First company personas
 * @param {Array} personas2 - Second company personas
 * @returns {number}
 */
function calculateSimilarRoles(personas1, personas2) {
  const roles1 = personas1.map(p => p.title.toLowerCase());
  const roles2 = personas2.map(p => p.title.toLowerCase());

  return roles1.filter(role =>
    roles2.some(role2 => role.includes(role2.split(' ')[0]) || role2.includes(role.split(' ')[0]))
  ).length;
}

// CLI Support
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
🧠 A.C.I.P.S. Orchestrator

Usage:
  node orchestrator.js <company-name>
  node orchestrator.js <baseline> <target>  (compare mode)

Examples:
  node orchestrator.js "Salesforce"
  node orchestrator.js "Salesforce" "HubSpot"
    `);
    process.exit(0);
  }

  const company1 = args[0];
  const company2 = args[1];

  if (company2) {
    compareCompanies(company1, company2)
      .then(() => process.exit(0))
      .catch(err => {
        console.error('Comparison failed:', err);
        process.exit(1);
      });
  } else {
    runCompanyAnalysis(company1)
      .then(() => process.exit(0))
      .catch(err => {
        console.error('Analysis failed:', err);
        process.exit(1);
      });
  }
}

module.exports = {
  runCompanyAnalysis,
  compareCompanies
};
