const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', '..', 'data', 'db.json');

// Ensure directory exists
const dir = path.dirname(DB_FILE);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Initial empty database state
const defaultDb = {
  users: [],
  students: [],
  student_requests: [],
  student_password_resets: [],
  pages: [],
  schemes: [],
  acts_gos: [],
  notifications: [],
  events: [],
  event_images: [],
  publications: [],
  borrow_requests: [],
  org_structure: [],
  district_offices: [],
  media: [],
  redirects: [],
  site_settings: [],
  content_versions: []
};

// Load or initialize DB
function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    saveDb(defaultDb);
    return JSON.parse(JSON.stringify(defaultDb));
  }
  try {
    const content = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(content);
  } catch (e) {
    console.error('Error reading JSON DB, resetting to default:', e);
    return JSON.parse(JSON.stringify(defaultDb));
  }
}

function saveDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

class PreparedStatement {
  constructor(sql, dbInstance) {
    this.sql = sql.trim().replace(/\s+/g, ' ');
    this.dbInstance = dbInstance;
    this.parseQuery();
  }

  parseQuery() {
    // Determine operation type
    const lowerSql = this.sql.toLowerCase();
    if (lowerSql.startsWith('select')) {
      this.type = 'SELECT';
    } else if (lowerSql.startsWith('insert')) {
      this.type = 'INSERT';
    } else if (lowerSql.startsWith('update')) {
      this.type = 'UPDATE';
    } else if (lowerSql.startsWith('delete')) {
      this.type = 'DELETE';
    } else {
      this.type = 'OTHER';
    }

    // Extract table name
    // e.g. "SELECT ... FROM table_name"
    // e.g. "INSERT INTO table_name ..."
    // e.g. "UPDATE table_name ..."
    // e.g. "DELETE FROM table_name ..."
    let tableMatch = null;
    if (this.type === 'SELECT') {
      tableMatch = this.sql.match(/from\s+([a-zA-Z0-9_]+)/i);
    } else if (this.type === 'INSERT') {
      tableMatch = this.sql.match(/into\s+([a-zA-Z0-9_]+)/i);
    } else if (this.type === 'UPDATE') {
      tableMatch = this.sql.match(/update\s+([a-zA-Z0-9_]+)/i);
    } else if (this.type === 'DELETE') {
      tableMatch = this.sql.match(/from\s+([a-zA-Z0-9_]+)/i);
    }

    this.tableName = tableMatch ? tableMatch[1] : null;
  }

  // Execute SELECT query returning all matching rows
  all(...params) {
    const data = loadDb();
    if (!this.tableName || !data[this.tableName]) {
      // Handle special site_settings list or empty results
      if (this.tableName === 'site_settings') {
        return data.site_settings || [];
      }
      return [];
    }

    let rows = data[this.tableName];

    // Simple WHERE clause evaluator for common patterns used in our API
    if (/where/i.test(this.sql)) {
      rows = this.filterRows(rows, params);
    }

    // Handle joins (specifically LEFT JOIN users on created_by/uploaded_by)
    if (/join users/i.test(this.sql)) {
      const users = data.users || [];
      const joinKey = /created_by/i.test(this.sql) ? 'created_by' : 
                      /uploaded_by/i.test(this.sql) ? 'uploaded_by' : 'changed_by';
      rows = rows.map(row => {
        const user = users.find(u => u.id === row[joinKey]);
        return {
          ...row,
          author: user ? user.display_name : '',
          changed_by_name: user ? user.display_name : '',
          uploaded_by_name: user ? user.display_name : ''
        };
      });
    }

    // Handle ORDER BY
    if (/order by/i.test(this.sql)) {
      const orderMatch = this.sql.match(/order by\s+([a-zA-Z0-9_.]+)\s*(asc|desc)?/i);
      if (orderMatch) {
        let field = orderMatch[1].replace(/^[a-z]\./i, ''); // strip prefix e.g. "p.updated_at" -> "updated_at"
        const desc = orderMatch[2] && orderMatch[2].toLowerCase() === 'desc';
        rows.sort((a, b) => {
          let valA = a[field];
          let valB = b[field];
          if (valA === undefined || valA === null) return 1;
          if (valB === undefined || valB === null) return -1;
          if (valA < valB) return desc ? 1 : -1;
          if (valA > valB) return desc ? -1 : 1;
          return 0;
        });
      }
    }

    // Handle LIMIT
    const limitMatch = this.sql.match(/limit\s+(\d+)/i);
    if (limitMatch) {
      const limit = parseInt(limitMatch[1]);
      rows = rows.slice(0, limit);
    }

    return rows;
  }

