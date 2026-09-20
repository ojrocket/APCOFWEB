const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { editorOrAdmin, adminOnly } = require('../middleware/roles');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const db = getDb();
    let query = 'SELECT * FROM district_offices';
    if (!req.headers.authorization) query += " WHERE status = 'published'";
    query += ' ORDER BY district ASC';
    const offices = db.prepare(query).all();
    db.close();
    res.json({ data: offices });
  } catch (err) { console.error('List offices error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const office = db.prepare('SELECT * FROM district_offices WHERE id = ?').get(req.params.id);
    db.close();
    if (!office) return res.status(404).json({ error: 'Not found' });
    res.json({ data: office });
  } catch (err) { console.error('Get office error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const { district, address, phone, email, map_link } = req.body;
    const result = db.prepare(`
      INSERT INTO district_offices (district, address, phone, email, map_link, status, created_by)
      VALUES (?, ?, ?, ?, ?, 'draft', ?)
    `).run(district, address||'', phone||'', email||'', map_link||'', req.user.id);
    const office = db.prepare('SELECT * FROM district_offices WHERE id = ?').get(result.lastInsertRowid);
    db.close();
    res.status(201).json({ data: office });
  } catch (err) { console.error('Create office error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

router.put('/:id', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM district_offices WHERE id = ?').get(req.params.id);
    if (!existing) { db.close(); return res.status(404).json({ error: 'Not found' }); }
    const { district, address, phone, email, map_link, status } = req.body;
    db.prepare(`
      UPDATE district_offices SET district=?, address=?, phone=?, email=?, map_link=?, status=?, updated_at=datetime('now')
      WHERE id = ?
    `).run(
      district||existing.district, address!==undefined?address:existing.address,
      phone!==undefined?phone:existing.phone, email!==undefined?email:existing.email,
      map_link!==undefined?map_link:existing.map_link, status||existing.status, req.params.id
    );
    const office = db.prepare('SELECT * FROM district_offices WHERE id = ?').get(req.params.id);
    db.close();
    res.json({ data: office });
  } catch (err) { console.error('Update office error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM district_offices WHERE id = ?').run(req.params.id);
    db.close();
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { console.error('Delete office error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;
