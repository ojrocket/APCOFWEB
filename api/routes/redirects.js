const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { adminOnly } = require('../middleware/roles');

const router = express.Router();

// GET /api/redirects
router.get('/', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const redirects = db.prepare('SELECT * FROM redirects ORDER BY created_at DESC').all();
    db.close();
    res.json({ data: redirects });
  } catch (err) { console.error('List redirects error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// POST /api/redirects
router.post('/', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const { from_path, to_path, type } = req.body;
    if (!from_path || !to_path) return res.status(400).json({ error: 'from_path and to_path required' });
    const result = db.prepare('INSERT INTO redirects (from_path, to_path, type) VALUES (?, ?, ?)')
      .run(from_path, to_path, type || 301);
    const redirect = db.prepare('SELECT * FROM redirects WHERE id = ?').get(result.lastInsertRowid);
    db.close();
    res.status(201).json({ data: redirect });
  } catch (err) { console.error('Create redirect error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// PUT /api/redirects/:id
router.put('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const { from_path, to_path, type } = req.body;
    db.prepare('UPDATE redirects SET from_path=?, to_path=?, type=? WHERE id=?')
      .run(from_path, to_path, type || 301, req.params.id);
    const redirect = db.prepare('SELECT * FROM redirects WHERE id = ?').get(req.params.id);
    db.close();
    if (!redirect) return res.status(404).json({ error: 'Not found' });
    res.json({ data: redirect });
  } catch (err) { console.error('Update redirect error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// DELETE /api/redirects/:id
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM redirects WHERE id = ?').run(req.params.id);
    db.close();
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { console.error('Delete redirect error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;
