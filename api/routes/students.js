const express = require('express');
const multer = require('multer');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { adminOnly } = require('../middleware/roles');
const bcrypt = require('bcryptjs');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

function parseCsv(buffer) {
  const lines = buffer.toString('utf8').split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) throw new Error('CSV must include a header and at least one student.');
  const headers = lines[0].split(',').map((value) => value.trim().toLowerCase());
  const rollIndex = headers.indexOf('roll_number') >= 0 ? headers.indexOf('roll_number') : headers.indexOf('roll number');
  const yearIndex = headers.indexOf('year_of_study') >= 0 ? headers.indexOf('year_of_study') : headers.indexOf('year');
  if (rollIndex < 0 || yearIndex < 0) throw new Error('CSV must contain roll_number and year_of_study columns.');
  return lines.slice(1).map((line) => {
    const values = line.split(',').map((value) => value.trim().replace(/^"|"$/g, ''));
    return { roll_number: values[rollIndex], year_of_study: values[yearIndex] };
  }).filter((student) => student.roll_number && student.year_of_study);
}

router.get('/requests', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const requests = db.prepare('SELECT id, roll_number, year_of_study, email, display_name, is_outsider, status, created_at FROM student_requests ORDER BY created_at DESC').all();
    db.close();
    res.json({ data: requests });
  } catch (err) {
    console.error('List student requests error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/import', authMiddleware, adminOnly, upload.single('file'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'CSV file is required.' });
    const students = parseCsv(req.file.buffer);
    const db = getDb();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    students.forEach((student) => {
      const existing = db.prepare('SELECT * FROM students WHERE roll_number = ?').get(student.roll_number);
      if (existing) {
        db.prepare('UPDATE students SET year_of_study = ?, imported_at = ? WHERE roll_number = ?').run(student.year_of_study, now, student.roll_number);
      } else {
        db.prepare('INSERT INTO students (roll_number, year_of_study, imported_at) VALUES (?, ?, ?)').run(student.roll_number, student.year_of_study, now);
      }
    });
    db.close();
    res.json({ imported: students.length });
  } catch (err) {
    console.error('Import student CSV error:', err);
    res.status(400).json({ error: err.message || 'Unable to import CSV.' });
  }
});

router.post('/requests/:id/approve', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const request = db.prepare('SELECT * FROM student_requests WHERE id = ?').get(req.params.id);
    if (!request) { db.close(); return res.status(404).json({ error: 'Request not found.' }); }
    const username = request.roll_number.toLowerCase();
    db.prepare(`
      INSERT INTO users (username, email, password_hash, display_name, role, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(username, request.email || `${username}@student.local`, request.password_hash, request.display_name, 'reader', 1);
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    db.prepare('UPDATE student_requests SET status = ?, reviewed_by = ?, updated_at = ? WHERE id = ?').run('approved', req.user.id, now, req.params.id);
    db.close();
    res.json({ message: 'Student access approved.', username });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ error: 'A user already exists for this roll number.' });
    console.error('Approve student request error:', err);
    res.status(500).json({ error: 'Unable to approve request.' });
  }
});

router.post('/requests/:id/reject', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const result = db.prepare('UPDATE student_requests SET status = ?, reviewed_by = ?, updated_at = ? WHERE id = ?').run('rejected', req.user.id, now, req.params.id);
    db.close();
    if (!result.changes) return res.status(404).json({ error: 'Request not found.' });
    res.json({ message: 'Student access request rejected.' });
  } catch (err) {
    console.error('Reject student request error:', err);
    res.status(500).json({ error: 'Unable to reject request.' });
  }
});

router.get('/password-reset-requests', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const requests = db.prepare('SELECT * FROM student_password_resets ORDER BY created_at DESC').all();
    db.close();
    res.json({ data: requests });
  } catch (err) {
    console.error('List password reset requests error:', err);
    res.status(500).json({ error: 'Unable to load password reset requests.' });
  }
});

router.post('/password-reset-requests/:id/approve', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const request = db.prepare('SELECT * FROM student_password_resets WHERE id = ?').get(req.params.id);
    if (!request) { db.close(); return res.status(404).json({ error: 'Password reset request not found.' }); }
    if (request.status !== 'pending') { db.close(); return res.status(409).json({ error: 'This password reset request has already been reviewed.' }); }

    const student = db.prepare('SELECT * FROM users WHERE id = ?').get(request.user_id);
    if (!student || student.role !== 'reader' || student.is_active !== 1) {
      db.close();
      return res.status(409).json({ error: 'The approved student account is no longer active.' });
    }

    db.prepare("UPDATE users SET password_hash=? WHERE id=?")
      .run(request.password_hash, request.user_id);
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    db.prepare('UPDATE student_password_resets SET status=?, reviewed_by=?, updated_at=? WHERE id=?')
      .run('approved', req.user.id, now, req.params.id);
    db.close();
    res.json({ message: `Password reset approved for ${request.username}.` });
  } catch (err) {
    console.error('Approve password reset error:', err);
    res.status(500).json({ error: 'Unable to approve password reset.' });
  }
});

router.post('/password-reset-requests/:id/reject', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const request = db.prepare('SELECT * FROM student_password_resets WHERE id = ?').get(req.params.id);
    if (!request) { db.close(); return res.status(404).json({ error: 'Password reset request not found.' }); }
    if (request.status !== 'pending') { db.close(); return res.status(409).json({ error: 'This password reset request has already been reviewed.' }); }

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    db.prepare('UPDATE student_password_resets SET status=?, reviewed_by=?, updated_at=? WHERE id=?')
      .run('rejected', req.user.id, now, req.params.id);
    db.close();
    res.json({ message: `Password reset request rejected for ${request.username}.` });
  } catch (err) {
    console.error('Reject password reset error:', err);
    res.status(500).json({ error: 'Unable to reject password reset.' });
  }
});

module.exports = router;
