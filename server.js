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
app.use(express.urlencoded({ extended: true }));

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

function logActivity(action, targetType, targetName, details = null) {
  try {
    const stmt = db.prepare('INSERT INTO activity_logs (action, target_type, target_name, details) VALUES (?, ?, ?, ?)');
    stmt.run(action, targetType, targetName, details);
  } catch (err) {
    console.error('Log error:', err);
  }
}

// Folders API
app.get('/api/folders