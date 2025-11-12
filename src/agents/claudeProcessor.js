const Anthropic = require('@anthropic-ai/sdk');
const { validate } = require('./vega');
require('dotenv').config();

/**
 * Claude Processor Agent
 * Generates buyer personas and personalized emails using Claude AI
 */

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_API_KEY
});

/**
 * Build buyer personas from collected data
 * @param {object} data - Combined data from all agents
 * @returns {Promise<Array>} Array of 7 personas
 */
async function personaBuilder(data) {
  try {
    console.log(`🧠 Claude Processor: Building personas for ${data.company || 'company'}...`);

    const prompt = buildPersonaPrompt(data);

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    const responseText = message.content[0].text;

    // Extract JSON from response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in Claude response');
    }

    const personas = JSON.parse(jsonMatch[0]);

    // Ensure exactly 7 personas
    if (personas.length < 7) {
      console.warn(`   ⚠️  Only ${personas.length} personas generated, padding to 7`);
      while (personas.length < 7) {
        personas.push(generateFallbackPersona(personas.length + 1));
      }
    }

    const finalPersonas = personas.slice(0, 7);

    console.log(`   ✅ Generated ${finalPersonas.length} buyer personas`);

    // Validate with Vega
    await validate('Personas', finalPersonas);

    return finalPersonas;

  } catch (error) {
    console.error(`   ❌ Persona building failed: ${error.message}`);
    console.log(`   ⚠️  Using fallback persona generation`);

    // Generate fallback personas from scraped data
    return generateFallbackPersonas(data);
  }
}

/**
 * Build prompt for persona generation
 * @param {object} data - Combined data
 * @returns {string}
 */
function buildPersonaPrompt(data) {
  return `You are a B2B sales research AI. Generate exactly 7 buyer personas for ${data.company || 'this company'}.

LINKEDIN DATA (names and titles):
${JSON.stringify(data.linkedin || [], null, 2)}

COMPANY WEBSITE TEAM:
${JSON.stringify(data.site || [], null, 2)}

RECENT NEWS:
${JSON.stringify(data.news || [], null, 2)}

REDDIT DISCUSSIONS (pain points):
${JSON.stringify(data.reddit || [], null, 2)}

Generate exactly 7 buyer personas. For each persona:
1. Use real names from the LinkedIn/website data provided
2. Include accurate job title
3. List 2-3 specific pain points based on Reddit discussions and news
4. Mention a recent activity or trigger event from the news
5. Keep it realistic and professional

Output ONLY a valid JSON array with this exact structure:
[
  {
    "first_name": "string",
    "last_name": "string",
    "title": "string",
    "company": "${data.company || 'Company'}",
    "key_pain_points": ["string", "string"],
    "recent_activity": "string"
  }
]

Do not include any explanation, only the JSON array.`;
}

/**
 * Generate emails for a persona
 * @param {object} persona - Single persona object
 * @returns {Promise<object>} Persona with emails attached
 */
async function emailGenerator(persona) {
  try {
    console.log(`   ✉️  Generating emails for ${persona.first_name} ${persona.last_name}...`);

    const prompt = buildEmailPrompt(persona);

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    const responseText = message.content[0].text;

    // Extract JSON from response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in email response');
    }

    const emails = JSON.parse(jsonMatch[0]);

    // Ensure at least 3 emails
    while (emails.length < 3) {
      emails.push(generateFallbackEmail(emails.length + 1, persona));
    }

    const personaWithEmails = {
      ...persona,
      emails: emails.slice(0, 3)
    };

    return personaWithEmails;

  } catch (error) {
    console.error(`   ❌ Email generation failed: ${error.message}`);

    // Return persona with fallback emails
    return {
      ...persona,
      emails: [
        generateFallbackEmail(1, persona),
        generateFallbackEmail(2, persona),
        generateFallbackEmail(3, persona)
      ]
    };
  }
}

