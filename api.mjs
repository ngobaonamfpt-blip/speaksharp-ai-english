import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.SPEAKSHARP_DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'speaksharp-db.json');
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 1024 * 1024;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function emptyDb() {
  return { version: 1, users: [], sessions: {}, progress: {} };
}

function loadDb() {
  try {
    if (!fs.existsSync(DB_FILE)) return emptyDb();
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    return {
      version: 1,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
    };
  } catch (err) {
    console.error('[api] Could not read database, starting empty:', err?.message || err);
    return emptyDb();
  }
}

let db = loadDb();

function saveDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db), 'utf8');
  try {
    fs.renameSync(tmp, DB_FILE);
  } catch {
    // Windows can refuse rename while another process holds the file.
    fs.writeFileSync(DB_FILE, JSON.stringify(db), 'utf8');
    try {
      fs.unlinkSync(tmp);
    } catch {
      // ignore
    }
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new HttpError(413, 'Dữ liệu gửi lên quá lớn.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(new HttpError(400, 'Dữ liệu JSON không hợp lệ.'));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new HttpError(400, 'Không đọc được JSON gửi lên.'));
      }
    });
    req.on('error', () => reject(new HttpError(400, 'Lỗi kết nối khi nhận dữ liệu.')));
  });
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), salt, 64).toString('hex');
}

function verifyPassword(password, user) {
  try {
    const expected = Buffer.from(user.passwordHash, 'hex');
    const actual = Buffer.from(hashPassword(password, user.passwordSalt), 'hex');
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  db.sessions[token] = { userId, createdAt: now, expiresAt: now + SESSION_TTL_MS };
  // Housekeeping: drop expired sessions.
  for (const [key, sess] of Object.entries(db.sessions)) {
    if (!sess || typeof sess.expiresAt !== 'number' || sess.expiresAt <= now) {
      delete db.sessions[key];
    }
  }
  return token;
}

function getAuth(req) {
  const header = String(req.headers.authorization || '');
  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : '';
  if (!token) return null;
  const session = db.sessions[token];
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    delete db.sessions[token];
    return null;
  }
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) return null;
  return { token, user };
}

function requireAuth(req) {
  const auth = getAuth(req);
  if (!auth) throw new HttpError(401, 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  return auth;
}

function validateRegistration(body) {
  const name = String(body.name || '').trim().slice(0, 80);
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  const role = body.role === 'teacher' ? 'teacher' : 'student';
  if (name.length < 2) throw new HttpError(400, 'Vui lòng nhập họ tên (ít nhất 2 ký tự).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new HttpError(400, 'Email không đúng định dạng.');
  }
  if (password.length < 6) throw new HttpError(400, 'Mật khẩu cần ít nhất 6 ký tự.');
  if (password.length > 128) throw new HttpError(400, 'Mật khẩu quá dài.');
  return { name, email, password, role };
}

async function handleAuthRoute(req, res, pathname) {
  const method = req.method || 'GET';

  if (pathname === '/api/health' && method === 'GET') {
    sendJson(res, 200, { ok: true, service: 'speaksharp-api', storage: 'file' });
    return;
  }

  if (pathname === '/api/auth/register') {
    if (method !== 'POST') throw new HttpError(405, 'Phương thức không được hỗ trợ.');
    const body = await readJsonBody(req);
    const { name, email, password, role } = validateRegistration(body);
    if (db.users.some((u) => u.email === email)) {
      throw new HttpError(409, 'Email này đã có tài khoản. Hãy đăng nhập hoặc dùng email khác.');
    }
    const passwordSalt = crypto.randomBytes(16).toString('hex');
    const user = {
      id: `usr_${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      role,
      passwordSalt,
      passwordHash: hashPassword(password, passwordSalt),
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    const token = createSession(user.id);
    saveDb();
    sendJson(res, 201, { token, user: publicUser(user) });
    return;
  }

  if (pathname === '/api/auth/login') {
    if (method !== 'POST') throw new HttpError(405, 'Phương thức không được hỗ trợ.');
    const body = await readJsonBody(req);
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');
    if (!email || !password) throw new HttpError(400, 'Vui lòng nhập email và mật khẩu.');
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user)) {
      throw new HttpError(401, 'Email hoặc mật khẩu không đúng.');
    }
    const token = createSession(user.id);
    saveDb();
    sendJson(res, 200, { token, user: publicUser(user) });
    return;
  }

  if (pathname === '/api/auth/logout') {
    if (method !== 'POST') throw new HttpError(405, 'Phương thức không được hỗ trợ.');
    const header = String(req.headers.authorization || '');
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (match && db.sessions[match[1].trim()]) {
      delete db.sessions[match[1].trim()];
      saveDb();
    }
    sendJson(res, 200, { ok: true });
    return;
  }

  if (pathname === '/api/auth/me') {
    if (method !== 'GET') throw new HttpError(405, 'Phương thức không được hỗ trợ.');
    const { user } = requireAuth(req);
    sendJson(res, 200, { user: publicUser(user) });
    return;
  }

  if (pathname === '/api/progress') {
    const { user } = requireAuth(req);
    if (method === 'GET') {
      const record = db.progress[user.id];
      sendJson(res, 200, {
        progress: record?.progress ?? null,
        updatedAt: record?.updatedAt ?? null,
      });
      return;
    }
    if (method === 'PUT' || method === 'POST') {
      const body = await readJsonBody(req);
      const progress = body.progress;
      if (!progress || typeof progress !== 'object' || Array.isArray(progress)) {
        throw new HttpError(400, 'Dữ liệu tiến độ không hợp lệ.');
      }
      if (Buffer.byteLength(JSON.stringify(progress), 'utf8') > 800 * 1024) {
        throw new HttpError(413, 'Tiến độ quá lớn để đồng bộ.');
      }
      const updatedAt = new Date().toISOString();
      db.progress[user.id] = { progress, updatedAt };
      saveDb();
      sendJson(res, 200, { ok: true, updatedAt });
      return;
    }
    throw new HttpError(405, 'Phương thức không được hỗ trợ.');
  }

  throw new HttpError(404, 'Không tìm thấy API này.');
}

/**
 * Handles /api/* requests for both the production server (server.mjs)
 * and the Vite dev/preview middleware.
 */
export async function handleApi(req, res) {
  const method = req.method || 'GET';
  let pathname = '/';
  try {
    pathname = new URL(req.url || '/', 'http://localhost').pathname.replace(/\/+$/, '') || '/';
    if (method === 'OPTIONS') {
      res.writeHead(204, {
        Allow: 'GET,POST,PUT,OPTIONS',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
      });
      res.end();
      return;
    }
    await handleAuthRoute(req, res, pathname);
  } catch (err) {
    if (res.writableEnded) return;
    if (err instanceof HttpError) {
      sendJson(res, err.status, { error: err.message });
      return;
    }
    console.error('[api] Unhandled error:', err);
    sendJson(res, 500, { error: 'Máy chủ gặp lỗi. Vui lòng thử lại sau.' });
  }
}
