'use strict';
/*
 * Port Marché — by Top1 Energy
 * Zero-dependency Node server (built-in http + node:sqlite + crypto).
 * Runs anywhere Node >= 22 is available:  node server.js
 * Env: PORT (default 3000), DATA_DIR (default ./data), SESSION_SECRET (optional).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'portmarche.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL DEFAULT 'container',           -- container | auction
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    port TEXT NOT NULL,
    contents TEXT NOT NULL DEFAULT '',
    weight TEXT NOT NULL DEFAULT '',
    freight TEXT NOT NULL DEFAULT '',
    price TEXT NOT NULL DEFAULT '',
    arrival_date TEXT NOT NULL,
    load_type TEXT NOT NULL DEFAULT 'whole',           -- whole | half | other
    seller_name TEXT NOT NULL,
    seller_phone TEXT NOT NULL,
    user_id INTEGER REFERENCES users(id),
    poster_token TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target_user_id INTEGER NOT NULL REFERENCES users(id),
    author_user_id INTEGER NOT NULL REFERENCES users(id),
    listing_id INTEGER,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    port TEXT NOT NULL,
    news_date TEXT NOT NULL,
    text TEXT NOT NULL DEFAULT '',
    source_url TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS deliveries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL,                                -- offer | request
    from_port TEXT NOT NULL,
    to_port TEXT NOT NULL,
    vehicle_type TEXT DEFAULT '',                      -- offers
    cargo_type TEXT DEFAULT '',                        -- requests
    details TEXT NOT NULL DEFAULT '',
    price TEXT NOT NULL DEFAULT '',
    move_date TEXT DEFAULT '',
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    user_id INTEGER REFERENCES users(id),
    poster_token TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id INTEGER NOT NULL REFERENCES listings(id),
    kind TEXT NOT NULL,                                -- photo | video
    filename TEXT NOT NULL,
    mime TEXT NOT NULL,
    size INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS page_views (
    day TEXT PRIMARY KEY,                              -- YYYY-MM-DD (UTC)
    count INTEGER NOT NULL DEFAULT 0
  );
`);

const PORTS = [
  { city: 'Dakar',      cc: 'SN', authority: 'Port Autonome de Dakar',                    url: 'https://www.portdakar.sn' },
  { city: 'Abidjan',    cc: 'CI', authority: "Port Autonome d'Abidjan",                   url: 'https://www.portabidjan.ci' },
  { city: 'Conakry',    cc: 'GN', authority: 'Port Autonome de Conakry',                  url: 'https://portconakry.gov.gn' },
  { city: 'Lomé',       cc: 'TG', authority: 'Port Autonome de Lomé',                     url: 'https://www.portlome.tg' },
  { city: 'Cotonou',    cc: 'BJ', authority: 'Port Autonome de Cotonou',                  url: 'https://www.portcotonou.com' },
  { city: 'Tema',       cc: 'GH', authority: 'Ghana Ports and Harbours Authority',        url: 'https://www.ghanaports.gov.gh' },
  { city: 'Nouakchott', cc: 'MR', authority: "Port Autonome de Nouakchott (Port de l'Amitié)", url: 'http://www.port-nouakchott.com' },
  { city: 'Banjul',     cc: 'GM', authority: 'Gambia Ports Authority',                    url: 'https://gambiaports.gm' },
  { city: 'Freetown',   cc: 'SL', authority: 'Sierra Leone Ports and Harbours Authority', url: 'https://www.slpha.sl' },
  { city: 'Lagos',      cc: 'NG', authority: 'Nigerian Ports Authority',                  url: 'https://nigerianports.gov.ng' },
];
const CATEGORIES = ['Solar panels','Cars','Furniture','Appliances','Clothing / shoes','Food','Building materials','Auto parts','Mixed / misc'];

/* ---------- ports: West Africa is the BASE; the whole world is open ----------
 * Base ports are stored as their city name ('Dakar'). Any other port in the
 * world is stored as a label 'City (Country)' — e.g. 'Rotterdam
 * (Netherlands)' — composed by the posting form from a port-name + country
 * pair and validated/canonicalized here. Filters, the directory and the
 * auctions all key off these stored strings, so nothing downstream is
 * limited to the base list. */
