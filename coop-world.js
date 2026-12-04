"use strict";

const { randomUUID } = require("crypto");

// Zone hosts simulate the existing game. The server owns membership, epochs,
// accepted snapshots, hit routing and the persistent reward/collection ledger.
module.exports = function createCoopWorld({ players, send, db, hasRole, logClamp }) {
  const zones = new Map();
  const hits = new Map();
  const bootId = randomUUID();
  let eventSequence = 0;
  const store = db.db;
  const insertReward = store.prepare("INSERT OR IGNORE INTO coop_rewards (id, account_id, zone_id, x, y, amount, loot_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  const pendingRewards = store.prepare("SELECT * FROM coop_rewards WHERE account_id = ? AND (collected != (1 << amount) - 1 OR (loot_json != 'null' AND loot_claimed != 2))");
  const getReward = store.prepare("SELECT * FROM coop_rewards WHERE id = ? AND account_id = ?");
  const collect = store.transaction((entry, msg) => {
    const reward = getReward.get(msg.rewardId, entry.meta.accountId);
    if (!reward) return;
    if (msg.loot === true) {
      if (reward.loot_claimed === 2 || reward.loot_json === "null") return;
      store.prepare("UPDATE coop_rewards SET loot_claimed = 1 WHERE id = ?").run(reward.id);
      send(entry.ws, { type: "reward_loot", rewardId: reward.id, loot: JSON.parse(reward.loot_json) });
      return;
    }
    if (!Number.isInteger(msg.index) || msg.index < 0 || msg.index >= reward.amount) return;
    const bit = 1 << msg.index;
    if (!(reward.collected & bit)) {
      store.prepare("UPDATE coop_rewards SET collected = collected | ? WHERE id = ?").run(bit, reward.id);
      store.prepare("INSERT INTO coop_credits (account_id,total) VALUES (?,1) ON CONFLICT(account_id) DO UPDATE SET total=total+1").run(entry.meta.accountId);
    }
    sendBalance(entry);
  });
  function sendBalance(entry) {
    const total = store.prepare("SELECT total FROM coop_credits WHERE account_id = ?").get(entry.meta.accountId)?.total || 0;
    send(entry.ws, { type: "reward_balance", accountId: entry.meta.accountId, total });
  }
  function rewards(entry) {
    sendBalance(entry);
    send(entry.ws, { type: "reward_pending", rewards: pendingRewards.all(entry.meta.accountId).map((r) => ({
      id: r.id, zoneId: r.zone_id, x: r.x, y: r.y, amount: r.amount, collected: r.collected,
      loot: r.loot_claimed === 2 ? null : JSON.parse(r.loot_json),
    })) });
  }
  const active = (e) => e.meta.authenticated && e.meta.coopVersion === 2 && e.ws.readyState === 1;
  const viewZone = (e) => e.meta.spectateId ? players.get(e.meta.spectateId)?.data.zoneId : e.data.zoneId;
  function zone(id) {
    if (!zones.has(id)) {
      if (zones.size >= 128) return null;
      zones.set(id, { id, hostId: null, epoch: 0, snapshot: null, seq: -1, lastAt: 0, lastOccupied: Date.now() });
    }
    return zones.get(id);
  }
  function emit(z, message) {
    for (const e of players.values()) if (active(e) && viewZone(e) === z.id) send(e.ws, message);
  }
  function metadata(z, snapshot = false) {
    return { type: "zone_host", zoneId: z.id, hostId: z.hostId, epoch: z.epoch, snapshot: snapshot ? z.snapshot : null, serverTime: Date.now() };
  }
  function reconcile() {
    const now = Date.now();
    for (const [id, e] of players) {
      if (!active(e)) continue;
      if (e.meta.coopZone !== e.data.zoneId) {
        e.meta.coopZone = e.data.zoneId;
        e.meta.zoneJoinedAt = now;
      }
      zone(e.data.zoneId);
    }
    for (const z of zones.values()) {
      const members = [...players].filter(([, e]) => active(e) && !e.meta.spectateId && e.data.zoneId === z.id);
      members.sort((a, b) => a[1].meta.zoneJoinedAt - b[1].meta.zoneJoinedAt || Number(a[0]) - Number(b[0]));
      if (members.length) z.lastOccupied = now;
      const currentAlive = members.some(([id]) => id === z.hostId);
      const stale = currentAlive && members.length > 1 && now - (z.lastAt || z.assignedAt || now) > 5000;
      const next = stale ? members.find(([id]) => id !== z.hostId)?.[0] : currentAlive ? z.hostId : members[0]?.[0] || null;
      if (next !== z.hostId) {
        z.hostId = next;
        z.epoch++;
        z.seq = -1;
        z.lastAt = 0;
        z.assignedAt = now;
        // Membership notices below deliver this epoch exactly once per viewer.
      }
      for (const [, e] of members) {
        const key = `${z.id}:${z.epoch}`;
        if (e.meta.zoneNotice !== key) { e.meta.zoneNotice = key; send(e.ws, metadata(z, true)); }
      }
      if (!members.length && now - z.lastOccupied > 30 * 60 * 1000) zones.delete(z.id);
    }
    for (const [id, h] of hits) if (now - h.at > 10000) hits.delete(id);
    for (const e of players.values()) {
      if (!active(e) || !e.meta.spectateId) continue;
      const target = players.get(e.meta.spectateId);
      if (!hasRole(e.meta.role, "moderator") || !active(target || { meta: {}, ws: {} }) || target.meta.spectateId) { stopSpectate(e); continue; }
      send(e.ws, { type: "spectate_view", player: target.data });
      const z = zones.get(target.data.zoneId);
      const key = z && `${z.id}:${z.epoch}`;
      if (z && e.meta.zoneNotice !== key) { e.meta.zoneNotice = key; send(e.ws, metadata(z, true)); }
    }
  }
  function stopSpectate(entry) {
    entry.meta.spectateId = null;
    entry.meta.zoneNotice = null;
    send(entry.ws, { type: "spectate_stop" });
  }
  function spectate(entry, targetId) {
    if (!hasRole(entry.meta.role, "moderator") || !players.has(targetId) || players.get(targetId) === entry || players.get(targetId).meta.spectateId) return false;
    entry.meta.spectateId = targetId;
    entry.meta.zoneNotice = null;
    reconcile();
    return true;
  }
  function validRecord(record) {
    if (!record || typeof record !== "object" || Array.isArray(record)) return false;
    const fields = Object.entries(record);
    return fields.length <= 100 && fields.every(([key, value]) => /^[a-zA-Z][a-zA-Z0-9_]{0,40}$/.test(key) && !["constructor", "prototype"].includes(key) &&
      (value === null || typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value) && Math.abs(value) < 1e15) || (typeof value === "string" && value.length <= 160)));
  }
  function acceptFrame(entry, msg) {
    const z = zones.get(entry.data.zoneId);
    if (!z || z.hostId !== entry.data.id || msg.epoch !== z.epoch || entry.meta.spectateId) return;
    if (!Number.isSafeInteger(msg.seq) || msg.seq <= z.seq || !Number.isInteger(msg.total) || msg.total < 1 || msg.total > 80 || !Number.isInteger(msg.index) || msg.index < 0 || msg.index >= msg.total || typeof msg.chunk !== "string" || Buffer.byteLength(msg.chunk) > 3500) return;
    const now = Date.now();
    let frame = entry.meta.zoneFrame;
    if (!frame || frame.seq !== msg.seq || frame.epoch !== z.epoch) {
      if (now - (entry.meta.frameStartedAt || 0) < 70) return;
      entry.meta.frameStartedAt = now;
      frame = entry.meta.zoneFrame = { seq: msg.seq, epoch: z.epoch, total: msg.total, parts: new Map(), at: now };
    }
    if (frame.total !== msg.total || now - frame.at > 1000) return;
    frame.parts.set(msg.index, msg.chunk);
    if (frame.parts.size !== frame.total) return;
    let raw = "";
    for (let i = 0; i < frame.total; i++) raw += frame.parts.get(i);
    if (Buffer.byteLength(raw) > 96000) return;
    let data;
    try { data = JSON.parse(raw); } catch (_) { return; }
    if (!data || !Array.isArray(data.entities) || data.entities.length > 150 || !Array.isArray(data.projectiles) || data.projectiles.length > 100 || !Array.isArray(data.hazards) || data.hazards.length > 100) return;
    const ids = new Set();
    for (const e of data.entities) {
      if (!validRecord(e) || !["guy", "dog", "babka", "boss", "bratva"].includes(e.kind) || typeof e.netId !== "string" || !e.netId.startsWith(z.id + ":") || ids.has(e.netId) || !Number.isFinite(e.x) || !Number.isFinite(e.y) || !Number.isFinite(e.hp) || !Number.isInteger(e.netLife) || e.netLife < 0) return;
      ids.add(e.netId);
    }
    if (![...data.projectiles, ...data.hazards].every(validRecord)) return;
    if (!Number.isFinite(data.bossRespawnAt)) return;
    z.snapshot = data;
    z.seq = msg.seq;
    z.lastAt = now;
    emit(z, { type: "zone_snapshot", zoneId: z.id, hostId: z.hostId, epoch: z.epoch, seq: z.seq, serverTime: now, snapshot: data });
  }
  function routeHit(entry, msg) {
    const z = zones.get(entry.data.zoneId);
    if (!z?.snapshot || !z.hostId || entry.meta.spectateId) return;
    const enemy = z.snapshot.entities.find((e) => e.netId === msg.enemyId && e.netLife === msg.life && e.hp > 0);
    if (!enemy || enemy.kind === "bratva") return;
    const now = Date.now();
    const times = entry.meta.enemyHitTimes || (entry.meta.enemyHitTimes = new Map());
    for (const [key, at] of times) if (now - at > 1000) times.delete(key);
    if (now - (times.get(enemy.netId) || 0) < 60 || times.size >= 150) return;
    times.set(enemy.netId, now);
    const ceiling = enemy.kind === "boss" ? 18 : 14;
    if (!Number.isFinite(msg.dmg) || msg.dmg <= 0) return;
    const dmg = Math.min(ceiling, msg.dmg);
    if (dmg !== msg.dmg) logClamp(entry, "dmg", msg.dmg, ceiling, now);
    const hitId = `${bootId}:${++eventSequence}`;
    let owner = entry;
    if (entry.data.id === z.hostId && msg.ownerId && z.snapshot.entities.some((e) => e.kind === "bratva" && e.ownerId === msg.ownerId && e.life > 0)) {
      const summoner = players.get(msg.ownerId);
      if (summoner && summoner.data.zoneId === z.id) owner = summoner;
    }
    const hit = { at: now, enemyId: enemy.netId, life: enemy.netLife, accountId: owner.meta.accountId, zoneId: z.id, epoch: z.epoch, fromId: owner.data.id };
    hits.set(hitId, hit);
    send(players.get(z.hostId)?.ws, { type: "host_hit", zoneId: z.id, epoch: z.epoch, hitId, fromId: hit.fromId, enemyId: enemy.netId, life: enemy.netLife, dmg, knockX: Math.max(-1, Math.min(1, Number(msg.knockX) || 1)), knockY: Math.max(-1, Math.min(1, Number(msg.knockY) || 0)), fromBullet: msg.fromBullet === true });
  }
  function defeated(entry, msg) {
    const z = zones.get(entry.data.zoneId), hit = hits.get(msg.hitId);
    if (!z || z.hostId !== entry.data.id || msg.epoch !== z.epoch || !hit || hit.epoch !== z.epoch || hit.zoneId !== z.id) return;
    const enemy = z.snapshot?.entities.find((e) => e.netId === hit.enemyId && e.netLife === hit.life);
    if (!enemy) return;
    const amount = enemy.kind === "boss" ? 26 : enemy.kind === "dog" ? 2 : enemy.kind === "babka" ? 2 + Math.floor(Math.random() * 3) : 2 + Math.floor(Math.random() * 2);
    const loot = enemy.kind === "boss" ? { type: "lit_original", qty: 2 } : enemy.kind === "guy" && ["pm", "ak", "hammer"].includes(enemy.weapon) && Math.random() < Math.min(.25, Math.max(0, enemy.dropChance || .09)) ? { type: enemy.weapon, qty: 1 } : null;
    const rewardId = `${hit.enemyId}:${hit.life}`;
    const result = insertReward.run(rewardId, hit.accountId, z.id, enemy.x, enemy.y, amount, JSON.stringify(loot), Date.now());
    enemy.hp = 0;
    if (result.changes) {
      for (const e of players.values()) if (active(e) && e.meta.accountId === hit.accountId) rewards(e);
      emit(z, { type: "enemy_death", enemyId: hit.enemyId, life: hit.life, killerId: hit.fromId, zoneId: z.id });
    }
  }
  function handle(entry, msg) {
    if (entry.meta.coopVersion !== 2) return false;
    if (msg.type === "zone_frame") acceptFrame(entry, msg);
    else if (msg.type === "enemy_hit") routeHit(entry, msg);
    else if (msg.type === "enemy_defeated") defeated(entry, msg);
    else if (msg.type === "reward_collect") collect(entry, msg);
    else if (msg.type === "reward_loot_ack" && typeof msg.rewardId === "string") store.prepare("UPDATE coop_rewards SET loot_claimed = 2 WHERE id = ? AND account_id = ? AND loot_claimed = 1").run(msg.rewardId, entry.meta.accountId);
    else if (msg.type === "reward_sync") rewards(entry);
    else if (msg.type === "enemy_projectile") {
      const z = zones.get(entry.data.zoneId), b = msg.projectile;
      if (z?.hostId === entry.data.id && msg.epoch === z.epoch && validRecord(b) && typeof b.netId === "string" && b.netId.startsWith(z.id + ":") && [b.x, b.y, b.vx, b.vy, b.dmg].every(Number.isFinite) && b.dmg >= 0 && b.dmg <= 25) emit(z, { type: "enemy_projectile", zoneId: z.id, epoch: z.epoch, projectile: { ...b, fromPlayer: false, remoteFriendly: false } });
    } else if (msg.type === "projectile_contact") {
      const z = zones.get(entry.data.zoneId), b = z?.snapshot?.projectiles.find((b) => b.netId === msg.projectileId);
      if (b && !entry.meta.spectateId && Math.hypot(entry.data.x - b.x, entry.data.y - 60 - b.y) < 220) send(players.get(z.hostId)?.ws, { type: "projectile_remove", projectileId: b.netId, epoch: z.epoch });
    }
    else if (msg.type === "boss_advance") {
      const z = zones.get(entry.data.zoneId);
      if (z?.hostId && !entry.meta.spectateId) send(players.get(z.hostId)?.ws, { type: "boss_advance" });
    }
    else if (msg.type === "enemy_attack") {
      const z = zones.get(entry.data.zoneId);
      if (z?.hostId === entry.data.id && msg.epoch === z.epoch && Number.isFinite(msg.x) && Number.isFinite(msg.y) && Number.isFinite(msg.dmg)) emit(z, { type: "enemy_attack", zoneId: z.id, x: msg.x, y: msg.y, radius: Math.min(150, Math.max(1, Number(msg.radius) || 56)), dmg: Math.min(25, Math.max(0, msg.dmg)), label: String(msg.label || "УДАР").slice(0, 60) });
    } else if (msg.type === "host_summon") {
      const z = zones.get(entry.data.zoneId);
      if (z?.hostId && !entry.meta.spectateId && Date.now() - (entry.meta.lastSummonAt || 0) >= 20000) {
        entry.meta.lastSummonAt = Date.now();
        send(players.get(z.hostId)?.ws, { type: "host_summon", ownerId: entry.data.id, x: entry.data.x, y: entry.data.y, zoneId: z.id, epoch: z.epoch });
      }
    } else return false;
    return true;
  }
  return { reconcile, handle, rewards, spectate, stopSpectate, viewZone, zones };
};
