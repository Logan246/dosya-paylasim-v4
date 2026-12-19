const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'database.sqlite');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS folders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    parent_id INTEGER NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    original_name TEXT NOT NULL,
    stored_name TEXT NOT NULL,
    share_token TEXT UNIQUE NOT NULL,
    file_size INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_name TEXT NOT NULL,
    details TEXT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at);
  CREATE INDEX IF NOT EXISTS idx_files_expires_at ON files(expires_at);
`);

const columnsToAdd = [
  { name: 'user_id', type: 'INTEGER DEFAULT 1' },
  { name: 'folder_id', type: 'INTEGER NULL' },
  { name: 'download_count', type: 'INTEGER DEFAULT 0' },
  { name: 'is_starred', type: 'INTEGER DEFAULT 0' },
  { name: 'mime_type', type: 'TEXT' },
  { name: 'expires_at', type: 'DATETIME NULL' },
  { name: 'share_password_hash', type: 'TEXT NULL' },
  { name: 'max_downloads', type: 'INTEGER NULL' },
  { name: 'share_token_revoked', type: 'INTEGER DEFAULT 0' }
];

columnsToAdd.forEach(col => {
  try {
    db.exec(`ALTER TABLE files ADD COLUMN ${col.name} ${col.type}`);
  } catch (e) {
    // Sütun zaten varsa hata verme
  }
});

module.exports = db;
