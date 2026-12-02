"use strict";

require("dotenv").config();

const http = require("http");
const fs = require("fs");
const path = require("path");
const express = require("express");
const { WebSocketServer, WebSocket } = require("ws");
const db = require("./db");

const LOGS_DIR = path.join(__dirname, "logs");
if (!fs.existsSync(LOGS_DIR)) fs.mkdirSync(LOGS_DIR, { recursive: true });

function logToFile(line) {
  try {
    const day = new Date().toISOString().slice(0, 10);
    const file = path.join(LOGS_DIR, `server-${day}.log`);
    fs.appendFile(file, `[${new Date().toISOString()}] ${line}\n`, () => {});
  } catch (_) {}
}

const BAD_WORDS = (process.env.BAD_WORDS || "")
  .split(",")
  .map((w) => w.trim().toLowerCase())
  .filter(Boolean);

function filterBadWords(text) {
  if (BAD_WORDS.length === 0) return text;
  let out = text;
  for (const w of BAD_WORDS) {
    const re = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    out = out.replace(re, "***");
  }
  return out;
}

const PORT = Number(process.env.PORT) || 8766;
const HOST = process.env.HOST || "0.0.0.0";
const WEB_DIR = path.join(__dirname, "web");

const ALLOW_SESSION_TOKEN = process.env.ALLOW_SESSION_TOKEN !== "false";
const SINGLE_SESSION_MODE = process.env.SINGLE_SESSION_MODE === "reject" ? "reject" : "kick";
const AUTH_TIMEOUT_MS = (Number(process.env.AUTH_TIMEOUT_SEC) || 60) * 1000;
const MAX_LOGIN_ATTEMPTS = Number(process.env.MAX_LOGIN_ATTEMPTS) || 5;
const LOGIN_BLOCK_MS = (Number(process.env.LOGIN_BLOCK_SEC) || 120) * 1000;
const MAX_ACCOUNTS_PER_IP = Number(process.env.MAX_ACCOUNTS_PER_IP) || 3;
const REG_COOLDOWN_MS = (Number(process.env.REG_COOLDOWN_SEC) ?? 30) * 1000;
const lastRegByIp = new Map();

const qaTick = process.env.TEST_MODE === "1" ? { count: 0, lastMs: 0, maxMs: 0, totalMs: 0 } : null;
const app = express();
if (qaTick) {
  app.get("/__test/metrics", (_req, res) => {
    res.set("Cache-Control", "no-store").json({ memory: process.memoryUsage(), tick: {
      count: qaTick.count, lastMs: qaTick.lastMs, maxMs: qaTick.maxMs,
      meanMs: qaTick.count ? qaTick.totalMs / qaTick.count : 0,
    } });
  });
}
app.use(express.json({ limit: "16kb" }));
// The harness is opt-in on the server; URL parameters alone never enable it.
app.get("/test-mode.js", (_req, res) => {
  res.set("Cache-Control", "no-store").type("application/javascript")
    .send(`window.__TEST_MODE = ${process.env.TEST_MODE === "1"};`);
});
app.use(express.static(WEB_DIR, { setHeaders: (res) => res.setHeader("Cache-Control", "no-store") }));

const ROLE_LEVEL = { player: 0, moderator: 1, admin: 2, root: 3 };
function hasRole(role, minRole) {
  return (ROLE_LEVEL[role] || 0) >= (ROLE_LEVEL[minRole] || 0);
}

function authAdminMiddleware(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const acc = db.verifySessionToken(token, getClientIp(req));
  if (!acc || !hasRole(acc.role, "moderator")) {
    return res.status(401).json({ error: "Доступ запрещён" });
  }
  req.admin = acc;
  next();
}

app.get("/admin", (_req, res) => {
  res.sendFile(path.join(WEB_DIR, "admin.html"));
});

app.post("/api/admin/login", (req, res) => {
  const { nick, password, adminPassword } = req.body || {};
  const result = db.verifyLogin(nick, password, getClientIp(req));
  if (!result.ok || !hasRole(result.account.role, "moderator")) {
    return res.status(403).json({ error: "Неверные данные или недостаточно прав" });
  }
  if (!result.account.admin_password_hash) {
    return res.status(403).json({ error: "Сначала задайте админ-пароль в игре: /setapanel <пароль>" });
  }
  if (!db.verifyAdminPassword(result.account.id, adminPassword)) {
    return res.status(403).json({ error: "Неверный админ-пароль" });
  }
  const token = db.createSessionToken(result.account.id);
  res.json({ token, nick: result.account.nick, role: result.account.role });
});

app.get("/api/admin/state", authAdminMiddleware, (req, res) => {
  const online = [];
  for (const [id, entry] of players.entries()) {
    if (entry.meta.authenticated) {
      online.push({
        id,
        nick: entry.data.name,
        role: entry.meta.role,
        ip: entry.meta.ip,
        zoneId: entry.data.zoneId,
      });
    }
  }
  res.json({
    me: { nick: req.admin.nick, role: req.admin.role },
    online,
    bans: db.listActiveBans(),
    mutes: db.listActiveMutes(),
    audit: db.getRecentAuditLogs(50),
  });
});

app.post("/api/admin/rcon", authAdminMiddleware, (req, res) => {
  const cmdText = String((req.body && req.body.command) || "").trim();
  if (!cmdText.startsWith("/")) {
    return res.status(400).json({ error: "Команда должна начинаться с /" });
  }
  const result = executeModCommand(req.admin.nick, req.admin.role, cmdText);
  res.json({ output: result.message });
});

app.get("/health", (_req, res) => {
  let authedCount = 0;
  for (const entry of players.values()) {
    if (entry.meta.authenticated) authedCount++;
  }
  res.json({
    ok: true,
    players: authedCount,
    connections: players.size,
    uptime: Math.floor(process.uptime()),
  });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, maxPayload: 4096 });

let nextId = 1;
const players = new Map(); // id -> { ws, data, meta }
const loginAttempts = new Map(); // key (ip or nick_lower) -> { count, blockedUntil }
const apanelAttempts = new Map(); // key (ip or accId) -> { count, blockedUntil }
const apanelSessions = new Map(); // account ID -> session hash and expiry; no plaintext password
const clampLogTimes = new Map(); // account ID -> last log time

