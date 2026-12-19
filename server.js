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

app.post('/api/upload', requireAuth, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'File size exceeds 100 MB limit' });
      }
      return res.status(400).json({ error: err.message });
    } else if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const original_name = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
    const stored_name = req.file.filename;
    const file_size = req.file.size;
    const share_token = crypto.randomUUID();
    const user_id = req.user.id;

    try {
      const stmt = db.prepare(`
        INSERT INTO files (original_name, stored_name, share_token, file_size, user_id)
        VALUES (?, ?, ?, ?, ?)
      `);
      const info = stmt.run(original_name, stored_name, share_token, file_size, user_id);
      
      res.json({
        id: info.lastInsertRowid,
        original_name,
        share_token
      });
    } catch (dbErr) {
      res.status(500).json({ error: dbErr.message });
    }
  });
});

app.get('/api/files', requireAuth, (req, res) => {
  try {
    const files = db.prepare('SELECT id, original_name, file_size, created_at, share_token FROM files ORDER BY created_at DESC').all();
    res.json(files);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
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

    res.download(filePath, file.original_name);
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