  // Execute SELECT query returning first row
  get(...params) {
    // Special check for COUNT(*) queries
    if (/count\(\*\)/i.test(this.sql)) {
      const data = loadDb();
      if (!this.tableName || !data[this.tableName]) return { count: 0 };
      
      let rows = data[this.tableName];
      if (/where/i.test(this.sql)) {
        rows = this.filterRows(rows, params);
      }
      return { count: rows.length };
    }

    const rows = this.all(...params);
    return rows.length > 0 ? rows[0] : undefined;
  }

  // Execute INSERT, UPDATE, DELETE queries
  run(...params) {
    const data = loadDb();
    if (!this.tableName) {
      return { changes: 0, lastInsertRowid: 0 };
    }

    if (!data[this.tableName]) {
      data[this.tableName] = [];
    }

    let changes = 0;
    let lastInsertRowid = 0;

    if (this.type === 'INSERT') {
      // Extract insert columns
      // e.g. "INSERT INTO table (col1, col2) VALUES (?, ?)"
      // Or "INSERT OR REPLACE INTO site_settings (key, value) ..."
      const colMatch = this.sql.match(/\(([^)]+)\)\s*values/i);
      if (colMatch) {
        const columns = colMatch[1].split(',').map(c => c.trim());
        const newRow = {};

        // Auto-increment ID if missing
        const hasId = columns.includes('id');
        let newId = 1;
        if (!hasId && this.tableName !== 'site_settings') {
          const maxId = data[this.tableName].reduce((max, r) => r.id > max ? r.id : max, 0);
          newId = maxId + 1;
          newRow.id = newId;
        }

        columns.forEach((col, idx) => {
          let val = params[idx];
          // Handle defaults or undefined
          if (val === undefined) val = null;
          newRow[col] = val;
        });

        // Add timestamps
        const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
        if (!newRow.created_at) newRow.created_at = now;
        if (!newRow.updated_at) newRow.updated_at = now;

        if (/or replace/i.test(this.sql) && this.tableName === 'site_settings') {
          // Special upsert for settings
          const existingIdx = data.site_settings.findIndex(s => s.key === newRow.key);
          if (existingIdx >= 0) {
            data.site_settings[existingIdx] = { ...data.site_settings[existingIdx], ...newRow, updated_at: now };
          } else {
            data.site_settings.push(newRow);
          }
        } else {
          data[this.tableName].push(newRow);
        }

        changes = 1;
        lastInsertRowid = newRow.id || 0;
      }
    } else if (this.type === 'UPDATE') {
      // Extract set expressions
      // e.g. "UPDATE table SET col1=?, col2=? WHERE id=?"
      const setPart = this.sql.match(/set\s+(.*?)\s+where/i);
      if (setPart) {
        const assignments = setPart[1].split(',').map(a => a.trim().split('=')[0].trim());
        
        // Find which items match WHERE
        // The remaining params after set values are for the WHERE clause
        const setValCount = assignments.length;
        const setParams = params.slice(0, setValCount);
        const whereParams = params.slice(setValCount);

        let rows = data[this.tableName];
        
        // Find matching indices to update
        const indicesToUpdate = [];
        rows.forEach((row, idx) => {
          if (this.evalRowCondition(row, this.sql, whereParams)) {
            indicesToUpdate.push(idx);
          }
        });

        const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
        indicesToUpdate.forEach(idx => {
          const updatedRow = { ...rows[idx] };
          assignments.forEach((col, cIdx) => {
            if (setParams[cIdx] !== undefined) {
              updatedRow[col] = setParams[cIdx];
            }
          });
          updatedRow.updated_at = now;
          rows[idx] = updatedRow;
          changes++;
        });
      }
    } else if (this.type === 'DELETE') {
      const rows = data[this.tableName];
      const remainingRows = rows.filter(row => !this.evalRowCondition(row, this.sql, params));
      changes = rows.length - remainingRows.length;
      data[this.tableName] = remainingRows;
    }

    if (changes > 0) {
      saveDb(data);
    }

