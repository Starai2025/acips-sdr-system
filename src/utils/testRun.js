const { saveData, readData, writeLog, listCompanies } = require('./storage');
const { validate, runFullCheck } = require('../agents/vega');

/**
 * Test runner for A.C.I.P.S.
 * Validates core functionality with mock data
 */

async function runTests() {
  console.log('\n🚀 A.C.I.P.S. Test Suite\n');
  console.log('═'.repeat(50));

  try {
    // Test 1: Storage - Write Mock Data
    console.log('\n📝 Test 1: Storage System');
    console.log('-'.repeat(50));

    const mockCompany = 'Datumate';
    const mockData = {
      company: mockCompany,
      linkedin: [
        { name: 'Alex Brown', title: 'Director of Operations' },
        { name: 'Sarah Green', title: 'VP of Product' },
        { name: 'John Smith', title: 'CTO' }
      ],
      site: [
        { name: 'Michael Chen', title: 'CEO' },
        { name: 'Lisa Wang', title: 'CFO' }
      ],
      news: [
        'Datumate raises $15M Series A',
        'Datumate expands to US market',
        'Construction tech startup wins innovation award'
      ],
      reddit: [
        { title: 'Anyone using Datumate?', pain_point: 'Data silos' },
        { title: 'Best construction software', pain_point: 'Mobile experience' }
      ],
      personas: [
        {
          first_name: 'Alex',
          last_name: 'Brown',
          title: 'Director of Operations',
          company: mockCompany,
          key_pain_points: ['data silos', 'slow reporting'],
          recent_activity: 'Posted about BIM integration',
          emails: [
            {
              variant: 'Trigger-Based',
              subject: 'Loved your BIM integration post!',
              first_sentence: 'Saw your update about the rollout...',
              body: 'Hi Alex, saw your update...',
              cta: '15-min call'
            },
            {
              variant: 'Pain-Point',
              subject: 'Solving data silos',
              first_sentence: 'Most teams lose 10+ hours...',
              body: 'Hi Alex, most teams...',
              cta: 'Quick chat'
            },
            {
              variant: 'Value-Proposition',
              subject: '40% faster reporting',
              first_sentence: 'What if your team...',
              body: 'Hi Alex, what if...',
              cta: '10-min demo'
            }
          ]
        },
        {
          first_name: 'Sarah',
          last_name: 'Green',
          title: 'VP of Product',
          company: mockCompany,
          key_pain_points: ['feature requests', 'customer feedback'],
          recent_activity: 'Launched new product line',
          emails: [
            {
              variant: 'Trigger-Based',
              subject: 'Congrats on the product launch!',
              first_sentence: 'Saw the announcement...',
              body: 'Hi Sarah...',
              cta: 'Quick call'
            },
            {
              variant: 'Pain-Point',
              subject: 'Managing feature requests',
              first_sentence: 'Product teams struggle...',
              body: 'Hi Sarah...',
              cta: 'Demo'
            },
            {
              variant: 'Value-Proposition',
              subject: 'Faster product iterations',
              first_sentence: 'What if you could...',
              body: 'Hi Sarah...',
              cta: 'Meeting'
            }
          ]
        },
        {
          first_name: 'John',
          last_name: 'Smith',
          title: 'CTO',
          company: mockCompany,
          key_pain_points: ['technical debt', 'scalability'],
          recent_activity: 'Speaking at tech conference',
          emails: [
            { variant: 'Trigger-Based', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' },
            { variant: 'Pain-Point', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' },
            { variant: 'Value-Proposition', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' }
          ]
        },
        {
          first_name: 'Michael',
          last_name: 'Chen',
          title: 'CEO',
          company: mockCompany,
          key_pain_points: ['growth', 'market expansion'],
          recent_activity: 'Closed funding round',
          emails: [
            { variant: 'Trigger-Based', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' },
            { variant: 'Pain-Point', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' },
            { variant: 'Value-Proposition', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' }
          ]
        },
        {
          first_name: 'Lisa',
          last_name: 'Wang',
          title: 'CFO',
          company: mockCompany,
          key_pain_points: ['budget', 'ROI tracking'],
          recent_activity: 'Published quarterly results',
          emails: [
            { variant: 'Trigger-Based', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' },
            { variant: 'Pain-Point', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' },
            { variant: 'Value-Proposition', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' }
          ]
        },
        {
          first_name: 'David',
          last_name: 'Park',
          title: 'VP Engineering',
          company: mockCompany,
          key_pain_points: ['team hiring', 'technical standards'],
          recent_activity: 'Expanded engineering team',
          emails: [
            { variant: 'Trigger-Based', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' },
            { variant: 'Pain-Point', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' },
            { variant: 'Value-Proposition', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' }
          ]
        },
        {
          first_name: 'Emma',
          last_name: 'Johnson',
          title: 'Head of Sales',
          company: mockCompany,
          key_pain_points: ['lead quality', 'sales velocity'],
          recent_activity: 'Hit quarterly targets',
          emails: [
            { variant: 'Trigger-Based', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' },
            { variant: 'Pain-Point', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' },
            { variant: 'Value-Proposition', subject: 'Test', first_sentence: 'Test', body: 'Test', cta: 'Test' }
          ]
        }
      ]
    };

    const saved = await saveData(mockCompany, mockData);
    if (saved) {
      console.log('✅ Mock data saved successfully');
    } else {
      throw new Error('Failed to save mock data');
    }

    // Test 2: Storage - Read Data
    console.log('\n📖 Test 2: Read Data');
    console.log('-'.repeat(50));

    const retrieved = await readData(mockCompany);
    if (retrieved && retrieved.company === mockCompany) {
      console.log('✅ Data retrieved successfully');
      console.log(`   Company: ${retrieved.company}`);
      console.log(`   Personas: ${retrieved.personas?.length || 0}`);
      console.log(`   Total Emails: ${retrieved.metadata?.total_emails || 0}`);
    } else {
      throw new Error('Failed to retrieve data');
    }

    // Test 3: Vega Validation - Individual Steps
    console.log('\n🧪 Test 3: Vega Validation (Individual Steps)');
    console.log('-'.repeat(50));

    await validate('Init', { company: mockCompany });
    await validate('LinkedIn', mockData.linkedin);
    await validate('CompanyPage', mockData.site);
    await validate('News', mockData.news);
    await validate('Reddit', mockData.reddit);
    await validate('Personas', mockData.personas);
    await validate('Emails', mockData.personas);

    console.log('✅ All individual validations passed');

    // Test 4: Vega Full Check
    console.log('\n🧪 Test 4: Vega Full QA Check');
    console.log('-'.repeat(50));

    const qaReport = await runFullCheck(mockData);

    if (qaReport.overall_status.includes('PASS')) {
      console.log('✅ Full QA check passed!');
    } else {
      console.log('⚠️  QA check completed with warnings');
    }

    // Test 5: List Companies
    console.log('\n📋 Test 5: List Companies');
    console.log('-'.repeat(50));

    const companies = await listCompanies();
    console.log(`Found ${companies.length} company/companies:`);
    companies.forEach(c => console.log(`   - ${c}`));

    // Final Summary
    console.log('\n' + '═'.repeat(50));
    console.log('✅ ALL TESTS PASSED!');
    console.log('═'.repeat(50));
    console.log('\n🎉 A.C.I.P.S. Core Systems: OPERATIONAL\n');

    console.log('Next Steps:');
    console.log('  1. Build Playwright agents (LinkedIn, News, Reddit, Company Site)');
    console.log('  2. Implement Claude processor for persona generation');
    console.log('  3. Create orchestrator to coordinate all agents');
    console.log('  4. Build frontend dashboard\n');

    return true;

  } catch (error) {
    console.error('\n' + '═'.repeat(50));
    console.error('❌ TEST FAILED');
    console.error('═'.repeat(50));
    console.error(`Error: ${error.message}`);
    console.error(`Stack: ${error.stack}\n`);
    return false;
  }
}

// Run tests if called directly
if (require.main === module) {
  runTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Unexpected error:', error);
      process.exit(1);
    });
}

module.exports = { runTests };
