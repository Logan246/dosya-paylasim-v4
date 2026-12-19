const express = require('express');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const db = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const AUTH_ENABLED = process.env.AUTH_ENABLED === 'true';

if (!AUTH_ENABLED) {
  const isAllowedHost = (h) => {
    if (h === '127.0.0.1' || h === 'localhost' || h === '::1') return true;
    if (h && h.startsWith('100.')) {
      const parts = h.split('.');
      if (parts.length === 4) {
        const sec = parseInt(parts[1], 10);
        if (sec >= 64 && sec <= 127) return true;
      }
    }
    return false;
  };
  if (!isAllowedHost(HOST)) {
    console.error('Güvenlik hatası: AUTH_ENABLED false iken HOST sadece localhost veya Tailscale (100.64.0.0/10) olabilir.');
    process.exit(1);
  }
}

app.use(express.json());

// HTTPS'e geçince bunları geri aç
app.use(helmet({ 
  contentSecurityPolicy: { 
    useDefaults: true, 
    directives: { 
      'upgrade-insecure-requests': null,
      scriptSrc: ["'self'", "https://cdn.tailwindcss.com", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"]
    } 
  }, 
  hsts: false,
  crossOriginOpenerPolicy: false,
  originAgentCluster: false
}));
app.use(express.static(path.join(__dirname, 'public')));

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, crypto.randomUUID());
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }
});

const requireAuth = (req, res, next) => {
  if (!AUTH_ENABLED) {
    req.user = { id: 1 };
    next();
  } else {
    res.status(501).json({ error: "Giriş sistemi henüz yok" });
  }
};

