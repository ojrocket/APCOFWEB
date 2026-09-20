const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { editorOrAdmin, approverOrAdmin, adminOnly } = require('../middleware/roles');

const router = express.Router();

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function saveVersion(db, collection, recordId, data, userId) {
  db.prepare(`INSERT INTO content_versions (collection, record_id, data_json, changed_by) VALUES (?, ?, ?, ?)`)
    .run(collection, recordId, JSON.stringify(data), userId);
}

// GET /api/pages - List pages
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { status, search } = req.query;
    let query = 'SELECT p.*, u.display_name as author FROM pages p LEFT JOIN users u ON p.created_by = u.id';
    const conditions = [];
    const params = [];

    // Public requests only get published
    if (!req.headers.authorization) {
      conditions.push('p.status = ?');
      params.push('published');
    } else if (status) {
      conditions.push('p.status = ?');
      params.push(status);
    }

    if (search) {
      conditions.push('(p.title_en LIKE ? OR p.title_te LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY p.updated_at DESC';

    const pages = db.prepare(query).all(...params);
    db.close();
    res.json({ data: pages });
  } catch (err) {
    console.error('List pages error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/pages/:slug - Get page by slug
router.get('/:slug', (req, res) => {
  try {
    const db = getDb();
    const page = db.prepare('SELECT p.*, u.display_name as author FROM pages p LEFT JOIN users u ON p.created_by = u.id WHERE p.slug = ?').get(req.params.slug);
    db.close();

    if (!page) return res.status(404).json({ error: 'Page not found' });
    if (page.status !== 'published' && !req.headers.authorization) {
      return res.status(404).json({ error: 'Page not found' });
    }
    res.json({ data: page });
  } catch (err) {
    console.error('Get page error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/pages - Create page
router.post('/', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const { title_en, title_te, body_en, body_te, seo_title, seo_description, og_image, canonical_override } = req.body;
    const slug = req.body.slug || slugify(title_en);

    const result = db.prepare(`
      INSERT INTO pages (slug, title_en, title_te, body_en, body_te, seo_title, seo_description, og_image, canonical_override, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)
    `).run(slug, title_en, title_te || '', body_en || '', body_te || '', seo_title || '', seo_description || '', og_image || '', canonical_override || '', req.user.id);

    saveVersion(db, 'pages', result.lastInsertRowid, req.body, req.user.id);
    const page = db.prepare('SELECT * FROM pages WHERE id = ?').get(result.lastInsertRowid);
    db.close();

    res.status(201).json({ data: page });
  } catch (err) {
    console.error('Create page error:', err);
    if (err.message?.includes('UNIQUE')) {
      return res.status(409).json({ error: 'A page with this slug already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/pages/:id - Update page
router.put('/:id', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM pages WHERE id = ?').get(req.params.id);
    if (!existing) {
      db.close();
      return res.status(404).json({ error: 'Page not found' });
    }

    const { title_en, title_te, body_en, body_te, slug, seo_title, seo_description, og_image, canonical_override, status } = req.body;

    // Only approver/admin can publish
    let newStatus = status || existing.status;
    if (newStatus === 'published' && req.user.role === 'editor') {
      newStatus = 'review';
    }

    db.prepare(`
      UPDATE pages SET
        title_en = ?, title_te = ?, body_en = ?, body_te = ?,
        slug = ?, seo_title = ?, seo_description = ?, og_image = ?,
        canonical_override = ?, status = ?, updated_at = datetime('now'),
        reviewed_by = CASE WHEN ? IN ('published') THEN ? ELSE reviewed_by END,
        published_at = CASE WHEN ? = 'published' AND published_at IS NULL THEN datetime('now') ELSE published_at END
      WHERE id = ?
    `).run(
      title_en || existing.title_en, title_te || existing.title_te,
      body_en || existing.body_en, body_te || existing.body_te,
      slug || existing.slug, seo_title || existing.seo_title,
      seo_description || existing.seo_description, og_image || existing.og_image,
      canonical_override || existing.canonical_override, newStatus,
      newStatus, req.user.id, newStatus,
      req.params.id
    );

    saveVersion(db, 'pages', req.params.id, req.body, req.user.id);
    const page = db.prepare('SELECT * FROM pages WHERE id = ?').get(req.params.id);
    db.close();

    res.json({ data: page });
  } catch (err) {
    console.error('Update page error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/pages/:id - Delete page (admin only)
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM pages WHERE id = ?').run(req.params.id);
    db.close();
    if (result.changes === 0) return res.status(404).json({ error: 'Page not found' });
    res.json({ message: 'Page deleted' });
  } catch (err) {
    console.error('Delete page error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/pages/:id/versions - Get version history
router.get('/:id/versions', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const versions = db.prepare(`
      SELECT cv.*, u.display_name as changed_by_name
      FROM content_versions cv
      LEFT JOIN users u ON cv.changed_by = u.id
      WHERE cv.collection = 'pages' AND cv.record_id = ?
      ORDER BY cv.changed_at DESC
    `).all(req.params.id);
    db.close();
    res.json({ data: versions });
  } catch (err) {
    console.error('Get versions error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
