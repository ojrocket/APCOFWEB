const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { anyRole, approverOrAdmin, adminOnly } = require('../middleware/roles');

const router = express.Router();

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function saveVersion(db, recordId, data, userId) {
  db.prepare(`INSERT INTO content_versions (collection, record_id, data_json, changed_by) VALUES ('schemes', ?, ?, ?)`)
    .run(recordId, JSON.stringify(data), userId);
}

// GET /api/schemes
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { status, category, search } = req.query;
    let query = 'SELECT s.*, u.display_name as author FROM schemes s LEFT JOIN users u ON s.created_by = u.id';
    const conditions = [];
    const params = [];

    if (!req.headers.authorization) {
      conditions.push('s.status = ?');
      params.push('published');
    } else if (status) {
      conditions.push('s.status = ?');
      params.push(status);
    }

    if (category) { conditions.push('s.category = ?'); params.push(category); }
    if (search) {
      conditions.push('(s.title_en LIKE ? OR s.title_te LIKE ? OR s.summary_en LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY s.updated_at DESC';

    const schemes = db.prepare(query).all(...params);
    db.close();
    res.json({ data: schemes });
  } catch (err) {
    console.error('List schemes error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/schemes/:slug
router.get('/:slug', (req, res) => {
  try {
    const db = getDb();
    const scheme = db.prepare('SELECT s.*, u.display_name as author FROM schemes s LEFT JOIN users u ON s.created_by = u.id WHERE s.slug = ?').get(req.params.slug);
    db.close();
    if (!scheme) return res.status(404).json({ error: 'Scheme not found' });
    if (scheme.status !== 'published' && !req.headers.authorization) {
      return res.status(404).json({ error: 'Scheme not found' });
    }
    res.json({ data: scheme });
  } catch (err) {
    console.error('Get scheme error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/schemes
router.post('/', authMiddleware, anyRole, (req, res) => {
  try {
    const db = getDb();
    const { title_en, title_te, summary_en, summary_te, eligibility_en, eligibility_te, benefits_en, benefits_te,
      documents_required, application_link, category, effective_from, effective_to, seo_title, seo_description, og_image } = req.body;
    const slug = req.body.slug || slugify(title_en);

    const result = db.prepare(`
      INSERT INTO schemes (slug, title_en, title_te, summary_en, summary_te, eligibility_en, eligibility_te,
        benefits_en, benefits_te, documents_required, application_link, category, effective_from, effective_to,
        seo_title, seo_description, og_image, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)
    `).run(slug, title_en, title_te || '', summary_en || '', summary_te || '', eligibility_en || '', eligibility_te || '',
      benefits_en || '', benefits_te || '', documents_required || '', application_link || '', category || '',
      effective_from || null, effective_to || null, seo_title || '', seo_description || '', og_image || '', req.user.id);

    saveVersion(db, result.lastInsertRowid, req.body, req.user.id);
    const scheme = db.prepare('SELECT * FROM schemes WHERE id = ?').get(result.lastInsertRowid);
    db.close();
    res.status(201).json({ data: scheme });
  } catch (err) {
    console.error('Create scheme error:', err);
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ error: 'Scheme slug already exists' });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/schemes/:id
router.put('/:id', authMiddleware, anyRole, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM schemes WHERE id = ?').get(req.params.id);
    if (!existing) { db.close(); return res.status(404).json({ error: 'Scheme not found' }); }

    const fields = ['title_en', 'title_te', 'summary_en', 'summary_te', 'eligibility_en', 'eligibility_te',
      'benefits_en', 'benefits_te', 'documents_required', 'application_link', 'category',
      'effective_from', 'effective_to', 'slug', 'seo_title', 'seo_description', 'og_image'];

    let status = req.body.status || existing.status;
    if (status === 'published' && req.user.role === 'editor') status = 'review';

    const values = fields.map(f => req.body[f] !== undefined ? req.body[f] : existing[f]);

    db.prepare(`
      UPDATE schemes SET
        title_en=?, title_te=?, summary_en=?, summary_te=?, eligibility_en=?, eligibility_te=?,
        benefits_en=?, benefits_te=?, documents_required=?, application_link=?, category=?,
        effective_from=?, effective_to=?, slug=?, seo_title=?, seo_description=?, og_image=?,
        status=?, updated_at=datetime('now'),
        reviewed_by = CASE WHEN ? = 'published' THEN ? ELSE reviewed_by END,
        published_at = CASE WHEN ? = 'published' AND published_at IS NULL THEN datetime('now') ELSE published_at END
      WHERE id = ?
    `).run(...values, status, status, req.user.id, status, req.params.id);

    saveVersion(db, req.params.id, req.body, req.user.id);
    const scheme = db.prepare('SELECT * FROM schemes WHERE id = ?').get(req.params.id);
    db.close();
    res.json({ data: scheme });
  } catch (err) {
    console.error('Update scheme error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/schemes/:id
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM schemes WHERE id = ?').run(req.params.id);
    db.close();
    if (result.changes === 0) return res.status(404).json({ error: 'Scheme not found' });
    res.json({ message: 'Scheme deleted' });
  } catch (err) {
    console.error('Delete scheme error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
