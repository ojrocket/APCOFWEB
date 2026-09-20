const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { adminOnly, editorOrAdmin } = require('../middleware/roles');

const router = express.Router();

function slugify(text) { return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
function saveVersion(db, recordId, data, userId) {
  db.prepare(`INSERT INTO content_versions (collection, record_id, data_json, changed_by) VALUES ('publications', ?, ?, ?)`).run(recordId, JSON.stringify(data), userId);
}

router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { status, category, year, search } = req.query;
    let query = 'SELECT p.*, u.display_name as author FROM publications p LEFT JOIN users u ON p.created_by = u.id';
    const conditions = []; const params = [];
    if (!req.headers.authorization) { conditions.push('p.status = ?'); params.push('published'); }
    else if (status) { conditions.push('p.status = ?'); params.push(status); }
    if (category) { conditions.push('p.category = ?'); params.push(category); }
    if (year) { conditions.push('p.year = ?'); params.push(year); }
    if (search) { conditions.push('(p.title_en LIKE ? OR p.title_te LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY p.year DESC, p.updated_at DESC';
    const publications = db.prepare(query).all(...params);
    db.close();
    res.json({ data: publications });
  } catch (err) { console.error('List publications error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/:slug', (req, res) => {
  try {
    const db = getDb();
    const pub = db.prepare('SELECT p.*, u.display_name as author FROM publications p LEFT JOIN users u ON p.created_by = u.id WHERE p.slug = ?').get(req.params.slug);
    db.close();
    if (!pub) return res.status(404).json({ error: 'Not found' });
    if (pub.status !== 'published' && !req.headers.authorization) return res.status(404).json({ error: 'Not found' });
    res.json({ data: pub });
  } catch (err) { console.error('Get publication error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const { title_en, title_te, year, category, pdf_path, cover_image, seo_title, seo_description } = req.body;
    const slug = req.body.slug || slugify(title_en);
    const result = db.prepare(`
      INSERT INTO publications (slug, title_en, title_te, year, category, pdf_path, cover_image, seo_title, seo_description, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)
    `).run(slug, title_en, title_te||'', year||'', category||'', pdf_path||'', cover_image||'', seo_title||'', seo_description||'', req.user.id);
    saveVersion(db, result.lastInsertRowid, req.body, req.user.id);
    const pub = db.prepare('SELECT * FROM publications WHERE id = ?').get(result.lastInsertRowid);
    db.close();
    res.status(201).json({ data: pub });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ error: 'Slug already exists' });
    console.error('Create publication error:', err); res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM publications WHERE id = ?').get(req.params.id);
    if (!existing) { db.close(); return res.status(404).json({ error: 'Not found' }); }
    const fields = ['title_en','title_te','year','category','pdf_path','cover_image','slug','seo_title','seo_description'];
    let status = req.body.status || existing.status;
    if (status === 'published' && req.user.role === 'editor') status = 'review';
    const values = fields.map(f => req.body[f] !== undefined ? req.body[f] : existing[f]);
    db.prepare(`
      UPDATE publications SET title_en=?, title_te=?, year=?, category=?, pdf_path=?, cover_image=?, slug=?, seo_title=?, seo_description=?,
        status=?, updated_at=datetime('now'),
        reviewed_by = CASE WHEN ? = 'published' THEN ? ELSE reviewed_by END,
        published_at = CASE WHEN ? = 'published' AND published_at IS NULL THEN datetime('now') ELSE published_at END
      WHERE id = ?
    `).run(...values, status, status, req.user.id, status, req.params.id);
    saveVersion(db, req.params.id, req.body, req.user.id);
    const pub = db.prepare('SELECT * FROM publications WHERE id = ?').get(req.params.id);
    db.close();
    res.json({ data: pub });
  } catch (err) { console.error('Update publication error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM publications WHERE id = ?').run(req.params.id);
    db.close();
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { console.error('Delete publication error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;
