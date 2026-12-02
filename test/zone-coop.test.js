"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

test("duplicate host notice for same epoch preserves simulation state and frame sequence", () => {
  const sent = [];
  const context = { window: {}, performance: { now: () => 1 }, setInterval: () => 0, Uint8Array, Math, JSON, location: { origin: "http://localhost" }, localStorage: { getItem: () => null, setItem: () => {} } };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../web/zone-coop.js"), "utf8"), context);
  const state = { zoneId: "yard", started: true, dead: false, inv: {}, player: {}, bullets: [], bossGrenades: [], mangoPuddles: [], bossLaser: null, bratvaSummons: [], bills: [], weaponDrops: [], dog: null, litBoss: null };
  const zones = { yard: { guys: [], benches: [] } };
  const net = context.window.createZoneCoop({ state, zones, coop: { authenticated: true, protocol: 2, id: "1", spectating: false, remotes: new Map() }, send: msg => sent.push(msg), getBabkaPos: () => ({}), spawnDog: () => {}, hit: () => {}, hud: () => {}, rewardBills: () => {}, rewardLoot: () => {}, saveMoney: () => {}, showBoss: () => {}, closeBoss: () => {}, bossDefeated: () => {} });
  const snapshot = { entities: [{ kind: "guy", netId: "yard:guy:1", netLife: 0, x: 100, y: 100, hp: 100 }], projectiles: [], hazards: [], bossRespawnAt: 0 };
  const notice = { type: "zone_host", zoneId: "yard", hostId: "1", epoch: 1, snapshot };
  net.message(notice);
  zones.yard.guys[0].hp = 45;
  net.transmit();
  const seq = net.net.seq;
  const sentFrames = sent.filter(m => m.type === "zone_frame").length;
  net.message(notice);
  assert.equal(zones.yard.guys[0].hp, 45, "repeated notice must not restore the old snapshot");
  assert.equal(net.net.seq, seq, "repeated notice must not reset or advance sequence");
  assert.equal(sent.filter(m => m.type === "zone_frame").length, sentFrames, "repeated notice must not trigger another frame");
});
