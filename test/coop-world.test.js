"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const Database = require("better-sqlite3");
const createWorld = require("../coop-world");

function fixture(t) {
  const db = new Database(":memory:");
  t.after(() => db.close());
  db.exec(`CREATE TABLE coop_rewards (id TEXT PRIMARY KEY, account_id INTEGER NOT NULL, zone_id TEXT NOT NULL, x REAL NOT NULL, y REAL NOT NULL, amount INTEGER NOT NULL, collected INTEGER NOT NULL DEFAULT 0, loot_json TEXT NOT NULL DEFAULT 'null', loot_claimed INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
    CREATE TABLE coop_credits (account_id INTEGER PRIMARY KEY, total INTEGER NOT NULL DEFAULT 0);`);
  const players = new Map(), messages = [];
  const world = createWorld({ players, db: { db }, send: (ws, msg) => messages.push({ id: ws.id, ...structuredClone(msg) }), hasRole: () => false, logClamp: () => {} });
  function add(id) {
    const entry = { ws: { id, readyState: 1 }, data: { id, zoneId: "yard", x: 100, y: 100 }, meta: { authenticated: true, coopVersion: 2, accountId: Number(id) } };
    players.set(id, entry);
    return entry;
  }
  function frame(entry, seq, life = 0, hp = 100) {
    entry.meta.frameStartedAt = 0;
    const chunk = JSON.stringify({ entities: [{ kind: "guy", netId: "yard:guy:1", netLife: life, x: 120, y: 100, hp }], projectiles: [], hazards: [], bossRespawnAt: 0 });
    world.handle(entry, { type: "zone_frame", epoch: world.zones.get("yard").epoch, seq, total: 1, index: 0, chunk });
  }
  return { db, players, messages, world, add, frame };
}

test("one zone_host notice per player and epoch, including host handover", (t) => {
  const f = fixture(t), a = f.add("1"), b = f.add("2");
  f.world.reconcile();
  const notices = () => f.messages.filter(m => m.type === "zone_host");
  for (const id of ["1", "2"]) assert.equal(notices().filter(m => m.id === id && m.epoch === 1).length, 1, `initial notice for ${id}`);
  f.frame(a, 1);
  a.ws.readyState = 3;
  f.world.reconcile();
  const handover = notices().filter(m => m.id === "2" && m.epoch === 2);
  assert.equal(handover.length, 1);
  assert.equal(handover[0].hostId, "2");
  assert.equal(handover[0].snapshot.entities[0].netId, "yard:guy:1");
  f.frame(b, 1);
  assert.equal(f.world.zones.get("yard").hostId, "2");
  assert.equal(f.world.zones.get("yard").seq, 1);
});

test("reward is issued once per enemy life and collection is idempotent", (t) => {
  const f = fixture(t), a = f.add("1"), b = f.add("2");
  f.world.reconcile();
  function kill(life, seq) {
    f.frame(a, seq, life);
    b.meta.enemyHitTimes = new Map();
    f.world.handle(b, { type: "enemy_hit", enemyId: "yard:guy:1", life, dmg: 5 });
    const hit = f.messages.filter(m => m.id === "1" && m.type === "host_hit").at(-1);
    assert.ok(hit);
    f.world.handle(a, { type: "enemy_defeated", epoch: f.world.zones.get("yard").epoch, hitId: hit.hitId });
    f.world.handle(a, { type: "enemy_defeated", epoch: f.world.zones.get("yard").epoch, hitId: hit.hitId });
  }
  kill(0, 1); kill(1, 2);
  const rows = f.db.prepare("SELECT * FROM coop_rewards ORDER BY id").all();
  assert.deepEqual(rows.map(r => [r.id, r.account_id]), [["yard:guy:1:0", 2], ["yard:guy:1:1", 2]]);
  f.world.handle(b, { type: "reward_collect", rewardId: rows[0].id, index: 0 });
  f.world.handle(b, { type: "reward_collect", rewardId: rows[0].id, index: 0 });
  assert.equal(f.db.prepare("SELECT total FROM coop_credits WHERE account_id=2").get().total, 1);
});

test("nonhost frame and defeat are rejected; routed hit is damage capped", (t) => {
  const f = fixture(t), a = f.add("1"), b = f.add("2");
  f.world.reconcile();
  f.frame(a, 1);
  f.frame(b, 2, 0, 1);
  assert.equal(f.world.zones.get("yard").snapshot.entities[0].hp, 100);
  f.world.handle(b, { type: "enemy_hit", enemyId: "yard:guy:1", life: 0, dmg: 9999 });
  const hit = f.messages.filter(m => m.id === "1" && m.type === "host_hit").at(-1);
  assert.equal(hit.dmg, 14);
  f.world.handle(b, { type: "enemy_defeated", epoch: 1, hitId: hit.hitId });
  assert.equal(f.db.prepare("SELECT count(*) AS n FROM coop_rewards").get().n, 0);
  assert.equal(f.world.zones.get("yard").snapshot.entities[0].hp, 100);
});