function logClampedValue(entry, kind, received, ceiling, now) {
  const accountId = entry.meta.accountId;
  if (now - (clampLogTimes.get(accountId) || 0) < 5000) return;
  clampLogTimes.set(accountId, now);
  setTimeout(() => {
    if (clampLogTimes.get(accountId) === now) clampLogTimes.delete(accountId);
  }, 5000).unref();
  console.log(`[LIMIT] nick=${JSON.stringify(entry.data.name)} weapon=${entry.data.weapon || "fists"} type=${kind} received=${received} ceiling=${ceiling}`);
}
function hasPanelSession(entry) {
  if (!entry.meta.authenticated || !hasRole(entry.meta.role, "moderator")) return false;
  if (!ALLOW_SESSION_TOKEN) return Boolean(entry.meta.apanelAuthed && entry.meta.apanelUntil > Date.now());
  const saved = apanelSessions.get(entry.meta.accountId);
  const account = db.getAccountById(entry.meta.accountId);
  if (!saved || saved.expiresAt <= Date.now() || !account?.session_token_hash || account.session_token_hash !== saved.sessionHash || !account.session_expires_at || account.session_expires_at <= Date.now()) {
    apanelSessions.delete(entry.meta.accountId);
    entry.meta.apanelAuthed = false;
    return false;
  }
  entry.meta.apanelAuthed = true;
  return true;
}
const coopWorld = require("./coop-world")({ players, send: sendTo, db, hasRole, logClamp: logClampedValue });

const COLORS = [
  "#38bdf8",
  "#a3e635",
  "#f472b6",
  "#fbbf24",
  "#c084fc",
  "#34d399",
  "#fb7185",
];

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) {
    return fwd.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}

function sendTo(ws, payload) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function sendSystem(ws, text, color = "#fbbf24") {
  sendTo(ws, { type: "system_msg", text, color });
}

function broadcastAuthed(payload, excludeId = null) {
  const msg = JSON.stringify(payload);
  for (const [id, entry] of players.entries()) {
    if (id === excludeId || !entry.meta.authenticated) continue;
    if (entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.send(msg);
    }
  }
}

function broadcastZoneAuthed(zoneId, payload, excludeId = null) {
  const msg = JSON.stringify(payload);
  for (const [id, entry] of players.entries()) {
    if (id === excludeId || !entry.meta.authenticated) continue;
    if (entry.data.zoneId === zoneId && entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.send(msg);
    }
  }
}

function checkBruteforce(key) {
  const rec = loginAttempts.get(key);
  if (!rec) return { blocked: false };
  if (rec.blockedUntil && rec.blockedUntil > Date.now()) {
    const sec = Math.ceil((rec.blockedUntil - Date.now()) / 1000);
    return { blocked: true, sec };
  }
  if (rec.blockedUntil && rec.blockedUntil <= Date.now()) {
    loginAttempts.delete(key);
  }
  return { blocked: false };
}

function recordFailedLogin(key) {
  const rec = loginAttempts.get(key) || { count: 0, blockedUntil: 0 };
  rec.count += 1;
  if (rec.count >= MAX_LOGIN_ATTEMPTS) {
    rec.blockedUntil = Date.now() + LOGIN_BLOCK_MS;
  }
  loginAttempts.set(key, rec);
  return rec.count;
}

function clearLoginAttempts(key) {
  loginAttempts.delete(key);
}

function findOnlineByAccountId(accountId, excludeId = null) {
  for (const [pid, entry] of players.entries()) {
    if (pid !== excludeId && entry.meta.authenticated && entry.meta.accountId === accountId) {
      return { pid, entry };
    }
  }
  return null;
}

function completeAuth(id, entry, account, issueToken = true) {
  const existing = findOnlineByAccountId(account.id, id);
  if (existing) {
    if (SINGLE_SESSION_MODE === "reject") {
      sendSystem(entry.ws, "Этот аккаунт уже в игре. Повторный вход отклонён.", "#fb7185");
      entry.ws.close(4002, "Already logged in");
      return false;
    } else {
      sendTo(existing.entry.ws, { type: "kicked", reason: "Вход с другого устройства" });
      existing.entry.ws.close(4002, "Logged in elsewhere");
      players.delete(existing.pid);
      broadcastAuthed({ type: "player_leave", id: existing.pid });
    }
  }

  entry.meta.authenticated = true;
  entry.meta.accountId = account.id;
  entry.meta.role = account.role || "player";
  if (entry.meta.authTimer) {
    clearTimeout(entry.meta.authTimer);
    entry.meta.authTimer = null;
  }

  entry.data.name = account.nick;
  entry.data.role = entry.meta.role;

  // Восстановление сохранённой позиции, если есть
  try {
    const stats = JSON.parse(account.stats_json || "{}");
    if (typeof stats.zoneId === "string") entry.data.zoneId = stats.zoneId;
    if (Number.isFinite(stats.x)) entry.data.x = stats.x;
    if (Number.isFinite(stats.y)) entry.data.y = stats.y;
  } catch (_) {}

  const snapshot = [];
  for (const [pid, other] of players.entries()) {
    if (pid !== id && other.meta.authenticated) {
      snapshot.push(other.data);
    }
  }

  const token = issueToken && ALLOW_SESSION_TOKEN ? db.createSessionToken(account.id) : null;
  sendTo(entry.ws, {
    type: "auth_ok",
    id,
    nick: account.nick,
    role: entry.meta.role,
    token,
    mustChangePassword: Boolean(account.must_change_password),
    players: snapshot,
  });

  if (account.must_change_password) {
    sendSystem(entry.ws, "ВНИМАНИЕ: Ваш пароль был сброшен. Смените его: /changepassword <старый> <новый>", "#fbbf24");
  }

  const ban = db.getActiveBan(account.nick, entry.meta.ip);
  if (ban) {
    sendTo(entry.ws, { type: "kicked", reason: `Вы забанены: ${ban.reason}` });
    entry.ws.close(4003, "Banned");
    return false;
  }

  broadcastAuthed({ type: "player_join", player: entry.data }, id);
  console.log(`[AUTH] Игрок ${account.nick} (${entry.meta.role}) вошёл с IP ${entry.meta.ip}`);
  return true;
}

function findOnlineByNick(nick) {
  const lower = String(nick || "").trim().toLowerCase();
  for (const [pid, entry] of players.entries()) {
    if (entry.meta.authenticated && entry.data.name.toLowerCase() === lower) {
      return { pid, entry };
    }
  }
  return null;
}

function canActOnTarget(actorRole, targetNick) {
  const acc = db.getAccountByNick(targetNick);
  if (!acc) return true; // если аккаунта нет, можно (например, бан по нику)
  return (ROLE_LEVEL[actorRole] || 0) > (ROLE_LEVEL[acc.role] || 0);
}

const TARGET_CMDS = new Set([
  "/kick", "/warn", "/mute", "/unmute", "/ban", "/perma", "/tempban", "/unban",
  "/setrole", "/resetpassword", "/give", "/tp", "/tphere", "/spectate",
]);

