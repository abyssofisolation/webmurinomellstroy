"use strict";

window.createZoneCoop = function ({ state, zones, coop, send, getBabkaPos, spawnDog, hit, hud, rewardBills, rewardLoot, saveMoney, showBoss, closeBoss, bossDefeated }) {
  const net = { zoneId: null, hostId: null, epoch: 0, seq: 0, applying: false, lastHit: null, latest: null, rewards: [], accountId: null, laserCd: 0 };
  const contacts = new Map();
  function makeId() {
    const bytes = new Uint8Array(16);
    if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  const online = () => coop.authenticated && coop.protocol === 2;
  const isHost = () => !online() || (!coop.spectating && net.zoneId === state.zoneId && net.hostId === coop.id);
  const primitive = (obj) => Object.fromEntries(Object.entries(obj).filter(([k, v]) => !k.startsWith("_") && k !== "__proto__" && (v == null || typeof v === "boolean" || typeof v === "string" && v.length <= 160 || typeof v === "number" && Number.isFinite(v))));
  function members() {
    const self = { ...state.player, id: coop.id, helmet: state.inv.helmet };
    return [...(state.dead || coop.spectating ? [] : [self]), ...[...coop.remotes.values()].filter((p) => p.zoneId === state.zoneId && p.hp > 0)];
  }
  function nearest(entity) {
    const list = members();
    list.sort((a, b) => Math.hypot(a.x - entity.x, a.y - entity.y) - Math.hypot(b.x - entity.x, b.y - entity.y));
    const target = list[0] || { ...state.player, hp: 0, id: null };
    entity.targetId = target.id;
    return target;
  }
  function identity(entity, kind) {
    if (!entity.netId) entity.netId = `${state.zoneId}:${kind}:${makeId()}`;
    if (!Number.isInteger(entity.netLife)) entity.netLife = 0;
    if (entity.hp > 0 && entity._lastNetHp <= 0) entity.netLife++;
    entity._lastNetHp = entity.hp;
    return entity;
  }
  function entities() {
    const zone = zones[state.zoneId];
    const list = (zone.guys || []).filter((e) => !e.personal).map((e) => ({ ...primitive(identity(e, "guy")), kind: "guy" }));
    for (const bench of zone.benches || []) for (let seat = 0; seat < bench.occupants.length; seat++) {
      const e = identity(bench.occupants[seat], "babka"), pos = getBabkaPos(e, bench);
      list.push({ ...primitive(e), kind: "babka", x: pos.x, y: pos.y, netAnchor: `${bench.id}/${seat}` });
    }
    if (state.dog) list.push({ ...primitive(identity(state.dog, "dog")), kind: "dog" });
    if (state.litBoss) list.push({ ...primitive(identity(state.litBoss, "boss")), kind: "boss" });
    for (const e of state.bratvaSummons) list.push({ ...primitive(identity(e, "bratva")), kind: "bratva", hp: 1 });
    return list;
  }
  function snapshot() {
    const projectiles = state.bullets.filter((b) => !b.fromPlayer && !b.remoteFriendly && !b.personal).map((b) => {
      if (!b.netId) b.netId = `${state.zoneId}:projectile:${makeId()}`;
      return primitive(b);
    });
    const hazards = [];
    for (const [kind, items] of [["grenade", state.bossGrenades], ["puddle", state.mangoPuddles], ["laser", state.bossLaser ? [state.bossLaser] : []]]) {
      for (const e of items) { if (!e.netId) e.netId = `${state.zoneId}:${kind}:${makeId()}`; hazards.push({ ...primitive(e), netKind: kind }); }
    }
    return { entities: entities(), projectiles, hazards, bossRespawnAt: state.litBossRespawnAt || 0 };
  }
  function transmit() {
    if (!online() || !isHost() || !state.started || coop.spectating) return;
    const raw = JSON.stringify(snapshot());
    const chunks = raw.match(/[\s\S]{1,1800}/g) || [];
    if (chunks.length > 80) return;
    const seq = ++net.seq;
    chunks.forEach((chunk, index) => send({ type: "zone_frame", epoch: net.epoch, seq, index, total: chunks.length, chunk }));
  }
  function merge(old, data, time, takeover) {
    const previous = old?.netId === data.netId ? old : null;
    const samples = previous?._samples || [];
    if (Number.isFinite(data.x) && Number.isFinite(data.y)) {
      samples.push({ x: data.x, y: data.y, time });
      while (samples.length > 5) samples.shift();
    }
    return { ...data, _lastNetHp: data.hp, _samples: takeover ? [] : samples };
  }
  function apply(data, takeover = false) {
    if (!data || !zones[state.zoneId]) return;
    const zone = zones[state.zoneId], time = performance.now();
    const oldGuys = new Map(zone.guys.map((g) => [g.netId, g]));
    zone.guys = [...zone.guys.filter((g) => g.personal && !coop.spectating), ...data.entities.filter((e) => e.kind === "guy").map((e) => merge(oldGuys.get(e.netId), e, time, takeover))];
    for (const bench of zone.benches || []) for (let seat = 0; seat < bench.occupants.length; seat++) {
      const e = data.entities.find((e) => e.kind === "babka" && e.netAnchor === `${bench.id}/${seat}`);
      if (e) Object.assign(bench.occupants[seat], merge(bench.occupants[seat], e, time, takeover));
    }
    const dog = data.entities.find((e) => e.kind === "dog");
    state.dog = dog ? merge(state.dog, dog, time, takeover) : null;
    const boss = data.entities.find((e) => e.kind === "boss");
    const oldStage = state.litBoss?.stage;
    state.litBoss = boss ? merge(state.litBoss, boss, time, takeover) : null;
    if (!takeover && boss?.stage === "dialog") showBoss(boss.dialogStep);
    else if (oldStage === "dialog" && boss?.stage !== "dialog") closeBoss();
    const oldBratva = new Map(state.bratvaSummons.map((b) => [b.netId, b]));
    state.bratvaSummons = data.entities.filter((e) => e.kind === "bratva").map((e) => merge(oldBratva.get(e.netId), e, time, takeover));
    const ownBullets = state.bullets.filter((b) => b.fromPlayer || b.remoteFriendly || b.personal);
    state.bullets = [...ownBullets, ...data.projectiles.map((b) => ({ ...b }))];
    state.bossGrenades = data.hazards.filter((h) => h.netKind === "grenade").map((h) => ({ ...h }));
    state.mangoPuddles = data.hazards.filter((h) => h.netKind === "puddle").map((h) => ({ ...h }));
    state.bossLaser = data.hazards.find((h) => h.netKind === "laser") || null;
    state.litBossRespawnAt = data.bossRespawnAt;
    hud();
  }
  function find(id) {
    const zone = zones[state.zoneId];
    if (!zone) return null;
    for (const g of zone.guys) if (g.netId === id) return { entity: g, kind: "guy" };
    if (state.dog?.netId === id) return { entity: state.dog, kind: "dog" };
    if (state.litBoss?.netId === id) return { entity: state.litBoss, kind: "boss" };
    for (const bench of zone.benches) for (const b of bench.occupants) if (b.netId === id) return { entity: b, kind: "babka", bench };
    return null;
  }
  function requestHit(entity, dmg, knockX, knockY = 0, fromBullet = false, ownerId = null) {
    if (!online() || net.applying || entity.personal) return false;
    if (entity.netId && entity.hp > 0) send({ type: "enemy_hit", enemyId: entity.netId, life: entity.netLife, dmg, knockX, knockY, fromBullet, ownerId });
    return true;
  }
  function spawnRewards() {
    if (!online() || coop.spectating) return;
    for (const r of net.rewards) {
      if (r.zoneId !== state.zoneId) continue;
      for (let index = 0; index < r.amount; index++) {
        if (r.collected & (1 << index) || state.bills.some((b) => b.rewardId === r.id && b.rewardIndex === index)) continue;
        rewardBills(r.x, r.y, r.id, index);
      }
      if (r.loot && !state.weaponDrops.some((w) => w.rewardId === r.id)) state.weaponDrops.push({ type: r.loot.type, x: r.x, y: r.y + 14, age: 0, rewardId: r.id });
    }
  }
  function message(msg) {
    if (msg.type === "enemy_projectile") {
      if (!isHost() && msg.zoneId === state.zoneId && msg.epoch === net.epoch && !state.bullets.some((b) => b.netId === msg.projectile.netId)) state.bullets.push({ ...msg.projectile });
      return true;
    }
    if (msg.type === "projectile_remove") {
      if (isHost() && msg.epoch === net.epoch) state.bullets = state.bullets.filter((b) => b.netId !== msg.projectileId);
      return true;
    }
    if (msg.type === "zone_host") {
      if (msg.zoneId !== state.zoneId) return true;
      if (net.zoneId === msg.zoneId && msg.epoch < net.epoch) return true;
      const changed = net.zoneId !== msg.zoneId || net.epoch !== msg.epoch;
      if (!changed) return true; // Duplicate notices must not rewind a running host.
      net.zoneId = msg.zoneId; net.hostId = msg.hostId; net.epoch = msg.epoch; net.seq = 0;
      if (msg.snapshot) { net.latest = msg.snapshot; apply(msg.snapshot, isHost()); }
      else if (changed && isHost()) { state.bratvaSummons = []; spawnDog(state.zoneId); }
      transmit();
      send({ type: "reward_sync" });
      return true;
    }
    if (msg.type === "zone_snapshot") {
      if (msg.zoneId === state.zoneId && msg.epoch === net.epoch) { net.latest = msg.snapshot; if (!isHost()) apply(msg.snapshot); }
      return true;
    }
    if (msg.type === "host_hit") {
      if (!isHost() || msg.zoneId !== state.zoneId || msg.epoch !== net.epoch) return true;
      const target = find(msg.enemyId);
      if (!target || target.entity.netLife !== msg.life || target.entity.hp <= 0) return true;
      net.applying = true; net.lastHit = msg;
      try { hit(target, msg); } finally { net.applying = false; net.lastHit = null; }
      if (target.entity.hp <= 0) send({ type: "enemy_defeated", epoch: net.epoch, hitId: msg.hitId });
      transmit();
      return true;
    }
    if (msg.type === "enemy_death") {
      if (msg.zoneId === state.zoneId) {
        const t = find(msg.enemyId);
        if (t && t.entity.netLife === msg.life) { t.entity.hp = 0; if (t.kind === "boss" && !coop.spectating) bossDefeated(); }
      }
      return true;
    }
    if (msg.type === "reward_pending") { net.rewards = msg.rewards || []; spawnRewards(); return true; }
    if (msg.type === "reward_balance") {
      net.accountId = msg.accountId;
      saveMoney(msg.accountId, msg.total);
      return true;
    }
    if (msg.type === "reward_loot") {
      const key = `murino_loot_receipts:${location.origin}:${net.accountId}`;
      let receipts = [];
      try { receipts = JSON.parse(localStorage.getItem(key) || "[]"); } catch (_) {}
      if (receipts.includes(msg.rewardId) || rewardLoot(msg.loot)) {
        if (!receipts.includes(msg.rewardId)) receipts.push(msg.rewardId);
        localStorage.setItem(key, JSON.stringify(receipts));
        send({ type: "reward_loot_ack", rewardId: msg.rewardId });
      }
      return true;
    }
    return false;
  }
  function animate(dt) {
    if (!online() || isHost()) return;
    const renderAt = performance.now() - 100;
    for (const e of [...zones[state.zoneId].guys, ...(state.dog ? [state.dog] : []), ...(state.litBoss ? [state.litBoss] : []), ...state.bratvaSummons]) {
      const samples = e._samples || [];
      while (samples.length > 2 && samples[1].time < renderAt) samples.shift();
      if (samples.length < 2) continue;
      const [a, b] = samples, t = Math.max(0, Math.min(1, (renderAt - a.time) / Math.max(1, b.time - a.time)));
      e.x = a.x + (b.x - a.x) * t; e.y = a.y + (b.y - a.y) * t;
    }
  }
  function contactOnce(entity) {
    if (!online() || !entity.netId) return true;
    const now = performance.now();
    for (const [id, at] of contacts) if (now - at > 10000) contacts.delete(id);
    if (contacts.has(entity.netId)) return false;
    contacts.set(entity.netId, now);
    if (!isHost()) send({ type: "projectile_contact", projectileId: entity.netId });
    return true;
  }
  setInterval(() => { transmit(); spawnRewards(); }, 100);
  function collectBill(bill) {
    const r = net.rewards.find((r) => r.id === bill.rewardId);
    if (r) r.collected |= 1 << bill.rewardIndex;
    send({ type: "reward_collect", rewardId: bill.rewardId, index: bill.rewardIndex });
  }
  function collectLoot(item) {
    const r = net.rewards.find((r) => r.id === item.rewardId);
    if (r) r.loot = null;
    send({ type: "reward_collect", rewardId: item.rewardId, loot: true });
  }
  return { net, online, isHost, nearest, identity, requestHit, message, animate, transmit, snapshot, apply, collectBill, collectLoot, contactOnce, makeId };
};
