const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { adminOnly } = require('../middleware/roles');

const router = express.Router();

// GET /api/settings - Get all settings (public for website, full for admin)
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const settings = db.prepare('SELECT * FROM site_settings').all();
    db.close();
    const result = {};
    settings.forEach(s => { result[s.key] = s.value; });
    res.json({ data: result });
  } catch (err) { console.error('Get settings error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// PUT /api/settings - Update settings (admin only)
router.put('/', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const upsert = db.prepare('INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime(\'now\'))');
    const updateMany = db.transaction((entries) => {
      for (const [key, value] of Object.entries(entries)) {
        upsert.run(key, typeof value === 'object' ? JSON.stringify(value) : value);
      }
    });
    updateMany(req.body);
    const settings = db.prepare('SELECT * FROM site_settings').all();
    db.close();
    const result = {};
    settings.forEach(s => { result[s.key] = s.value; });
    res.json({ data: result, message: 'Settings updated' });
  } catch (err) { console.error('Update settings error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;