/**
 * Build prompt for email generation
 * @param {object} persona - Persona object
 * @returns {string}
 */
function buildEmailPrompt(persona) {
  return `Generate 3 personalized outreach emails for this buyer persona:

NAME: ${persona.first_name} ${persona.last_name}
TITLE: ${persona.title}
COMPANY: ${persona.company}
PAIN POINTS: ${persona.key_pain_points?.join(', ') || 'N/A'}
RECENT ACTIVITY: ${persona.recent_activity || 'N/A'}

Create exactly 3 email variants:
1. TRIGGER-BASED: Reference their recent activity
2. PAIN-POINT: Address their specific challenges
3. VALUE-PROPOSITION: Lead with concrete benefits

Each email must:
- Be under 150 words
- Include a compelling subject line (under 60 characters)
- Start with a personalized first sentence
- Include a soft call-to-action
- Sound natural and conversational

Output ONLY a valid JSON array:
[
  {
    "variant": "Trigger-Based",
    "subject": "string",
    "first_sentence": "string",
    "body": "string",
    "cta": "string"
  },
  {
    "variant": "Pain-Point",
    "subject": "string",
    "first_sentence": "string",
    "body": "string",
    "cta": "string"
  },
  {
    "variant": "Value-Proposition",
    "subject": "string",
    "first_sentence": "string",
    "body": "string",
    "cta": "string"
  }
]

Do not include any explanation, only the JSON array.`;
}

/**
 * Generate fallback personas from data
 * @param {object} data - Combined data
 * @returns {Array}
 */
function generateFallbackPersonas(data) {
  const allPeople = [
    ...(data.linkedin || []),
    ...(data.site || [])
  ];

  const personas = allPeople.slice(0, 7).map((person, index) => {
    const [firstName, ...lastNameParts] = person.name.split(' ');
    const lastName = lastNameParts.join(' ') || 'Unknown';

    return {
      first_name: firstName,
      last_name: lastName,
      title: person.title,
      company: data.company || 'Company',
      key_pain_points: data.reddit?.slice(0, 2).map(r => r.pain_point) || ['General challenges'],
      recent_activity: data.news?.[0] || 'Recent company activity'
    };
  });

  // Pad to 7 if needed
  while (personas.length < 7) {
    personas.push(generateFallbackPersona(personas.length + 1));
  }

  return personas.slice(0, 7);
}

/**
 * Generate single fallback persona
 * @param {number} index - Persona number
 * @returns {object}
 */
function generateFallbackPersona(index) {
  const roles = ['VP Sales', 'Director Marketing', 'Head of Operations', 'CTO', 'CFO', 'Product Manager', 'Customer Success Manager'];
  const firstNames = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery'];

  return {
    first_name: firstNames[index % firstNames.length],
    last_name: 'Placeholder',
    title: roles[index % roles.length],
    company: 'Company',
    key_pain_points: ['Operational efficiency', 'Growth challenges'],
    recent_activity: 'Recent company updates'
  };
}

/**
 * Generate single fallback email
 * @param {number} variant - Email variant number
 * @param {object} persona - Persona object
 * @returns {object}
 */
function generateFallbackEmail(variant, persona) {
  const variants = ['Trigger-Based', 'Pain-Point', 'Value-Proposition'];
  const variantName = variants[variant - 1] || 'General';

  return {
    variant: variantName,
    subject: `Quick question, ${persona.first_name}`,
    first_sentence: `Hi ${persona.first_name}, noticed your role at ${persona.company}.`,
    body: `Hi ${persona.first_name},\n\nNoticed your role at ${persona.company}. Many ${persona.title}s we work with face similar challenges around ${persona.key_pain_points?.[0] || 'operational efficiency'}.\n\nWould you be open to a brief conversation?\n\nBest regards`,
    cta: 'Brief call'
  };
}

module.exports = {
  personaBuilder,
  emailGenerator
};
