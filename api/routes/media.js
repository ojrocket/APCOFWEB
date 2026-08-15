const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { anyRole } = require('../middleware/roles');

const router = express.Router();

// Configure multer for file uploads
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const yearMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const dir = path.join(uploadsDir, yearMonth);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|avif|svg|pdf|doc|docx|xls|xlsx/;
    const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mime = allowedTypes.test(file.mimetype) || file.mimetype === 'application/pdf' ||
      file.mimetype.startsWith('image/') || file.mimetype.startsWith('application/');
    if (ext || mime) return cb(null, true);
    cb(new Error('Only images, PDFs, and documents are allowed'));
  }
});

// GET /api/media - List all media
router.get('/', authMiddleware, anyRole, (req, res) => {
  try {
    const db = getDb();
    const { search, type } = req.query;
    let query = 'SELECT m.*, u.display_name as uploaded_by_name FROM media m LEFT JOIN users u ON m.uploaded_by = u.id';
    const conditions = []; const params = [];
    if (search) { conditions.push('(m.file_name LIKE ? OR m.alt_text LIKE ? OR m.caption LIKE ?)'); params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    if (type) { conditions.push('m.file_type LIKE ?'); params.push(`%${type}%`); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY m.created_at DESC';
    const media = db.prepare(query).all(...params);
    db.close();
    res.json({ data: media });
  } catch (err) { console.error('List media error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// POST /api/media/upload - Upload file
router.post('/upload', authMiddleware, anyRole, upload.single('file'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const db = getDb();
    const relativePath = path.relative(uploadsDir, req.file.path).replace(/\\/g, '/');
    const result = db.prepare(`
      INSERT INTO media (file_path, file_name, file_type, file_size, alt_text, caption, credit, uploaded_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `/uploads/${relativePath}`,
      req.file.originalname,
      req.file.mimetype,
      req.file.size,
      req.body.alt_text || '',
      req.body.caption || '',
      req.body.credit || '',
      req.user.id
    );

    const media = db.prepare('SELECT * FROM media WHERE id = ?').get(result.lastInsertRowid);
    db.close();
    res.status(201).json({ data: media });
  } catch (err) { console.error('Upload error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// PUT /api/media/:id - Update media metadata
router.put('/:id', authMiddleware, anyRole, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id);
    if (!existing) { db.close(); return res.status(404).json({ error: 'Not found' }); }
    const { alt_text, caption, credit } = req.body;
    db.prepare('UPDATE media SET alt_text=?, caption=?, credit=? WHERE id=?')
      .run(alt_text!==undefined?alt_text:existing.alt_text, caption!==undefined?caption:existing.caption, credit!==undefined?credit:existing.credit, req.params.id);
    const media = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id);
    db.close();
    res.json({ data: media });
  } catch (err) { console.error('Update media error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// DELETE /api/media/:id
router.delete('/:id', authMiddleware, anyRole, (req, res) => {
  try {
    const db = getDb();
    const media = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id);
    if (!media) { db.close(); return res.status(404).json({ error: 'Not found' }); }

    // Delete physical file
    const fullPath = path.join(uploadsDir, '..', media.file_path);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);

    db.prepare('DELETE FROM media WHERE id = ?').run(req.params.id);
    db.close();
    res.json({ message: 'Deleted' });
  } catch (err) { console.error('Delete media error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;
