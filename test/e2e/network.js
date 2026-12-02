'use strict';

// Kernel netem runs solely in a private network namespace. No host qdisc is changed.
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
module.exports = async function networkScenario(_id, e, h) {
  const { bot, snap, poll, wait, check, remote, blocked } = h;
  const dir = path.join(process.env.QA_OUTPUT_DIR || path.join(__dirname, 'last-run'), '13');
  let pathTc;
  try { pathTc=execFileSync('which',['tc'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim(); } catch (_) {}
  const tc = process.env.QA_TC || [pathTc,'/usr/sbin/tc','/usr/bin/tc','/tmp/murino-tc/usr/bin/tc'].find(p=>p && fs.existsSync(p));
  if (process.env.QA_NETEM_INNER !== '1') {
    if (!tc || !fs.existsSync(tc)) return blocked('Нужен tc (iproute-tc) и доступ к unshare для изолированного netem');
    const inner = path.join(dir, 'netem-run');
    const cmd = 'ip link set lo up && exec "$1" "$2" --only 13';
    const result = await new Promise((resolve, reject) => {
      const p = spawn('unshare', ['-Urn', 'sh', '-c', cmd, 'qa-netem', process.execPath, path.join(__dirname,'run.js')], {env:{...process.env,QA_NETEM_INNER:'1',QA_TC:tc,QA_OUTPUT_DIR:inner},stdio:['ignore','pipe','pipe']});
      let log=''; p.stdout.on('data',d=>log+=d); p.stderr.on('data',d=>log+=d);
      p.on('error',reject); p.on('close',code=>resolve({code,log}));
    });
    fs.writeFileSync(path.join(dir,'netem-child.log'),result.log);
    const report=path.join(inner,'results.json');
    if (!fs.existsSync(report)) return blocked('Не удалось запустить сетевое пространство netem; подробности в netem-child.log');
    const r=JSON.parse(fs.readFileSync(report,'utf8'))[0];
    if(r.status==='FAIL') throw Error(r.reason);
    if(r.status!=='PASS') return blocked(r.reason);
    return;
  }
  const base=Number(process.env.QA_NETEM_DELAY_MS || 60), jitter=Number(process.env.QA_NETEM_JITTER_MS || 15);
  if(!Number.isFinite(base) || !Number.isFinite(jitter) || base<=0 || jitter<0 || jitter>base) throw Error('Invalid netem delay/jitter');
  const diagnostics = { method:'Linux netem in isolated user/network namespace; actual TCP packet loss', oneWayDelayMs:[base-jitter,base+jitter],nominalRttAddedMs:[2*(base-jitter),2*(base+jitter)],targetMeasuredRttMs:[150,300],lossPercent:7,runs:[] };
  const save = () => fs.writeFileSync(path.join(dir, 'network.json'), JSON.stringify(diagnostics, null, 2));
  const tcRun = (...args) => execFileSync(tc,args,{encoding:'utf8'});
  const qa=require('./run');
  // Scenario 7 writes diagnostic screenshots for its isolated sub-environments here.
  fs.mkdirSync(path.join(process.env.QA_OUTPUT_DIR, '07'), { recursive:true });
  async function run(id,iteration) {
    const record={scenario:id,iteration,status:'RUNNING',startedAt:new Date().toISOString()}, subdir=path.join(dir,`${id}-${iteration}`);
    fs.mkdirSync(subdir,{recursive:true}); diagnostics.runs.push(record); save();
    let env, sampler, sampling=false, netemActive=false, netemActiveAt=0;
    try {
      env=await qa.createEnv(`13-${id}-${iteration}`);
      env.afterBot=async n=>{
        if(n===2 && !netemActive) {
          tcRun('qdisc','add','dev','lo','root','netem','delay',`${base}ms`,`${jitter}ms`,'loss','7%');
          netemActive=true; netemActiveAt=Date.now(); record.tcBefore=tcRun('-s','qdisc','show','dev','lo');
        }
      };
      record.pingSamples=[];
      sampler=setInterval(async()=>{
        if(sampling || !netemActive || Date.now()-netemActiveAt<2200) return; sampling=true;
        try { for(const page of env.pages) if(!page.isClosed()) {
          const sample=await qa.snap(page).catch(()=>null);
          if(sample && sample.ping!=null) record.pingSamples.push({at:sample.observedAt,ms:sample.ping});
        } } finally { sampling=false; }
      },2000); sampler.unref();
      await qa.scenario(id,env);
      if(env.errors.length) throw Error(env.errors[0]);
      const logError=env.logs.find(l=>/uncaught|TypeError|WebSocket error|Ошибка обработки WS-сообщения/i.test(l));
      if(logError) throw Error(`server error: ${logError.trim().slice(0,200)}`);
      record.status='PASS';
    } catch(err) {
      record.status=!netemActive || err instanceof qa.Blocked?'BLOCKED':'FAIL'; record.reason=(!netemActive?'netem was not activated: ':'')+err.message;
      if(env) for(let n=0;n<env.pages.length;n++) {
        const page=env.pages[n]; if(page.isClosed()) continue;
        await page.screenshot({path:path.join(subdir,`browser-${n+1}.png`)}).catch(()=>{});
        const snapshot=await qa.snap(page).catch(error=>({error:String(error)}));
        fs.writeFileSync(path.join(subdir,`snapshot-${n+1}.json`),JSON.stringify(snapshot,null,2));
      }
    } finally {
      if(sampler) clearInterval(sampler);
      if(env) { await qa.close(env); fs.writeFileSync(path.join(subdir,'full.log'),env.logs.join('')); }
      if(netemActive) { record.tcAfter=tcRun('-s','qdisc','show','dev','lo'); tcRun('qdisc','del','dev','lo','root'); }
      const pings=(record.pingSamples||[]).map(x=>x.ms).sort((a,b)=>a-b);
      record.pingSummary={count:pings.length,min:pings[0]??null,median:pings.length?pings[Math.floor(pings.length/2)]:null,max:pings.at(-1)??null,within150to300:pings.filter(x=>x>=150 && x<=300).length,above300:pings.filter(x=>x>300).length,below150:pings.filter(x=>x<150).length};
      record.finishedAt=new Date().toISOString(); save();
    }
  }
  try {
    diagnostics.before=tcRun('-s','qdisc','show','dev','lo'); save();
    // Two independent repetitions of the same acceptance scenarios, under real TCP loss.
    const selected=process.env.QA_NETEM_SCENARIOS ? process.env.QA_NETEM_SCENARIOS.split(',').map(Number) : [2,4,7];
    if(selected.some(id=>![2,4,7].includes(id)) || !selected.length) throw Error('Invalid QA_NETEM_SCENARIOS');
    const repetitions=Number(process.env.QA_NETEM_REPEATS || 2);
    if(!Number.isInteger(repetitions) || repetitions<1) throw Error('Invalid QA_NETEM_REPEATS');
    diagnostics.selected=selected; diagnostics.repetitions=repetitions;
    for(let iteration=1;iteration<=repetitions;iteration++) for(const id of selected) await run(id,iteration);
  } finally {
    try { diagnostics.after=tcRun('-s','qdisc','show','dev','lo'); } catch(err) { diagnostics.tcError=String(err); }
    save();
  }
  const bad=diagnostics.runs.filter(r=>r.status!=='PASS');
  if(bad.some(r=>r.status==='FAIL')) throw Error(bad.map(r=>`${r.scenario}/${r.iteration}: ${r.reason} (RTT 150–300ms: ${r.pingSummary?.within150to300 || 0}/${r.pingSummary?.count || 0} samples)`).join('; '));
  if(bad.length) return blocked(bad.map(r=>`${r.scenario}/${r.iteration}: ${r.reason}`).join('; '));
  if(diagnostics.runs.some(r=>!r.pingSummary.count || r.pingSummary.median<150 || r.pingSummary.median>300)) return blocked('Медиана измеренных RTT вне диапазона 150–300 мс; см. pingSummary');
  if(new Set(diagnostics.selected).size!==3 || diagnostics.repetitions<2) return blocked('Частичный диагностический запуск netem');
  check(diagnostics.runs.every(r=>{const counts=r.tcAfter?.match(/Sent\s+\d+\s+bytes\s+(\d+)\s+pkt\s+\(dropped\s+(\d+)/);return counts && Number(counts[1])>0 && Number(counts[2])>0;}),'netem packet counters did not record traffic and drops');
};
