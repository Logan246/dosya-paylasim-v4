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

app.use(helmet());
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

app.post('/api/upload', (req, res) => {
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

    try {
      const stmt = db.prepare(`
        INSERT INTO files (original_name, stored_name, share_token, file_size)
        VALUES (?, ?, ?, ?)
      `);
      const info = stmt.run(original_name, stored_name, share_token, file_size);
      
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

app.listen(PORT, HOST, () => {
  console.log(`Server is running at http://${HOST}:${PORT}`);
});