function executeModCommand(actorNick, actorRole, rawText) {
  const parts = rawText.trim().split(/\s+/);
  const cmd = parts[0].toLowerCase();

  if (TARGET_CMDS.has(cmd) && parts[1] && !canActOnTarget(actorRole, parts[1])) {
    return { ok: false, message: "Недостаточно прав (цель равна или выше по роли)." };
  }

  if (cmd === "/players") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const list = [];
    for (const [pid, e] of players.entries()) {
      if (e.meta.authenticated) list.push(`${e.data.name}[#${pid}, ${e.meta.role}, ${e.meta.ip}]`);
    }
    return { ok: true, message: `Онлайн (${list.length}): ${list.join(", ") || "пусто"}` };
  }

  if (cmd === "/say") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const text = parts.slice(1).join(" ").trim();
    if (!text) return { ok: false, message: "Использование: /say <текст>" };
    broadcastAuthed({ type: "system_msg", text: `[ОБЪЯВЛЕНИЕ] ${text}`, color: "#fbbf24" });
    db.addAuditLog(actorNick, "say", null, text);
    return { ok: true, message: "Объявление отправлено." };
  }

  if (cmd === "/kick") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const target = findOnlineByNick(parts[1]);
    if (!target) return { ok: false, message: "Игрок не найден онлайн." };
    const reason = parts.slice(2).join(" ") || "Кикнут модератором";
    sendTo(target.entry.ws, { type: "kicked", reason });
    target.entry.ws.close(4004, reason);
    db.addAuditLog(actorNick, "kick", target.entry.data.name, reason);
    return { ok: true, message: `Игрок ${target.entry.data.name} кикнут.` };
  }

  if (cmd === "/warn") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const target = findOnlineByNick(parts[1]);
    if (!target) return { ok: false, message: "Игрок не найден онлайн." };
    const reason = parts.slice(2).join(" ") || "Предупреждение";
    sendSystem(target.entry.ws, `ПРЕДУПРЕЖДЕНИЕ от ${actorNick}: ${reason}`, "#fb7185");
    db.addAuditLog(actorNick, "warn", target.entry.data.name, reason);
    return { ok: true, message: `Предупреждение отправлено ${target.entry.data.name}.` };
  }

  if (cmd === "/mute") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const nick = parts[1];
    const mins = Math.max(1, Number(parts[2]) || 5);
    const reason = parts.slice(3).join(" ") || "Мут";
    if (!nick) return { ok: false, message: "Использование: /mute <ник> <минуты> [причина]" };
    db.muteUser({ nick, reason, mutedBy: actorNick, durationSec: mins * 60 });
    const online = findOnlineByNick(nick);
    if (online) sendSystem(online.entry.ws, `Вы замучены на ${mins} мин. Причина: ${reason}`, "#fb7185");
    return { ok: true, message: `Игрок ${nick} замучен на ${mins} мин.` };
  }

  if (cmd === "/unmute") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const nick = parts[1];
    if (!nick) return { ok: false, message: "Использование: /unmute <ник>" };
    const ok = db.unmuteUser(nick, actorNick);
    return { ok, message: ok ? `Мут снят с ${nick}.` : "Активный мут не найден." };
  }

  if (cmd === "/ban" || cmd === "/perma" || cmd === "/tempban") {
    const isTemp = cmd === "/tempban";
    if (!hasRole(actorRole, isTemp ? "moderator" : "admin")) return { ok: false, message: "Недостаточно прав." };
    const nick = parts[1];
    if (!nick) return { ok: false, message: isTemp ? "Использование: /tempban <ник> <минуты> [причина]" : "Использование: /ban <ник> [причина]" };
    const mins = isTemp ? Math.max(1, Number(parts[2]) || 60) : null;
    const reason = (isTemp ? parts.slice(3) : parts.slice(2)).join(" ") || "Нарушение правил";
    const acc = db.getAccountByNick(nick);
    const online = findOnlineByNick(nick);
    const ip = (online && online.entry.meta.ip) || (acc && acc.last_ip) || null;
    db.banUser({ nick, ip, reason, bannedBy: actorNick, durationSec: mins ? mins * 60 : null });
    if (online) {
      sendTo(online.entry.ws, { type: "kicked", reason: `Вы забанены: ${reason}` });
      online.entry.ws.close(4003, "Banned");
    }
    return { ok: true, message: `Игрок ${nick} забанен${mins ? ` на ${mins} мин` : " навсегда"}.` };
  }

  if (cmd === "/unban") {
    if (!hasRole(actorRole, "admin")) return { ok: false, message: "Недостаточно прав." };
    const target = parts[1];
    if (!target) return { ok: false, message: "Использование: /unban <ник_или_ip>" };
    const ok = db.unbanUser(target, actorNick);
    return { ok, message: ok ? `Бан снят с ${target}.` : "Бан не найден." };
  }

  if (cmd === "/setrole") {
    if (!hasRole(actorRole, "root")) return { ok: false, message: "Только root может менять роли." };
    const nick = parts[1];
    const role = parts[2];
    if (!nick || !["player", "moderator", "admin", "root"].includes(role)) {
      return { ok: false, message: "Использование: /setrole <ник> <player|moderator|admin|root>" };
    }
    const res = db.setRole(nick, role, actorNick);
    if (!res.ok) return { ok: false, message: res.error };
    if (!hasRole(role, "moderator")) apanelSessions.delete(res.account.id);
    const online = findOnlineByNick(nick);
    if (online) {
      online.entry.meta.role = role;
      online.entry.data.role = role;
      sendTo(online.entry.ws, { type: "role_update", role });
      if (!hasRole(role, "admin") && online.entry.meta.godMode) {
        online.entry.meta.godMode = false;
        sendTo(online.entry.ws, { type: "admin_god", enabled: false });
      }
      sendSystem(online.entry.ws, `Ваша роль изменена на ${role}.`, "#38bdf8");
    }
    return { ok: true, message: `Роль ${nick} изменена на ${role}.` };
  }

  if (cmd === "/resetpassword") {
    if (!hasRole(actorRole, "admin")) return { ok: false, message: "Недостаточно прав." };
    const nick = parts[1];
    const acc = db.getAccountByNick(nick);
    if (!acc) return { ok: false, message: "Аккаунт не найден." };
    const tempPass = Math.random().toString(36).slice(2, 10);
    db.resetPassword(acc.id, tempPass);
    db.addAuditLog(actorNick, "resetpassword", acc.nick, null);
    return { ok: true, message: `Временный пароль для ${acc.nick}: ${tempPass}` };
  }

  if (cmd === "/give") {
    if (!hasRole(actorRole, "admin")) return { ok: false, message: "Недостаточно прав." };
    const target = findOnlineByNick(parts[1]);
    const item = parts[2];
    if (!target || !item) return { ok: false, message: "Использование: /give <ник> <pm|ak|hammer|ammo|hp> [кол-во]" };
    if (!["pm", "ak", "hammer", "ammo", "hp"].includes(item)) {
      return { ok: false, message: "Допустимые предметы: pm, ak, hammer, ammo, hp." };
    }
    let value = 1;
    if (item === "ammo" || item === "hp") {
      const rawVal = Number(parts[3]);
      if (!Number.isFinite(rawVal) || rawVal <= 0) {
        return { ok: false, message: "Количество должно быть положительным числом." };
      }
      value = item === "ammo" ? Math.min(999, Math.floor(rawVal)) : Math.min(100, Math.floor(rawVal));
    }
    if (item === "hp") {
      target.entry.data.hp = Math.min(target.entry.data.maxHp, target.entry.data.hp + value);
    }
    sendTo(target.entry.ws, { type: "admin_give", item, value });
    db.addAuditLog(actorNick, "give", target.entry.data.name, `${item}:${value}`);
    return { ok: true, message: `Выдано ${item} (${value}) игроку ${target.entry.data.name}.` };
  }

  if (cmd === "/tp" || cmd === "/tphere") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const actor = findOnlineByNick(actorNick);
    const target = findOnlineByNick(parts[1]);
    if (!actor || !target) return { ok: false, message: "Игрок не найден онлайн." };
    if (actor.pid === target.pid) return { ok: false, message: "Нельзя телепортироваться к самому себе." };
    if (cmd === "/tp") {
      sendTo(actor.entry.ws, { type: "admin_tp", zoneId: target.entry.data.zoneId, x: target.entry.data.x, y: target.entry.data.y });
      db.addAuditLog(actorNick, "tp", target.entry.data.name, null);
      return { ok: true, message: `Телепорт к ${target.entry.data.name}.` };
    } else {
      sendTo(target.entry.ws, { type: "admin_tp", zoneId: actor.entry.data.zoneId, x: actor.entry.data.x, y: actor.entry.data.y });
      db.addAuditLog(actorNick, "tphere", target.entry.data.name, null);
      return { ok: true, message: `${target.entry.data.name} телепортирован к вам.` };
    }
  }

  if (cmd === "/announce") {
    if (!hasRole(actorRole, "admin")) return { ok: false, message: "Недостаточно прав." };
    const text = parts.slice(1).join(" ").trim();
    if (!text) return { ok: false, message: "Использование: /announce <текст>" };
    broadcastAuthed({ type: "admin_announce", text });
    db.addAuditLog(actorNick, "announce", null, text);
    return { ok: true, message: "Объявление на весь экран отправлено." };
  }

  if (cmd === "/reports") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const reports = db.listReports();
    const list = reports.slice(0, 10).map((r) => `[${r.fromNick}]: ${r.text}`);
    return { ok: true, message: `Репорты (${reports.length}): ${list.join(" | ") || "пусто"}` };
  }

  if (cmd === "/bans") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const list = db.listActiveBans().slice(0, 10).map((b) => `${b.nick_lower || b.ip} (${b.reason})`);
    return { ok: true, message: `Активные баны: ${list.join(", ") || "нет"}` };
  }

  if (cmd === "/audit") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const list = db.getRecentAuditLogs(10).map((a) => `${a.actor_nick} -> ${a.action} ${a.target || ""}`);
    return { ok: true, message: `Аудит: ${list.join(" | ") || "пусто"}` };
  }

  if (cmd === "/spectate") {
    if (!hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    const actor = findOnlineByNick(actorNick);
    const target = findOnlineByNick(parts[1]);
    if (!actor || !target) return { ok: false, message: "Игрок не найден онлайн." };
    if (!coopWorld.spectate(actor.entry, target.pid)) return { ok: false, message: "Наблюдение недоступно для этой цели." };
    db.addAuditLog(actorNick, "spectate", target.entry.data.name, null);
    return { ok: true, message: `Наблюдение за ${target.entry.data.name} (зона ${target.entry.data.zoneId}).` };
  }
  if (cmd === "/unspectate") {
    const actor = findOnlineByNick(actorNick);
    if (!actor || !hasRole(actorRole, "moderator")) return { ok: false, message: "Недостаточно прав." };
    coopWorld.stopSpectate(actor.entry);
    return { ok: true, message: "Наблюдение завершено." };
  }

  if (cmd === "/god") {
    if (!hasRole(actorRole, "admin")) return { ok: false, message: "Недостаточно прав." };
    const actor = findOnlineByNick(actorNick);
    if (!actor) return { ok: false, message: "Вы должны быть в игре." };
    actor.entry.meta.godMode = !actor.entry.meta.godMode;
    sendTo(actor.entry.ws, { type: "admin_god", enabled: actor.entry.meta.godMode });
    db.addAuditLog(actorNick, "god", actorNick, actor.entry.meta.godMode ? "on" : "off");
    return { ok: true, message: `Режим бессмертия ${actor.entry.meta.godMode ? "включён" : "выключен"}.` };
  }

  if (cmd === "/spawn_enemy" || cmd === "/clear_enemies") {
    if (!hasRole(actorRole, "admin")) return { ok: false, message: "Недостаточно прав." };
    const actor = findOnlineByNick(actorNick);
    if (!actor) return { ok: false, message: "Вы должны быть в игре." };
    const action = cmd === "/spawn_enemy" ? "spawn" : "clear";
    const enemyType = parts[1] || "guy";
    if (action === "spawn" && enemyType !== "guy") return { ok: false, message: "Поддерживается только тип guy." };
    const host = coopWorld.zones.get(actor.entry.data.zoneId)?.hostId;
    if (host) sendTo(players.get(host)?.ws, { type: "admin_world_cmd", action, enemyType, x: actor.entry.data.x + 100, y: actor.entry.data.y });
    else broadcastZoneAuthed(actor.entry.data.zoneId, { type: "admin_world_cmd", action, enemyType, x: actor.entry.data.x + 100, y: actor.entry.data.y });
    db.addAuditLog(actorNick, cmd.slice(1), actor.entry.data.zoneId, enemyType);
    return { ok: true, message: action === "spawn" ? `Заспавнен враг (${enemyType}) в зоне ${actor.entry.data.zoneId}.` : `Враги в зоне ${actor.entry.data.zoneId} очищены.` };
  }

  return { ok: false, message: "Неизвестная команда. Введите /help" };
}