const BASE_CITIES = PORTS.map(p => p.city);
function canonicalPort(raw) {
  if (typeof raw !== 'string') return null;
  const s = raw.trim().replace(/\s+/g, ' ');
  const base = PORTS.find(p => p.city.toLowerCase() === s.toLowerCase());
  if (base) return base.city;
  const m = s.match(/^(.{2,60}) \(([^()]{2,56})\)$/);
  if (!m) return null;
  const name = m[1].trim(), country = m[2].trim();
  const okPart = x => /^[\p{L}][\p{L}\p{N} .'-]*$/u.test(x);
  if (!okPart(name) || !okPart(country)) return null;
  return name + ' (' + country + ')';
}
/* Ports beyond the base that actually appear in posts — drives the
 * dynamic filter options next to the base quick filters. */
function usedPorts() {
  const rows = db.prepare('SELECT DISTINCT port AS p FROM listings UNION SELECT DISTINCT from_port FROM deliveries UNION SELECT DISTINCT to_port FROM deliveries').all().map(r => r.p);
  return rows.filter(p => p && !BASE_CITIES.includes(p)).sort((a, b) => a.localeCompare(b));
}

/* users: add business_since / membership_until columns if an older DB lacks them */
try {
  const cols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);
  if (!cols.includes('business_since')) db.exec('ALTER TABLE users ADD COLUMN business_since INTEGER');
  if (!cols.includes('membership_until')) db.exec('ALTER TABLE users ADD COLUMN membership_until TEXT');
  if (!cols.includes('member_since')) db.exec('ALTER TABLE users ADD COLUMN member_since TEXT');
  if (!cols.includes('free_until')) db.exec('ALTER TABLE users ADD COLUMN free_until TEXT');
  if (!cols.includes('service_until')) db.exec('ALTER TABLE users ADD COLUMN service_until TEXT');
  if (!cols.includes('business_type')) db.exec('ALTER TABLE users ADD COLUMN business_type TEXT');
  if (!cols.includes('needs')) db.exec('ALTER TABLE users ADD COLUMN needs TEXT');
  /* PRIVACY RULE (owner, 2026-12-14): members give company name or full name
   * + general location; the exact street address is collected but visible
   * ONLY to the platform owner (admin routes + the member's own account
   * view). It must never appear in listing/delivery/feedback responses. */
  if (!cols.includes('company_name')) db.exec('ALTER TABLE users ADD COLUMN company_name TEXT');
  if (!cols.includes('location')) db.exec('ALTER TABLE users ADD COLUMN location TEXT');
  if (!cols.includes('address')) db.exec('ALTER TABLE users ADD COLUMN address TEXT');
  const lcols = db.prepare('PRAGMA table_info(listings)').all().map(c => c.name);
  if (!lcols.includes('featured_until')) db.exec('ALTER TABLE listings ADD COLUMN featured_until TEXT');
  if (!lcols.includes('boosted')) db.exec('ALTER TABLE listings ADD COLUMN boosted INTEGER NOT NULL DEFAULT 0');
  if (!lcols.includes('boosted_at')) db.exec('ALTER TABLE listings ADD COLUMN boosted_at TEXT');
  if (!lcols.includes('live_attested')) db.exec('ALTER TABLE listings ADD COLUMN live_attested INTEGER NOT NULL DEFAULT 0');
  if (!lcols.includes('sell_for_you')) db.exec('ALTER TABLE listings ADD COLUMN sell_for_you INTEGER NOT NULL DEFAULT 0');
  if (!lcols.includes('sell_for_you_at')) db.exec('ALTER TABLE listings ADD COLUMN sell_for_you_at TEXT');
} catch (e) { console.error('migration', e); }

/* ---------- membership: $5/year full access ----------
 * Payment collection is NOT wired yet (needs the owner's own payment
 * account, e.g. Stripe). Until then, membership can be activated by the
 * admin route after the owner collects payment by any other means. */
function memberStatus(userId) {
  if (!userId) return { member: false, until: null, free: false, free_until: null, membership_until: null, member_since: null };
  const u = db.prepare('SELECT membership_until, free_until, member_since FROM users WHERE id = ?').get(userId);
  if (!u) return { member: false, until: null, free: false, free_until: null, membership_until: null, member_since: null };
  const now = new Date();
  const free = !!u.free_until && new Date(u.free_until) > now;
  const paid = !!u.membership_until && new Date(u.membership_until) > now;
  const until = [u.free_until, u.membership_until].filter(d => d && new Date(d) > now).sort().pop() || null;
  return { member: free || paid, until, free, free_until: u.free_until || null, membership_until: u.membership_until || null, member_since: u.member_since || null };
}
/* ---------- listing media: LIVE photos + video of the goods ----------
 * Owner rule (2026-12-14): photos must be taken live, in front of the
 * goods, at posting time — no old or downloaded photos. The posting form
 * opens the camera (capture) and the seller attests to the rule; files are
 * stored under DATA_DIR/media and served read-only at /media/<file>. */
const MEDIA_DIR = path.join(DATA_DIR, 'media');
fs.mkdirSync(MEDIA_DIR, { recursive: true });
function mediaFor(listingId) {
  return db.prepare('SELECT id, kind, filename FROM media WHERE listing_id = ? ORDER BY id ASC').all(listingId)
    .map(m => ({ id: m.id, kind: m.kind, url: '/media/' + m.filename }));
}
/* General seller identity other users may see: company + city/region.
 * The exact address column is deliberately never selected here. */
function sellerPublic(userId) {
  if (!userId) return { seller_company: null, seller_location: null };
  const u = db.prepare('SELECT company_name, location FROM users WHERE id = ?').get(userId);
  return { seller_company: (u && u.company_name) || null, seller_location: (u && u.location) || null };
}
function posterPublic(userId) {
  if (!userId) return { poster_company: null, poster_location: null };
  const u = db.prepare('SELECT company_name, location FROM users WHERE id = ?').get(userId);
  return { poster_company: (u && u.company_name) || null, poster_location: (u && u.location) || null };
}
function viewerIsMember(req) {
  const u = currentUser(req);
  return u ? memberStatus(u.id).member : false;
}
/* Teaser rule: anonymous + free-account viewers see only what the load is,
 * the port, the arrival countdown and the headline price. Contents, the full
 * cost breakdown (weight/freight) and seller identity/contact stay locked —
 * they are never sent to a non-member client. Owners always see their own. */
function listingView(req, r) {
  const full = viewerIsMember(req) || ownsRow(req, r);
  const base = { id: r.id, kind: r.kind, title: r.title, category: r.category, port: r.port, price: r.price, arrival_date: r.arrival_date, load_type: r.load_type, days_left: daysUntil(r.arrival_date), mine: ownsRow(req, r), seller_level: levelOf(r), seller_rating: r.user_id ? feedbackSummary(r.user_id) : null, featured: isFeatured(r), boosted: !!r.boosted, sell_for_you: !!r.sell_for_you, media: mediaFor(r.id), locked: !full };
  if (full) return { ...base, contents: r.contents, weight: r.weight, freight: r.freight, seller_name: r.seller_name, seller_phone: r.seller_phone, seller_user_id: r.user_id || null, ...sellerPublic(r.user_id) };
  return { ...base, contents: null, weight: null, freight: null, seller_name: null, seller_phone: null, seller_user_id: null, seller_company: null, seller_location: null };
}
/* Port auctions are the ports' own public sales: shown in full, but still
 * through an explicit field list — never spread the raw row. */
