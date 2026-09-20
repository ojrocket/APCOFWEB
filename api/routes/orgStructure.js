const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { editorOrAdmin, adminOnly } = require('../middleware/roles');

const router = express.Router();

// GET /api/org-structure
router.get('/', (req, res) => {
  try {
    const db = getDb();
    let query = 'SELECT * FROM org_structure';
    if (!req.headers.authorization) query += " WHERE status = 'published'";
    query += ' ORDER BY sort_order ASC';
    const staff = db.prepare(query).all();
    db.close();
    res.json({ data: staff });
  } catch (err) { console.error('List org error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// GET /api/org-structure/:id
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const person = db.prepare('SELECT * FROM org_structure WHERE id = ?').get(req.params.id);
    db.close();
    if (!person) return res.status(404).json({ error: 'Not found' });
    res.json({ data: person });
  } catch (err) { console.error('Get org error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// POST /api/org-structure
router.post('/', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const { name, designation, office, contact, email, photo_path, sort_order } = req.body;
    const result = db.prepare(`
      INSERT INTO org_structure (name, designation, office, contact, email, photo_path, sort_order, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?)
    `).run(name, designation||'', office||'', contact||'', email||'', photo_path||'', sort_order||0, req.user.id);
    const person = db.prepare('SELECT * FROM org_structure WHERE id = ?').get(result.lastInsertRowid);
    db.close();
    res.status(201).json({ data: person });
  } catch (err) { console.error('Create org error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// PUT /api/org-structure/:id
router.put('/:id', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM org_structure WHERE id = ?').get(req.params.id);
    if (!existing) { db.close(); return res.status(404).json({ error: 'Not found' }); }
    const { name, designation, office, contact, email, photo_path, sort_order, status } = req.body;
    let newStatus = status || existing.status;
    db.prepare(`
      UPDATE org_structure SET name=?, designation=?, office=?, contact=?, email=?, photo_path=?, sort_order=?, status=?, updated_at=datetime('now')
      WHERE id = ?
    `).run(
      name||existing.name, designation!==undefined?designation:existing.designation,
      office!==undefined?office:existing.office, contact!==undefined?contact:existing.contact,
      email!==undefined?email:existing.email, photo_path!==undefined?photo_path:existing.photo_path,
      sort_order!==undefined?sort_order:existing.sort_order, newStatus, req.params.id
    );
    const person = db.prepare('SELECT * FROM org_structure WHERE id = ?').get(req.params.id);
    db.close();
    res.json({ data: person });
  } catch (err) { console.error('Update org error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// DELETE /api/org-structure/:id
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM org_structure WHERE id = ?').run(req.params.id);
    db.close();
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { console.error('Delete org error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;