wss.on("connection", (ws, req) => {
  const id = String(nextId++);
  const ip = getClientIp(req);
  const color = COLORS[(Number(id) - 1) % COLORS.length];

  const initial = {
    id,
    name: `Гость #${id}`,
    color,
    role: "player",
    zoneId: "yard1",
    x: 200,
    y: 520,
    facingX: 1,
    facingY: 0,
    aimAngle: 0,
    isMoving: false,
    attackTimer: 0,
    weapon: null,
    ammo: 0,
    hp: 100,
    maxHp: 100,
  };

  const meta = {
    ip,
    isAlive: true,
    authenticated: false,
    accountId: null,
    role: "player",
    pendingNick: null,
    authTimer: null,
    msgCount: 0,
    msgWindowStart: Date.now(),
    chatTimes: [],
    lastBulletAt: 0,
    lastHitAt: 0,
  };

  // Тайм-аут на авторизацию
  meta.authTimer = setTimeout(() => {
    const e = players.get(id);
    if (e && !e.meta.authenticated) {
      sendTo(ws, { type: "kicked", reason: "Время на авторизацию истекло" });
      ws.close(4001, "Auth timeout");
    }
  }, AUTH_TIMEOUT_MS);

  ws.on("pong", () => {
    meta.isAlive = true;
  });

  players.set(id, { ws, data: initial, meta });
  sendTo(ws, { type: "welcome", id, color, authenticated: false, coopVersion: 2 });

  ws.on("message", (raw) => {
    try {
      const entry = players.get(id);
      if (!entry) return;

      const now = Date.now();
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch (_) {
        return;
      }
      if (!msg || typeof msg !== "object" || typeof msg.type !== "string") return;
      // Independent bounded budgets prevent state traffic from starving hits or chat.
      const bucket = msg.type === "state" ? "state" : msg.type === "enemy_hit" ? "hit" : msg.type === "zone_frame" ? "frame" : "other";
      const limits = { state: 30, hit: 45, other: 45, frame: 240 };
      if (!entry.meta.budgets || now - entry.meta.budgets.started >= 1000) {
        entry.meta.budgets = { started: now, state: 0, hit: 0, other: 0, frame: 0, total: 0 };
      }
      const budgets = entry.meta.budgets;
      budgets.total++;
      budgets[bucket]++;
      if (budgets.total - budgets.frame > 75 || budgets.hit + budgets.other > 45 || budgets[bucket] > limits[bucket]) return;

      if (msg.type === "net_ping") {
        if (Number.isFinite(msg.sentAt)) sendTo(ws, { type: "net_pong", sentAt: msg.sentAt });
        return;
      }

      // 1. Приветствие / выбор ника / автологин по токену
      if (msg.type === "hello") {
        if (entry.meta.authenticated) return;
        entry.meta.coopVersion = msg.coopVersion === 2 ? 2 : 1;

        // Попытка автологина по токену
        if (ALLOW_SESSION_TOKEN && typeof msg.token === "string" && msg.token.length > 0) {
          const acc = db.verifySessionToken(msg.token, entry.meta.ip);
          if (acc) {
            completeAuth(id, entry, acc, false);
            return;
          }
        }

        const nv = db.validateNick(msg.name);
        if (!nv.ok) {
          sendSystem(ws, `${nv.error} Укажите корректный ник и переподключитесь.`, "#fb7185");
          return;
        }
        entry.meta.pendingNick = nv.nick;
        entry.data.name = nv.nick;

        const existing = db.getAccountByNick(nv.nick);
        if (existing) {
          sendSystem(ws, `Ник "${nv.nick}" зарегистрирован. Войдите в чате: /login <пароль>`, "#38bdf8");
        } else {
          sendSystem(ws, `Добро пожаловать, ${nv.nick}! Зарегистрируйтесь в чате: /register <пароль> <пароль>`, "#a3e635");
        }
        return;
      }

      // 2. Обработка чата и команд (перехват /login, /register, /changepassword ДО всего остального)
      if (msg.type === "chat") {
        entry.meta.chatTimes = entry.meta.chatTimes.filter((t) => now - t < 3000);
        if (entry.meta.chatTimes.length >= 5) return;
        entry.meta.chatTimes.push(now);

        const rawText = String(msg.text || "").trim().slice(0, 208);
        if (!rawText) return;

        if (rawText.startsWith("/")) {
          const parts = rawText.split(/\s+/);
          const cmd = parts[0].toLowerCase();

          if (cmd === "/help") {
            sendSystem(ws, "Команды: /register <пароль> <повтор>, /login <пароль>, /changepassword <старый> <новый>, /logout", "#38bdf8");
            return;
          }

          if (cmd === "/register") {
            if (entry.meta.authenticated) {
              sendSystem(ws, "Вы уже авторизованы.", "#fbbf24");
              return;
            }
            const nick = entry.meta.pendingNick;
            if (!nick) {
              sendSystem(ws, "Сначала укажите ник.", "#fb7185");
              return;
            }
            const pass1 = parts[1];
            const pass2 = parts[2];
            if (!pass1 || !pass2) {
              sendSystem(ws, "Использование: /register <пароль> <повтор_пароля>", "#fbbf24");
              return;
            }
            if (pass1 !== pass2) {
              sendSystem(ws, "Пароли не совпадают.", "#fb7185");
              return;
            }
            const lastReg = lastRegByIp.get(entry.meta.ip) || 0;
            if (REG_COOLDOWN_MS > 0 && now - lastReg < REG_COOLDOWN_MS) {
              const sec = Math.ceil((REG_COOLDOWN_MS - (now - lastReg)) / 1000);
              sendSystem(ws, `Подождите ${sec} сек. перед следующей регистрацией.`, "#fb7185");
              return;
            }
            if (db.countAccountsByIp(entry.meta.ip) >= MAX_ACCOUNTS_PER_IP) {
              sendSystem(ws, "Превышен лимит регистраций с вашего IP за сутки.", "#fb7185");
              return;
            }
            const res = db.createAccount(nick, pass1, entry.meta.ip);
            if (!res.ok) {
              sendSystem(ws, res.error, "#fb7185");
              return;
            }
            lastRegByIp.set(entry.meta.ip, now);
            sendSystem(ws, "Регистрация успешна! Добро пожаловать в Мурино.", "#a3e635");
            completeAuth(id, entry, res.account, true);
            return;
          }

          if (cmd === "/login") {
            if (entry.meta.authenticated) {
              sendSystem(ws, "Вы уже авторизованы.", "#fbbf24");
              return;
            }
            const nick = entry.meta.pendingNick;
            const pass = parts[1];
            if (!nick || !pass) {
              sendSystem(ws, "Использование: /login <пароль>", "#fbbf24");
              return;
            }
            const bfIp = checkBruteforce(`ip:${entry.meta.ip}`);
            const bfNick = checkBruteforce(`nick:${nick.toLowerCase()}`);
            if (bfIp.blocked || bfNick.blocked) {
              const sec = Math.max(bfIp.sec || 0, bfNick.sec || 0);
              sendSystem(ws, `Слишком много неудачных попыток. Повторите через ${sec} сек.`, "#fb7185");
              return;
            }

            const res = db.verifyLogin(nick, pass, entry.meta.ip);
            if (!res.ok) {
              const c1 = recordFailedLogin(`ip:${entry.meta.ip}`);
              recordFailedLogin(`nick:${nick.toLowerCase()}`);
              console.log(`[AUTH] Ошибка входа для ${nick} с IP ${entry.meta.ip} (попытка ${c1}/${MAX_LOGIN_ATTEMPTS})`);
              if (c1 >= MAX_LOGIN_ATTEMPTS) {
                sendSystem(ws, "Превышено число попыток входа. Вы отключены.", "#fb7185");
                ws.close(4003, "Too many login attempts");
              } else {
                sendSystem(ws, `${res.error} Осталось попыток: ${MAX_LOGIN_ATTEMPTS - c1}`, "#fb7185");
              }
              return;
            }

            clearLoginAttempts(`ip:${entry.meta.ip}`);
            clearLoginAttempts(`nick:${nick.toLowerCase()}`);
            sendSystem(ws, "Вход выполнен успешно!", "#a3e635");
            completeAuth(id, entry, res.account, true);
            return;
          }

          if (cmd === "/changepassword") {
            if (!entry.meta.authenticated) {
              sendSystem(ws, "Сначала войдите: /login <пароль>", "#fb7185");
              return;
            }
            const oldPass = parts[1];
            const newPass = parts[2];
            if (!oldPass || !newPass) {
              sendSystem(ws, "Использование: /changepassword <старый> <новый>", "#fbbf24");
              return;
            }
            const res = db.changePassword(entry.meta.accountId, oldPass, newPass);
            if (!res.ok) {
              sendSystem(ws, res.error, "#fb7185");
              return;
            }
            entry.meta.apanelAuthed = false;
            sendSystem(ws, "Пароль успешно изменён.", "#a3e635");
            return;
          }

          if (cmd === "/logout") {
            if (!entry.meta.authenticated) return;
            entry.meta.apanelAuthed = false;
            apanelSessions.delete(entry.meta.accountId);
            db.invalidateSessionToken(entry.meta.accountId);
            db.savePlayerStats(entry.meta.accountId, {
              zoneId: entry.data.zoneId,
              x: Math.round(entry.data.x),
              y: Math.round(entry.data.y),
            });
            sendTo(ws, { type: "logged_out" });
            ws.close(4000, "Logged out");
            return;
          }

          if (cmd === "/msg") {
            if (!entry.meta.authenticated) {
              sendSystem(ws, "Сначала войдите: /login <пароль>", "#fb7185");
              return;
            }
            const mute = db.getActiveMute(entry.data.name);
            if (mute) {
              sendSystem(ws, `Вы в муте. Причина: ${mute.reason}`, "#fb7185");
              return;
            }
            const targetNick = parts[1];
            const msgText = filterBadWords(parts.slice(2).join(" ").trim().slice(0, 90));
            if (!targetNick || !msgText) {
              sendSystem(ws, "Использование: /msg <ник> <сообщение>", "#fbbf24");
              return;
            }
            const target = findOnlineByNick(targetNick);
            if (!target) {
              sendSystem(ws, "Игрок не найден онлайн.", "#fb7185");
              return;
            }
            sendSystem(target.entry.ws, `[ЛС от ${entry.data.name}] ${msgText}`, "#c084fc");
            sendSystem(ws, `[ЛС для ${target.entry.data.name}] ${msgText}`, "#c084fc");
            return;
          }

          if (cmd === "/report") {
            if (!entry.meta.authenticated) {
              sendSystem(ws, "Сначала войдите: /login <пароль>", "#fb7185");
              return;
            }
            const text = rawText.slice(parts[0].length).trim().slice(0, 200);
            if (!text) {
              sendSystem(ws, "Использование: /report <текст жалобы>", "#fbbf24");
              return;
            }
            if (!db.addReport(entry.meta.accountId, entry.data.name, text)) {
              sendSystem(ws, "Репорт можно отправлять не чаще одного раза в минуту.", "#fbbf24");
              return;
            }
            for (const [, e] of players.entries()) {
              if (e.meta.authenticated && hasRole(e.meta.role, "moderator")) {
                sendSystem(e.ws, `[РЕПОРТ от ${entry.data.name}]: ${text}`, "#fbbf24");
              }
            }
            sendSystem(ws, "Репорт отправлен администрации.", "#a3e635");
            return;
          }

          if (cmd === "/setapanel") {
            if (!entry.meta.authenticated || !hasRole(entry.meta.role, "moderator")) {
              sendSystem(ws, "Недостаточно прав.", "#fb7185");
              return;
            }
            const pass = parts[1];
            const res = db.setAdminPassword(entry.meta.accountId, pass);
            if (res.ok) { apanelSessions.delete(entry.meta.accountId); entry.meta.apanelAuthed = false; }
            sendSystem(ws, res.ok ? "Админ-пароль установлен! Введите /apanel" : res.error, res.ok ? "#a3e635" : "#fb7185");
            return;
          }

          if (cmd === "/apanel") {
            if (!entry.meta.authenticated || !hasRole(entry.meta.role, "moderator")) {
              sendSystem(ws, "Недостаточно прав.", "#fb7185");
              return;
            }
            const acc = db.getAccountById(entry.meta.accountId);
            if (!acc || !acc.admin_password_hash) {
              sendSystem(ws, "Сначала задайте админ-пароль: /setapanel <пароль>", "#fbbf24");
              return;
            }
            if (hasPanelSession(entry)) {
              const online = [];
              for (const [pid, e] of players.entries()) if (e.meta.authenticated) online.push({ id: pid, nick: e.data.name, role: e.meta.role, zoneId: e.data.zoneId });
              entry.meta.apanelLastAt = now;
              sendTo(ws, { type: "apanel_ok", online, reports: db.listReports(), bans: db.listActiveBans(), audit: db.getRecentAuditLogs(20) });
            } else sendTo(ws, { type: "apanel_prompt" });
            return;
          }

          if (entry.meta.authenticated) {
            const modRes = executeModCommand(entry.data.name, entry.meta.role, rawText);
            sendSystem(ws, modRes.message, modRes.ok ? "#a3e635" : "#fb7185");
            return;
          }

          sendSystem(ws, "Неизвестная команда. Введите /help", "#fb7185");
          return;
        }

        // Обычный чат доступен только авторизованным
        if (!entry.meta.authenticated) {
          sendSystem(ws, "Сначала войдите (/login) или зарегистрируйтесь (/register).", "#fb7185");
          return;
        }

        const mute = db.getActiveMute(entry.data.name);
        if (mute) {
          const leftMin = Math.ceil((mute.expires_at - Date.now()) / 60000);
          sendSystem(ws, `Вы в муте ещё ${leftMin} мин. Причина: ${mute.reason}`, "#fb7185");
          return;
        }

        broadcastAuthed({
          type: "chat",
          fromId: id,
          name: entry.data.name,
          color: entry.data.color,
          text: filterBadWords(rawText.slice(0, 90)),
        });
        return;
      }

      // 3. Все игровые события от неавторизованного игрока игнорируются
      if (!entry.meta.authenticated) return;

      if (msg.type === "tab_list") {
        const list = [];
        for (const [pid, e] of players.entries()) {
          if (e.meta.authenticated) {
            list.push({ id: pid, nick: e.data.name, role: e.meta.role, zoneId: e.data.zoneId });
          }
        }
        sendTo(ws, { type: "tab_list", players: list });
        return;
      }
      if (coopWorld.handle(entry, msg)) return;

      if (msg.type === "apanel_auth") {
        if (!hasRole(entry.meta.role, "moderator")) return;
        const ipKey = `ip:${entry.meta.ip}`;
        const accKey = `acc:${entry.meta.accountId}`;
        const nowTs = Date.now();
        for (const k of [ipKey, accKey]) {
          const rec = apanelAttempts.get(k);
          if (rec && rec.blockedUntil && rec.blockedUntil > nowTs) {
            const sec = Math.ceil((rec.blockedUntil - nowTs) / 1000);
            sendTo(ws, { type: "apanel_err", error: `Заблокировано. Повторите через ${sec} сек.` });
            return;
          }
        }
        if (db.verifyAdminPassword(entry.meta.accountId, msg.password)) {
          apanelAttempts.delete(ipKey);
          apanelAttempts.delete(accKey);
          entry.meta.apanelAuthed = true;
          entry.meta.apanelUntil = nowTs + 12 * 60 * 60 * 1000;
          const account = db.getAccountById(entry.meta.accountId);
          if (account?.session_token_hash && account.session_expires_at > nowTs) apanelSessions.set(entry.meta.accountId, { sessionHash: account.session_token_hash, expiresAt: Math.min(account.session_expires_at, nowTs + 12 * 60 * 60 * 1000) });
          entry.meta.apanelLastAt = nowTs;
          const online = [];
          for (const [pid, e] of players.entries()) {
            if (e.meta.authenticated) online.push({ id: pid, nick: e.data.name, role: e.meta.role, zoneId: e.data.zoneId });
          }
          sendTo(ws, {
            type: "apanel_ok",
            online,
            reports: db.listReports(),
            bans: db.listActiveBans(),
            audit: db.getRecentAuditLogs(20),
          });
        } else {
          let maxFails = 0;
          for (const k of [ipKey, accKey]) {
            const rec = apanelAttempts.get(k) || { count: 0, blockedUntil: 0 };
            rec.count += 1;
            if (rec.count >= 3) rec.blockedUntil = nowTs + LOGIN_BLOCK_MS;
            apanelAttempts.set(k, rec);
            if (rec.count > maxFails) maxFails = rec.count;
          }
          if (maxFails >= 3) {
            db.addAuditLog(entry.data.name, "apanel_fail", null, "3 неверных пароля");
            sendTo(ws, { type: "kicked", reason: "3 неверных пароля от /apanel" });
            ws.close(4003, "Apanel auth failed");
          } else {
            sendTo(ws, { type: "apanel_err", error: `Неверный админ-пароль (${maxFails}/3)` });
          }
        }
        return;
      }

      if (msg.type === "apanel_cmd") {
        if (!hasPanelSession(entry)) { entry.meta.apanelAuthed = false; sendTo(ws, { type: "apanel_err", error: "Войдите в панель заново." }); return; }
        entry.meta.apanelLastAt = Date.now();
        const cmdText = String(msg.command || "").trim();
        let res;
        if (msg.action === "close_report" && Number.isSafeInteger(msg.reportId)) {
          res = db.closeReport(msg.reportId) ? { ok: true, message: "Репорт закрыт." } : { ok: false, message: "Репорт не найден." };
          if (res.ok) db.addAuditLog(entry.data.name, "close_report", String(msg.reportId));
        } else if (msg.action === "reply_report" && Number.isSafeInteger(msg.reportId)) {
          const report = db.listReports().find((r) => r.id === msg.reportId);
          const target = report && findOnlineByNick(report.fromNick);
          const reply = String(msg.text || "").trim().slice(0, 200);
          if (!target || !reply) res = { ok: false, message: "Игрок не в сети или ответ пуст." };
          else {
            sendSystem(target.entry.ws, `[Ответ на репорт от ${entry.data.name}]: ${reply}`, "#c084fc");
            db.addAuditLog(entry.data.name, "reply_report", report.fromNick, reply);
            res = { ok: true, message: "Ответ отправлен." };
          }
        } else {
          if (!cmdText.startsWith("/")) return;
          res = executeModCommand(entry.data.name, entry.meta.role, cmdText);
        }
        const online = [];
        for (const [pid, e] of players.entries()) {
          if (e.meta.authenticated) online.push({ id: pid, nick: e.data.name, role: e.meta.role, zoneId: e.data.zoneId });
        }
        sendTo(ws, {
          type: "apanel_result",
          message: res.message,
          ok: res.ok,
          online,
          reports: db.listReports(),
          bans: db.listActiveBans(),
          audit: db.getRecentAuditLogs(20),
        });
        return;
      }

      if (msg.type === "state") {
        if (entry.meta.spectateId) return;
        const d = entry.data;
        const oldZone = d.zoneId;
        if (typeof msg.zoneId === "string") {
          d.zoneId = msg.zoneId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32) || d.zoneId;
        }
        const zoneChanged = oldZone !== d.zoneId;
        if (zoneChanged) broadcastZoneAuthed(oldZone, { type: "player_leave_zone", id, zoneId: oldZone }, id);
        if (Number.isFinite(msg.x) && Number.isFinite(msg.y)) {
          const nx = clamp(msg.x, -500, 5000);
          const ny = clamp(msg.y, -500, 3000);
          if (zoneChanged) {
            d.x = nx;
            d.y = ny;
          } else {
            const dx = nx - d.x;
            const dy = ny - d.y;
            const dist = Math.hypot(dx, dy);
            const maxStep = 120;
            if (dist <= maxStep) {
              d.x = nx;
              d.y = ny;
            } else if (dist > 0) {
              d.x += (dx / dist) * maxStep;
              d.y += (dy / dist) * maxStep;
            }
          }
        }
        if (Number.isFinite(msg.facingX)) d.facingX = clamp(msg.facingX, -1, 1);
        if (Number.isFinite(msg.facingY)) d.facingY = clamp(msg.facingY, -1, 1);
        if (Number.isFinite(msg.aimAngle)) d.aimAngle = clamp(msg.aimAngle, -Math.PI * 2, Math.PI * 2);
        d.isMoving = Boolean(msg.isMoving);
        if (Number.isFinite(msg.attackTimer)) d.attackTimer = clamp(msg.attackTimer, 0, 10);
        d.weapon = ["pm", "ak", "hammer", "chistolov"].includes(msg.weapon) ? msg.weapon : null;
        if (Number.isFinite(msg.ammo)) d.ammo = clamp(Math.floor(msg.ammo), 0, 100000);
        d.helmet = ["papakha", "bucket", "helmet"].includes(msg.helmet) ? msg.helmet : null;
        for (const key of ["cameraX", "camFocusX", "camFocusY", "pointerX", "pointerY"]) if (Number.isFinite(msg[key])) d[key] = clamp(msg[key], -500, 5000);
        if (Number.isFinite(msg.camZoom)) d.camZoom = clamp(msg.camZoom, 1, 2);
        d.inputType = msg.inputType === "touch" ? "touch" : "mouse";
        if (Number.isFinite(msg.hp)) {
          const dtSec = Math.max(0.05, (now - (entry.meta.lastHpAt || now)) / 1000);
          entry.meta.lastHpAt = now;
          const nextHp = clamp(msg.hp, 0, d.maxHp);
          const hpCeiling = Math.min(d.maxHp, d.hp + 102 + dtSec * 12);
          if (msg.hp !== nextHp || nextHp > hpCeiling) logClampedValue(entry, "hp", msg.hp, hpCeiling, now);
          if (nextHp <= hpCeiling) d.hp = nextHp;
        }
      } else if (msg.type === "enemy_hit") {
        if (coopWorld.zones.get(entry.data.zoneId)?.hostId) return;
        const allowedTargets = new Set(["guy", "dog", "babka"]);
        if (!allowedTargets.has(msg.targetType)) return;
        const targetKey = msg.targetType === "dog" ? "dog" : msg.targetType === "guy"
          ? `guy:${String(msg.targetId).slice(0, 64)}`
          : `babka:${String(msg.benchId).slice(0, 64)}:${String(msg.occIdx).slice(0, 16)}`;
        const hits = entry.meta.hitTimes || (entry.meta.hitTimes = new Map());
        for (const [key, time] of hits) if (now - time >= 1000) hits.delete(key);
        if (hits.size >= 256 && !hits.has(targetKey)) return;
        if (now - (hits.get(targetKey) || 0) < 60) return;
        hits.set(targetKey, now);
        const BASE_DMG = { pm: 2, ak: 3, hammer: 2, fists: 1 };
        // A projectile can land after a weapon switch; car hits and summons also use enemy_hit.
        const MAX_TIER_DMG_MUL = 1.5;
        const MAX_CRIT_MUL = 1.8;
        const maxDmg = Math.max(14, Math.ceil(BASE_DMG.ak * MAX_TIER_DMG_MUL * MAX_CRIT_MUL));
        const receivedDmg = Number(msg.dmg) || 0;
        const damage = clamp(receivedDmg, 0, maxDmg);
        if (receivedDmg !== damage) logClampedValue(entry, "dmg", receivedDmg, maxDmg, now);
        broadcastZoneAuthed(
          entry.data.zoneId,
          {
            type: "enemy_hit",
            fromId: id,
            zoneId: entry.data.zoneId,
            targetType: msg.targetType,
            targetId: typeof msg.targetId === "number" || typeof msg.targetId === "string" ? msg.targetId : undefined,
            benchId: typeof msg.benchId === "number" || typeof msg.benchId === "string" ? msg.benchId : undefined,
            occIdx: Number.isInteger(msg.occIdx) ? msg.occIdx : undefined,
            dmg: damage,
            knockX: clamp(Number(msg.knockX) || 1, -5, 5),
            knockY: clamp(Number(msg.knockY) || 0, -5, 5),
          },
          id
        );
      } else if (msg.type === "bullet") {
        if (now - entry.meta.lastBulletAt < 70) return;
        entry.meta.lastBulletAt = now;
        broadcastZoneAuthed(
          entry.data.zoneId,
          {
            type: "bullet",
            fromId: id,
            x: clamp(Number(msg.x) || 0, -500, 5000),
            y: clamp(Number(msg.y) || 0, -500, 3000),
            vx: clamp(Number(msg.vx) || 0, -3000, 3000),
            vy: clamp(Number(msg.vy) || 0, -3000, 3000),
            color: typeof msg.color === "string" && /^#[0-9a-fA-F]{3,8}$/.test(msg.color) ? msg.color : "#fde047",
          },
          id
        );
      } else if (msg.type === "summon_bratva") {
        broadcastZoneAuthed(
          entry.data.zoneId,
          {
            type: "summon_bratva",
            fromId: id,
            name: entry.data.name,
            x: clamp(Number(msg.x) || entry.data.x, -500, 5000),
            y: clamp(Number(msg.y) || entry.data.y, -500, 3000),
          },
          id
        );
      }
    } catch (err) {
      console.error("Ошибка обработки WS-сообщения:", err.message);
    }
  });

  ws.on("close", () => {
    const entry = players.get(id);
    if (entry) {
      if (entry.meta.authTimer) clearTimeout(entry.meta.authTimer);
      if (entry.meta.authenticated && entry.meta.accountId) {
        db.savePlayerStats(entry.meta.accountId, {
          zoneId: entry.data.zoneId,
          x: Math.round(entry.data.x),
          y: Math.round(entry.data.y),
        });
        broadcastAuthed({ type: "player_leave", id });
      }
      players.delete(id);
    }
  });

  ws.on("error", () => {
    const entry = players.get(id);
    if (entry && entry.meta.authTimer) clearTimeout(entry.meta.authTimer);
    players.delete(id);
  });
});