function auctionView(req, r) {
  return { id: r.id, kind: r.kind, title: r.title, category: r.category, port: r.port, contents: r.contents, weight: r.weight, freight: r.freight, price: r.price, arrival_date: r.arrival_date, load_type: r.load_type, seller_name: r.seller_name, seller_phone: r.seller_phone, days_left: daysUntil(r.arrival_date), mine: ownsRow(req, r), seller_level: levelOf(r), media: mediaFor(r.id), locked: false };
}
function deliveryView(req, r) {
  const full = viewerIsMember(req) || ownsRow(req, r);
  const base = { id: r.id, kind: r.kind, from_port: r.from_port, to_port: r.to_port, vehicle_type: r.vehicle_type, cargo_type: r.cargo_type, details: full ? r.details : null, price: r.price, move_date: r.move_date, mine: ownsRow(req, r), poster_level: levelOf(r), poster_rating: r.user_id ? feedbackSummary(r.user_id) : null, locked: !full };
  return full ? { ...base, name: r.name, phone: r.phone, poster_user_id: r.user_id || null, ...posterPublic(r.user_id) } : { ...base, name: null, phone: null, poster_user_id: null, poster_company: null, poster_location: null };
}

/* ---------- trust levels: Member / Silver / Gold / Platinum ----------
 * Computed from years in business (declared at sign-up), account age,
 * and completed activity (listings + delivery posts) on the platform. */
function trustLevel(userId) {
  if (!userId) return null;
  const u = db.prepare('SELECT business_since, created_at FROM users WHERE id = ?').get(userId);
  if (!u) return null;
  const now = new Date();
  const bizYears = u.business_since ? Math.max(0, now.getFullYear() - Number(u.business_since)) : 0;
  const ageDays = Math.max(0, Math.floor((now - new Date(u.created_at + 'Z')) / 86400000));
  const activity = db.prepare('SELECT (SELECT COUNT(*) FROM listings WHERE user_id = ?) + (SELECT COUNT(*) FROM deliveries WHERE user_id = ?) AS n').get(userId, userId).n;
  let points = 0;
  if (bizYears >= 15) points += 50; else if (bizYears >= 8) points += 35; else if (bizYears >= 3) points += 20; else if (bizYears >= 1) points += 10;
  if (ageDays >= 365) points += 20; else if (ageDays >= 90) points += 10; else if (ageDays >= 30) points += 5;
  if (activity >= 20) points += 30; else if (activity >= 10) points += 20; else if (activity >= 5) points += 12; else if (activity >= 1) points += 5;
  const fb = feedbackSummary(userId);
  if (fb.count >= 3 && fb.avg >= 4.5) points += 10; else if (fb.count >= 1 && fb.avg >= 4) points += 5;
  else if (fb.count >= 3 && fb.avg < 2.5) points -= 10;
  points = Math.max(0, points);
  const level = points >= 80 ? 'Platinum' : points >= 55 ? 'Gold' : points >= 30 ? 'Silver' : 'Member';
  return { level, points, bizYears, ageDays, activity, since: u.business_since || null, feedback: fb };
}
function feedbackSummary(userId) {
  const r = db.prepare('SELECT COUNT(*) AS n, AVG(rating) AS a FROM feedback WHERE target_user_id = ?').get(userId);
  return { count: r.n || 0, avg: r.a ? Math.round(r.a * 10) / 10 : null };
}
const isFeatured = r => !!r.featured_until && new Date(r.featured_until) > new Date();
const levelOf = row => (row.user_id ? (trustLevel(row.user_id) || {}).level || 'Member' : null);

/* ---------- validation: FULL real information rule ---------- */
function validFullName(name) {
  if (typeof name !== 'string') return false;
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return false;                       // first + last required
  return parts.every(p => p.replace(/['’-]/g, '').length >= 2 && /^[A-Za-zÀ-ÖØ-öø-ÿ'’-]+$/.test(p));
}
function cleanPhone(raw) {
  if (typeof raw !== 'string') return null;
  const p = raw.replace(/[\s().-]/g, '');
  return /^\+[1-9]\d{7,14}$/.test(p) ? p : null;            // full international format with country code
}

/* ---------- auth ---------- */
function hashPassword(password, salt) {
  salt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return salt + ':' + hash;
}
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(test, Buffer.from(hash, 'hex'));
}
function parseCookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach(c => {
    const i = c.indexOf('=');
    if (i > 0) out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim());
  });
  return out;
}
function currentUser(req) {
  const token = parseCookies(req).pm_session;
  if (!token) return null;
  const row = db.prepare('SELECT u.id, u.full_name, u.phone, u.company_name, u.location, u.address FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?').get(token);
  return row || null;
}
function serviceStatus(userId) {
  const u = db.prepare('SELECT service_until, business_type, needs FROM users WHERE id = ?').get(userId);
  if (!u) return { active: false, until: null, business_type: '', needs: '' };
  return { active: !!u.service_until && new Date(u.service_until) > new Date(), until: u.service_until || null, business_type: u.business_type || '', needs: u.needs || '' };
}
/* SELF-VIEW ONLY: used for /api/auth/me, login/signup and profile replies —
 * the member looking at their own account, so it may carry their address.
 * Never use this shape for another user. */
function publicUser(user) {
  const ms = memberStatus(user.id);
  const sv = serviceStatus(user.id);
  return { id: user.id, full_name: user.full_name, phone: user.phone, company_name: user.company_name || '', location: user.location || '', address: user.address || '', trust: trustLevel(user.id), member: ms.member, membership_until: ms.membership_until, free: ms.free, free_until: ms.free_until, member_since: ms.member_since, service: sv };
}
function ownsRow(req, row) {
  const user = currentUser(req);
  if (user && row.user_id && Number(row.user_id) === Number(user.id)) return true;
  const token = req.headers['x-poster-token'];
  return !!(token && row.poster_token && token === row.poster_token);
}

/* ---------- helpers ---------- */
function sendJSON(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}
function readBody(req, max = 1e6) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', ch => {
      data += ch;
      if (data.length > max) { const e = new Error('too large'); e.code = 'too_large'; reject(e); req.destroy(); }
    });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}
