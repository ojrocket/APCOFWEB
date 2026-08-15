const fs = require('fs');
const path = require('path');
const { getDb } = require('../db/schema');

const LLMS_TXT_PATH = path.join(__dirname, '..', '..', 'website', 'public', 'llms.txt');

function generateLlmsTxt() {
  try {
    const db = getDb();
    const domain = 'https://fisheries.ap.gov.in';

    const schemes = db.prepare("SELECT slug, title_en, summary_en FROM schemes WHERE status = 'published'").all();
    const notifications = db.prepare("SELECT slug, title_en, type FROM notifications WHERE status = 'published' LIMIT 10").all();
    const acts = db.prepare("SELECT slug, title_en, go_number FROM acts_gos WHERE status = 'published' LIMIT 10").all();
    db.close();

    let txt = `# Department of Fisheries, Government of Andhra Pradesh

This site provides information regarding fisheries development, aquaculture policies, welfare schemes, government orders (G.O.s), and notifications for fishermen and researchers in Andhra Pradesh.

## Main Routes
- [Home](${domain}/)
- [About Us](${domain}/about-us) - Department vision, mission, and background.
- [Organization Structure](${domain}/organization-structure) - Department directory and district offices.
- [Schemes & Subsidies](${domain}/schemes) - Subsidies and schemes for fish farmers.
- [Acts & G.O.s](${domain}/acts-and-gos) - Official government orders and legislative acts.
- [Notifications](${domain}/notifications) - Tenders, recruitments, and circulars.
- [Events & Gallery](${domain}/events-and-gallery) - Recent programs and gallery.
- [Publications](${domain}/publications) - Annual reports and statistics.
- [Right to Information](${domain}/rti) - RTI details and officers.
- [Contact Us](${domain}/contact-us) - Head office and district contact info.
- [Grievance Redressal](${domain}/grievance) - Form for submitting grievances.

## Current Welfare & Subsidy Schemes
`;

    schemes.forEach(s => {
      txt += `- [${s.title_en}](${domain}/schemes/${s.slug}): ${s.summary_en}\n`;
    });

    txt += '\n## Recent Government Orders & Acts\n';
    acts.forEach(a => {
      txt += `- [${a.title_en} (${a.go_number})](${domain}/acts-and-gos/${a.slug})\n`;
    });

    txt += '\n## Active Notifications & Announcements\n';
    notifications.forEach(n => {
      txt += `- [${n.title_en} (${n.type})](${domain}/notifications/${n.slug})\n`;
    });

    // Make sure public directory exists
    const publicDir = path.dirname(LLMS_TXT_PATH);
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    fs.writeFileSync(LLMS_TXT_PATH, txt, 'utf8');
    console.log('✓ llms.txt generated successfully at', LLMS_TXT_PATH);
  } catch (e) {
    console.error('Error generating llms.txt:', e);
  }
}

module.exports = { generateLlmsTxt };
