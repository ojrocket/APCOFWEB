const { triggerRegeneration } = require('./utils/regenerators');

console.log('Triggering sitemap.xml and llms.txt regeneration...');
triggerRegeneration();

// Wait for the async task to finish before exiting
setTimeout(() => {
  console.log('Done!');
  process.exit(0);
}, 2000);
