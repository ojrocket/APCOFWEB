const { generateSitemap } = require('./sitemap');
const { generateLlmsTxt } = require('./llmstxt');

function triggerRegeneration() {
  // Run asynchronously to not block API response
  setTimeout(() => {
    try {
      generateSitemap();
      generateLlmsTxt();
      console.log('✓ Public sitemap.xml and llms.txt regenerated');
    } catch (e) {
      console.error('Error during automatic sitemap/llms regeneration:', e);
    }
  }, 100);
}

module.exports = { triggerRegeneration };
