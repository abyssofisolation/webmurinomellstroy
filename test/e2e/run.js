'use strict';
// Real-browser acceptance runner. A scenario that lacks a reliable fixture is
// deliberately marked BLOCKED, never PASS. Each scenario owns its server/DB.
const { chromium } = require('playwright');
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const net = require('net');
const http = require('http');
const root = path.resolve(__dirname, '../..');
const out = process.env.QA_OUTPUT_DIR || path.join(__dirname, 'last-run');
const names = ['Два игрока и хост','Движение','Смена зоны','Бой и дроп','Агро и урон','Смерть игрока','Смена хоста','Поздний вход','Реконнект','Одновременная смена зоны','Быстрая стрельба','Босс и братва','Лаг и потери','Десятиминутный soak','Панель администратора','Chaos'];
const args = process.argv.slice(2);
const only = args.includes('--only') ? Number(args[args.indexOf('--only') + 1]) : null;
if (only !== null && (!Number.isInteger(only) || only < 1 || only > 16)) throw Error('--only must be between 1 and 16');
if (require.main === module) {
const repeatIndex=args.indexOf('--repeat');
if(repeatIndex>=0) {
 const count=Number(args[repeatIndex+1]); if(!Number.isInteger(count)||count<1||count>100) throw Error('--repeat must be 1..100');
 const childArgs=[...args]; childArgs.splice(repeatIndex,2); let failed=false;
 for(let i=0;i<count;i++) {const r=spawnSync(process.execPath,[__filename,...childArgs],{cwd:root,env:process.env,stdio:'inherit'}); if(r.status!==0) failed=true;}
 process.exit(failed?1:0);
}
if(fs.existsSync(out)) {
 const marker=path.join(out,'.murino-qa-run');
 const legacy=out===path.join(__dirname,'last-run') && fs.existsSync(path.join(out,'results.json'));
 if(!fs.existsSync(marker) && !legacy) throw Error(`Refusing to replace unowned QA output: ${out}`);
 const history=path.join(path.dirname(out),'runs'); fs.mkdirSync(history,{recursive:true});
 fs.renameSync(out,path.join(history,`${path.basename(out)}-${Date.now()}-${process.pid}`));
}
fs.mkdirSync(out,{recursive:true}); fs.writeFileSync(path.join(out,'.murino-qa-run'),'murino QA output\n');
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const write = (p, data) => fs.writeFileSync(p, typeof data === 'string' ? data : JSON.stringify(data, null, 2));
async function port() { return new Promise((resolve, reject) => { const s = net.createServer(); s.on('error', reject); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); }); }); }
async function ready(p, proc) { for (let i=0;i<100;i++) { if (proc.exitCode !== null) throw Error(`server exited ${proc.exitCode}`); if (await new Promise(r => { const q = http.get(`http://127.0.0.1:${p}/`, res => { res.resume(); r(true); }); q.on('error', () => r(false)); q.setTimeout(200, () => q.destroy()); })) return; await wait(100); } throw Error('server startup timeout'); }
async function poll(fn, predicate, ms=8000, label='condition') { const end=Date.now()+ms; let last; while(Date.now()<end) { last=await fn(); if (predicate(last)) return last; await wait(150); } throw Error(`${label}: timeout; last=${JSON.stringify(last).slice(0,700)}`); }
async function createEnv(id) {
 const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'murino-e2e-')); const p=await port(); const logs=[];
 const proc=spawn(process.execPath,['server.js'],{cwd:root,env:{...process.env,HOST:'127.0.0.1',PORT:String(p),DB_PATH:path.join(dir,'qa.db'),TEST_MODE:'1',MAX_ACCOUNTS_PER_IP:'20',REG_COOLDOWN_SEC:'0'},stdio:['ignore','pipe','pipe']});
 proc.stdout.on('data',d=>logs.push(`[stdout] ${d}`)); proc.stderr.on('data',d=>logs.push(`[stderr] ${d}`));
 const env={id,p,dir,proc,logs,pages:[], contexts:[], errors:[]};
 try { await ready(p,proc); env.browser=await chromium.launch({headless:true,args:['--disable-dev-shm-usage']}); return env; } catch(e) { await close(env); throw e; }
}
async function close(e) { if(e.browser) await e.browser.close().catch(()=>{}); if(e.proc && e.proc.exitCode===null) { e.proc.kill('SIGTERM'); await Promise.race([new Promise(r=>e.proc.once('exit',r)),wait(3000)]); if(e.proc.exitCode===null) e.proc.kill('SIGKILL'); } fs.rmSync(e.dir,{recursive:true,force:true}); }
const pageEnvironments = new WeakMap();
async function bot(e, n, options={}) {
 const context=await e.browser.newContext({viewport:{width:1280,height:720}}); e.contexts.push(context);
 const page=await context.newPage(); e.pages.push(page); pageEnvironments.set(page,e);
 if(options.setup) await options.setup(page);
 page.on('console',m=>{e.logs.push(`[browser ${n} ${m.type()}] ${m.text()}\n`); if(m.type()==='error' && !(e.offlinePages?.has(page) && /ERR_INTERNET_DISCONNECTED/.test(m.text()))) e.errors.push(`browser ${n}: ${m.text()}`);});
 page.on('pageerror',err=>{e.logs.push(`[browser ${n} pageerror] ${err.stack}\n`);e.errors.push(`browser ${n}: ${err.message}`);});
 await page.goto(`http://127.0.0.1:${e.p}/?bot=1&nick=QaBot${n}`,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__test && typeof window.__test.snapshot==='function',{timeout:15000});
 // Register through the same chat form used by players, never by DB mutation.
 await poll(()=>page.evaluate(()=>window.__test.snapshot()),s=>s.connected,15000,'connection');
 await page.locator('#chat-input').evaluate(el=>{el.value='/register QaPass123 QaPass123';el.form.requestSubmit();});
 await poll(()=>page.evaluate(()=>window.__test.snapshot()),s=>s.authenticated,15000,'registration through chat');
 await page.locator('#chat-input').evaluate(el=>{el.value='/logout';el.form.requestSubmit();});
 await poll(()=>page.evaluate(()=>window.__test.snapshot()),s=>!s.connected,8000,'logout closes connection');
 await poll(()=>page.evaluate(()=>window.__test.snapshot()),s=>s.connected && !s.authenticated,15000,'guest reconnect after logout');
 await page.locator('#chat-input').evaluate(el=>{el.value='/login QaPass123';el.form.requestSubmit();});
 await poll(()=>page.evaluate(()=>window.__test.snapshot()),s=>s.authenticated,15000,'login through chat');
 if(e.afterBot) await e.afterBot(n,page);
 return page;
}
const snap=p=>p.evaluate(()=>({...window.__test.snapshot(),observedAt:performance.timeOrigin+performance.now()}));
async function screenshots(e,dir) { for(let i=0;i<e.pages.length;i++) { const p=e.pages[i]; if(!p.isClosed()) { await p.screenshot({path:path.join(dir,`browser-${i+1}.png`)}).catch(()=>{}); const s=await snap(p).catch(err=>({error:String(err)})); write(path.join(dir,`snapshot-${i+1}.json`),s); } } }
function check(cond,msg) { if(!cond) throw Error(msg); }
function remote(s,id) { return (s.players||[]).find(p=>p.id===id); }
function distance(a,b) { return Math.hypot(a.x-b.x,a.y-b.y); }
async function converge(a,b, label='player state') {
 let last;
 const histA=[], histB=[];
 const interp=(hist,t)=>{
  if(!hist.length) return null;
  if(t<=hist[0].at) return hist[0];
  for(let i=1;i<hist.length;i++){
   if(t<=hist[i].at){
    const p=hist[i-1], q=hist[i], span=q.at-p.at;
    if(span<=0) return q;
    const k=(t-p.at)/span;
    return {x:p.x+(q.x-p.x)*k, y:p.y+(q.y-p.y)*k};
   }
  }
  return hist[hist.length-1];
 };
 const sample=async()=>{
  const x=await snap(a), xAt=x.observedAt, y=await snap(b), yAt=y.observedAt;
  histA.push({at:xAt,x:x.self.x,y:x.self.y,speed:x.self.speed||295,moving:x.self.isMoving});
  histB.push({at:yAt,x:y.self.x,y:y.self.y,speed:y.self.speed||295,moving:y.self.isMoving});
  if(histA.length>20) histA.shift();
  if(histB.length>20) histB.shift();
  const rx=remote(x,y.self.id), ry=remote(y,x.self.id);
  const expY=interp(histB, xAt - 100 - (x.ping||0)/2);
  const expX=interp(histA, yAt - 100 - (y.ping||0)/2);
  const rtt=Math.max(x.ping||0, y.ping||0, process.env.QA_NETEM_INNER==='1'?150:0);
  const tolX = process.env.QA_NETEM_INNER==='1' ? 40 + (y.self.isMoving?(y.self.speed||295)*(rtt/2000):0) : 40;
  const tolY = process.env.QA_NETEM_INNER==='1' ? 40 + (x.self.isMoving?(x.self.speed||295)*(rtt/2000):0) : 40;
  return last={xAt,yAt,rtt,tolX,tolY,distanceX:rx&&expY?distance(rx,expY):null,distanceY:ry&&expX?distance(ry,expX):null,states:[x,y]};
 };
 try {
  await poll(sample,r=>{const [x,y]=r.states;return x.zone===y.zone && r.distanceX!==null && r.distanceY!==null;},8000,`${label}: players present`);
  const timeoutMs = process.env.QA_NETEM_INNER==='1' ? 500 + Math.max(last.rtt||150,150) + 100 : 650;
  const r=await poll(sample,r=>r.distanceX!==null && r.distanceY!==null && r.distanceX<=r.tolX && r.distanceY<=r.tolY,timeoutMs,`${label}: positions within tolerance in ${timeoutMs}ms`);
  return r.states;
 } catch(err) {const env=pageEnvironments.get(a);if(env)env.logs.push(`[converge mismatch] ${JSON.stringify({label,last})}\n`);throw err;}
}
class Blocked extends Error {}
const blocked = message => { throw new Blocked(message); };
async function scenario(id,e) {
 if([4,5,8,11,12].includes(id)) return require('./combat')(id,e,{bot,snap,converge,poll,wait,check,remote,Blocked,blocked});
 if(id===13) return require('./network')(id,e,{bot,snap,converge,poll,wait,check,remote,Blocked,blocked});
 if(id===14) {
  const bots=[await bot(e,1),await bot(e,2),await bot(e,3)]; const sessions=[];
  for(const p of bots) { const c=await p.context().newCDPSession(p); await c.send('Performance.enable'); sessions.push(c); await p.evaluate(()=>window.__test.weapon('pm')); }
  const samples=[], duration=Number(process.env.QA_SOAK_MS||600000), begin=Date.now();
  let seed=0x128391, revivals=[0,0,0], aliveSamples=[0,0,0], nextCompare=0, comparisons=0, zoneToggle=0;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
  const regroup = async (targetZone='yard1') => {
   for (const p of bots) await p.evaluate(() => window.__test.move(0, 0));
   await poll(async () => {
    const ss = await Promise.all(bots.map(snap));
    for (let i = 0; i < bots.length; i++) {
     if (ss[i].self.dead) await bots[i].evaluate(() => window.__test.respawn());
     else if (!ss[i].transition && ss[i].zone !== targetZone) await bots[i].evaluate((z) => window.__test.zone(z, 200, 520), targetZone);
    }
    return ss;
   }, ss => ss.every(s => !s.self.dead && !s.transition && s.zone === targetZone), 20000, `soak regroup in ${targetZone}`);
  };
  while(Date.now()-begin<duration) {
   const current=await Promise.all(bots.map(snap));
   for(let i=0;i<bots.length;i++) {
    if(current[i].self.dead) {await bots[i].evaluate(()=>window.__test.respawn());revivals[i]++;}
    if((current[i].self.ammo||0)<20) await bots[i].evaluate(()=>window.__test.weapon('pm'));
    const angle=Math.floor(random()*8)*Math.PI/4, shot=random()<0.7;
    await bots[i].evaluate(([x,y,fire])=>{const t=window.__test;t.move(x,y);if(fire)t.shoot();else t.punch();},[Math.cos(angle),Math.sin(angle),shot]);
   }
   await wait(Math.min(5000,Math.max(1,duration-(Date.now()-begin))));
   const states=await Promise.all(bots.map(snap)), metrics=await Promise.all(sessions.map(c=>c.send('Performance.getMetrics')));
   const rss=fs.readFileSync(`/proc/${e.proc.pid}/status`,'utf8').match(/^VmRSS:\s+(\d+)/m);
   const serverMetrics=await (await fetch(`http://127.0.0.1:${e.p}/__test/metrics`)).json();
   states.forEach((s,i)=>{if(!s.self.dead)aliveSamples[i]++;});
   samples.push({timeMs:Date.now()-begin,revivals:[...revivals],aliveSamples:[...aliveSamples],serverMetrics,serverRssKiB:rss?Number(rss[1]):null,clientHeap:metrics.map(m=>m.metrics.find(x=>x.name==='JSHeapUsedSize')?.value),counts:states.map(s=>({enemies:s.enemies.length,bullets:s.bullets.length,items:s.items.length})),states});
   write(path.join(out,'14','samples.json'),samples);
   check(states.every(s=>s.connected && s.authenticated),'bot disconnected during soak');
   check(!e.errors.length,`browser error: ${e.errors[0]}`);
   check(e.proc.exitCode===null,'server exited during soak');
   if(Date.now()-begin>=nextCompare && states.every(s=>!s.self.dead)) {const tz=(zoneToggle++%2===0)?'yard1':'shops_plaza';await regroup(tz);await converge(bots[0],bots[1]);await converge(bots[0],bots[2]);comparisons++;nextCompare=Date.now()-begin+30000;}
  }
  for(const p of bots) await p.evaluate(()=>window.__test.move(0,0));
  await regroup();
  await converge(bots[0],bots[1]); await converge(bots[0],bots[2]);
  if(duration<600000) return blocked(`soak сокращён до ${duration} мс`);
  const first=samples[0], last=samples.at(-1), tick=last.serverMetrics.tick;
  check(comparisons>=5,`too few in-play client comparisons: ${comparisons}`);
  check(aliveSamples.every(n=>n/samples.length>=0.5), `living sample fractions too low: ${aliveSamples.map(n=>n/samples.length)}`);
  check(tick && tick.count>0 && Number.isFinite(tick.maxMs), 'server tick measurements unavailable');
  check(last.serverRssKiB <= Math.max(first.serverRssKiB*2,first.serverRssKiB+102400),'server RSS increased over smoke-test threshold');
  for(let i=0;i<3;i++) check(last.clientHeap[i] <= Math.max(first.clientHeap[i]*3,first.clientHeap[i]+100*1024*1024),`client ${i+1} heap increased over smoke-test threshold`);
  for(const sample of samples) for(let i=0;i<3;i++) {check(sample.counts[i].enemies<=first.counts[i].enemies+250,'enemy count grew over smoke-test threshold');check(sample.counts[i].bullets<=first.counts[i].bullets+1000,'bullet count grew over smoke-test threshold');check(sample.counts[i].items<=first.counts[i].items+1000,'item count grew over smoke-test threshold');}
  check(tick.maxMs<50,`server tick exceeded 50 ms: ${tick.maxMs}`);
  return;
 }
 if(id===15) return require('./admin')(id,e,{bot,snap,converge,poll,wait,check});
 const a=await bot(e,1), b=await bot(e,2); let [sa,sb]=await converge(a,b);
 check(sa.hostId && sa.hostId===sb.hostId && [sa.self.id,sb.self.id].includes(sa.hostId),'clients disagree on host');
 if(id===1) return;
 if(id===2) {
  if(!await a.evaluate(()=>typeof window.__test.move==='function')) return blocked('move API unavailable');
  for (const p of [a, b]) {
   const s = await snap(p);
   if (s.self.dead) { await p.evaluate(() => window.__test.respawn()); await poll(() => snap(p), x => !x.self.dead, 8000, 'respawn before move'); }
   await p.evaluate(() => window.__test.fixture({ self: { hp: 10000, maxHp: 10000 } }));
  }
  [sa, sb] = await converge(a, b);
  const start=sa.self; let maxDistance=0, previous=sa.self, previousAt=Date.now();
  for(const [x,y] of [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]) {
   await a.evaluate(([x,y])=>window.__test.move(x,y),[x,y]);
   for(let j=0;j<3;j++) {await wait(120); const now=await snap(a), elapsed=(Date.now()-previousAt)/1000;
    check(distance(previous,now.self)<=Math.max(0,previous.speed||295)*elapsed+45,'movement exceeded speed bound / possible teleport');
    previous=now.self;previousAt=Date.now();maxDistance=Math.max(maxDistance,distance(start,now.self));}
   const [moving,observing]=await converge(a,b); check(new Set(observing.players.map(p=>p.id)).size===observing.players.length,'duplicate remote player');
   maxDistance=Math.max(maxDistance,distance(start,moving.self));
  }
  await a.evaluate(()=>window.__test.move(0,0)); await wait(500); [sa,sb]=await converge(a,b); check(maxDistance>5,'movement did not change position'); return;
 }
 if(id===3 || id===10) {
  const initial=sa.zone, target=sa.zones.find(z=>z!==initial); check(target,'No alternate zone');
  if(id===3) {
   await b.evaluate(z=>window.__test.zone(z),target);
   await poll(()=>snap(b),s=>s.zone===target && !s.transition,12000,'zone entry');
   await poll(()=>snap(a),s=>!remote(s,sb.self.id),8000,'ghost after leaving');
   await b.evaluate(z=>window.__test.zone(z),initial);
   await poll(()=>snap(b),s=>s.zone===initial,12000,'zone return'); await converge(a,b,'players after return'); return;
  }
  await Promise.all([a.evaluate(z=>window.__test.zone(z),target),b.evaluate(z=>window.__test.zone(z),target)]);
  await poll(async()=>[await snap(a),await snap(b)],s=>s.every(x=>x.zone===target && !x.transition),12000,'both zone entry'); await converge(a,b,'both in new zone');
  const host=(await snap(a)).hostId===(await snap(a)).self.id?a:b, other=host===a?b:a;
  await host.evaluate(z=>window.__test.zone(z),initial); await poll(()=>snap(host),s=>s.zone===initial && !s.transition,12000,'host leaves');
  await host.evaluate(z=>window.__test.zone(z),target); await poll(()=>snap(host),s=>s.zone===target,12000,'host returns'); await converge(host,other,'after host returns'); return;
 }
 if(id===6) {
  const host=sa.hostId===sa.self.id?a:b, other=host===a?b:a;
  await host.evaluate(()=>{const t=window.__test,s=t.snapshot();t.fixture({self:{hp:1},enemy:{type:'dog',x:s.self.x,y:s.self.y,spawnTimer:0,aggro:true,biteCooldown:0}});});
  const dead=await poll(()=>snap(host),s=>s.self.dead,12000,'death from dog');
  const hid=dead.self.id; await poll(()=>snap(other),s=>remote(s,hid)?.hp===0,8000,'remote death HP');
  const dog=dead.enemies.find(x=>x.type==='dog'); check(dog?.id,'dog id unavailable');
  await host.evaluate(()=>window.__test.respawn()); await poll(()=>snap(host),s=>!s.self.dead && s.self.hp>0,8000,'respawn');
  await poll(async()=>[await snap(host),await snap(other)],ss=>ss.every(s=>s.enemies.some(x=>x.type==='dog' && x.id===dog.id)),8000,'dog identity after respawn');
  await converge(host,other); return;
 }
 if(id===7) {
  async function handover(env, mode, left, right) {
   const s=await snap(left), h=s.hostId===s.self.id?left:right, survivor=h===left?right:left, pre=await snap(survivor);
   const before=new Set(pre.enemies.map(x=>x.id).filter(Boolean)); check(before.size>0,'no enemies before handover');
   let cdp;
   if(mode==='close') await h.close();
   else if(mode==='network') { (env.offlinePages ||= new Set()).add(h); await h.context().setOffline(true); await h.evaluate(()=>window.__test.disconnect()); }
   else { cdp=await h.context().newCDPSession(h); await cdp.send('Debugger.enable'); await cdp.send('Debugger.pause'); }
   try {
    const after=await poll(()=>snap(survivor),x=>x.hostId===x.self.id && x.epoch>pre.epoch,15000,`${mode} host takeover`);
    const ids=after.enemies.map(x=>x.id).filter(Boolean); check(new Set(ids).size===ids.length,`${mode}: duplicate enemy IDs`);
    check([...before].every(x=>ids.includes(x)),`${mode}: enemy IDs lost after host takeover`);
    await wait(1000); const settled=await snap(survivor); check([...before].every(x=>settled.enemies.some(en=>en.id===x)),`${mode}: enemy IDs lost after settling`);
   } finally { if(cdp) await cdp.send('Debugger.resume').catch(()=>{}); }
  }
  await handover(e,'close',a,b);
  for(const mode of ['network','freeze']) { const sub=await createEnv(`7-${mode}`); try {const x=await bot(sub,1),y=await bot(sub,2); await converge(x,y); await handover(sub,mode,x,y); check(!sub.errors.length,sub.errors[0]);} catch(err) {await screenshots(sub,path.join(out,'07')); throw err;} finally {await close(sub); e.logs.push(...sub.logs);} }
  return;
 }
 if(id===8) { const c=await bot(e,3); await converge(a,c); await converge(b,c); return blocked('Живые и мёртвые враги не подготовлены; поздний вход проверен частично'); }
 if(id===9) {
  const token=await b.evaluate(()=>localStorage.getItem('murino_session_token')); check(token,'session token missing');
  await b.evaluate(()=>window.__test.disconnect());
  await poll(()=>snap(b),s=>!s.connected,5000,'disconnect observed');
  await poll(()=>snap(b),s=>s.connected && s.authenticated,20000,'token reconnect');
  check(await b.evaluate(()=>localStorage.getItem('murino_session_token'))===token,'token changed');
  [sa,sb]=await converge(a,b,'players after token reconnect');
  check(sa.hostId===sb.hostId,'host mismatch after reconnect');
  const ids=s=>new Set((s.enemies||[]).filter(x=>x.alive).map(x=>x.id)); const aa=ids(sa), bb=ids(sb);
  check(aa.size===bb.size && [...aa].every(x=>bb.has(x)), 'enemy IDs differ after reconnect'); return;
 }
}
async function chaos() { return new Promise(resolve=>{
 const p=spawn(process.execPath,['test/chaos.js'],{cwd:root,env:process.env,stdio:['ignore','pipe','pipe'],detached:true}); let raw='', timedOut=false;
 const timer=setTimeout(()=>{timedOut=true;try{process.kill(-p.pid,'SIGKILL');}catch(_){}},180000);
 p.stdout.on('data',d=>raw+=d); p.stderr.on('data',d=>raw+=d);
 p.on('error',e=>{clearTimeout(timer);resolve({status:'FAIL',reason:e.message,raw});});
 p.on('close',code=>{clearTimeout(timer);resolve({status:!timedOut&&code===0?'PASS':'FAIL',reason:timedOut?'chaos timeout after 180s':`exit ${code}`,raw});});
}); }
module.exports={scenario,createEnv,close,bot,snap,converge,poll,wait,check,remote,Blocked,blocked};
if(require.main===module) (async()=>{const results=[]; for(let id=1;id<=16;id++) { if(only && id!==only) continue; const dir=path.join(out,String(id).padStart(2,'0')); fs.mkdirSync(dir,{recursive:true}); let e, status='PASS', reason=''; try { if(id===16) { const r=await chaos(); ({status,reason}=r);write(path.join(dir,'chaos.log'),r.raw); } else { e=await createEnv(id); await scenario(id,e); if(e.errors.length) throw Error(e.errors[0]); const serverErr=e.logs.find(l=>/uncaught|TypeError|WebSocket error|Ошибка обработки WS-сообщения/i.test(l)); if(serverErr) throw Error(`server error: ${serverErr.trim().slice(0,200)}`); } } catch(err) { status=err instanceof Blocked?'BLOCKED':'FAIL';reason=err.message; } finally { if(e) { const critical=e.errors[0] || e.logs.find(l=>/uncaught|TypeError|WebSocket error|Ошибка обработки WS-сообщения/i.test(l)); if(critical){status='FAIL';reason=`browser/server error: ${String(critical).trim().slice(0,180)}`;} if(e.proc.exitCode!==null){status='FAIL';reason=`server exited unexpectedly: ${e.proc.exitCode}`;} if(status!=='PASS') await screenshots(e,dir); await close(e); write(path.join(dir,'full.log'),e.logs.join('')); } } results.push({id,name:names[id-1],status,reason}); write(path.join(out,'progress.json'),results); }
 write(path.join(out,'results.json'),results); const rows=results.map(r=>`${String(r.id).padStart(2)} | ${r.name.padEnd(28)} | ${r.status.padEnd(7)} | ${r.reason.replace(/\s+/g,' ').slice(0,160)}`); const table=['№  | Сценарий                     | Результат | Причина',...rows].join('\n'); write(path.join(out,'summary.txt'),table+'\n'); console.log(table); if(results.some(r=>r.status!=='PASS')) process.exitCode=1;
})().catch(e=>{write(path.join(out,'fatal.log'),e.stack||String(e)); console.error('QA fatal error; see test/e2e/last-run/fatal.log');process.exitCode=1;});