const daysUntil = iso => Math.ceil((new Date(iso + 'T23:59:59') - new Date()) / 86400000);

/* ---------- visitor counter ----------
 * Counts HTML page loads only (home page + admin page). API calls, media
 * and static assets are never counted. Wrapped in try/catch so a counter
 * failure can never break page serving. */
function recordPageView(req, url) {
  try {
    if (req.method !== 'GET') return;
    const p = url.pathname;
    const isPage = p === '/' || p === '/index.html' || p === '/admin' || p === '/admin.html';
    if (!isPage) return;
    db.prepare("INSERT INTO page_views (day, count) VALUES (date('now'), 1) ON CONFLICT(day) DO UPDATE SET count = count + 1").run();
  } catch (e) { console.error('page view counter', e); }
}

/* ---------- API ---------- */
async function api(req, res, url) {
  const p = url.pathname;

  if (p === '/api/meta') return sendJSON(res, 200, { ports: PORTS, categories: CATEGORIES, used_ports: usedPorts() });

  if (p === '/api/stats') {
    const rows = db.prepare("SELECT arrival_date, port FROM listings WHERE kind='container'").all();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const active = rows.filter(r => daysUntil(r.arrival_date) >= 0).length;
    const soon = rows.filter(r => { const d = daysUntil(r.arrival_date); return d >= 0 && d <= 15; }).length;
    const distinctPorts = new Set(rows.map(r => r.port)).size;
    return sendJSON(res, 200, { active, arriving15: soon, ports: distinctPorts || PORTS.length });
  }

  /* auth */
  if (p === '/api/auth/signup' && req.method === 'POST') {
    const b = await readBody(req);
    if (!validFullName(b.full_name)) return sendJSON(res, 400, { error: 'full_name' });
    const phone = cleanPhone(b.phone);
    if (!phone) return sendJSON(res, 400, { error: 'phone' });
    if (typeof b.password !== 'string' || b.password.length < 6) return sendJSON(res, 400, { error: 'password' });
    const location = String(b.location || '').trim();
    if (location.length < 2 || location.length > 120) return sendJSON(res, 400, { error: 'location' });
    const address = String(b.address || '').trim();
    if (address.length < 5 || address.length > 300) return sendJSON(res, 400, { error: 'address' });
    const yr = Number(b.business_since);
    const thisYear = new Date().getFullYear();
    if (!Number.isInteger(yr) || yr < 1950 || yr > thisYear) return sendJSON(res, 400, { error: 'business_since' });
    if (db.prepare('SELECT id FROM users WHERE phone = ?').get(phone)) return sendJSON(res, 409, { error: 'exists' });
    const now = new Date();
    const freeUntil = new Date(now); freeUntil.setMonth(freeUntil.getMonth() + 12);   // FIRST YEAR FREE
    const info = db.prepare('INSERT INTO users (full_name, phone, password_hash, business_since, member_since, free_until, business_type, needs, company_name, location, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(b.full_name.trim(), phone, hashPassword(b.password), yr, now.toISOString(), freeUntil.toISOString(), String(b.business_type || '').slice(0, 200), String(b.needs || '').slice(0, 500),
        String(b.company_name || '').trim().slice(0, 120), location, address);
    return startSession(res, Number(info.lastInsertRowid));
  }
  if (p === '/api/auth/login' && req.method === 'POST') {
    const b = await readBody(req);
    const phone = cleanPhone(b.phone || '');
    const user = phone && db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
    if (!user || !verifyPassword(String(b.password || ''), user.password_hash)) return sendJSON(res, 401, { error: 'login' });
    return startSession(res, user.id);
  }
  if (p === '/api/auth/logout' && req.method === 'POST') {
    const token = parseCookies(req).pm_session;
    if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    res.writeHead(200, { 'Content-Type': 'application/json', 'Set-Cookie': 'pm_session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax' });
    return res.end('{}');
  }
  if (p === '/api/auth/me') {
    const user = currentUser(req);
    return sendJSON(res, 200, { user: user ? publicUser(user) : null });
  }

  /* port news wall — public read, admin-only write (X-Admin-Key header = ADMIN_KEY env) */
  const isAdmin = () => !!process.env.ADMIN_KEY && req.headers['x-admin-key'] === process.env.ADMIN_KEY;

  /* owner stats: members, active listings and visitor counts */
  if (p === '/api/admin/stats' && req.method === 'GET') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    const members = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
    const listings_active = db.prepare('SELECT COUNT(*) AS n FROM listings').get().n;
    const totalRow = db.prepare('SELECT COALESCE(SUM(count), 0) AS n FROM page_views').get();
    const today = new Date().toISOString().slice(0, 10);
    const todayRow = db.prepare('SELECT count FROM page_views WHERE day = ?').get(today);
    const rows = db.prepare("SELECT day, count FROM page_views WHERE day >= date('now', '-13 days') ORDER BY day ASC").all();
    const byDay = new Map(rows.map(r => [r.day, r.count]));
    const visits_by_day = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      visits_by_day.push({ day: d, count: byDay.get(d) || 0 });
    }
    return sendJSON(res, 200, {
      members,
      listings_active,
      visits_total: totalRow.n,
      visits_today: todayRow ? todayRow.count : 0,
      visits_by_day,
    });
  }
  if (p === '/api/news' && req.method === 'GET') {
    return sendJSON(res, 200, { news: db.prepare('SELECT * FROM news ORDER BY news_date DESC, id DESC').all() });
  }
  if (p === '/api/news' && req.method === 'POST') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    const b = await readBody(req);
    const newsPort = canonicalPort(b.port);
    if (!b.title || !newsPort || !/^\d{4}-\d{2}-\d{2}$/.test(b.news_date || ''))
      return sendJSON(res, 400, { error: 'fields' });
    const basePort = PORTS.find(x => x.city === newsPort);
    const info = db.prepare('INSERT INTO news (title, port, news_date, text, source_url) VALUES (?, ?, ?, ?, ?)')
      .run(String(b.title).slice(0, 200), newsPort, b.news_date, String(b.text || '').slice(0, 2000), String(b.source_url || (basePort ? basePort.url : '')).slice(0, 500));
    return sendJSON(res, 201, { id: Number(info.lastInsertRowid) });
  }
  const nm = p.match(/^\/api\/news\/(\d+)$/);
  if (nm && req.method === 'DELETE') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    db.prepare('DELETE FROM news WHERE id = ?').run(Number(nm[1]));
    return sendJSON(res, 200, { ok: true });
  }

  /* profile: "What kind of business do you do?" + "What do you need?" —
   * the owner follows up with buyers/sellers to ask what else they need. */
  if (p === '/api/auth/profile' && req.method === 'POST') {
    const user = currentUser(req);
    if (!user) return sendJSON(res, 401, { error: 'login' });
    const b = await readBody(req);
    const keep = (v, cur, max) => (v === undefined ? (cur || '') : String(v).trim().slice(0, max));
    db.prepare('UPDATE users SET business_type = ?, needs = ?, company_name = ?, location = ?, address = ? WHERE id = ?')
      .run(String(b.business_type || '').slice(0, 200), String(b.needs || '').slice(0, 500),
        keep(b.company_name, user.company_name, 120), keep(b.location, user.location, 120), keep(b.address, user.address, 300), user.id);
    const fresh = db.prepare('SELECT id, full_name, phone, company_name, location, address FROM users WHERE id = ?').get(user.id);
    return sendJSON(res, 200, { user: publicUser(fresh) });
  }

  /* Buyer-Finding Service — premium seller tier, $15 every 6 months.
   * While active, the owner personally hunts buyers for everything the
   * seller posts, sends matching news/opportunities, and checks in on needs. */
  if (p === '/api/service/checkout' && req.method === 'POST') {
    const user = currentUser(req);
    if (!user) return sendJSON(res, 401, { error: 'login' });
    return sendJSON(res, 501, { error: 'payments_not_configured', price: '$15 / 6 months' });
  }
  if (p === '/api/admin/service' && req.method === 'POST') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    const b = await readBody(req);
    const phone = cleanPhone(b.phone || '');
    const u = phone && db.prepare('SELECT id FROM users WHERE phone = ?').get(phone);
    if (!u) return sendJSON(res, 404, { error: 'notfound' });
    const months = Math.min(24, Math.max(1, Number(b.months) || 6));
    const until = new Date(); until.setMonth(until.getMonth() + months);
    db.prepare('UPDATE users SET service_until = ? WHERE id = ?').run(until.toISOString(), u.id);
    return sendJSON(res, 200, { ok: true, service_until: until.toISOString() });
  }
  if (p === '/api/admin/service-members' && req.method === 'GET') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    const members = db.prepare("SELECT id, full_name, company_name, phone, location, address, business_type, needs, service_until FROM users WHERE service_until IS NOT NULL AND service_until > datetime('now') ORDER BY service_until ASC").all();
    const withListings = members.map(m => ({ ...m, listings: db.prepare('SELECT id, title, port, price, arrival_date, boosted FROM listings WHERE user_id = ? ORDER BY id DESC').all(m.id) }));
    return sendJSON(res, 200, { members: withListings });
  }

  /* membership — full access: FIRST YEAR FREE, then $1 every 6 months.
   * Checkout stays OFF until the owner connects his own payment account
   * (e.g. Stripe). The admin route lets the owner activate a member after
   * collecting the $5 by any other means (e.g. in person / WhatsApp). */
  if (p === '/api/membership/checkout' && req.method === 'POST') {
    const user = currentUser(req);
    if (!user) return sendJSON(res, 401, { error: 'login' });
    return sendJSON(res, 501, { error: 'payments_not_configured', price: '$1 / 6 months (first year free)' });
  }

  /* listing promotion (featured): regular $15/year, LAUNCH PROMOTION $5/year.
   * Same payment state as membership: checkout off until the owner's payment
   * account is connected; the admin route activates after manual collection. */
  const promoM = p.match(/^\/api\/listings\/(\d+)\/promote$/);
  if (promoM && req.method === 'POST') {
    const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(Number(promoM[1]));
    if (!row) return sendJSON(res, 404, { error: 'notfound' });
    if (!ownsRow(req, row)) return sendJSON(res, 403, { error: 'forbidden' });
    return sendJSON(res, 501, { error: 'payments_not_configured', price: '$5/year launch promotion (regular $15/year)' });
  }
  /* Sell-Fast bonus: $2 one-time per listing. Badge + better placement, and
   * the listing is flagged to the owner/admin, who personally helps the
   * seller find a buyer. Separate from the yearly featured promotion. */
  const boostM = p.match(/^\/api\/listings\/(\d+)\/boost$/);
  if (boostM && req.method === 'POST') {
    const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(Number(boostM[1]));
    if (!row) return sendJSON(res, 404, { error: 'notfound' });
    if (!ownsRow(req, row)) return sendJSON(res, 403, { error: 'forbidden' });
    return sendJSON(res, 501, { error: 'payments_not_configured', price: '$2 one-time per listing' });
  }
  if (p === '/api/admin/boost' && req.method === 'POST') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    const b = await readBody(req);
    const row = db.prepare('SELECT id FROM listings WHERE id = ?').get(Number(b.listing_id));
    if (!row) return sendJSON(res, 404, { error: 'notfound' });
    db.prepare('UPDATE listings SET boosted = 1, boosted_at = ? WHERE id = ?').run(new Date().toISOString(), row.id);
    return sendJSON(res, 200, { ok: true });
  }
  if (p === '/api/admin/boosted' && req.method === 'GET') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    const rows = db.prepare(`SELECT l.id, l.title, l.category, l.port, l.price, l.arrival_date, l.seller_name, l.seller_phone, l.boosted_at,
        u.company_name AS seller_company, u.location AS seller_location, u.address AS seller_address
      FROM listings l LEFT JOIN users u ON u.id = l.user_id WHERE l.boosted = 1 ORDER BY l.boosted_at DESC`).all();
    return sendJSON(res, 200, { boosted: rows });
  }
  if (p === '/api/admin/promote' && req.method === 'POST') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    const b = await readBody(req);
    const row = db.prepare('SELECT id FROM listings WHERE id = ?').get(Number(b.listing_id));
    if (!row) return sendJSON(res, 404, { error: 'notfound' });
    const months = Math.min(60, Math.max(1, Number(b.months) || 12));
    const until = new Date(); until.setMonth(until.getMonth() + months);
    db.prepare('UPDATE listings SET featured_until = ? WHERE id = ?').run(until.toISOString(), row.id);
    return sendJSON(res, 200, { ok: true, featured_until: until.toISOString() });
  }

  /* deal feedback: after a deal, buyer and seller rate each other.
   * Stored, shown on profiles, and counted in the trust levels. */
  if (p === '/api/feedback' && req.method === 'POST') {
    const author = currentUser(req);
    if (!author) return sendJSON(res, 401, { error: 'login' });
    const b = await readBody(req);
    const target = Number(b.target_user_id);
    const rating = Number(b.rating);
    if (!target || target === author.id || !Number.isInteger(rating) || rating < 1 || rating > 5)
      return sendJSON(res, 400, { error: 'fields' });
    if (!db.prepare('SELECT id FROM users WHERE id = ?').get(target)) return sendJSON(res, 404, { error: 'notfound' });
    const info = db.prepare('INSERT INTO feedback (target_user_id, author_user_id, listing_id, rating, comment) VALUES (?, ?, ?, ?, ?)')
      .run(target, author.id, b.listing_id ? Number(b.listing_id) : null, rating, String(b.comment || '').slice(0, 500));
    return sendJSON(res, 201, { id: Number(info.lastInsertRowid) });
  }
  const fbM = p.match(/^\/api\/users\/(\d+)\/feedback$/);
  if (fbM && req.method === 'GET') {
    const uid = Number(fbM[1]);
    const rows = db.prepare('SELECT f.rating, f.comment, f.created_at, u.full_name AS author_name FROM feedback f JOIN users u ON u.id = f.author_user_id WHERE f.target_user_id = ? ORDER BY f.id DESC LIMIT 50').all(uid);
    return sendJSON(res, 200, { summary: feedbackSummary(uid), feedback: rows });
  }
  /* Owner's member directory — the ONLY list view that carries exact
   * addresses (privacy rule). Admin key required. */
  if (p === '/api/admin/members' && req.method === 'GET') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    const members = db.prepare(`SELECT id, full_name, company_name, phone, location, address, business_type, needs,
        business_since, member_since, free_until, membership_until, service_until, created_at
      FROM users ORDER BY id DESC`).all();
    const withCounts = members.map(m => ({ ...m, listings: db.prepare('SELECT COUNT(*) AS n FROM listings WHERE user_id = ?').get(m.id).n }));
    return sendJSON(res, 200, { members: withCounts });
  }
  if (p === '/api/admin/membership' && req.method === 'POST') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    const b = await readBody(req);
    const phone = cleanPhone(b.phone || '');
    const u = phone && db.prepare('SELECT id FROM users WHERE phone = ?').get(phone);
    if (!u) return sendJSON(res, 404, { error: 'notfound' });
    const months = Math.min(60, Math.max(1, Number(b.months) || 12));
    const until = new Date(); until.setMonth(until.getMonth() + months);
    db.prepare('UPDATE users SET membership_until = ? WHERE id = ?').run(until.toISOString(), u.id);
    return sendJSON(res, 200, { ok: true, membership_until: until.toISOString() });
  }

  /* listings */
  if (p === '/api/listings' && req.method === 'GET') {
    const kind = url.searchParams.get('kind') || 'container';
    let rows = db.prepare('SELECT * FROM listings WHERE kind = ? ORDER BY (featured_until IS NOT NULL AND featured_until > datetime(\'now\')) DESC, boosted DESC, arrival_date ASC, id DESC').all(kind);
    const q = (url.searchParams.get('q') || '').toLowerCase();
    const port = url.searchParams.get('port') || '';
    const cat = url.searchParams.get('category') || '';
    const arr = parseInt(url.searchParams.get('arrival') || '0', 10);
    if (q) rows = rows.filter(r => (r.title + ' ' + r.contents + ' ' + r.category + ' ' + r.port).toLowerCase().includes(q));
    if (port) rows = rows.filter(r => r.port === port);
    if (cat) rows = rows.filter(r => r.category === cat);
    if (arr) rows = rows.filter(r => { const d = daysUntil(r.arrival_date); return d >= 0 && d <= arr; });
    // Auctions are the ports' own public sales: shown in full. Seller listings go through the teaser/paywall view.
    return sendJSON(res, 200, { listings: rows.map(r => kind === 'auction' ? auctionView(req, r) : listingView(req, r)) });
  }
  const lget = p.match(/^\/api\/listings\/(\d+)$/);
  if (lget && req.method === 'GET') {
    const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(Number(lget[1]));
    if (!row) return sendJSON(res, 404, { error: 'notfound' });
    const view = row.kind === 'auction' ? auctionView(req, row) : listingView(req, row);
    if (view.locked) return sendJSON(res, 403, { error: 'membership_required', teaser: view });
    return sendJSON(res, 200, { listing: view });
  }
  if (p === '/api/listings' && req.method === 'POST') {
    const b = await readBody(req);
    const user = currentUser(req);
    const name = user ? user.full_name : b.seller_name;
    const phone = user ? user.phone : cleanPhone(b.seller_phone || '');
    if (!validFullName(name)) return sendJSON(res, 400, { error: 'full_name' });
    if (!phone) return sendJSON(res, 400, { error: 'phone' });
    const portLabel = canonicalPort(b.port);
    if (!b.title || !CATEGORIES.includes(b.category) || !portLabel || !/^\d{4}-\d{2}-\d{2}$/.test(b.arrival_date || ''))
      return sendJSON(res, 400, { error: 'fields' });
    const kind = b.kind === 'auction' ? 'auction' : 'container';
    /* load types: whole | half | other (cars, mixed) | lot = small lot
     * sitting at the port (owner, 2026-12-14: even two mattresses at the
     * port can be listed — international wholesale, not a retail store) */
    const load = ['whole', 'half', 'other', 'lot'].includes(b.load_type) ? b.load_type : 'whole';
    const info = db.prepare(`INSERT INTO listings (kind, title, category, port, contents, weight, freight, price, arrival_date, load_type, seller_name, seller_phone, user_id, poster_token, live_attested)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(kind, String(b.title).slice(0, 140), b.category, portLabel, String(b.contents || '').slice(0, 1000), String(b.weight || '').slice(0, 60),
        String(b.freight || '').slice(0, 60), String(b.price || '').slice(0, 60), b.arrival_date, load, name.trim(), phone,
        user ? user.id : null, req.headers['x-poster-token'] || null, b.live_attested ? 1 : 0);
    return sendJSON(res, 201, { id: Number(info.lastInsertRowid) });
  }
  /* Listing media upload (owner only): one live photo or video per call,
   * sent as a base64 data URL. Photos are downscaled in the browser first.
   * Limits: 8 photos (<= 2 MB each) + 1 video (<= 10 MB) per listing. */
  const mediaM = p.match(/^\/api\/listings\/(\d+)\/media$/);
  if (mediaM && req.method === 'POST') {
    const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(Number(mediaM[1]));
    if (!row) return sendJSON(res, 404, { error: 'notfound' });
    if (!ownsRow(req, row)) return sendJSON(res, 403, { error: 'forbidden' });
    const b = await readBody(req, 16e6);
    const m = String(b.data_url || '').match(/^data:(image\/(?:jpeg|png|webp)|video\/(?:mp4|webm|quicktime));base64,([A-Za-z0-9+/]+={0,2})$/);
    if (!m) return sendJSON(res, 400, { error: 'media_type' });
    const mime = m[1];
    const kind = mime.startsWith('image/') ? 'photo' : 'video';
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length === 0 || buf.length > (kind === 'photo' ? 2e6 : 10e6)) return sendJSON(res, 400, { error: 'media_size' });
    const counts = db.prepare('SELECT kind, COUNT(*) AS n FROM media WHERE listing_id = ? GROUP BY kind').all(row.id);
    const have = k => (counts.find(c => c.kind === k) || {}).n || 0;
    if (kind === 'photo' && have('photo') >= 8) return sendJSON(res, 400, { error: 'media_limit' });
    if (kind === 'video' && have('video') >= 1) return sendJSON(res, 400, { error: 'media_limit' });
    const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov' }[mime];
    const filename = crypto.randomBytes(12).toString('hex') + ext;
    fs.writeFileSync(path.join(MEDIA_DIR, filename), buf);
    const info = db.prepare('INSERT INTO media (listing_id, kind, filename, mime, size) VALUES (?, ?, ?, ?, ?)')
      .run(row.id, kind, filename, mime, buf.length);
    return sendJSON(res, 201, { id: Number(info.lastInsertRowid), kind, url: '/media/' + filename });
  }

  /* SELL-FOR-YOU service (owner, 2026-12-14): if a seller asks Port Marché
   * to sell the container for them, Port Marché sells it and keeps 20% of
   * the sale price; the seller receives 80% — by the seller's agreement.
   * Flagging the listing puts it on the owner's admin worklist; the seller
   * also confirms on WhatsApp. No upfront payment. */
  const sfyM = p.match(/^\/api\/listings\/(\d+)\/sell-for-you$/);
  if (sfyM && req.method === 'POST') {
    const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(Number(sfyM[1]));
    if (!row) return sendJSON(res, 404, { error: 'notfound' });
    if (!ownsRow(req, row)) return sendJSON(res, 403, { error: 'forbidden' });
    db.prepare('UPDATE listings SET sell_for_you = 1, sell_for_you_at = ? WHERE id = ?').run(new Date().toISOString(), row.id);
    return sendJSON(res, 200, { ok: true, terms: 'Port Marché keeps 20% of the sale price; seller receives 80%, by agreement.' });
  }
  if (p === '/api/admin/sell-for-you' && req.method === 'GET') {
    if (!isAdmin()) return sendJSON(res, 403, { error: 'admin' });
    const rows = db.prepare(`SELECT l.id, l.title, l.category, l.port, l.price, l.arrival_date, l.load_type, l.seller_name, l.seller_phone, l.sell_for_you_at,
        u.company_name AS seller_company, u.location AS seller_location, u.address AS seller_address
      FROM listings l LEFT JOIN users u ON u.id = l.user_id WHERE l.sell_for_you = 1 ORDER BY l.sell_for_you_at DESC`).all();
    return sendJSON(res, 200, { requests: rows });
  }

  const lm = p.match(/^\/api\/listings\/(\d+)$/);
  if (lm && req.method === 'DELETE') {
    const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(Number(lm[1]));
    if (!row) return sendJSON(res, 404, { error: 'notfound' });
    if (!ownsRow(req, row)) return sendJSON(res, 403, { error: 'forbidden' });
    for (const m of db.prepare('SELECT filename FROM media WHERE listing_id = ?').all(row.id)) {
      try { fs.unlinkSync(path.join(MEDIA_DIR, m.filename)); } catch {}
    }
    db.prepare('DELETE FROM media WHERE listing_id = ?').run(row.id);
    db.prepare('DELETE FROM listings WHERE id = ?').run(row.id);
    return sendJSON(res, 200, { ok: true });
  }

  /* deliveries */
  if (p === '/api/deliveries' && req.method === 'GET') {
    let rows = db.prepare('SELECT * FROM deliveries ORDER BY id DESC').all();
    const kind = url.searchParams.get('kind') || '';
    const from = url.searchParams.get('from') || '';
    const to = url.searchParams.get('to') || '';
    if (kind) rows = rows.filter(r => r.kind === kind);
    if (from) rows = rows.filter(r => r.from_port === from);
    if (to) rows = rows.filter(r => r.to_port === to);
    return sendJSON(res, 200, { deliveries: rows.map(r => deliveryView(req, r)) });
  }
  if (p === '/api/deliveries' && req.method === 'POST') {
    const b = await readBody(req);
    const user = currentUser(req);
    const name = user ? user.full_name : b.name;
    const phone = user ? user.phone : cleanPhone(b.phone || '');
    if (!validFullName(name)) return sendJSON(res, 400, { error: 'full_name' });
    if (!phone) return sendJSON(res, 400, { error: 'phone' });
    const fromLabel = canonicalPort(b.from_port);
    const toLabel = canonicalPort(b.to_port);
    if (!['offer', 'request'].includes(b.kind) || !fromLabel || !toLabel)
      return sendJSON(res, 400, { error: 'fields' });
    const info = db.prepare(`INSERT INTO deliveries (kind, from_port, to_port, vehicle_type, cargo_type, details, price, move_date, name, phone, user_id, poster_token)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(b.kind, fromLabel, toLabel, String(b.vehicle_type || '').slice(0, 60), String(b.cargo_type || '').slice(0, 60),
        String(b.details || '').slice(0, 1000), String(b.price || '').slice(0, 60), String(b.move_date || '').slice(0, 10),
        name.trim(), phone, user ? user.id : null, req.headers['x-poster-token'] || null);
    return sendJSON(res, 201, { id: Number(info.lastInsertRowid) });
  }
  const dm = p.match(/^\/api\/deliveries\/(\d+)$/);
  if (dm && req.method === 'DELETE') {
    const row = db.prepare('SELECT * FROM deliveries WHERE id = ?').get(Number(dm[1]));
    if (!row) return sendJSON(res, 404, { error: 'notfound' });
    if (!ownsRow(req, row)) return sendJSON(res, 403, { error: 'forbidden' });
    db.prepare('DELETE FROM deliveries WHERE id = ?').run(row.id);
    return sendJSON(res, 200, { ok: true });
  }

  /* my account: everything belonging to the signed-in user OR this browser */
  if (p === '/api/my') {
    const user = currentUser(req);
    const token = req.headers['x-poster-token'] || '';
    const mine = (table) => db.prepare(`SELECT * FROM ${table} WHERE (? IS NOT NULL AND user_id = ?) OR (? <> '' AND poster_token = ?) ORDER BY id DESC`)
      .all(user ? user.id : null, user ? user.id : null, token, token);
    const myFeedback = user ? db.prepare('SELECT f.rating, f.comment, f.created_at, u.full_name AS author_name FROM feedback f JOIN users u ON u.id = f.author_user_id WHERE f.target_user_id = ? ORDER BY f.id DESC LIMIT 50').all(user.id) : [];
    return sendJSON(res, 200, {
      user: user ? publicUser(user) : null,
      listings: mine('listings').map(r => listingView(req, r)),
      deliveries: mine('deliveries').map(r => deliveryView(req, r)),
      feedback: myFeedback,
      feedback_summary: user ? feedbackSummary(user.id) : null,
    });
  }

  return sendJSON(res, 404, { error: 'notfound' });
}
function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(token, userId);
  const user = db.prepare('SELECT id, full_name, phone, company_name, location, address FROM users WHERE id = ?').get(userId);
  res.writeHead(200, { 'Content-Type': 'application/json', 'Set-Cookie': `pm_session=${token}; HttpOnly; Path=/; Max-Age=2592000; SameSite=Lax` });
  res.end(JSON.stringify({ user: publicUser(user) }));
}