    return { changes, lastInsertRowid };
  }

  // Filter rows based on WHERE clause
  filterRows(rows, params) {
    return rows.filter(row => this.evalRowCondition(row, this.sql, params));
  }

  // Evaluate if a row matches the WHERE conditions
  evalRowCondition(row, sql, params) {
    const wherePart = sql.match(/where\s+(.*)/i);
    if (!wherePart) return true;

    // Clean up order by or limits from where part
    let condStr = wherePart[1].split(/order by|limit/i)[0].trim();
    
    // Replace logical operators for simple processing
    // e.g. "p.status = ?" or "(p.title_en LIKE ? OR p.title_te LIKE ?)"
    // We will parse conditions one by one
    // Let's tokenise by AND/OR and handle simple comparisons
    
    // For simple ID or slug check: "id = ?" or "slug = ?"
    if (condStr === 'p.slug = ?' || condStr === 's.slug = ?' || condStr === 'a.slug = ?' || condStr === 'n.slug = ?' || condStr === 'e.slug = ?' || condStr === 'slug = ?') {
      return row.slug === params[0];
    }
    if (condStr === 'p.status = ?' || condStr === 's.status = ?' || condStr === 'a.status = ?' || condStr === 'n.status = ?' || condStr === 'e.status = ?' || condStr === 'status = ?') {
      return row.status === params[0];
    }
    if (condStr === 'id = ?' || condStr === 'p.id = ?' || condStr === 's.id = ?' || condStr === 'a.id = ?' || condStr === 'n.id = ?' || condStr === 'e.id = ?' || condStr === 'm.id = ?') {
      return parseInt(row.id) === parseInt(params[0]);
    }
    if (condStr === 'username = ? AND is_active = 1') {
      return row.username === params[0] && (row.is_active === 1 || row.is_active === undefined);
    }
    if (condStr === 'key = ?') {
      return row.key === params[0];
    }
    if (condStr === 'cv.collection = \'pages\' AND cv.record_id = ?') {
      return row.collection === 'pages' && parseInt(row.record_id) === parseInt(params[0]);
    }
    if (condStr === 'cv.collection = \'schemes\' AND cv.record_id = ?') {
      return row.collection === 'schemes' && parseInt(row.record_id) === parseInt(params[0]);
    }
    if (condStr === 'cv.collection = \'acts_gos\' AND cv.record_id = ?') {
      return row.collection === 'acts_gos' && parseInt(row.record_id) === parseInt(params[0]);
    }
    if (condStr === 'cv.collection = \'notifications\' AND cv.record_id = ?') {
      return row.collection === 'notifications' && parseInt(row.record_id) === parseInt(params[0]);
    }
    if (condStr === 'cv.collection = \'events\' AND cv.record_id = ?') {
      return row.collection === 'events' && parseInt(row.record_id) === parseInt(params[0]);
    }
    if (condStr === 'cv.collection = \'publications\' AND cv.record_id = ?') {
      return row.collection === 'publications' && parseInt(row.record_id) === parseInt(params[0]);
    }
    if (condStr === 'event_id = ?') {
      return parseInt(row.event_id) === parseInt(params[0]);
    }

    // Complex/dynamic query evaluator
    // Let's break down expressions like "a = ? AND b = ?"
    const parts = condStr.split(/\s+AND\s+/i);
    let match = true;
    let paramIdx = 0;

    for (const part of parts) {
      if (part.includes('OR')) {
        // e.g. "(p.title_en LIKE ? OR p.title_te LIKE ?)"
        const orParts = part.replace(/[()]/g, '').split(/\s+OR\s+/i);
        let orMatch = false;
        for (const orPart of orParts) {
          const val = params[paramIdx++];
          if (this.evalSingleCondition(row, orPart, val)) {
            orMatch = true;
          }
        }
        if (!orMatch) {
          match = false;
          break;
        }
      } else {
        const val = params[paramIdx++];
        if (!this.evalSingleCondition(row, part, val)) {
          match = false;
          break;
        }
      }
    }

    return match;
  }

  evalSingleCondition(row, expression, paramVal) {
    const cleanExpr = expression.trim().replace(/^[a-z]\./i, ''); // Strip alias table prefixes e.g. "p.status" -> "status"
    
    // Equal match
    if (cleanExpr.includes('=')) {
      const field = cleanExpr.split('=')[0].trim();
      return String(row[field]) === String(paramVal);
    }
    
    // LIKE match
    if (/like/i.test(cleanExpr)) {
      const field = cleanExpr.split(/like/i)[0].trim();
      if (!row[field]) return false;
      const searchVal = String(paramVal).replace(/%/g, '').toLowerCase();
      return String(row[field]).toLowerCase().includes(searchVal);
    }

    // IN match
    if (/in/i.test(cleanExpr)) {
      const field = cleanExpr.split(/in/i)[0].trim();
      // Handle check role IN ('editor', 'approver', 'admin') or similar SQL syntax
      if (Array.isArray(paramVal)) {
        return paramVal.includes(row[field]);
      }
      return true;
    }

    return true;
  }
}

class JsonDb {
  prepare(sql) {
    return new PreparedStatement(sql, this);
  }

  exec(sql) {
    // Schema creation sql commands, we can ignore them for JSON db since tables are initialized as empty arrays
    return { changes: 0 };
  }

  transaction(fn) {
    return (...args) => {
      // In JSON database, we can just run the transaction synchronously
      return fn(...args);
    };
  }

  pragma(cmd) {
    // Ignore sqlite pragmas
  }

  close() {
    // No-op for JSON DB
  }
}

module.exports = JsonDb;
