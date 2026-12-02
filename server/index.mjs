import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');
const PORT = Number(process.env.PORT || 3001);

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    return { users: {}, sessions: {} };
  }
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return { users: {}, sessions: {} };
  }
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(hash, 'hex'));
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  try {
    if (req.method === 'POST' && url.pathname === '/api/auth/register') {
      const { email, password } = await readBody(req);
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!cleanEmail || !password || String(password).length < 4) {
        sendJson(res, 400, { error: 'Bitte gültige E-Mail und Passwort (min. 4 Zeichen) angeben.' });
        return;
      }

      const db = readDb();
      if (db.users[cleanEmail]) {
        sendJson(res, 409, { error: 'E-Mail ist bereits registriert.' });
        return;
      }

      const token = crypto.randomBytes(24).toString('hex');
      db.users[cleanEmail] = {
        email: cleanEmail,
        passwordHash: hashPassword(String(password)),
        createdAt: new Date().toISOString(),
        progress: null,
      };
      db.sessions[token] = cleanEmail;
      writeDb(db);

      sendJson(res, 201, { token, email: cleanEmail, progress: null });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/login') {
      const { email, password } = await readBody(req);
      const cleanEmail = String(email || '').trim().toLowerCase();
      const db = readDb();
      const user = db.users[cleanEmail];
      if (!user || !verifyPassword(String(password || ''), user.passwordHash)) {
        sendJson(res, 401, { error: 'E-Mail oder Passwort falsch.' });
        return;
      }

      const token = crypto.randomBytes(24).toString('hex');
      db.sessions[token] = cleanEmail;
      writeDb(db);

      sendJson(res, 200, { token, email: cleanEmail, progress: user.progress });
      return;
    }

    if (url.pathname === '/api/progress') {
      const auth = req.headers.authorization || '';
      const token = auth.replace(/^Bearer\s+/i, '').trim();
      const db = readDb();
      const email = db.sessions[token];
      if (!email || !db.users[email]) {
        sendJson(res, 401, { error: 'Nicht angemeldet.' });
        return;
      }

      if (req.method === 'GET') {
        sendJson(res, 200, { progress: db.users[email].progress });
        return;
      }

      if (req.method === 'POST') {
        const body = await readBody(req);
        db.users[email].progress = body.progress ?? body;
        db.users[email].updatedAt = new Date().toISOString();
        writeDb(db);
        sendJson(res, 200, { ok: true });
        return;
      }
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    sendJson(res, 500, { error: err?.message || 'Server error' });
  }
});

server.listen(PORT, () => {
  console.log(`Ferbunziman local DB server listening on http://localhost:${PORT}`);
  console.log(`Database file: ${DB_PATH}`);
});