/* ---------- static ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime' };
function serveMedia(req, res, url) {
  const name = path.basename(url.pathname);
  const full = path.join(MEDIA_DIR, name);
  if (!/^[a-f0-9]{24}\.(jpg|png|webp|mp4|webm|mov)$/.test(name) || !fs.existsSync(full)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=86400' });
  fs.createReadStream(full).pipe(res);
}
const PUBLIC = path.join(__dirname, 'public');
function serveStatic(req, res, url) {
  let file = url.pathname === '/' ? '/index.html' : url.pathname;
  let full = path.join(PUBLIC, path.normalize(file));
  if (!fs.existsSync(full) && !path.extname(file) && fs.existsSync(full + '.html')) full += '.html';
  if (!full.startsWith(PUBLIC) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  const stat = fs.statSync(full);
  const ext = path.extname(full);
  /* HTML/JS/CSS must revalidate on every load. Serving them with a long
   * max-age let a browser pair NEW index.html with a STALE cached app.js
   * after a deploy, which rendered new labels as raw i18n keys and kept
   * the old policy text. Images keep a long cache. The ETag makes the
   * revalidation a cheap 304 when nothing changed. */
  const revalidate = ['.html', '.js', '.css'].includes(ext);
  const etag = '"' + stat.size + '-' + Math.floor(stat.mtimeMs) + '"';
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': revalidate ? 'no-cache' : 'public, max-age=86400',
    'ETag': etag,
  };
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, headers);
    return res.end();
  }
  res.writeHead(200, headers);
  fs.createReadStream(full).pipe(res);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/healthz') { res.writeHead(200); return res.end('ok'); }
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (url.pathname.startsWith('/media/')) return serveMedia(req, res, url);
    recordPageView(req, url);
    return serveStatic(req, res, url);
  } catch (e) {
    if (e && e.code === 'too_large') return sendJSON(res, 413, { error: 'too_large' });
    console.error(e);
    return sendJSON(res, 500, { error: 'server' });
  }
}).listen(PORT, () => console.log('Port Marché listening on port ' + PORT));
