"use strict";

const path = require("path");
const crypto = require("crypto");
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "game.db");
const BCRYPT_ROUNDS = 10;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 дней

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Миграции при первом запуске
db.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nick TEXT NOT NULL,
    nick_lower TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'player',
    created_at INTEGER NOT NULL,
    last_login_at INTEGER,
    last_ip TEXT,
    must_change_password INTEGER NOT NULL DEFAULT 0,
    stats_json TEXT NOT NULL DEFAULT '{}',
    session_token_hash TEXT,
    session_expires_at INTEGER
  );

  CREATE INDEX IF NOT EXISTS idx_accounts_nick_lower ON accounts(nick_lower);
  CREATE INDEX IF NOT EXISTS idx_accounts_session_hash ON accounts(session_token_hash);

  CREATE TABLE IF NOT EXISTS bans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nick_lower TEXT,
    ip TEXT,
    reason TEXT NOT NULL DEFAULT 'Нарушение правил',
    banned_by TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS mutes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nick_lower TEXT NOT NULL UNIQUE,
    reason TEXT NOT NULL DEFAULT 'Флуд/оскорбления',
    muted_by TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_nick TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT,
    reason TEXT,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    from_nick TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    closed_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS coop_rewards (
    id TEXT PRIMARY KEY,
    account_id INTEGER NOT NULL,
    zone_id TEXT NOT NULL,
    x REAL NOT NULL, y REAL NOT NULL,
    amount INTEGER NOT NULL,
    collected INTEGER NOT NULL DEFAULT 0,
    loot_json TEXT NOT NULL DEFAULT 'null',
    loot_claimed INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS coop_credits (
    account_id INTEGER PRIMARY KEY,
    total INTEGER NOT NULL DEFAULT 0
  );
`);

try {
  db.exec("ALTER TABLE accounts ADD COLUMN admin_password_hash TEXT");
} catch (_) {}

// Миграция роли owner -> root (безопасна при повторном запуске)
db.exec("UPDATE accounts SET role = 'root' WHERE role = 'owner'");

/**
 * Проверка допустимости ника: 3-16 символов, буквы (лат/кир), цифры, _, -
 */
function validateNick(raw) {
  const nick = String(raw || "").trim();
  if (nick.length < 3 || nick.length > 16) {
    return { ok: false, error: "Ник должен быть от 3 до 16 символов." };
  }
  if (!/^[\p{L}\p{N}_-]+$/u.test(nick)) {
    return { ok: false, error: "Ник может содержать только буквы, цифры, _ и -." };
  }
  return { ok: true, nick };
}

/**
 * Проверка пароля: от 6 символов, не равен нику
 */
function validatePassword(password, nick) {
  const pass = String(password || "");
  if (pass.length < 6 || pass.length > 64) {
    return { ok: false, error: "Пароль должен быть от 6 до 64 символов." };
  }
  if (nick && pass.toLowerCase() === String(nick).trim().toLowerCase()) {
    return { ok: false, error: "Пароль не должен совпадать с ником." };
  }
  return { ok: true };
}

function getAccountByNick(nick) {
  const lower = String(nick || "").trim().toLowerCase();
  if (!lower) return null;
  return db.prepare("SELECT * FROM accounts WHERE nick_lower = ?").get(lower) || null;
}

function getAccountById(id) {
  return db.prepare("SELECT * FROM accounts WHERE id = ?").get(id) || null;
}

function createAccount(nick, password, ip, role = "player") {
  const nv = validateNick(nick);
  if (!nv.ok) return { ok: false, error: nv.error };

  const pv = validatePassword(password, nv.nick);
  if (!pv.ok) return { ok: false, error: pv.error };

  const existing = getAccountByNick(nv.nick);
  if (existing) {
    return { ok: false, error: "Этот ник уже зарегистрирован." };
  }

  const hash = bcrypt.hashSync(password, BCRYPT_ROUNDS);
  const now = Date.now();
  const finalRole = role;

  const info = db
    .prepare(
      `INSERT INTO accounts (nick, nick_lower, password_hash, role, created_at, last_login_at, last_ip)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(nv.nick, nv.nick.toLowerCase(), hash, finalRole, now, now, ip || null);

  return { ok: true, account: getAccountById(info.lastInsertRowid) };
}

function verifyLogin(nick, password, ip) {
  const acc = getAccountByNick(nick);
  if (!acc) return { ok: false, error: "Аккаунт не найден." };

  const match = bcrypt.compareSync(String(password || ""), acc.password_hash);
  if (!match) return { ok: false, error: "Неверный пароль." };

  const now = Date.now();
  db.prepare("UPDATE accounts SET last_login_at = ?, last_ip = ? WHERE id = ?").run(now, ip || null, acc.id);
  return { ok: true, account: getAccountById(acc.id) };
}

