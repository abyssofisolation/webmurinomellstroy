"use strict";

require("dotenv").config();

const http = require("http");
const path = require("path");
const express = require("express");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = Number(process.env.PORT) || 8766;
const HOST = process.env.HOST || "0.0.0.0";
const WEB_DIR = path.join(__dirname, "web");

const app = express();
app.use(express.static(WEB_DIR, { maxAge: "1h" }));

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    players: players.size,
    uptime: Math.floor(process.uptime()),
  });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, maxPayload: 4096 });

let nextId = 1;
const players = new Map(); // id -> { ws, data, meta }

const COLORS = [
  "#38bdf8",
  "#a3e635",
  "#f472b6",
  "#fbbf24",
  "#c084fc",
  "#34d399",
  "#fb7185",
];

// Разрешены буквы (лат/кир), цифры, пробел, _, -
function sanitizeName(raw) {
  const s = String(raw || "КЕНТ")
    .replace(/[^\p{L}\p{N}_\- ]/gu, "")
    .trim()
    .slice(0, 16);
  return s.length > 0 ? s : "КЕНТ";
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function broadcast(payload, excludeId = null) {
  const msg = JSON.stringify(payload);
  for (const [id, entry] of players.entries()) {
    if (id === excludeId) continue;
    if (entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.send(msg);
    }
  }
}

function broadcastZone(zoneId, payload, excludeId = null) {
  const msg = JSON.stringify(payload);
  for (const [id, entry] of players.entries()) {
    if (id === excludeId) continue;
    if (entry.data.zoneId === zoneId && entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.send(msg);
    }
  }
}

wss.on("connection", (ws) => {
  const id = String(nextId++);
  const color = COLORS[(Number(id) - 1) % COLORS.length];
  const initial = {
    id,
    name: `КЕНТ #${id}`,
    color,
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
    isAlive: true,
    msgCount: 0,
    msgWindowStart: Date.now(),
    chatTimes: [],
    lastBulletAt: 0,
    lastHitAt: 0,
  };

  ws.on("pong", () => {
    meta.isAlive = true;
  });

  players.set(id, { ws, data: initial, meta });

  const snapshot = [];
  for (const [pid, entry] of players.entries()) {
    if (pid !== id) snapshot.push(entry.data);
  }
  ws.send(JSON.stringify({ type: "welcome", id, color, players: snapshot }));
  broadcast({ type: "player_join", player: initial }, id);

  ws.on("message", (raw) => {
    try {
      const entry = players.get(id);
      if (!entry) return;

      // Базовый rate-limit: не более 45 сообщений в секунду
      const now = Date.now();
      if (now - entry.meta.msgWindowStart > 1000) {
        entry.meta.msgWindowStart = now;
        entry.meta.msgCount = 0;
      }
      entry.meta.msgCount++;
      if (entry.meta.msgCount > 45) return;

      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch (_) {
        return;
      }
      if (!msg || typeof msg !== "object" || typeof msg.type !== "string") return;

      if (msg.type === "hello") {
        entry.data.name = sanitizeName(msg.name);
        broadcast({ type: "player_meta", id, name: entry.data.name, color: entry.data.color }, id);
      } else if (msg.type === "state") {
        const d = entry.data;
        const zoneChanged = typeof msg.zoneId === "string" && msg.zoneId.slice(0, 32) !== d.zoneId;
        if (typeof msg.zoneId === "string") {
          d.zoneId = msg.zoneId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32) || d.zoneId;
        }
        // Ограничение координат и скорости (anti-teleport, кроме перехода между зонами)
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
            const maxStep = 120; // макс смещение за один пакет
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
        d.weapon = msg.weapon === "pm" || msg.weapon === "ak" || msg.weapon === "hammer" ? msg.weapon : null;
      } else if (msg.type === "enemy_hit") {
        if (now - entry.meta.lastHitAt < 60) return;
        entry.meta.lastHitAt = now;
        const allowedTargets = new Set(["guy", "dog", "babka"]);
        if (!allowedTargets.has(msg.targetType)) return;
        broadcastZone(
          entry.data.zoneId,
          {
            type: "enemy_hit",
            fromId: id,
            zoneId: entry.data.zoneId,
            targetType: msg.targetType,
            targetId: typeof msg.targetId === "number" || typeof msg.targetId === "string" ? msg.targetId : undefined,
            benchId: typeof msg.benchId === "number" || typeof msg.benchId === "string" ? msg.benchId : undefined,
            occIdx: Number.isInteger(msg.occIdx) ? msg.occIdx : undefined,
            dmg: clamp(Number(msg.dmg) || 0, 0, 50),
            knockX: clamp(Number(msg.knockX) || 1, -5, 5),
            knockY: clamp(Number(msg.knockY) || 0, -5, 5),
          },
          id
        );
      } else if (msg.type === "bullet") {
        if (now - entry.meta.lastBulletAt < 70) return;
        entry.meta.lastBulletAt = now;
        broadcastZone(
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
        broadcastZone(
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
      } else if (msg.type === "chat") {
        // Антиспам чата: макс 5 сообщений за 3 секунды
        entry.meta.chatTimes = entry.meta.chatTimes.filter((t) => now - t < 3000);
        if (entry.meta.chatTimes.length >= 5) return;
        entry.meta.chatTimes.push(now);

        const text = String(msg.text || "").trim().slice(0, 90);
        if (!text) return;
        broadcast({
          type: "chat",
          fromId: id,
          name: entry.data.name,
          color: entry.data.color,
          text,
        });
      }
    } catch (err) {
      console.error("Ошибка обработки WS-сообщения:", err.message);
    }
  });

  ws.on("close", () => {
    players.delete(id);
    broadcast({ type: "player_leave", id });
  });

  ws.on("error", () => {
    players.delete(id);
  });
});

// Heartbeat: проверка живых соединений каждые 30 секунд
const heartbeatInterval = setInterval(() => {
  for (const [id, entry] of players.entries()) {
    if (!entry.meta.isAlive) {
      entry.ws.terminate();
      players.delete(id);
      broadcast({ type: "player_leave", id });
      continue;
    }
    entry.meta.isAlive = false;
    if (entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.ping();
    }
  }
}, 30000);

// Рассылка состояния мира (20 Hz)
setInterval(() => {
  if (players.size <= 1) return;
  const list = [];
  for (const entry of players.values()) {
    list.push(entry.data);
  }
  const msg = JSON.stringify({ type: "world", players: list });
  for (const entry of players.values()) {
    if (entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.send(msg);
    }
  }
}, 50);

wss.on("close", () => {
  clearInterval(heartbeatInterval);
});

server.listen(PORT, HOST, () => {
  console.log(`Mellstroy Murino Co-op server listening on http://${HOST}:${PORT}`);
});
