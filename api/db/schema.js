const Database = require('./jsonDb');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'db.json');

function getDb() {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const db = new Database();
  return db;
}

function initializeSchema(db) {
  db.exec(`
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('reader', 'editor', 'approver', 'admin')),
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      roll_number TEXT UNIQUE NOT NULL,
      year_of_study TEXT NOT NULL,
      imported_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS student_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      roll_number TEXT NOT NULL,
      year_of_study TEXT NOT NULL,
      email TEXT DEFAULT '',
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      is_outsider INTEGER DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      reviewed_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS student_password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      username TEXT NOT NULL,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      reviewed_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Pages (About, Vision-Mission, RTI, etc.)
    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title_en TEXT NOT NULL,
      title_te TEXT DEFAULT '',
      body_en TEXT DEFAULT '',
      body_te TEXT DEFAULT '',
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      og_image TEXT DEFAULT '',
      canonical_override TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'review', 'published')),
      created_by INTEGER REFERENCES users(id),
      reviewed_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      published_at TEXT
    );

    -- Schemes
    CREATE TABLE IF NOT EXISTS schemes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title_en TEXT NOT NULL,
      title_te TEXT DEFAULT '',
      summary_en TEXT DEFAULT '',
      summary_te TEXT DEFAULT '',
      eligibility_en TEXT DEFAULT '',
      eligibility_te TEXT DEFAULT '',
      benefits_en TEXT DEFAULT '',
      benefits_te TEXT DEFAULT '',
      documents_required TEXT DEFAULT '',
      application_link TEXT DEFAULT '',
      category TEXT DEFAULT '',
      effective_from TEXT,
      effective_to TEXT,
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      og_image TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'review', 'published')),
      created_by INTEGER REFERENCES users(id),
      reviewed_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      published_at TEXT
    );

    -- Acts & G.O.s
    CREATE TABLE IF NOT EXISTS acts_gos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title_en TEXT NOT NULL,
      title_te TEXT DEFAULT '',
      go_number TEXT DEFAULT '',
      date TEXT,
      category TEXT DEFAULT '',
      pdf_path TEXT DEFAULT '',
      summary_en TEXT DEFAULT '',
      summary_te TEXT DEFAULT '',
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      og_image TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'review', 'published')),
      created_by INTEGER REFERENCES users(id),
      reviewed_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      published_at TEXT
    );

    -- Notifications (tenders, recruitment, circulars)
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title_en TEXT NOT NULL,
      title_te TEXT DEFAULT '',
      type TEXT DEFAULT 'circular' CHECK(type IN ('tender', 'recruitment', 'circular')),
      body_en TEXT DEFAULT '',
      body_te TEXT DEFAULT '',
      publish_date TEXT,
      expiry_date TEXT,
      attachment_path TEXT DEFAULT '',
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'review', 'published', 'archived')),
      created_by INTEGER REFERENCES users(id),
      reviewed_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      published_at TEXT
    );

    -- Events
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title_en TEXT NOT NULL,
      title_te TEXT DEFAULT '',
      date TEXT,
      location_en TEXT DEFAULT '',
      location_te TEXT DEFAULT '',
      description_en TEXT DEFAULT '',
      description_te TEXT DEFAULT '',
      featured_image TEXT DEFAULT '',
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'review', 'published')),
      created_by INTEGER REFERENCES users(id),
      reviewed_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      published_at TEXT
    );

    -- Event Gallery Images
    CREATE TABLE IF NOT EXISTS event_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      image_path TEXT NOT NULL,
      alt_text TEXT NOT NULL DEFAULT '',
      caption TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0
    );

    -- Publications
    CREATE TABLE IF NOT EXISTS publications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title_en TEXT NOT NULL,
      title_te TEXT DEFAULT '',
      year TEXT DEFAULT '',
      category TEXT DEFAULT '',
      pdf_path TEXT NOT NULL,
      cover_image TEXT,
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'review', 'published')),
      created_by INTEGER REFERENCES users(id),
      reviewed_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      published_at TEXT
    );

    -- Student library borrow requests
    CREATE TABLE IF NOT EXISTS borrow_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      publication_id INTEGER NOT NULL REFERENCES publications(id),
      reader_id INTEGER NOT NULL REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'pending',
      requested_at TEXT DEFAULT (datetime('now')),
      reviewed_by INTEGER REFERENCES users(id),
      reviewed_at TEXT,
      due_date TEXT,
      returned_at TEXT,
      notes TEXT DEFAULT ''
    );

    -- Organization Structure / Staff Directory
    CREATE TABLE IF NOT EXISTS org_structure (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      designation TEXT DEFAULT '',
      office TEXT DEFAULT '',
      contact TEXT DEFAULT '',
      email TEXT DEFAULT '',
      photo_path TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
      created_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- District Offices
    CREATE TABLE IF NOT EXISTS district_offices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      district TEXT NOT NULL,
      address TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      email TEXT DEFAULT '',
      map_link TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
      created_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Media Library
    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      file_path TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_type TEXT DEFAULT '',
      file_size INTEGER DEFAULT 0,
      alt_text TEXT NOT NULL DEFAULT '',
      caption TEXT DEFAULT '',
      credit TEXT DEFAULT '',
      uploaded_by INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Redirects
    CREATE TABLE IF NOT EXISTS redirects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_path TEXT NOT NULL,
      to_path TEXT NOT NULL,
      type INTEGER DEFAULT 301 CHECK(type IN (301, 302)),
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Site Settings (key-value store)
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Content Versions (audit trail)
    CREATE TABLE IF NOT EXISTS content_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      collection TEXT NOT NULL,
      record_id INTEGER NOT NULL,
      data_json TEXT NOT NULL,
      action TEXT DEFAULT 'update',
      changed_by INTEGER REFERENCES users(id),
      changed_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

module.exports = { getDb, initializeSchema, DB_PATH };
