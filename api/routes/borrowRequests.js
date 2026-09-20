const express = require('express');
const { getDb } = require('../db/schema');
const { authMiddleware } = require('../middleware/auth');
const { requireRole, approverOrAdmin } = require('../middleware/roles');

const router = express.Router();
const readerOnly = requireRole('reader');

function now() {
  return new Date().toISOString().replace('T', ' ').substring(0, 19);
}

function dateAfterDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function getPublication(db, publicationId) {
  return db.prepare('SELECT * FROM publications WHERE id = ?').get(publicationId);
}

function addPublicationDetails(db, request) {
  const publication = getPublication(db, request.publication_id);
  const reader = db.prepare('SELECT id, username, display_name, email FROM users WHERE id = ?').get(request.reader_id);
  return { ...request, publication, reader };
}

router.get('/me', authMiddleware, readerOnly, (req, res) => {
  try {
    const db = getDb();
    const requests = db.prepare('SELECT * FROM borrow_requests WHERE reader_id = ? ORDER BY requested_at DESC').all(req.user.id)
      .map((request) => addPublicationDetails(db, request));
    db.close();
    res.json({ data: requests });
  } catch (err) {
    console.error('List reader borrow requests error:', err);
    res.status(500).json({ error: 'Unable to load your borrow requests.' });
  }
});

router.get('/', authMiddleware, approverOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const requests = db.prepare('SELECT * FROM borrow_requests ORDER BY requested_at DESC').all()
      .map((request) => addPublicationDetails(db, request));
    db.close();
    res.json({ data: requests });
  } catch (err) {
    console.error('List borrow requests error:', err);
    res.status(500).json({ error: 'Unable to load borrow requests.' });
  }
});

router.post('/', authMiddleware, readerOnly, (req, res) => {
  try {
    const publicationId = Number(req.body.publication_id);
    if (!Number.isInteger(publicationId)) {
      return res.status(400).json({ error: 'A valid publication is required.' });
    }

    const db = getDb();
    const publication = getPublication(db, publicationId);
    if (!publication || publication.status !== 'published') {
      db.close();
      return res.status(404).json({ error: 'Publication not found.' });
    }

    const existing = db.prepare('SELECT * FROM borrow_requests WHERE publication_id = ? AND reader_id = ?').all(publicationId, req.user.id)
      .find((request) => ['pending', 'approved'].includes(request.status));
    if (existing) {
      db.close();
      return res.status(409).json({ error: existing.status === 'approved' ? 'You already have this book borrowed.' : 'Your borrow request is awaiting approval.' });
    }

    const requestedAt = now();
    const result = db.prepare(`
      INSERT INTO borrow_requests (publication_id, reader_id, status, requested_at, notes)
      VALUES (?, ?, ?, ?, ?)
    `).run(publicationId, req.user.id, 'pending', requestedAt, '');
    const request = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(result.lastInsertRowid);
    db.close();
    res.status(202).json({ data: request, message: 'Borrow request sent to the library approver.' });
  } catch (err) {
    console.error('Create borrow request error:', err);
    res.status(500).json({ error: 'Unable to submit borrow request.' });
  }
});

router.put('/:id/approve', authMiddleware, approverOrAdmin, (req, res) => {
  try {
    const loanDays = Number(req.body.loan_days || 14);
    if (!Number.isInteger(loanDays) || loanDays < 1 || loanDays > 365) {
      return res.status(400).json({ error: 'Loan period must be between 1 and 365 days.' });
    }

    const db = getDb();
    const request = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(req.params.id);
    if (!request) {
      db.close();
      return res.status(404).json({ error: 'Borrow request not found.' });
    }
    if (request.status !== 'pending') {
      db.close();
      return res.status(409).json({ error: 'Only pending requests can be approved.' });
    }

    const dueDate = dateAfterDays(loanDays);
    db.prepare(`
      UPDATE borrow_requests
      SET status = ?, reviewed_by = ?, reviewed_at = ?, due_date = ?, notes = ?
      WHERE id = ?
    `).run('approved', req.user.id, now(), dueDate, `Approved for ${loanDays} day(s).`, req.params.id);
    const updated = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(req.params.id);
    db.close();
    res.json({ data: updated, message: `Borrow approved until ${dueDate}.` });
  } catch (err) {
    console.error('Approve borrow request error:', err);
    res.status(500).json({ error: 'Unable to approve borrow request.' });
  }
});

router.put('/:id/reject', authMiddleware, approverOrAdmin, (req, res) => {
  try {
    const db = getDb();
    const request = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(req.params.id);
    if (!request) {
      db.close();
      return res.status(404).json({ error: 'Borrow request not found.' });
    }
    if (request.status !== 'pending') {
      db.close();
      return res.status(409).json({ error: 'Only pending requests can be rejected.' });
    }
    db.prepare(`
      UPDATE borrow_requests
      SET status = ?, reviewed_by = ?, reviewed_at = ?, notes = ?
      WHERE id = ?
    `).run('rejected', req.user.id, now(), req.body.notes || 'Request rejected by approver.', req.params.id);
    const updated = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(req.params.id);
    db.close();
    res.json({ data: updated, message: 'Borrow request rejected.' });
  } catch (err) {
    console.error('Reject borrow request error:', err);
    res.status(500).json({ error: 'Unable to reject borrow request.' });
  }
});

module.exports = router;