function changePassword(accountId, oldPassword, newPassword) {
  const acc = getAccountById(accountId);
  if (!acc) return { ok: false, error: "Аккаунт не найден." };

  if (!bcrypt.compareSync(String(oldPassword || ""), acc.password_hash)) {
    return { ok: false, error: "Старый пароль неверен." };
  }

  const pv = validatePassword(newPassword, acc.nick);
  if (!pv.ok) return { ok: false, error: pv.error };

  const newHash = bcrypt.hashSync(newPassword, BCRYPT_ROUNDS);
  db.prepare("UPDATE accounts SET password_hash = ?, must_change_password = 0, session_token_hash = NULL, session_expires_at = NULL WHERE id = ?").run(
    newHash,
    acc.id
  );
  return { ok: true };
}

function invalidateSessionToken(accountId) {
  db.prepare("UPDATE accounts SET session_token_hash = NULL, session_expires_at = NULL WHERE id = ?").run(accountId);
}

function resetPassword(accountId, tempPassword) {
  const acc = getAccountById(accountId);
  if (!acc) return { ok: false, error: "Аккаунт не найден." };

  const newHash = bcrypt.hashSync(tempPassword, BCRYPT_ROUNDS);
  db.prepare("UPDATE accounts SET password_hash = ?, must_change_password = 1, session_token_hash = NULL WHERE id = ?").run(
    newHash,
    acc.id
  );
  return { ok: true };
}

function createSessionToken(accountId) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  db.prepare("UPDATE accounts SET session_token_hash = ?, session_expires_at = ? WHERE id = ?").run(
    tokenHash,
    expiresAt,
    accountId
  );
  return rawToken;
}

function verifySessionToken(rawToken, ip) {
  if (!rawToken || typeof rawToken !== "string") return null;
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const acc = db.prepare("SELECT * FROM accounts WHERE session_token_hash = ?").get(tokenHash);
  if (!acc) return null;
  if (!acc.session_expires_at || acc.session_expires_at < Date.now()) {
    db.prepare("UPDATE accounts SET session_token_hash = NULL, session_expires_at = NULL WHERE id = ?").run(acc.id);
    return null;
  }
  db.prepare("UPDATE accounts SET last_login_at = ?, last_ip = ? WHERE id = ?").run(Date.now(), ip || null, acc.id);
  return getAccountById(acc.id);
}

function savePlayerStats(accountId, stats) {
  if (!accountId) return;
  db.prepare("UPDATE accounts SET stats_json = ? WHERE id = ?").run(JSON.stringify(stats || {}), accountId);
}

function countAccountsByIp(ip, windowMs = 24 * 60 * 60 * 1000) {
  if (!ip) return 0;
  const since = Date.now() - windowMs;
  const row = db.prepare("SELECT COUNT(*) as cnt FROM accounts WHERE last_ip = ? AND created_at > ?").get(ip, since);
  return row ? row.cnt : 0;
}

function addAuditLog(actorNick, action, target = null, reason = null) {
  db.prepare("INSERT INTO audit_logs (actor_nick, action, target, reason, created_at) VALUES (?, ?, ?, ?, ?)").run(
    actorNick,
    action,
    target,
    reason,
    Date.now()
  );
}

function getRecentAuditLogs(limit = 50) {
  return db.prepare("SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?").all(limit);
}

function addReport(accountId, nick, text) {
  const now = Date.now();
  const last = db.prepare("SELECT created_at FROM reports WHERE account_id = ? ORDER BY id DESC LIMIT 1").get(accountId);
  if (last && now - last.created_at < 60000) return false;
  db.prepare("INSERT INTO reports (account_id, from_nick, text, created_at) VALUES (?, ?, ?, ?)").run(accountId, nick, text, now);
  return true;
}

function listReports() {
  return db.prepare("SELECT id, from_nick AS fromNick, text, created_at AS createdAt FROM reports WHERE closed_at IS NULL ORDER BY id DESC").all();
}

function closeReport(id) {
  return db.prepare("UPDATE reports SET closed_at = ? WHERE id = ? AND closed_at IS NULL").run(Date.now(), id).changes > 0;
}

function banUser({ nick, ip, reason, bannedBy, durationSec = null }) {
  const now = Date.now();
  const expiresAt = durationSec ? now + durationSec * 1000 : null;
  const nickLower = nick ? String(nick).trim().toLowerCase() : null;
  db.prepare("INSERT INTO bans (nick_lower, ip, reason, banned_by, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)").run(
    nickLower,
    ip || null,
    reason || "Нарушение правил",
    bannedBy,
    now,
    expiresAt
  );
  addAuditLog(bannedBy, durationSec ? `tempban(${durationSec}s)` : "ban", nick || ip, reason);
}

