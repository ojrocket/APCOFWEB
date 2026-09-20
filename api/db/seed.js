const { getDb, initializeSchema } = require('./schema');
const bcrypt = require('bcryptjs');

function seed() {
  const db = getDb();
  initializeSchema(db);

  // Check if already seeded
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (userCount.count > 0) {
    console.log('Database already seeded. Skipping...');
    db.close();
    return;
  }

  console.log('Seeding database...');

  // Create default admin user
  const adminHash = bcrypt.hashSync('admin123', 10);
  const approverHash = bcrypt.hashSync('approver123', 10);
  const editorHash = bcrypt.hashSync('editor123', 10);
  const readerHash = bcrypt.hashSync('reader123', 10);

  const insertUser = db.prepare(`
    INSERT INTO users (username, email, password_hash, display_name, role)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertUser.run('admin', 'admin@fisheries.ap.gov.in', adminHash, 'Site Administrator', 'admin');
  insertUser.run('approver', 'approver@fisheries.ap.gov.in', approverHash, 'Content Approver', 'approver');
  insertUser.run('editor', 'editor@fisheries.ap.gov.in', editorHash, 'Content Editor', 'editor');
  insertUser.run('reader', 'reader@fisheries.ap.gov.in', readerHash, 'Library Reader', 'reader');

  console.log('  ✓ Users created (admin/admin123, approver/approver123, editor/editor123)');

  // Seed site settings
  const insertSetting = db.prepare(`
    INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)
  `);

  const settings = {
    site_name_en: 'Department of Fisheries, Government of Andhra Pradesh',
    site_name_te: 'ఆంధ్రప్రదేశ్ ప్రభుత్వ మత్స్యశాఖ',
    site_tagline_en: 'Empowering Fisheries, Enriching Livelihoods',
    site_tagline_te: 'మత్స్యసంపదను శక్తివంతం చేయడం, జీవనోపాధిని సుసంపన్నం చేయడం',
    contact_address: 'Department of Fisheries, 3rd Floor, APFDC Building, Opposite Indira Gandhi Municipal Stadium, M.G. Road, Vijayawada - 520010, Andhra Pradesh, India',
    contact_phone: '+91-0866-2578382',
    contact_email: 'commr-fisheries@ap.gov.in',
    social_twitter: 'https://twitter.com/APFisheries',
    social_facebook: '',
    social_youtube: '',
    default_og_image: '',
    analytics_id: '',
    header_nav: JSON.stringify([
      { label_en: 'Home', label_te: 'హోమ్', href: '/' },
      { label_en: 'About Us', label_te: 'మా గురించి', href: '/about-us' },
      { label_en: 'Organization', label_te: 'సంస్థ', href: '/organization-structure' },
      { label_en: 'Schemes', label_te: 'పథకాలు', href: '/schemes' },
      { label_en: 'Acts & G.O.s', label_te: 'చట్టాలు & జీ.ఓ.లు', href: '/acts-and-gos' },
      { label_en: 'Notifications', label_te: 'నోటిఫికేషన్లు', href: '/notifications' },
      { label_en: 'Events & Gallery', label_te: 'ఈవెంట్లు & గ్యాలరీ', href: '/events-and-gallery' },
      { label_en: 'Publications', label_te: 'ప్రచురణలు', href: '/publications' },
      { label_en: 'Contact', label_te: 'సంప్రదించండి', href: '/contact-us' }
    ]),
    footer_nav: JSON.stringify([
      { label_en: 'RTI', label_te: 'ఆర్.టి.ఐ', href: '/rti' },
      { label_en: 'Grievance', label_te: 'ఫిర్యాదు', href: '/grievance' },
      { label_en: 'Sitemap', label_te: 'సైట్‌మ్యాప్', href: '/sitemap' }
    ]),
    robots_allow_list: JSON.stringify([
      'Googlebot', 'Bingbot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Slurp', 'DuckDuckBot'
    ])
  };

  for (const [key, value] of Object.entries(settings)) {
    insertSetting.run(key, value);
  }
  console.log('  ✓ Site settings seeded');

  // Seed sample pages
  const insertPage = db.prepare(`
    INSERT INTO pages (slug, title_en, title_te, body_en, body_te, seo_title, seo_description, status, created_by, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
  `);

  insertPage.run(
    'about-us',
    'About the Department of Fisheries',
    'మత్స్యశాఖ గురించి',
    '<h2>About Us</h2><p>The Department of Fisheries, Government of Andhra Pradesh, is responsible for the development and management of fisheries resources in the state. Andhra Pradesh has a coastline of 974 km and has vast inland water resources including rivers, reservoirs, tanks and ponds.</p><h3>Our Mission</h3><p>To promote sustainable development of fisheries sector for enhancing fish production, productivity and ensuring livelihood security to the fishing community.</p><h3>Andhra Pradesh Fisheries at a Glance</h3><p>Andhra Pradesh is the leading state in fish and shrimp production in India. The state contributes significantly to the country\'s total fish production through both marine and inland fisheries.</p>',
    '<h2>మా గురించి</h2><p>ఆంధ్రప్రదేశ్ ప్రభుత్వ మత్స్యశాఖ, రాష్ట్రంలోని మత్స్య వనరుల అభివృద్ధి మరియు నిర్వహణకు బాధ్యత వహిస్తుంది. ఆంధ్రప్రదేశ్‌కు 974 కి.మీ. తీరప్రాంతం ఉంది మరియు నదులు, జలాశయాలు, చెరువులు మరియు కుంటలతో సహా విస్తారమైన అంతర్గత జల వనరులు ఉన్నాయి.</p>',
    'About - Department of Fisheries, Government of Andhra Pradesh',
    'Learn about the Department of Fisheries, Government of Andhra Pradesh, responsible for fisheries development with 974 km coastline.',
    'published', 1
  );

  insertPage.run(
    'vision-mission',
    'Vision & Mission',
    'విజన్ & మిషన్',
    '<h2>Our Vision</h2><p>To make Andhra Pradesh a global leader in sustainable fish production while ensuring the socio-economic well-being of the fishing community.</p><h2>Our Mission</h2><ul><li>Enhance fish production through scientific management of aquatic resources</li><li>Promote aquaculture development in inland areas</li><li>Strengthen marine fisheries through deep-sea fishing initiatives</li><li>Improve post-harvest infrastructure and value chain</li><li>Ensure welfare and livelihood security of fisherfolk</li></ul>',
    '<h2>మా దార్శనికత</h2><p>మత్స్యకార సమాజం యొక్క సామాజిక-ఆర్థిక శ్రేయస్సును నిర్ధారిస్తూ, సుస్థిర చేపల ఉత్పత్తిలో ఆంధ్రప్రదేశ్‌ను ప్రపంచ నాయకుడిగా చేయడం.</p>',
    'Vision & Mission - Department of Fisheries, AP',
    'Vision and mission of the Department of Fisheries, Government of Andhra Pradesh - leading sustainable fish production.',
    'published', 1
  );

  insertPage.run(
    'rti',
    'Right to Information (RTI)',
    'సమాచార హక్కు (RTI)',
    '<h2>Right to Information</h2><p>Under the Right to Information Act, 2005, citizens can request information from the Department of Fisheries. The following officers have been designated for RTI purposes:</p><h3>Public Information Officer</h3><p>The Commissioner of Fisheries is the designated Public Information Officer for the department.</p><h3>How to File an RTI Request</h3><p>RTI applications can be submitted in writing or electronically through the RTI Online portal.</p>',
    '<h2>సమాచార హక్కు</h2><p>సమాచార హక్కు చట్టం, 2005 ప్రకారం, పౌరులు మత్స్యశాఖ నుండి సమాచారాన్ని అభ్యర్థించవచ్చు.</p>',
    'RTI - Department of Fisheries, AP',
    'Right to Information details for the Department of Fisheries, Government of Andhra Pradesh.',
    'published', 1
  );

  console.log('  ✓ Sample pages seeded');

  // Seed sample schemes
  const insertScheme = db.prepare(`
    INSERT INTO schemes (slug, title_en, title_te, summary_en, summary_te, eligibility_en, benefits_en, category, status, created_by, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
  `);

  insertScheme.run(
    'pmmsy',
    'Pradhan Mantri Matsya Sampada Yojana (PMMSY)',
    'ప్రధాన మంత్రి మత్స్య సంపద యోజన (PMMSY)',
    'A flagship scheme for focused and sustainable development of fisheries sector in the country with an estimated investment of Rs. 20,050 crores for a period of 5 years from FY 2020-21 to FY 2024-25.',
    'దేశంలో మత్స్య రంగం యొక్క దృష్టి మరియు సుస్థిర అభివృద్ధి కోసం ఒక ప్రధాన పథకం.',
    'All fish farmers, fish workers, fish vendors, fisheries cooperatives, SHGs, fisheries federations, entrepreneurs, private firms, and other eligible entities.',
    'Financial assistance for fish production, productivity, quality, infrastructure, post-harvest management, and fisheries management.',
    'central',
    'published', 1
  );

  insertScheme.run(
    'fishermen-housing',
    'Fishermen Housing Scheme',
    'మత్స్యకారుల గృహ పథకం',
    'Housing assistance for fishermen families living in kutcha houses or homeless fishermen in coastal areas of Andhra Pradesh.',
    'ఆంధ్రప్రదేశ్ తీర ప్రాంతాలలో కచ్చా ఇళ్లలో నివసించే లేదా నిరాశ్రయులైన మత్స్యకారుల కుటుంబాలకు గృహ సహాయం.',
    'Fishermen families in coastal areas with BPL status or living in kutcha houses.',
    'Financial assistance up to Rs. 3.00 lakhs per house for construction of permanent houses.',
    'state',
    'published', 1
  );

  insertScheme.run(
    'diesel-subsidy',
    'Diesel Subsidy for Mechanized Fishing Boats',
    'యాంత్రిక ఫిషింగ్ బోట్లకు డీజిల్ సబ్సిడీ',
    'Subsidy on diesel for mechanized fishing boats to reduce the cost of fishing operations and support marine fishermen.',
    'ఫిషింగ్ కార్యకలాపాల వ్యయాన్ని తగ్గించడానికి మరియు సముద్ర మత్స్యకారులకు మద్దతు ఇవ్వడానికి యాంత్రిక ఫిషింగ్ బోట్లకు డీజిల్‌పై సబ్సిడీ.',
    'Owners of mechanized fishing boats registered in Andhra Pradesh.',
    'Subsidy on High Speed Diesel (HSD) used for fishing operations.',
    'subsidy',
    'published', 1
  );

  console.log('  ✓ Sample schemes seeded');

  // Seed sample notifications
  const insertNotification = db.prepare(`
    INSERT INTO notifications (slug, title_en, title_te, type, body_en, publish_date, status, created_by, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
  `);

  insertNotification.run(
    'fishing-ban-2026',
    'Annual Fishing Ban Period 2026 - East Coast',
    'వార్షిక ఫిషింగ్ నిషేధ కాలం 2026 - తూర్పు తీరం',
    'circular',
    'The annual fishing ban for the East Coast will be in effect from 15th April to 14th June 2026. All mechanized fishing vessels are prohibited from operating during this period.',
    '2026-03-15',
    'published', 1
  );

  insertNotification.run(
    'recruitment-2026',
    'Recruitment of Fishery Development Officers - 2026',
    'మత్స్య అభివృద్ధి అధికారుల నియామకం - 2026',
    'recruitment',
    'Applications are invited for the recruitment of Fishery Development Officers in the Department of Fisheries, Government of Andhra Pradesh.',
    '2026-07-01',
    'published', 1
  );

  console.log('  ✓ Sample notifications seeded');

  // Seed sample district offices
  const insertDistrict = db.prepare(`
    INSERT INTO district_offices (district, address, phone, email, status, created_by)
    VALUES (?, ?, ?, ?, 'published', 1)
  `);

  const districts = [
    ['Visakhapatnam', 'Office of the Assistant Director of Fisheries, Visakhapatnam', '0891-2567890', 'adf-vsp@fisheries.ap.gov.in'],
    ['East Godavari', 'Office of the Assistant Director of Fisheries, Kakinada', '0884-2345678', 'adf-egd@fisheries.ap.gov.in'],
    ['West Godavari', 'Office of the Assistant Director of Fisheries, Eluru', '08812-234567', 'adf-wgd@fisheries.ap.gov.in'],
    ['Krishna', 'Office of the Assistant Director of Fisheries, Machilipatnam', '08672-234567', 'adf-krs@fisheries.ap.gov.in'],
    ['Guntur', 'Office of the Assistant Director of Fisheries, Guntur', '0863-2345678', 'adf-gnt@fisheries.ap.gov.in'],
    ['Prakasam', 'Office of the Assistant Director of Fisheries, Ongole', '08592-234567', 'adf-pkm@fisheries.ap.gov.in'],
    ['Nellore', 'Office of the Assistant Director of Fisheries, Nellore', '0861-2345678', 'adf-nlr@fisheries.ap.gov.in'],
    ['Srikakulam', 'Office of the Assistant Director of Fisheries, Srikakulam', '08942-234567', 'adf-skm@fisheries.ap.gov.in'],
  ];

  for (const [district, address, phone, email] of districts) {
    insertDistrict.run(district, address, phone, email);
  }

  console.log('  ✓ District offices seeded');

  // Seed sample org structure
  const insertOrg = db.prepare(`
    INSERT INTO org_structure (name, designation, office, contact, email, sort_order, status, created_by)
    VALUES (?, ?, ?, ?, ?, ?, 'published', 1)
  `);

  insertOrg.run('Commissioner of Fisheries', 'Commissioner', 'Head Office, Vijayawada', '0866-2578382', 'commr-fisheries@ap.gov.in', 1);
  insertOrg.run('Joint Director of Fisheries', 'Joint Director', 'Head Office, Vijayawada', '0866-2578383', 'jd-fisheries@ap.gov.in', 2);
  insertOrg.run('Deputy Director of Fisheries (Marine)', 'Deputy Director', 'Head Office, Vijayawada', '0866-2578384', 'dd-marine@ap.gov.in', 3);
  insertOrg.run('Deputy Director of Fisheries (Inland)', 'Deputy Director', 'Head Office, Vijayawada', '0866-2578385', 'dd-inland@ap.gov.in', 4);

  console.log('  ✓ Org structure seeded');

  // Seed sample events
  const insertEvent = db.prepare(`
    INSERT INTO events (slug, title_en, title_te, date, location_en, description_en, status, created_by, published_at)
    VALUES (?, ?, ?, ?, ?, ?, 'published', 1, datetime('now'))
  `);

  insertEvent.run(
    'world-fisheries-day-2026',
    'World Fisheries Day Celebrations 2026',
    'ప్రపంచ మత్స్య దినోత్సవం 2026',
    '2026-11-21',
    'Visakhapatnam, Andhra Pradesh',
    'The Department of Fisheries will celebrate World Fisheries Day on November 21, 2026 with various programs and events highlighting the importance of fisheries sector.'
  );

  console.log('  ✓ Sample events seeded');

  // Seed publications — 24 fisheries-related books across 7 categories
  const insertPublication = db.prepare(`
    INSERT INTO publications (slug, title_en, title_te, year, category, pdf_path, seo_title, seo_description, status, created_by, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', 1, datetime('now'))
  `);

  // ─── Annual Administrative Reports (4 books) ───
  insertPublication.run(
    'annual-report-2025-26', 'Annual Administrative Report 2025-26', 'వార్షిక పరిపాలన నివేదిక 2025-26', '2026', 'annual_report',
    '', 'Annual Administrative Report 2025-26 | AP Fisheries', 'Official annual administrative report of the Department of Fisheries, AP for the year 2025-26.'
  );
  insertPublication.run(
    'annual-report-2024-25', 'Annual Administrative Report 2024-25', 'వార్షిక పరిపాలన నివేదిక 2024-25', '2025', 'annual_report',
    '', 'Annual Administrative Report 2024-25 | AP Fisheries', 'Official annual administrative report of the Department of Fisheries, AP for the year 2024-25.'
  );
  insertPublication.run(
    'annual-report-2023-24', 'Annual Administrative Report 2023-24', 'వార్షిక పరిపాలన నివేదిక 2023-24', '2024', 'annual_report',
    '', 'Annual Administrative Report 2023-24 | AP Fisheries', 'Official annual administrative report of the Department of Fisheries, AP for the year 2023-24.'
  );
  insertPublication.run(
    'annual-report-2022-23', 'Annual Administrative Report 2022-23', 'వార్షిక పరిపాలన నివేదిక 2022-23', '2023', 'annual_report',
    '', 'Annual Administrative Report 2022-23 | AP Fisheries', 'Official annual administrative report of the Department of Fisheries, AP for the year 2022-23.'
  );

  // ─── Fisheries Statistics (3 books) ───
  insertPublication.run(
    'fisheries-statistics-2026', 'Andhra Pradesh Fisheries Statistics 2026', 'ఆంధ్రప్రదేశ్ మత్స్య గణాంకాలు 2026', '2026', 'statistics',
    '', 'AP Fisheries Statistics 2026', 'Comprehensive fisheries statistics for Andhra Pradesh covering fish production, exports, and aquaculture data.'
  );
  insertPublication.run(
    'fisheries-statistics-2025', 'Andhra Pradesh Fisheries Statistics 2025', 'ఆంధ్రప్రదేశ్ మత్స్య గణాంకాలు 2025', '2025', 'statistics',
    '', 'AP Fisheries Statistics 2025', 'State-level fisheries statistics covering marine and inland fish production data for 2025.'
  );
  insertPublication.run(
    'fish-production-atlas', 'Fish Production Atlas of Andhra Pradesh', 'ఆంధ్రప్రదేశ్ చేపల ఉత్పత్తి అట్లాస్', '2024', 'statistics',
    '', 'Fish Production Atlas of AP', 'District-wise fish production atlas with maps, charts, and data tables for Andhra Pradesh.'
  );

  // ─── Aquaculture & Fish Farming (4 books) ───
  insertPublication.run(
    'shrimp-farming-best-practices', 'Best Practices in Shrimp Farming', 'రొయ్యల పెంపకంలో ఉత్తమ పద్ధతులు', '2025', 'aquaculture',
    '', 'Shrimp Farming Best Practices | AP Fisheries', 'Guide to best management practices for sustainable shrimp farming in Andhra Pradesh.'
  );
  insertPublication.run(
    'freshwater-aquaculture-handbook', 'Freshwater Aquaculture in Andhra Pradesh', 'ఆంధ్రప్రదేశ్‌లో మంచినీటి జల సాగు', '2024', 'aquaculture',
    '', 'Freshwater Aquaculture Handbook | AP Fisheries', 'Comprehensive guide to freshwater fish culture including carp, tilapia, and pangasius farming.'
  );
  insertPublication.run(
    'fish-seed-production-manual', 'Fish Seed Production and Hatchery Management', 'చేపల విత్తన ఉత్పత్తి మరియు హ్యాచరీ నిర్వహణ', '2024', 'aquaculture',
    '', 'Fish Seed Production Manual | AP Fisheries', 'Technical manual on fish seed production, hatchery operations, and broodstock management.'
  );
  insertPublication.run(
    'integrated-fish-farming', 'Integrated Fish Farming Systems', 'సమగ్ర చేపల పెంపకం విధానాలు', '2023', 'aquaculture',
    '', 'Integrated Fish Farming | AP Fisheries', 'Guide to integrated fish-rice, fish-poultry, and fish-vegetable farming systems.'
  );

  // ─── Marine Fisheries (3 books) ───
  insertPublication.run(
    'marine-fisheries-census-2025', 'Marine Fisheries Census of Andhra Pradesh 2025', 'ఆంధ్రప్రదేశ్ సముద్ర మత్స్య జనగణన 2025', '2025', 'marine',
    '', 'Marine Fisheries Census 2025 | AP', 'Complete marine fisheries census data including fishing villages, mechanized boats, and fisherfolk population.'
  );
  insertPublication.run(
    'deep-sea-fishing-guide', 'Deep Sea Fishing Operations — A Technical Guide', 'లోతైన సముద్ర ఫిషింగ్ కార్యకలాపాలు — సాంకేతిక మార్గదర్శి', '2024', 'marine',
    '', 'Deep Sea Fishing Guide | AP Fisheries', 'Technical guide for deep-sea fishing operations along the East Coast of India.'
  );
  insertPublication.run(
    'coastal-resource-management', 'Coastal Fisheries Resource Management', 'తీర మత్స్య వనరుల నిర్వహణ', '2023', 'marine',
    '', 'Coastal Resource Management | AP Fisheries', 'Strategies for sustainable management of coastal fisheries resources in Andhra Pradesh.'
  );

  // ─── Policy & Guidelines (3 books) ───
  insertPublication.run(
    'state-fisheries-policy-2025', 'Andhra Pradesh State Fisheries Policy 2025', 'ఆంధ్రప్రదేశ్ రాష్ట్ర మత్స్య విధానం 2025', '2025', 'policy',
    '', 'AP State Fisheries Policy 2025', 'Official state fisheries policy framework for sustainable development of the fisheries sector.'
  );
  insertPublication.run(
    'aquaculture-regulatory-framework', 'Aquaculture Regulatory Framework and Guidelines', 'జల సాగు నియంత్రణ ఫ్రేమ్‌వర్క్ మరియు మార్గదర్శకాలు', '2024', 'policy',
    '', 'Aquaculture Regulatory Framework | AP', 'Regulatory guidelines for aquaculture operations, licensing, and environmental compliance.'
  );
  insertPublication.run(
    'fishing-ban-guidelines', 'Seasonal Fishing Ban — Guidelines and Procedures', 'సీజనల్ ఫిషింగ్ నిషేధం — మార్గదర్శకాలు మరియు విధానాలు', '2024', 'policy',
    '', 'Fishing Ban Guidelines | AP Fisheries', 'Official guidelines for the annual seasonal fishing ban along the East Coast.'
  );

  // ─── Research & Technical Reports (4 books) ───
  insertPublication.run(
    'fish-disease-management', 'Fish Disease Identification and Management', 'చేపల వ్యాధి గుర్తింపు మరియు నిర్వహణ', '2025', 'research',
    '', 'Fish Disease Management | AP Fisheries', 'Research report on common fish diseases, diagnostics, and treatment protocols for aquaculture.'
  );
  insertPublication.run(
    'climate-change-fisheries-impact', 'Impact of Climate Change on Fisheries in Andhra Pradesh', 'ఆంధ్రప్రదేశ్‌లో మత్స్యసంపదపై వాతావరణ మార్పు ప్రభావం', '2025', 'research',
    '', 'Climate Change Impact on AP Fisheries', 'Research findings on climate change effects on fish stocks, breeding patterns, and coastal livelihoods.'
  );
  insertPublication.run(
    'fish-feed-nutrition-study', 'Advances in Fish Feed and Nutrition', 'చేపల మేత మరియు పోషణలో పురోగతి', '2024', 'research',
    '', 'Fish Feed and Nutrition Research | AP', 'Latest research on formulated fish feeds, nutritional requirements, and cost-effective feeding strategies.'
  );
  insertPublication.run(
    'biodiversity-aquatic-ecosystems', 'Biodiversity of Aquatic Ecosystems in AP', 'ఆంధ్రప్రదేశ్ జల పర్యావరణ వ్యవస్థల జీవవైవిధ్యం', '2023', 'research',
    '', 'Aquatic Biodiversity Report | AP Fisheries', 'Comprehensive survey of biodiversity in rivers, reservoirs, and coastal waters of Andhra Pradesh.'
  );

  // ─── Handbooks & Manuals (3 books) ───
  insertPublication.run(
    'fishermen-welfare-schemes-guide', 'Fishermen Welfare Schemes — A Complete Guide', 'మత్స్యకారుల సంక్షేమ పథకాలు — సంపూర్ణ మార్గదర్శి', '2025', 'handbook',
    '', 'Fishermen Welfare Schemes Guide | AP', 'Comprehensive handbook covering all welfare schemes available for fishermen in Andhra Pradesh.'
  );
  insertPublication.run(
    'fish-processing-quality-manual', 'Fish Processing and Quality Control Manual', 'చేపల ప్రాసెసింగ్ మరియు నాణ్యత నియంత్రణ మాన్యువల్', '2024', 'handbook',
    '', 'Fish Processing Quality Manual | AP', 'Training manual on fish handling, processing techniques, and HACCP quality standards.'
  );
  insertPublication.run(
    'fisheries-extension-officers-manual', 'Fisheries Extension Officers Field Manual', 'మత్స్య విస్తరణ అధికారుల క్షేత్ర మాన్యువల్', '2024', 'handbook',
    '', 'Extension Officers Field Manual | AP Fisheries', 'Field manual for fisheries extension officers covering extension methodologies and field protocols.'
  );

  console.log('  ✓ Sample publications seeded (24 books across 7 categories)');

  db.close();
  console.log('\n✅ Database seeded successfully!');
  console.log('   Database location: data/fisheries.db');
  console.log('   Default credentials:');
  console.log('     Admin:    admin / admin123');
  console.log('     Approver: approver / approver123');
  console.log('     Editor:   editor / editor123');
}

seed();
