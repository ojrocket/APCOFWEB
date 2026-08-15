const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { anyRole, adminOnly } = require('../middleware/roles');

const router = express.Router();

function slugify(text) { return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
function saveVersion(db, recordId, data, userId) {
  db.prepare(`INSERT INTO content_versions (collection, record_id, data_json, changed_by) VALUES ('acts_gos', ?, ?, ?)`).run(recordId, JSON.stringify(data), userId);
}

// GET /api/acts
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { status, category, year, search } = req.query;
    let query = 'SELECT a.*, u.display_name as author FROM acts_gos a LEFT JOIN users u ON a.created_by = u.id';
    const conditions = []; const params = [];
    if (!req.headers.authorization) { conditions.push('a.status = ?'); params.push('published'); }
    else if (status) { conditions.push('a.status = ?'); params.push(status); }
    if (category) { conditions.push('a.category = ?'); params.push(category); }
    if (year) { conditions.push("strftime('%Y', a.date) = ?"); params.push(year); }
    if (search) { conditions.push('(a.title_en LIKE ? OR a.go_number LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY a.date DESC, a.updated_at DESC';
    const acts = db.prepare(query).all(...params);
    db.close();
    res.json({ data: acts });
  } catch (err) { console.error('List acts error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// GET /api/acts/:slug
router.get('/:slug', (req, res) => {
  try {
    const db = getDb();
    const act = db.prepare('SELECT a.*, u.display_name as author FROM acts_gos a LEFT JOIN users u ON a.created_by = u.id WHERE a.slug = ?').get(req.params.slug);
    db.close();
    if (!act) return res.status(404).json({ error: 'Not found' });
    if (act.status !== 'published' && !req.headers.authorization) return res.status(404).json({ error: 'Not found' });
    res.json({ data: act });
  } catch (err) { console.error('Get act error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// POST /api/acts
router.post('/', authMiddleware, anyRole, (req, res) => {
  try {
    const db = getDb();
    const { title_en, title_te, go_number, date, category, pdf_path, summary_en, summary_te, seo_title, seo_description, og_image } = req.body;
    const slug = req.body.slug || slugify(title_en);
    const result = db.prepare(`
      INSERT INTO acts_gos (slug, title_en, title_te, go_number, date, category, pdf_path, summary_en, summary_te, seo_title, seo_description, og_image, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)
    `).run(slug, title_en, title_te||'', go_number||'', date||null, category||'', pdf_path||'', summary_en||'', summary_te||'', seo_title||'', seo_description||'', og_image||'', req.user.id);
    saveVersion(db, result.lastInsertRowid, req.body, req.user.id);
    const act = db.prepare('SELECT * FROM acts_gos WHERE id = ?').get(result.lastInsertRowid);
    db.close();
    res.status(201).json({ data: act });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ error: 'Slug already exists' });
    console.error('Create act error:', err); res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/acts/:id
router.put('/:id', authMiddleware, anyRole, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM acts_gos WHERE id = ?').get(req.params.id);
    if (!existing) { db.close(); return res.status(404).json({ error: 'Not found' }); }
    const fields = ['title_en','title_te','go_number','date','category','pdf_path','summary_en','summary_te','slug','seo_title','seo_description','og_image'];
    let status = req.body.status || existing.status;
    if (status === 'published' && req.user.role === 'editor') status = 'review';
    const values = fields.map(f => req.body[f] !== undefined ? req.body[f] : existing[f]);
    db.prepare(`
      UPDATE acts_gos SET title_en=?, title_te=?, go_number=?, date=?, category=?, pdf_path=?, summary_en=?, summary_te=?,
        slug=?, seo_title=?, seo_description=?, og_image=?, status=?, updated_at=datetime('now'),
        reviewed_by = CASE WHEN ? = 'published' THEN ? ELSE reviewed_by END,
        published_at = CASE WHEN ? = 'published' AND published_at IS NULL THEN datetime('now') ELSE published_at END
      WHERE id = ?
    `).run(...values, status, status, req.user.id, status, req.params.id);
    saveVersion(db, req.params.id, req.body, req.user.id);
    const act = db.prepare('SELECT * FROM acts_gos WHERE id = ?').get(req.params.id);
    db.close();
    res.json({ data: act });
  } catch (err) { console.error('Update act error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// DELETE /api/acts/:id
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM acts_gos WHERE id = ?').run(req.params.id);
    db.close();
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { console.error('Delete act error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;