function unbanUser(nickOrIp, actorNick) {
  const val = String(nickOrIp || "").trim().toLowerCase();
  const info = db.prepare("DELETE FROM bans WHERE nick_lower = ? OR ip = ?").run(val, nickOrIp);
  if (info.changes > 0) addAuditLog(actorNick, "unban", nickOrIp, null);
  return info.changes > 0;
}

function getActiveBan(nick, ip) {
  const now = Date.now();
  const nickLower = nick ? String(nick).trim().toLowerCase() : "";
  const row = db
    .prepare(
      `SELECT * FROM bans
       WHERE (nick_lower = ? OR (ip IS NOT NULL AND ip = ?))
         AND (expires_at IS NULL OR expires_at > ?)
       ORDER BY id DESC LIMIT 1`
    )
    .get(nickLower, ip || "", now);
  return row || null;
}

function listActiveBans() {
  const now = Date.now();
  return db.prepare("SELECT * FROM bans WHERE expires_at IS NULL OR expires_at > ? ORDER BY id DESC").all(now);
}

function muteUser({ nick, reason, mutedBy, durationSec = 300 }) {
  const now = Date.now();
  const expiresAt = now + durationSec * 1000;
  const nickLower = String(nick).trim().toLowerCase();
  db.prepare(
    `INSERT INTO mutes (nick_lower, reason, muted_by, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(nick_lower) DO UPDATE SET reason=excluded.reason, muted_by=excluded.muted_by, created_at=excluded.created_at, expires_at=excluded.expires_at`
  ).run(nickLower, reason || "Мут", mutedBy, now, expiresAt);
  addAuditLog(mutedBy, `mute(${durationSec}s)`, nick, reason);
}

function unmuteUser(nick, actorNick) {
  const nickLower = String(nick || "").trim().toLowerCase();
  const info = db.prepare("DELETE FROM mutes WHERE nick_lower = ?").run(nickLower);
  if (info.changes > 0) addAuditLog(actorNick, "unmute", nick, null);
  return info.changes > 0;
}

function getActiveMute(nick) {
  const now = Date.now();
  const nickLower = String(nick || "").trim().toLowerCase();
  const row = db.prepare("SELECT * FROM mutes WHERE nick_lower = ? AND expires_at > ?").get(nickLower, now);
  return row || null;
}

function listActiveMutes() {
  return db.prepare("SELECT * FROM mutes WHERE expires_at > ? ORDER BY id DESC").all(Date.now());
}

function setRole(nick, role, actorNick) {
  const acc = getAccountByNick(nick);
  if (!acc) return { ok: false, error: "Аккаунт не найден." };
  db.prepare("UPDATE accounts SET role = ? WHERE id = ?").run(role, acc.id);
  addAuditLog(actorNick, "setrole", acc.nick, role);
  return { ok: true, account: getAccountById(acc.id) };
}

function listAccounts(limit = 100) {
  return db
    .prepare("SELECT id, nick, role, created_at, last_login_at, last_ip, must_change_password FROM accounts ORDER BY id DESC LIMIT ?")
    .all(limit);
}

function setAdminPassword(accountId, password) {
  const pass = String(password || "");
  if (pass.length < 4 || pass.length > 64) {
    return { ok: false, error: "Админ-пароль должен быть от 4 до 64 символов." };
  }
  const acc = getAccountById(accountId);
  if (!acc) return { ok: false, error: "Аккаунт не найден." };
  if (bcrypt.compareSync(pass, acc.password_hash)) {
    return { ok: false, error: "Админ-пароль не должен совпадать с паролем аккаунта." };
  }
  const hash = bcrypt.hashSync(pass, BCRYPT_ROUNDS);
  db.prepare("UPDATE accounts SET admin_password_hash = ? WHERE id = ?").run(hash, accountId);
  return { ok: true };
}

function verifyAdminPassword(accountId, password) {
  const acc = getAccountById(accountId);
  if (!acc || !acc.admin_password_hash) return false;
  return bcrypt.compareSync(String(password || ""), acc.admin_password_hash);
}

module.exports = {
  db,
  validateNick,
  validatePassword,
  getAccountByNick,
  getAccountById,
  createAccount,
  verifyLogin,
  changePassword,
  resetPassword,
  createSessionToken,
  verifySessionToken,
  savePlayerStats,
  countAccountsByIp,
  addAuditLog,
  getRecentAuditLogs,
  addReport,
  listReports,
  closeReport,
  banUser,
  unbanUser,
  getActiveBan,
  listActiveBans,
  muteUser,
  unmuteUser,
  getActiveMute,
  listActiveMutes,
  setRole,
  listAccounts,
  setAdminPassword,
  verifyAdminPassword,
  invalidateSessionToken,
};
