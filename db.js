'use strict';
/*
 * Port Marché — data-access adapter.
 *
 * Exposes the exact synchronous API server.js was written against
 * (node:sqlite style: db.prepare(sql).get/.all/.run, db.exec), on two
 * backends:
 *
 *   DATABASE_URL unset  -> local SQLite file (DATA_DIR/portmarche.db),
 *                          unchanged original behaviour, for development.
 *   DATABASE_URL set    -> hosted Postgres (Neon). Queries are bridged
 *                          to db-pg-worker.js, which owns a `pg` Client;
 *                          the main thread blocks on Atomics.wait, so
 *                          every existing call site stays synchronous.
 *
 * Media bytes live in media.data (BLOB / BYTEA) on BOTH backends, so
 * uploaded photos/videos survive host restarts together with the rows.
 *
 * Postgres dialect handling (prepare-time translation):
 *   ? placeholders            -> $1..$n (string-literal aware)
 *   datetime('now')           -> to_char(now() AT TIME ZONE 'UTC', ...)
 *                                i.e. the same 'YYYY-MM-DD HH:MM:SS' TEXT
 *                                SQLite produces, keeping comparisons
 *                                lexicographic exactly as on SQLite
 *   date('now')               -> same idea, 'YYYY-MM-DD'
 *   date('now', '-N days')    -> interval subtraction, same TEXT result
 *   INSERT INTO <table with identity id>  -> appends RETURNING id so
 *                                run() can report lastInsertRowid
 *   COUNT(*)/AVG()/identity ids come back as JS numbers (type parsers
 *                                in the worker), like node:sqlite.
 */
const fs = require('fs');
const path = require('path');

const DATABASE_URL = process.env.DATABASE_URL || '';

/* ================= SQLite backend (fallback / local dev) ================= */
function createSqliteDb() {
  const { DatabaseSync } = require('node:sqlite');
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
    data BLOB,                                         -- the bytes themselves: durable with the row
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS page_views (
    day TEXT PRIMARY KEY,                              -- YYYY-MM-DD (UTC)
    count INTEGER NOT NULL DEFAULT 0
  );
`);
  /* users/listings: add later columns if an older DB lacks them;
   * media: add the bytes column to pre-migration databases. */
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
    const mcols = db.prepare('PRAGMA table_info(media)').all().map(c => c.name);
    if (!mcols.includes('data')) db.exec('ALTER TABLE media ADD COLUMN data BLOB');
  } catch (e) { console.error('migration', e); }
  return { dialect: 'sqlite', prepare: sql => db.prepare(sql), exec: sql => db.exec(sql) };
}

/* ================= Postgres backend (DATABASE_URL) ================= */
const NOW_TEXT = `to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')`;
const DAY_TEXT = `to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD')`;
const ID_TABLES = new Set(['users', 'listings', 'feedback', 'news', 'deliveries', 'media']);

function translateFunctions(sql) {
  return sql
    .replace(/datetime\(\s*'now'\s*\)/g, NOW_TEXT)
    .replace(/date\(\s*'now'\s*,\s*'-\s*(\d+)\s+days'\)/g,
      (m, d) => `to_char((now() AT TIME ZONE 'UTC') - interval '${d} days', 'YYYY-MM-DD')`)
    .replace(/date\(\s*'now'\s*\)/g, DAY_TEXT);
}
function translatePlaceholders(sql) {
  let out = '';
  let n = 0;
  let inStr = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (inStr) {
      out += ch;
      if (ch === "'") {
        if (sql[i + 1] === "'") { out += "'"; i++; } else inStr = false;
      }
    } else if (ch === "'") { inStr = true; out += ch; }
    else if (ch === '?') { out += '$' + (++n); }
    else out += ch;
  }
  return out;
}
function translateSQL(sql) {
  let out = translatePlaceholders(translateFunctions(sql));
  const m = out.match(/^\s*INSERT\s+INTO\s+(\w+)\s*\(/i);
  if (m && ID_TABLES.has(m[1].toLowerCase()) && !/RETURNING/i.test(out)) {
    out = out.replace(/;?\s*$/, '') + ' RETURNING id';
  }
  return out;
}

function createPgDb() {
  const { Worker } = require('worker_threads');
  // 8-byte header (flag + payload length) + 64 MB payload: enough for a
  // 10 MB video as base64 JSON (~14 MB) with wide margin.
  const sab = new SharedArrayBuffer(8 + 64 * 1024 * 1024);
  const flag = new Int32Array(sab, 0, 1);
  const meta = new Int32Array(sab, 4, 1);
  const payload = new Uint8Array(sab, 8);
  const worker = new Worker(path.join(__dirname, 'db-pg-worker.js'), {
    workerData: { sab, databaseUrl: DATABASE_URL },
  });
  worker.unref();

  function waitResponse(what) {
    const deadline = Date.now() + 60000;
    for (;;) {
      const r = Atomics.wait(flag, 0, 0, 10000);
      if (Atomics.load(flag, 0) !== 0) break;
      if (r === 'timed-out' && Date.now() > deadline) {
        throw new Error('postgres: timed out waiting for ' + what);
      }
    }
    const len = meta[0];
    const text = Buffer.from(payload.buffer, 8, len).toString('utf8');
    Atomics.store(flag, 0, 0);
    const obj = JSON.parse(text);
    if (!obj.ok) {
      const e = new Error(obj.error || 'postgres error');
      if (obj.code) e.code = obj.code;
      throw e;
    }
    return obj;
  }

  // Boot handshake: the worker connects and applies the schema first.
  const ready = waitResponse('database init');
  if (!ready.ready) throw new Error('postgres: unexpected init response');

  function decodeValue(v) {
    if (v && typeof v === 'object' && !Array.isArray(v) && typeof v.__pm_bytes === 'string' && Object.keys(v).length === 1) {
      return Buffer.from(v.__pm_bytes, 'base64');
    }
    return v;
  }
  function decodeRows(rows) {
    return (rows || []).map(row => {
      const out = {};
      for (const k of Object.keys(row)) out[k] = decodeValue(row[k]);
      return out;
    });
  }
  function query(sql, params) {
    const clean = (params || []).map(p => (p === undefined ? null : p));
    Atomics.store(flag, 0, 0);
    worker.postMessage({ sql, params: clean });
    return waitResponse('query');
  }

  return {
    dialect: 'postgres',
    prepare(sql) {
      const pgSql = translateSQL(sql);
      return {
        get: (...params) => decodeRows(query(pgSql, params).rows)[0],
        all: (...params) => decodeRows(query(pgSql, params).rows),
        run: (...params) => {
          const r = query(pgSql, params);
          const rows = decodeRows(r.rows);
          return { changes: r.rowCount || 0, lastInsertRowid: rows.length && rows[0].id != null ? rows[0].id : 0 };
        },
      };
    },
    exec(sql) { query(translateFunctions(sql), []); },
  };
}

const db = DATABASE_URL ? createPgDb() : createSqliteDb();
console.log('Port Marché DB backend: ' + db.dialect + (db.dialect === 'postgres' ? ' (DATABASE_URL)' : ' (local file)'));
module.exports = db;
