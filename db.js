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
`);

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
  const ownerNick = (process.env.OWNER_NICK || "").trim().toLowerCase();
  const finalRole = ownerNick && nv.nick.toLowerCase() === ownerNick ? "owner" : role;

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
  db.prepare("UPDATE accounts SET password_hash = ?, must_change_password = 0 WHERE id = ?").run(newHash, acc.id);
  return { ok: true };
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

function countAccountsByIp(ip) {
  if (!ip) return 0;
  const row = db.prepare("SELECT COUNT(*) as cnt FROM accounts WHERE last_ip = ?").get(ip);
  return row ? row.cnt : 0;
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
};
