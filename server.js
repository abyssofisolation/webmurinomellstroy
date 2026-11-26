"use strict";

const http = require("http");
const path = require("path");
const express = require("express");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = Number(process.env.PORT) || 8766;
const WEB_DIR = path.join(__dirname, "web");

const app = express();
app.use(express.static(WEB_DIR, { maxAge: "1h" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, players: players.size });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

let nextId = 1;
const players = new Map(); // id -> { ws, data }

const COLORS = [
  "#38bdf8",
  "#a3e635",
  "#f472b6",
  "#fbbf24",
  "#c084fc",
  "#34d399",
  "#fb7185",
];

function sanitizeName(raw) {
  const s = String(raw || "КЕНТ").trim().slice(0, 16);
  return s.length > 0 ? s : "КЕНТ";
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

  players.set(id, { ws, data: initial });

  const snapshot = [];
  for (const [pid, entry] of players.entries()) {
    if (pid !== id) snapshot.push(entry.data);
  }
  ws.send(JSON.stringify({ type: "welcome", id, color, players: snapshot }));
  broadcast({ type: "player_join", player: initial }, id);

  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch (_) {
      return;
    }
    const entry = players.get(id);
    if (!entry) return;

    if (msg.type === "hello") {
      entry.data.name = sanitizeName(msg.name);
      broadcast({ type: "player_meta", id, name: entry.data.name, color: entry.data.color }, id);
    } else if (msg.type === "state") {
      const d = entry.data;
      if (typeof msg.zoneId === "string") d.zoneId = msg.zoneId.slice(0, 32);
      if (Number.isFinite(msg.x)) d.x = msg.x;
      if (Number.isFinite(msg.y)) d.y = msg.y;
      if (Number.isFinite(msg.facingX)) d.facingX = msg.facingX;
      if (Number.isFinite(msg.facingY)) d.facingY = msg.facingY;
      if (Number.isFinite(msg.aimAngle)) d.aimAngle = msg.aimAngle;
      d.isMoving = Boolean(msg.isMoving);
      if (Number.isFinite(msg.attackTimer)) d.attackTimer = msg.attackTimer;
      d.weapon = msg.weapon === "pm" || msg.weapon === "ak" || msg.weapon === "hammer" ? msg.weapon : null;
      if (Number.isFinite(msg.ammo)) d.ammo = msg.ammo;
      if (Number.isFinite(msg.hp)) d.hp = msg.hp;
      if (Number.isFinite(msg.maxHp)) d.maxHp = msg.maxHp;
    } else if (msg.type === "enemy_hit") {
      broadcastZone(
        entry.data.zoneId,
        {
          type: "enemy_hit",
          fromId: id,
          zoneId: entry.data.zoneId,
          targetType: msg.targetType,
          targetId: msg.targetId,
          benchId: msg.benchId,
          occIdx: msg.occIdx,
          dmg: Math.min(50, Math.max(0, Number(msg.dmg) || 0)),
          knockX: Number(msg.knockX) || 1,
          knockY: Number(msg.knockY) || 0,
        },
        id
      );
    } else if (msg.type === "bullet") {
      broadcastZone(
        entry.data.zoneId,
        {
          type: "bullet",
          fromId: id,
          x: Number(msg.x) || 0,
          y: Number(msg.y) || 0,
          vx: Number(msg.vx) || 0,
          vy: Number(msg.vy) || 0,
          color: typeof msg.color === "string" ? msg.color : "#fde047",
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
          x: Number(msg.x) || entry.data.x,
          y: Number(msg.y) || entry.data.y,
        },
        id
      );
    } else if (msg.type === "chat") {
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
  });

  ws.on("close", () => {
    players.delete(id);
    broadcast({ type: "player_leave", id });
  });
});

// Broadcast player snapshots at 20 Hz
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

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Mellstroy Murino Co-op server listening on http://0.0.0.0:${PORT}`);
});