// Folders API
app.get('/api/folders', requireAuth, (req, res) => {
  const parentId = req.query.parentId !== undefined && req.query.parentId !== '' ? Number(req.query.parentId) : null;
  try {
    let stmt;
    if (parentId === null) {
      stmt = db.prepare('SELECT * FROM folders WHERE parent_id IS NULL ORDER BY name ASC');
      res.json(stmt.all());
    } else {
      stmt = db.prepare('SELECT * FROM folders WHERE parent_id = ? ORDER BY name ASC');
      res.json(stmt.all(parentId));
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/folders', requireAuth, (req, res) => {
  const { name, parent_id } = req.body;
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Klasör adı gereklidir' });
  }
  const parentId = parent_id !== undefined && parent_id !== null && parent_id !== '' ? Number(parent_id) : null;
  try {
    const stmt = db.prepare('INSERT INTO folders (name, parent_id) VALUES (?, ?)');
    const info = stmt.run(name.trim(), parentId);
    res.json({ id: info.lastInsertRowid, name: name.trim(), parent_id: parentId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/folders/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const { name } = req.body;
  if (isNaN(id)) return res.status(400).json({ error: 'Geçersiz ID' });
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Klasör adı gereklidir' });
  }
  try {
    const folder = db.prepare('SELECT * FROM folders WHERE id = ?').get(id);
    if (!folder) return res.status(404).json({ error: 'Klasör bulunamadı' });
    db.prepare('UPDATE folders SET name = ? WHERE id = ?').run(name.trim(), id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function deleteFolderRecursive(folderId) {
  const subFolders = db.prepare('SELECT id FROM folders WHERE parent_id = ?').all(folderId);
  subFolders.forEach(sf => deleteFolderRecursive(sf.id));

  const files = db.prepare('SELECT stored_name FROM files WHERE folder_id = ?').all(folderId);
  files.forEach(f => {
    const filePath = path.join(uploadsDir, f.stored_name);
    if (fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch(e) {}
    }
  });

  db.prepare('DELETE FROM files WHERE folder_id = ?').run(folderId);
  db.prepare('DELETE FROM folders WHERE id = ?').run(folderId);
}

app.delete('/api/folders/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'Geçersiz ID' });
  try {
    const folder = db.prepare('SELECT * FROM folders WHERE id = ?').get(id);
    if (!folder) return res.status(404).json({ error: 'Klasör bulunamadı' });
    deleteFolderRecursive(id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Files API
app.get('/api/files', requireAuth, (req, res) => {
  try {
    let query = 'SELECT id, original_name, file_size, created_at, share_token, folder_id, download_count, is_starred, mime_type FROM files WHERE 1=1';
    let params = [];

    if (req.query.starred === '1') {
      query += ' AND is_starred = 1';
    } else if (req.query.search) {
      query += ' AND original_name LIKE ?';
      params.push(`%${req.query.search}%`);
    } else if (req.query.folderId !== undefined && req.query.folderId !== '') {
      if (req.query.folderId === 'null' || req.query.folderId === 'root') {
        query += ' AND folder_id IS NULL';
      } else {
        query += ' AND folder_id = ?';
        params.push(Number(req.query.folderId));
      }
    } else {
      query += ' AND folder_id IS NULL';
    }

    const sort = req.query.sort;
    if (sort === 'size') {
      query += ' ORDER BY file_size DESC';
    } else if (sort === 'name') {
      query += ' ORDER BY original_name ASC';
    } else {
      query += ' ORDER BY created_at DESC';
    }

    const files = db.prepare(query).all(...params);
    res.json(files);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/upload', requireAuth, (req, res) => {
  upload.array('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'File size exceeds 100 MB limit' });
      }
      return res.status(400).json({ error: err.message });
    } else if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const folderId = req.body.folder_id !== undefined && req.body.folder_id !== null && req.body.folder_id !== '' && req.body.folder_id !== 'null' ? Number(req.body.folder_id) : null;
    const user_id = req.user.id;

    try {
      const stmt = db.prepare(`
        INSERT INTO files (original_name, stored_name, share_token, file_size, user_id, folder_id, mime_type)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      const results = [];
      for (const file of req.files) {
        const original_name = Buffer.from(file.originalname, 'latin1').toString('utf8');
        const stored_name = file.filename;
        const file_size = file.size;
        const share_token = crypto.randomUUID();
        const mime_type = file.mimetype;

        const info = stmt.run(original_name, stored_name, share_token, file_size, user_id, folderId, mime_type);
        results.push({
          id: info.lastInsertRowid,
          original_name,
          share_token,
          file_size,
          mime_type
        });
      }

      res.json(results.length === 1 ? results[0] : results);
    } catch (dbErr) {
      res.status(500).json({ error: dbErr.message });
    }
  });
});

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

app.get('/download/:token', (req, res) => {
  const token = req.params.token;
  if (!uuidRegex.test(token)) {
    return res.status(404).json({ error: 'Not found' });
  }

  try {
    const file = db.prepare('SELECT * FROM files WHERE share_token = ?').get(token);
    if (!file) {
      return res.status(404).json({ error: 'Not found' });
    }

    const filePath = path.join(uploadsDir, file.stored_name);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    db.prepare('UPDATE files SET download_count = download_count + 1 WHERE id = ?').run(file.id);

    const isInline = req.query.inline === '1';
    if (isInline) {
      res.setHeader('Content-Type', file.mime_type || 'application/octet-stream');
      res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.original_name)}"`);
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.download(filePath, file.original_name);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/files/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'Geçersiz ID' });

  const { original_name, is_starred, folder_id } = req.body;

  try {
    const file = db.prepare('SELECT * FROM files WHERE id = ?').get(id);
    if (!file) return res.status(404).json({ error: 'Dosya bulunamadı' });

    if (original_name !== undefined && typeof original_name === 'string' && original_name.trim()) {
      db.prepare('UPDATE files SET original_name = ? WHERE id = ?').run(original_name.trim(), id);
    }
    if (is_starred !== undefined) {
      db.prepare('UPDATE files SET is_starred = ? WHERE id = ?').run(is_starred ? 1 : 0, id);
    }
    if (folder_id !== undefined) {
      const fId = folder_id !== null && folder_id !== '' && folder_id !== 'null' ? Number(folder_id) : null;
      db.prepare('UPDATE files SET folder_id = ? WHERE id = ?').run(fId, id);
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/files/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const file = db.prepare('SELECT * FROM files WHERE id = ?').get(id);
    if (!file) {
      return res.status(404).json({ error: 'Not found' });
    }

    const filePath = path.join(uploadsDir, file.stored_name);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    db.prepare('DELETE FROM files WHERE id = ?').run(id);

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, HOST, () => {
  console.log(`Server is running at http://${HOST}:${PORT}`);
});
