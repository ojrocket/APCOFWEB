const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const { getDb, initializeSchema } = require('./db/schema');

const app = express();
const PORT = process.env.PORT || 4000;

// Initialize database
const db = getDb();
initializeSchema(db);
db.close();
console.log('✓ Database initialized');

// Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/students', require('./routes/students'));
app.use('/api/pages', require('./routes/pages'));
app.use('/api/schemes', require('./routes/schemes'));
app.use('/api/acts', require('./routes/acts'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/events', require('./routes/events'));
app.use('/api/publications', require('./routes/publications'));
app.use('/api/borrow-requests', require('./routes/borrowRequests'));
app.use('/api/org-structure', require('./routes/orgStructure'));
app.use('/api/district-offices', require('./routes/districtOffices'));
app.use('/api/media', require('./routes/media'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/redirects', require('./routes/redirects'));
app.use('/api/users', require('./routes/users'));

// Dashboard stats endpoint
app.get('/api/dashboard/stats', require('./middleware/auth').authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const stats = {
      pages: {
        total: db.prepare('SELECT COUNT(*) as count FROM pages').get().count,
        published: db.prepare("SELECT COUNT(*) as count FROM pages WHERE status='published'").get().count,
        drafts: db.prepare("SELECT COUNT(*) as count FROM pages WHERE status='draft'").get().count,
        review: db.prepare("SELECT COUNT(*) as count FROM pages WHERE status='review'").get().count,
      },
      schemes: {
        total: db.prepare('SELECT COUNT(*) as count FROM schemes').get().count,
        published: db.prepare("SELECT COUNT(*) as count FROM schemes WHERE status='published'").get().count,
        drafts: db.prepare("SELECT COUNT(*) as count FROM schemes WHERE status='draft'").get().count,
      },
      notifications: {
        total: db.prepare('SELECT COUNT(*) as count FROM notifications').get().count,
        published: db.prepare("SELECT COUNT(*) as count FROM notifications WHERE status='published'").get().count,
        expiring_soon: db.prepare("SELECT COUNT(*) as count FROM notifications WHERE status='published' AND expiry_date IS NOT NULL AND expiry_date <= date('now', '+30 days')").get().count,
      },
      events: {
        total: db.prepare('SELECT COUNT(*) as count FROM events').get().count,
        published: db.prepare("SELECT COUNT(*) as count FROM events WHERE status='published'").get().count,
      },
      acts: {
        total: db.prepare('SELECT COUNT(*) as count FROM acts_gos').get().count,
        published: db.prepare("SELECT COUNT(*) as count FROM acts_gos WHERE status='published'").get().count,
      },
      publications: {
        total: db.prepare('SELECT COUNT(*) as count FROM publications').get().count,
        published: db.prepare("SELECT COUNT(*) as count FROM publications WHERE status='published'").get().count,
      },
      media: {
        total: db.prepare('SELECT COUNT(*) as count FROM media').get().count,
      },
      users: {
        total: db.prepare('SELECT COUNT(*) as count FROM users').get().count,
        active: db.prepare("SELECT COUNT(*) as count FROM users WHERE is_active=1").get().count,
      },
      recent_activity: db.prepare(`
        SELECT cv.*, u.display_name as changed_by_name
        FROM content_versions cv
        LEFT JOIN users u ON cv.changed_by = u.id
        ORDER BY cv.changed_at DESC LIMIT 10
      `).all(),
    };
    db.close();
    res.json({ data: stats });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler for API
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🐟 AP Fisheries CMS API running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
  console.log(`   Uploads: http://localhost:${PORT}/uploads/\n`);
});
