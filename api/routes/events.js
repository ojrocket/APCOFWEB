const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { editorOrAdmin, adminOnly } = require('../middleware/roles');

const router = express.Router();

function slugify(text) { return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
function saveVersion(db, recordId, data, userId) {
  db.prepare(`INSERT INTO content_versions (collection, record_id, data_json, changed_by) VALUES ('events', ?, ?, ?)`).run(recordId, JSON.stringify(data), userId);
}

// GET /api/events
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { status, search } = req.query;
    let query = 'SELECT e.*, u.display_name as author FROM events e LEFT JOIN users u ON e.created_by = u.id';
    const conditions = []; const params = [];
    if (!req.headers.authorization) { conditions.push('e.status = ?'); params.push('published'); }
    else if (status) { conditions.push('e.status = ?'); params.push(status); }
    if (search) { conditions.push('(e.title_en LIKE ? OR e.title_te LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY e.date DESC, e.updated_at DESC';
    const events = db.prepare(query).all(...params);

    // Attach gallery images for each event
    for (const event of events) {
      event.images = db.prepare('SELECT * FROM event_images WHERE event_id = ? ORDER BY sort_order').all(event.id);
    }

    db.close();
    res.json({ data: events });
  } catch (err) { console.error('List events error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// GET /api/events/:slug
router.get('/:slug', (req, res) => {
  try {
    const db = getDb();
    const event = db.prepare('SELECT e.*, u.display_name as author FROM events e LEFT JOIN users u ON e.created_by = u.id WHERE e.slug = ?').get(req.params.slug);
    if (!event) { db.close(); return res.status(404).json({ error: 'Not found' }); }
    if (event.status !== 'published' && !req.headers.authorization) { db.close(); return res.status(404).json({ error: 'Not found' }); }
    event.images = db.prepare('SELECT * FROM event_images WHERE event_id = ? ORDER BY sort_order').all(event.id);
    db.close();
    res.json({ data: event });
  } catch (err) { console.error('Get event error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// POST /api/events
router.post('/', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const { title_en, title_te, date, location_en, location_te, description_en, description_te, featured_image, seo_title, seo_description, images } = req.body;
    const slug = req.body.slug || slugify(title_en);
    const result = db.prepare(`
      INSERT INTO events (slug, title_en, title_te, date, location_en, location_te, description_en, description_te, featured_image, seo_title, seo_description, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)
    `).run(slug, title_en, title_te||'', date||null, location_en||'', location_te||'', description_en||'', description_te||'', featured_image||'', seo_title||'', seo_description||'', req.user.id);

    // Add gallery images
    if (images && Array.isArray(images)) {
      const insertImage = db.prepare('INSERT INTO event_images (event_id, image_path, alt_text, caption, sort_order) VALUES (?, ?, ?, ?, ?)');
      images.forEach((img, i) => {
        insertImage.run(result.lastInsertRowid, img.image_path, img.alt_text || '', img.caption || '', i);
      });
    }

    saveVersion(db, result.lastInsertRowid, req.body, req.user.id);
    const event = db.prepare('SELECT * FROM events WHERE id = ?').get(result.lastInsertRowid);
    event.images = db.prepare('SELECT * FROM event_images WHERE event_id = ? ORDER BY sort_order').all(event.id);
    db.close();
    res.status(201).json({ data: event });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ error: 'Slug already exists' });
    console.error('Create event error:', err); res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/events/:id
router.put('/:id', authMiddleware, editorOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
    if (!existing) { db.close(); return res.status(404).json({ error: 'Not found' }); }

    const fields = ['title_en','title_te','date','location_en','location_te','description_en','description_te','featured_image','slug','seo_title','seo_description'];
    let status = req.body.status || existing.status;
    if (status === 'published' && req.user.role === 'editor') status = 'review';
    const values = fields.map(f => req.body[f] !== undefined ? req.body[f] : existing[f]);

    db.prepare(`
      UPDATE events SET title_en=?, title_te=?, date=?, location_en=?, location_te=?, description_en=?, description_te=?,
        featured_image=?, slug=?, seo_title=?, seo_description=?, status=?, updated_at=datetime('now'),
        reviewed_by = CASE WHEN ? = 'published' THEN ? ELSE reviewed_by END,
        published_at = CASE WHEN ? = 'published' AND published_at IS NULL THEN datetime('now') ELSE published_at END
      WHERE id = ?
    `).run(...values, status, status, req.user.id, status, req.params.id);

    // Update gallery images
    if (req.body.images && Array.isArray(req.body.images)) {
      db.prepare('DELETE FROM event_images WHERE event_id = ?').run(req.params.id);
      const insertImage = db.prepare('INSERT INTO event_images (event_id, image_path, alt_text, caption, sort_order) VALUES (?, ?, ?, ?, ?)');
      req.body.images.forEach((img, i) => {
        insertImage.run(req.params.id, img.image_path, img.alt_text || '', img.caption || '', i);
      });
    }

    saveVersion(db, req.params.id, req.body, req.user.id);
    const event = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
    event.images = db.prepare('SELECT * FROM event_images WHERE event_id = ? ORDER BY sort_order').all(event.id);
    db.close();
    res.json({ data: event });
  } catch (err) { console.error('Update event error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// DELETE /api/events/:id
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    db.prepare('DELETE FROM event_images WHERE event_id = ?').run(req.params.id);
    const result = db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
    db.close();
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { console.error('Delete event error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;