// Heartbeat: проверка живых соединений каждые 30 секунд
const heartbeatInterval = setInterval(() => {
  for (const [id, entry] of players.entries()) {
    if (!entry.meta.isAlive) {
      entry.ws.terminate();
      if (entry.meta.authTimer) clearTimeout(entry.meta.authTimer);
      if (entry.meta.authenticated) broadcastAuthed({ type: "player_leave", id });
      players.delete(id);
      continue;
    }
    entry.meta.isAlive = false;
    if (entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.ping();
    }
  }
}, 30000);

// Рассылка состояния мира (20 Hz) только авторизованным игрокам в той же зоне
setInterval(() => {
  const qaStart = qaTick ? performance.now() : 0;
  coopWorld.reconcile();
  const byZone = new Map();
  for (const entry of players.values()) {
    if (!entry.meta.authenticated || entry.meta.spectateId) continue;
    const z = entry.data.zoneId;
    if (!byZone.has(z)) byZone.set(z, []);
    byZone.get(z).push(entry.data);
  }
  for (const entry of players.values()) {
    if (!entry.meta.authenticated || entry.ws.readyState !== WebSocket.OPEN) continue;
    const zoneId = coopWorld.viewZone(entry);
    const list = byZone.get(zoneId) || [];
    entry.ws.send(JSON.stringify({ type: "world", zoneId, serverTime: Date.now(), players: list }));
  }
  if (qaTick) {
    qaTick.lastMs = performance.now() - qaStart;
    qaTick.count++;
    qaTick.totalMs += qaTick.lastMs;
    qaTick.maxMs = Math.max(qaTick.maxMs, qaTick.lastMs);
  }
}, 50);

wss.on("close", () => {
  clearInterval(heartbeatInterval);
});

server.listen(PORT, HOST, () => {
  console.log(`Mellstroy Murino Co-op server listening on http://${HOST}:${PORT}`);
});
