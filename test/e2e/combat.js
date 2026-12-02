'use strict';
const Database = require('better-sqlite3');
const path = require('path');

// Exercise combat through the game's input methods. Fixtures only arrange living
// entities and players; damage, death, reward and respawn are produced by play.
module.exports = async function runCombat(id, e, h) {
  const { bot, snap, converge, poll, wait, check } = h;
  const a = await bot(e, 1);
  if (id !== 5) await a.evaluate(() => window.__test.fixture({self:{hp:10000,maxHp:10000}}));
  const b = await bot(e, 2);
  if (id !== 5) await b.evaluate(() => window.__test.fixture({self:{hp:10000,maxHp:10000}}));
  let [sa, sb] = await converge(a, b);
  let host = sa.self.id === sa.hostId ? a : b;
  let guest = host === a ? b : a;
  const pair = () => Promise.all([snap(host), snap(guest)]);
  const entity = (s, key) => s.enemies.find(x => x.id === key);
  async function gotoZone(zone) {
    const states = await pair();
    if (states.every(s => s.zone === zone)) return;
    await Promise.all([host,guest].map(p => p.evaluate(zone => window.__test.zone(zone, 200, 520), zone)));
    await poll(pair, ss => ss.every(s => s.zone === zone && !s.transition), 15000, `enter ${zone}`);
    await converge(host,guest);
    const now = await snap(a); host = now.self.id === now.hostId ? a : b; guest = host === a ? b : a;
  }
  async function living(type) {
    return poll(() => snap(host), s => s.enemies.some(x => x.type === type && x.alive && x.id), 30000, `living ${type}`);
  }
  async function kill(type, weapon, useGuest) {
    await gotoZone(type === 'guy' ? 'shops_plaza' : 'yard1');
    const before = await living(type);
    const target = before.enemies.filter(x => x.type === type && x.alive && x.id).sort((a, b) => a.x - b.x)[0];
    const attacker = useGuest ? guest : host;
    const attackerNick = attacker === a ? 'qabot1' : 'qabot2';
    // Babkas are anchored to their benches; arrange the attacker near the target.
    if (type === 'guy') {
      const others = before.enemies.filter(x => x.type === 'guy' && x.alive && x.id && x.id !== target.id);
      for (const other of others) {
        await host.evaluate(id => window.__test.fixture({ enemy: { id, x: 1800, aggro: false } }), other.id);
      }
    }
    await host.evaluate(target => window.__test.fixture({ enemy: { id: target.id, hp: 1, koTimer: 0, respawnTimer: 0, spawnTimer: 0, biteCooldown: 100 } }), target);
    await attacker.evaluate(({ target, weapon }) => {
      const t = window.__test;
      t.fixture({ self: { x: target.x - 75, y: target.y, hp: 10000, attackCooldown: 0 } });
      t.weapon(weapon);
      t.aim(target.x, target.y - (target.type === 'dog' ? 28 : target.type === 'babka' ? 33 : 45));
    }, { target, weapon });
    await poll(pair, ss => ss.every(s => entity(s, target.id)?.hp === 1), 5000, `${type}/${weapon} fixture converges`);
    const beforeIds = new Set(before.enemies.filter(x => x.type === type).map(x => x.id));
    for (let i = 0; i < 5; i++) {
      await attacker.evaluate((tid) => {
        const t = window.__test;
        const cur = t.snapshot().enemies.find(x => x.id === tid);
        if (cur) t.aim(cur.x, cur.y - (cur.type === 'dog' ? 28 : cur.type === 'babka' ? 33 : 45));
        t.shoot();
      }, target.id);
      await wait(700);
      const now = await snap(host);
      if (entity(now, target.id)?.hp === 0) break;
    }
    const dead = await poll(pair, ss => ss.every(s => entity(s, target.id)?.hp === 0), 5000, `${type}/${weapon} death on both clients`);
    const deathAt = Date.now();
    const rewardId = `${target.id}:${target.life}`;
    const countReward = () => {
      const db = new Database(path.join(e.dir, 'qa.db'), { readonly: true, fileMustExist: true });
      try { return db.prepare('SELECT count(*) AS n FROM coop_rewards r JOIN accounts a ON a.id = r.account_id WHERE r.id = ? AND a.nick_lower = ?').get(rewardId, attackerNick).n; } finally { db.close(); }
    };
    await poll(countReward, count => count === 1, 5000, `${type}/${weapon} persistent reward`);
    await wait(300);
    const rewardView = await snap(attacker);
    const rewards = rewardView.rewards.filter(r => r.id === rewardId);
    check(rewards.length <= 1, `${type}/${weapon}: duplicated pending reward record`);
    check(countReward() === 1, `${type}/${weapon}: duplicated persistent reward`);
    const drops = rewardView.items.filter(item => item.rewardId === rewardId);
    const keys = drops.map(item => item.type === 'bill' ? `bill:${item.rewardIndex}` : `loot:${item.type}`);
    check(new Set(keys).size === keys.length, `${type}/${weapon}: duplicated drop`);
    const seenAt = [null, null];
    let respawnId, lastRespawn;
    let resurrected;
    try { resurrected = await poll(async () => (lastRespawn = await pair()), ss => {
      const candidate = ss.flatMap(s => s.enemies).find(x => x.type === type && x.alive && (type === 'dog' ? !beforeIds.has(x.id) : x.id === target.id && x.life > target.life));
      if (!candidate) return false;
      respawnId ||= candidate.id;
      const matches = ss.map(s => entity(s, respawnId));
      for (let i = 0; i < 2; i++) if (matches[i]?.alive && seenAt[i] === null) seenAt[i] = ss[i].observedAt;
      return matches.every(x => x?.alive) && matches[0].life === matches[1].life && Math.hypot(matches[0].x - matches[1].x, matches[0].y - matches[1].y) <= 40;
    }, type === 'dog' ? 38000 : 30000, `${type}/${weapon} real respawn on both clients`);
    } finally { e.logs.push(`[respawn] ${JSON.stringify({ type, weapon, deathAt, respawnId, seenAt, observedAt: Date.now(), snapshots: lastRespawn })}\n`); }
    const rtt = Math.max(resurrected[0]?.ping || 0, resurrected[1]?.ping || 0, 150);
    const spreadLimit = process.env.QA_NETEM_INNER === '1' ? 500 + rtt + 100 : 500;
    check(Math.abs(seenAt[0] - seenAt[1]) <= spreadLimit, `${type} respawn spread ${Math.abs(seenAt[0] - seenAt[1])}ms (observed ${seenAt[0]}, ${seenAt[1]}; limit ${spreadLimit}ms)`);
    const elapsed = Date.now() - deathAt;
    check(elapsed >= (type === 'dog' ? 23000 : type === 'babka' ? 15000 : 14000), `${type} respawned too early: ${elapsed}ms`);
    return { target, dead, resurrected };
  }
  if (id === 4) {
    for (const type of ['guy', 'dog', 'babka']) for (const [index, weapon] of [null, 'hammer', 'pm', 'ak'].entries()) await kill(type, weapon, index % 2 === 1);
    // Unisolated multi-enemy auto-aim check in shops_plaza (no enemy isolation).
    await gotoZone('shops_plaza');
    const initial = await living('guy');
    const firstGuy = initial.enemies.find(x => x.type === 'guy' && x.alive && x.id);
    await guest.evaluate(({ gx, gy }) => {
      const t = window.__test;
      t.fixture({ self: { x: gx - 90, y: gy, hp: 10000, attackCooldown: 0 } });
      t.weapon('pm');
    }, { gx: firstGuy.x, gy: firstGuy.y });
    let killedId = null;
    for (let i = 0; i < 25; i++) {
      await guest.evaluate(() => window.__test.shoot());
      await wait(550);
      const cur = await snap(host);
      const deadGuy = cur.enemies.find(x => x.type === 'guy' && x.hp === 0 && initial.enemies.some(b => b.id === x.id && b.alive));
      if (deadGuy) { killedId = deadGuy.id; break; }
    }
    check(killedId, 'unisolated auto-aim fight: no guy died within 25 shots');
    await poll(pair, ss => ss.every(s => entity(s, killedId)?.hp === 0), 500, 'unisolated auto-aim kill synced to both clients');
    return;
  }
  if (id === 8) {
    await gotoZone('shops_plaza');
    const before = await living('guy'), target = before.enemies.find(x => x.type === 'guy' && x.alive);
    await host.evaluate(target => {
      const t = window.__test;
      t.fixture({ self: { x: target.x - 75, y: target.y, hp: 10000, attackCooldown: 0 }, enemy: { id: target.id, hp: 1, koTimer: 0, respawnTimer: 0 } });
      t.weapon(null); t.aim(target.x, target.y - 45);
    }, target);
    await poll(pair, ss => ss.every(s => entity(s, target.id)?.hp === 1), 5000, 'prepared guy');
    await host.evaluate(() => window.__test.shoot());
    await poll(pair, ss => ss.every(s => entity(s, target.id)?.hp === 0), 5000, 'guy died');
    const c = await bot(e, 3); await c.evaluate(() => window.__test.zone('shops_plaza',200,520));
    await poll(() => snap(c), s => s.zone === 'shops_plaza' && !s.transition,15000,'late join zone'); await converge(host, c); await converge(guest, c);
    const states = await poll(() => Promise.all([snap(host), snap(guest), snap(c)]), ss => ss.every(s => entity(s, target.id)?.hp === 0) && ss[0].enemies.some(x => x.alive && ss.every(s => entity(s, x.id)?.alive)), 8000, 'late join sees living and dead entities');
    check(states.every(s => s.hostId === states[0].hostId), 'late join host mismatch');
    return;
  }
  if (id === 5) {
    const hs = await living('dog'), dog = hs.enemies.find(x => x.type === 'dog' && x.alive);
    await guest.evaluate(() => window.__test.move(1,0)); await wait(1500); await guest.evaluate(() => window.__test.move(0,0)); await converge(host,guest);
    const gs = await snap(guest);
    await host.evaluate(({ dog, guestId }) => window.__test.fixture({self: {hp:100}, enemy:{id:dog.id,x:dog.x,y:dog.y,spawnTimer:0,aggro:true,biteCooldown:0}}), { dog, guestId: gs.self.id });
    // The host's AI publishes the selected targetId in snapshots; only assert
    // when the distances differ enough to avoid a tie or interpolation noise.
    await poll(pair, ss => {
      const d = entity(ss[0], dog.id), p = ss[0].self, q = ss[0].players.find(x => x.id === ss[1].self.id);
      if (!d || !q || !d.targetId) return false;
      const da = Math.hypot(d.x-p.x,d.y-p.y), db = Math.hypot(d.x-q.x,d.y-q.y);
      return Math.abs(da-db)>50 && d.targetId === (da<db?p.id:q.id) && entity(ss[1], dog.id)?.targetId===d.targetId;
    }, 10000, 'dog chooses closer player on both clients');
    const before = await snap(host);
    await host.evaluate(({dog}) => window.__test.fixture({self:{x:dog.x,y:dog.y,hp:100,maxHp:100},enemy:{id:dog.id,spawnTimer:0,aggro:true,biteCooldown:0}}), {dog});
    const hurt = await poll(() => snap(host), s => s.self.hp < 100 && !s.self.dead, 10000, 'dog damages host');
    await poll(() => snap(guest), s => { const p=s.players.find(x=>x.id===hurt.self.id); return p && p.hp===hurt.self.hp; }, 5000, 'friend HP after damage');
    check(before.self.id === hurt.self.id, 'player identity changed'); return;
  }
  if (id === 11) {
    await gotoZone('yard1');
    const before = await living('dog'), target = before.enemies.find(x => x.type === 'dog' && x.alive);
    await host.evaluate(target => {
      const t=window.__test; t.fixture({self:{x:300,y:600,hp:10000,attackCooldown:0},enemy:{id:target.id,x:430,y:600,hp:100,spawnTimer:0,aggro:false,biteCooldown:100,koTimer:0,respawnTimer:0}}); t.aim(430,572);
    }, target);
    await poll(pair, ss=>ss.every(s=>entity(s,target.id)?.hp===100),5000,'rapid-fire target');
    const observed=[];
    for (const weapon of ['pm','ak','pm','ak']) {
      await host.evaluate(({weapon,id})=>{const t=window.__test,s=t.snapshot(),v=s.enemies.find(x=>x.id===id);t.weapon(weapon);t.aim(v.x,v.y-28);t.shoot();},{weapon,id:target.id});
      const previous=observed.length ? observed.at(-1) : 100;
      const states=await poll(pair,ss=>ss.every(s=>entity(s,target.id)?.hp < previous) && entity(ss[0],target.id).hp===entity(ss[1],target.id).hp,5000,`${weapon} hit after switch`);
      observed.push(entity(states[0],target.id).hp); await wait(600);
    }
    check(observed.length===4,'not all switched-weapon hits observed'); return;
  }
  if (id === 12) {
    await gotoZone('lit_arena');
    const boss = await poll(pair,ss=>ss.every(s=>s.enemies.some(x=>x.type==='boss' && x.alive)) && ss[0].enemies.find(x=>x.type==='boss').id===ss[1].enemies.find(x=>x.type==='boss').id,12000,'shared boss');
    const hBoss=boss[0].enemies.find(x=>x.type==='boss'), gBoss=boss[1].enemies.find(x=>x.type==='boss');
    check(hBoss.hp===gBoss.hp && hBoss.stage===gBoss.stage && Math.hypot(hBoss.x-gBoss.x,hBoss.y-gBoss.y)<=40,'boss HP, stage, or position mismatch');
    await host.evaluate(b => {const t=window.__test;t.fixture({self:{x:b.x-75,y:b.y,hp:10000,attackCooldown:0},boss:{stage:'fight',hp:100,koTimer:0,attackCooldown:100}});t.weapon(null);t.aim(b.x,b.y-60);},hBoss);
    await poll(pair,ss=>ss.every(s=>s.enemies.find(x=>x.type==='boss')?.hp===100 && s.enemies.find(x=>x.type==='boss')?.stage==='fight'),5000,'boss fixture');
    await host.evaluate(()=>window.__test.shoot());
    await poll(pair,ss=>ss.every(s=>s.enemies.find(x=>x.type==='boss')?.hp<100) && ss[0].enemies.find(x=>x.type==='boss').hp===ss[1].enemies.find(x=>x.type==='boss').hp && ss[0].enemies.find(x=>x.type==='boss').stage===ss[1].enemies.find(x=>x.type==='boss').stage,5000,'boss hit visible to both');
    await guest.evaluate(()=>{window.__test.fixture({bratvaUnlocked:true});window.__test.summon();});
    await poll(pair,ss=>{const x=ss[0].enemies.filter(v=>v.type==='bratva'),y=ss[1].enemies.filter(v=>v.type==='bratva');return x.length===3 && y.length===3 && x.every(v=>y.some(w=>w.id===v.id && Math.hypot(v.x-w.x,v.y-w.y)<=40));},8000,'three shared bratva');
    await h.wait(1500);
    const livingSummons=await pair();
    check(livingSummons.every(s=>s.enemies.filter(v=>v.type==='bratva').length===3),'summons disappeared early');
    return;
  }
  throw Error(`Unsupported combat scenario ${id}`);
};
