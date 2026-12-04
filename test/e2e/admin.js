'use strict';
const Database=require('better-sqlite3');
const path=require('path');
module.exports=async function admin(id,e,{bot,snap,converge,poll,wait,check}) {
 const root=await bot(e,1), p=await bot(e,2), victim=await bot(e,3);
 await converge(root,p); await converge(p,victim);
 // Only the disposable QA database is seeded. Login/commands still use real UI.
 const db=new Database(path.join(e.dir,'qa.db'));
 try { db.prepare("UPDATE accounts SET role='root' WHERE nick_lower='qabot1'").run(); } finally {db.close();}
 await root.evaluate(()=>window.__test.disconnect());
 await poll(()=>snap(root),s=>!s.connected,5000,'root disconnected');
 await poll(()=>snap(root),s=>s.connected&&s.authenticated,15000,'root reconnect');
 await root.evaluate(()=>window.__test.chat('/setapanel QaAdminPass123'));
 await poll(()=>root.locator('#chat-messages').innerText(),s=>s.includes('Админ-пароль установлен'),8000,'set panel password');
 await root.evaluate(()=>window.__test.chat('/apanel'));
 await root.locator('#apanel-pass').waitFor({timeout:8000});
 await root.locator('#apanel-pass').fill('QaAdminPass123'); await root.locator('#apanel-login').click();
 await root.locator('#apanel-players').waitFor({timeout:8000});
 await poll(()=>root.locator('#apanel-players').innerText(),s=>s.includes('QaBot2')&&s.includes('QaBot3'),8000,'panel player list');
 const row2=root.locator('#apanel-players > div').filter({hasText:'QaBot2'}), row3=root.locator('#apanel-players > div').filter({hasText:'QaBot3'});
 await row2.getByRole('button',{name:'Тп к',exact:false}).click();
 await poll(()=>root.locator('#apanel-out').innerText(),s=>s.length>0,8000,'tp response');
 await converge(root,p,'world after teleport');
 root.on('dialog',d=>d.accept('qa test'));
 await row3.getByRole('button',{name:'Пермабан',exact:false}).click();
 await poll(()=>root.locator('#apanel-out').innerText(),s=>/бан/i.test(s),8000,'ban response');
 await root.locator('[data-tab="bans"]').click();
 const ban=root.locator('#apanel-bans > div').filter({hasText:'qabot3'});
 await ban.waitFor({timeout:10000}); await ban.getByRole('button',{name:'Разбанить'}).click();
 await poll(()=>root.locator('#apanel-out').innerText(),s=>/бан снят/i.test(s),8000,'unban response');
 // Banned player reconnects after the ban is lifted; choose the other player for kick.
 await root.locator('[data-tab="players"]').click();
 await row2.getByRole('button',{name:'Кик',exact:false}).click();
 await poll(()=>snap(p),s=>!s.authenticated || !s.connected,8000,'player kicked');
 const r=await snap(root); check(r.connected&&r.authenticated,'root disconnected');
 return;
};
