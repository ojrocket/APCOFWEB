const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { editorOrAdmin, adminOnly } = require('../middleware/roles');

const router = express.Router();

function slugify(text) { return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
function saveVersion(db, recordId, data, userId) {
  db.prepare(`INSERT INTO content_versions (collection, record_id, data_json, changed_by) VALUES ('notifications', ?, ?, ?)`).run(recordId, JSON.stringify(data), userId);
}

// GET /api/notifications
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { status, type, search } = req.query;
    let query = 'SELECT n.*, u.display_name as author FROM notifications n LEFT JOIN users u ON n.created_by = u.id';
    const conditions = []; const params = [];
    if (!req.headers.authorization) {
      conditions.push('n.status = ?'); params.push('published');
      // Auto-archive expired
      db.prepare(`UPDATE notifications SET status = 'archived' WHERE status = 'published' AND expiry_date IS NOT NULL AND expiry_date < date('now')`).run();
    } else if (status) { conditions.push('n.status = ?'); params.push(status); }
    if (type) { conditions.push('n.type = ?'); params.push(type); }
    if (search) { conditions.push('(n.title_en LIKE ? OR n.title_te LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY n.publish_date DESC, n.updated_at DESC';
    const notifications = db.prepare(query).all(...params);
    db.close();
    res.json({ data: notifications });
  } catch (err) { console.error('List notifications error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// GET /api/notifications/:slug
router.get('/:slug', (req, res) => {
  try {
    const db = getDb();
    const notification = db.prepare('SELECT n.*, u.display_name as author FROM notifications n LEFT JOIN users u ON n.created_by = u.id WHERE n.slug = ?').get(req.params.slug);
    db.close();
    if (!notification) return res.status(404).json({ error: 'Not found' });
    if (notification.status !== 'published' && !req.headers.authorization) return res.status(404).json({ error: 'Not found' });
    res.json({ data: notification });
  } catch (err) { console.error('Get notification error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// POST /api/notifications
router.post('/', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const { title_en, title_te, type, body_en, body_te, publish_date, expiry_date, attachment_path, seo_title, seo_description } = req.body;
    const slug = req.body.slug || slugify(title_en);
    const result = db.prepare(`
      INSERT INTO notifications (slug, title_en, title_te, type, body_en, body_te, publish_date, expiry_date, attachment_path, seo_title, seo_description, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)
    `).run(slug, title_en, title_te||'', type||'circular', body_en||'', body_te||'', publish_date||null, expiry_date||null, attachment_path||'', seo_title||'', seo_description||'', req.user.id);
    saveVersion(db, result.lastInsertRowid, req.body, req.user.id);
    const notification = db.prepare('SELECT * FROM notifications WHERE id = ?').get(result.lastInsertRowid);
    db.close();
    res.status(201).json({ data: notification });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ error: 'Slug already exists' });
    console.error('Create notification error:', err); res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/notifications/:id
router.put('/:id', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM notifications WHERE id = ?').get(req.params.id);
    if (!existing) { db.close(); return res.status(404).json({ error: 'Not found' }); }
    const fields = ['title_en','title_te','type','body_en','body_te','publish_date','expiry_date','attachment_path','slug','seo_title','seo_description'];
    let status = req.body.status || existing.status;
    if (status === 'published' && req.user.role === 'editor') status = 'review';
    const values = fields.map(f => req.body[f] !== undefined ? req.body[f] : existing[f]);
    db.prepare(`
      UPDATE notifications SET title_en=?, title_te=?, type=?, body_en=?, body_te=?, publish_date=?, expiry_date=?,
        attachment_path=?, slug=?, seo_title=?, seo_description=?, status=?, updated_at=datetime('now'),
        reviewed_by = CASE WHEN ? = 'published' THEN ? ELSE reviewed_by END,
        published_at = CASE WHEN ? = 'published' AND published_at IS NULL THEN datetime('now') ELSE published_at END
      WHERE id = ?
    `).run(...values, status, status, req.user.id, status, req.params.id);
    saveVersion(db, req.params.id, req.body, req.user.id);
    const notification = db.prepare('SELECT * FROM notifications WHERE id = ?').get(req.params.id);
    db.close();
    res.json({ data: notification });
  } catch (err) { console.error('Update notification error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// DELETE /api/notifications/:id
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM notifications WHERE id = ?').run(req.params.id);
    db.close();
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { console.error('Delete notification error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;
