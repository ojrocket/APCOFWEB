const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { adminOnly } = require('../middleware/roles');

const router = express.Router();

// GET /api/users - List all users (admin only)
router.get('/', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const users = db.prepare('SELECT id, username, email, display_name, role, is_active, created_at, updated_at FROM users ORDER BY created_at DESC').all();
    db.close();
    res.json({ data: users });
  } catch (err) { console.error('List users error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

// POST /api/users - Create user (admin only)
router.post('/', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const { username, email, password, display_name, role } = req.body;
    if (!username || !email || !password || !display_name || !role) {
      return res.status(400).json({ error: 'All fields required: username, email, password, display_name, role' });
    }
    if (!['editor', 'approver', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Role must be editor, approver, or admin' });
    }
    const password_hash = bcrypt.hashSync(password, 10);
    const result = db.prepare(`
      INSERT INTO users (username, email, password_hash, display_name, role) VALUES (?, ?, ?, ?, ?)
    `).run(username, email, password_hash, display_name, role);
    const user = db.prepare('SELECT id, username, email, display_name, role, is_active, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
    db.close();
    res.status(201).json({ data: user });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ error: 'Username or email already exists' });
    console.error('Create user error:', err); res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/users/:id - Update user (admin only)
router.put('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    if (!existing) { db.close(); return res.status(404).json({ error: 'User not found' }); }

    const { username, email, display_name, role, is_active, password } = req.body;

    if (password) {
      const password_hash = bcrypt.hashSync(password, 10);
      db.prepare('UPDATE users SET password_hash=?, updated_at=datetime(\'now\') WHERE id=?').run(password_hash, req.params.id);
    }

    db.prepare(`
      UPDATE users SET username=?, email=?, display_name=?, role=?, is_active=?, updated_at=datetime('now') WHERE id=?
    `).run(
      username||existing.username, email||existing.email,
      display_name||existing.display_name, role||existing.role,
      is_active !== undefined ? is_active : existing.is_active,
      req.params.id
    );

    const user = db.prepare('SELECT id, username, email, display_name, role, is_active, created_at, updated_at FROM users WHERE id = ?').get(req.params.id);
    db.close();
    res.json({ data: user });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ error: 'Username or email already exists' });
    console.error('Update user error:', err); res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/users/:id - Delete user (admin only, cannot delete self)
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }
    const db = getDb();
    const result = db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
    db.close();
    if (result.changes === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) { console.error('Delete user error:', err); res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;
