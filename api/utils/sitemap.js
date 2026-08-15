const fs = require('fs');
const path = require('path');
const { getDb } = require('../db/schema');

const SITEMAP_XML_PATH = path.join(__dirname, '..', '..', 'website', 'public', 'sitemap.xml');

function generateSitemap() {
  try {
    const db = getDb();
    const domain = 'https://fisheries.ap.gov.in'; // Approved domain

    const pages = db.prepare("SELECT slug, updated_at FROM pages WHERE status = 'published'").all();
    const schemes = db.prepare("SELECT slug, updated_at FROM schemes WHERE status = 'published'").all();
    const acts = db.prepare("SELECT slug, updated_at FROM acts_gos WHERE status = 'published'").all();
    const notifications = db.prepare("SELECT slug, updated_at FROM notifications WHERE status = 'published'").all();
    const events = db.prepare("SELECT slug, updated_at FROM events WHERE status = 'published'").all();
    const publications = db.prepare("SELECT slug, updated_at FROM publications WHERE status = 'published'").all();
    db.close();

    const urls = [
      { loc: '', changefreq: 'daily', priority: '1.0' },
      { loc: '/about-us', changefreq: 'monthly', priority: '0.8' },
      { loc: '/about-us/vision-mission', changefreq: 'monthly', priority: '0.7' },
      { loc: '/organization-structure', changefreq: 'monthly', priority: '0.8' },
      { loc: '/organization-structure/district-offices', changefreq: 'monthly', priority: '0.7' },
      { loc: '/schemes', changefreq: 'daily', priority: '0.9' },
      { loc: '/acts-and-gos', changefreq: 'weekly', priority: '0.8' },
      { loc: '/notifications', changefreq: 'daily', priority: '0.9' },
      { loc: '/events-and-gallery', changefreq: 'weekly', priority: '0.7' },
      { loc: '/publications', changefreq: 'monthly', priority: '0.7' },
      { loc: '/rti', changefreq: 'yearly', priority: '0.5' },
      { loc: '/contact-us', changefreq: 'monthly', priority: '0.6' },
      { loc: '/grievance', changefreq: 'monthly', priority: '0.6' },
      { loc: '/sitemap', changefreq: 'weekly', priority: '0.5' }
    ];

    // Add content detail pages
    pages.forEach(p => { if (p.slug !== 'about-us' && p.slug !== 'vision-mission' && p.slug !== 'rti') urls.push({ loc: `/${p.slug}`, changefreq: 'weekly', priority: '0.6' }); });
    schemes.forEach(s => urls.push({ loc: `/schemes/${s.slug}`, changefreq: 'weekly', priority: '0.7' }));
    acts.forEach(a => urls.push({ loc: `/acts-and-gos/${a.slug}`, changefreq: 'weekly', priority: '0.6' }));
    notifications.forEach(n => urls.push({ loc: `/notifications/${n.slug}`, changefreq: 'weekly', priority: '0.6' }));
    events.forEach(e => urls.push({ loc: `/events-and-gallery/${e.slug}`, changefreq: 'weekly', priority: '0.5' }));
    publications.forEach(p => urls.push({ loc: `/publications/${p.slug}`, changefreq: 'weekly', priority: '0.5' }));

    // Auto-generate Telugu counterparts
    const teluguUrls = urls.map(u => ({
      loc: `/te${u.loc}`,
      changefreq: u.changefreq,
      priority: u.priority
    }));

    const allUrls = [...urls, ...teluguUrls];

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

    allUrls.forEach(u => {
      xml += '  <url>\n';
      xml += `    <loc>${domain}${u.loc}</loc>\n`;
      xml += `    <changefreq>${u.changefreq}</changefreq>\n`;
      xml += `    <priority>${u.priority}</priority>\n`;
      xml += '  </url>\n';
    });

    xml += '</urlset>';

    // Make sure public directory exists
    const publicDir = path.dirname(SITEMAP_XML_PATH);
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    fs.writeFileSync(SITEMAP_XML_PATH, xml, 'utf8');
    console.log('✓ sitemap.xml generated successfully at', SITEMAP_XML_PATH);
  } catch (e) {
    console.error('Error generating sitemap.xml:', e);
  }
}

module.exports = { generateSitemap };
