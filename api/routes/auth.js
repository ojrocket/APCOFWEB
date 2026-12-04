const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb } = require('../db/schema');
const { generateToken, authMiddleware } = require('../middleware/auth');

const router = express.Router();
const failedAttempts = new Map();
const RATE_LIMITS = { user: 5, admin: 10 };
const WINDOW_MS = 15 * 60 * 1000;

function rateLimitKey(req, username, source) {
  return `${source === 'user' ? 'user' : 'admin'}:${req.ip}:${String(username).toLowerCase()}`;
}

function checkRateLimit(req, username, source) {
  const key = rateLimitKey(req, username, source);
  const entry = failedAttempts.get(key);
  if (!entry || Date.now() - entry.startedAt >= WINDOW_MS) {
    failedAttempts.delete(key);
    return null;
  }
  const limit = RATE_LIMITS[source === 'user' ? 'user' : 'admin'];
  if (entry.count >= limit) {
    return Math.ceil((WINDOW_MS - (Date.now() - entry.startedAt)) / 60000);
  }
  return null;
}

function recordFailure(req, username, source) {
  const key = rateLimitKey(req, username, source);
  const entry = failedAttempts.get(key);
  if (!entry || Date.now() - entry.startedAt >= WINDOW_MS) {
    failedAttempts.set(key, { count: 1, startedAt: Date.now() });
  } else {
    entry.count += 1;
  }
}

function clearFailures(req, username, source) {
  failedAttempts.delete(rateLimitKey(req, username, source));
}

function loginHandler(req, res) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }
    const source = req.body.source === 'user' ? 'user' : 'admin';
    const retryMinutes = checkRateLimit(req, username, source);
    if (retryMinutes) {
      return res.status(429).json({ error: `Too many failed attempts. Try again in ${retryMinutes} minute(s).` });
    }

    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE username = ? AND is_active = 1').get(username);
    db.close();

    if (!user) {
      recordFailure(req, username, source);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = bcrypt.compareSync(password, user.password_hash);
    if (!isValid) {
      recordFailure(req, username, source);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Reader accounts are restricted to the user library, while staff accounts
    // must use the CMS login.
    if (req.body.source === 'user' && user.role !== 'reader') {
      return res.status(403).json({ error: 'Only library user accounts can access this login.' });
    }
    if (user.role === 'reader' && req.body.source !== 'public' && req.body.source !== 'user') {
      return res.status(403).json({ error: 'Reader accounts cannot access the CMS. Please use the public website.' });
    }

    const token = generateToken(user);
    clearFailures(req, username, source);
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        display_name: user.display_name,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Staff/CMS login.
router.post('/login', loginHandler);

// User login has its source fixed on the server so it cannot be confused with
// the CMS login by an older client bundle or a stale browser session.
router.post('/user-login', (req, res) => {
  req.body.source = 'user';
  return loginHandler(req, res);
});

router.post('/student-request', (req, res) => {
  try {
    const { roll_number, year_of_study, password, email, display_name } = req.body;
    if (!roll_number || !year_of_study || !password || !display_name) {
      return res.status(400).json({ error: 'Roll number, year of study, name, and password are required.' });
    }
    const db = getDb();
    const student = db.prepare('SELECT * FROM students WHERE roll_number = ?').get(roll_number.trim());
    const existing = db.prepare('SELECT * FROM student_requests WHERE roll_number = ? AND status = ?').get(roll_number.trim(), 'pending');
    if (existing) {
      db.close();
      return res.status(409).json({ error: 'Your access request is already awaiting admin approval.' });
    }
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    db.prepare(`
      INSERT INTO student_requests (roll_number, year_of_study, email, display_name, password_hash, is_outsider, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      roll_number.trim(), String(year_of_study).trim(), email || '', display_name.trim(),
      bcrypt.hashSync(password, 10), student ? 0 : 1, 'pending', now, now
    );
    db.close();
    res.status(202).json({
      message: student
        ? 'Your student access request was sent to the administrator.'
        : 'This roll number was not found in the student directory. Your request was sent to the administrator for review.'
    });
  } catch (err) {
    console.error('Student access request error:', err);
    res.status(500).json({ error: 'Unable to submit access request.' });
  }
});

router.post('/student-password-reset', (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Roll number and new password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'The new password must contain at least 6 characters.' });
    }

    const db = getDb();
    const normalizedUsername = username.trim().toLowerCase();
    const student = db.prepare('SELECT * FROM users WHERE username = ? AND is_active = 1').get(normalizedUsername);
    if (!student || student.role !== 'reader') {
      db.close();
      return res.status(403).json({ error: 'Only approved student accounts can request a password reset.' });
    }

    const pendingReset = (db.prepare('SELECT * FROM student_password_resets').all() || [])
      .find((request) => request.username === normalizedUsername && request.status === 'pending');
    if (pendingReset) {
      db.close();
      return res.status(409).json({ error: 'A password reset request is already awaiting administrator approval.' });
    }

    db.prepare(`
      INSERT INTO student_password_resets (user_id, username, display_name, password_hash, status)
      VALUES (?, ?, ?, ?, ?)
    `).run(student.id, normalizedUsername, student.display_name, bcrypt.hashSync(password, 10), 'pending');
    db.close();

    res.status(202).json({
      message: 'Password reset request submitted. The administrator must approve it before the new password becomes active.'
    });
  } catch (err) {
    console.error('Student password reset request error:', err);
    res.status(500).json({ error: 'Unable to submit password reset request.' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare('SELECT id, username, email, display_name, role, created_at FROM users WHERE id = ?').get(req.user.id);
    db.close();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
