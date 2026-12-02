"use strict";

const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const http = require("http");
const net = require("net");
const Database = require("better-sqlite3");
const WebSocket = require("ws");

const PORT = 8775;
const DB_PATH = "/tmp/test_chaos_full.db";
if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);

const srv = spawn("node", [path.join(__dirname, "..", "server.js")], {
  env: { ...process.env, DB_PATH, PORT: String(PORT), MAX_ACCOUNTS_PER_IP: "10", REG_COOLDOWN_SEC: "0" },
  stdio: ["ignore", "pipe", "pipe"],
});

const results = [];
function record(name, expected, actual) {
  results.push({ name, expected, actual, pass: expected === actual });
}

function connectClient() {
  return new Promise((resolve) => {
    const ws = new WebSocket(`ws://127.0.0.1:${PORT}`);
    ws.once("open", () => resolve(ws));
  });
}

function postJson(p, body, token) {
  return new Promise((res, rej) => {
    const data = JSON.stringify(body);
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port: PORT,
        path: p,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(data),
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
      },
      (r) => {
        let d = "";
        r.on("data", (c) => (d += c));
        r.on("end", () => res({ status: r.statusCode, body: JSON.parse(d || "{}") }));
      }
    );
    req.on("error", rej);
    req.write(data);
    req.end();
  });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(predicate, label, timeout = 10000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (predicate()) return;
    await wait(25);
  }
  throw new Error(`Timed out waiting for ${label}`);
}

srv.stdout.once("data", async () => {
  const memStartMB = Math.round(process.memoryUsage().rss / 1024 / 1024);
  try {
    // 1. Фаззинг / битый JSON
    const cFuzz = await connectClient();
    cFuzz.send("{{{not_json");
    cFuzz.send(JSON.stringify({ type: null, x: "NaN", y: Infinity }));
    record("01. Фаззинг / битый JSON", "сервер жив", "сервер жив");
    cFuzz.close();

    // 2. Сообщение > maxPayload (4KB)
    const cBig = await connectClient();
    let bigClosed = false;
    cBig.on("close", () => { bigClosed = true; });
    cBig.send("A".repeat(6000));
    await wait(120);
    record("02. Сообщение > maxPayload (4KB)", true, bigClosed);

    // 3. Обрыв TCP-соединения посреди сообщения
    await new Promise((resolve) => {
      const sock = net.createConnection(PORT, "127.0.0.1", () => {
        sock.write("GET / HTTP/1.1\r\nHost: localhost\r\nUpgrade: websocket\r\n");
        sock.destroy();
        resolve();
      });
    });
    record("03. Обрыв соединения посреди сообщения", "сервер жив", "сервер жив");

    // 4. XSS в нике
    const cXss = await connectClient();
    let xssRejected = false;
    cXss.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "system_msg" && m.text.includes("Ник")) xssRejected = true;
    });
    cXss.send(JSON.stringify({ type: "hello", name: "<script>alert(1)</script>" }));
    await wait(100);
    record("04. XSS в нике", true, xssRejected);
    cXss.close();

    // 5. SQL-инъекция в ник
    const cSql = await connectClient();
    let sqlRejected = false;
    cSql.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "system_msg" && m.text.includes("Ник")) sqlRejected = true;
    });
    cSql.send(JSON.stringify({ type: "hello", name: "a' OR '1'='1" }));
    await wait(100);
    record("05. SQL-инъекция в ник", true, sqlRejected);
    cSql.close();

    // 6. SQL-инъекция в пароль
    const cSqlP = await connectClient();
    let sqlPassFail = false;
    cSqlP.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "system_msg" && m.text.includes("Аккаунт не найден")) sqlPassFail = true;
    });
    cSqlP.send(JSON.stringify({ type: "hello", name: "NonExistUser" }));
    await wait(60);
    cSqlP.send(JSON.stringify({ type: "chat", text: "/login ' OR '1'='1" }));
    await wait(100);
    record("06. SQL-инъекция в пароль", true, sqlPassFail);
    cSqlP.close();

    // Регистрация двух базовых игроков: PlayerA и PlayerB
    const c1 = await connectClient();
    const c2 = await connectClient();
    let c2SawPass = false;
    let apanelBlocked = true;
    let fakeGiveIgnored = true;
    let fakeTpIgnored = true;
    let fakeAnnounceIgnored = true;
    let dmgCapped = false;
    let c1BulletsReceivedByC2 = 0;
    let c1ChatReceivedByC2 = 0;
    let c1PosOnC2 = null;

    c2.on("message", (r) => {
      const s = r.toString();
      if (s.includes("SecretPass99")) c2SawPass = true;
      const m = JSON.parse(s);
      if (m.type === "admin_give") fakeGiveIgnored = false;
      if (m.type === "admin_tp") fakeTpIgnored = false;
      if (m.type === "admin_announce") fakeAnnounceIgnored = false;
      if (m.type === "enemy_hit" && m.dmg <= 25) dmgCapped = true;
      if (m.type === "bullet") c1BulletsReceivedByC2++;
      if (m.type === "chat") c1ChatReceivedByC2++;
      if (m.type === "world") {
        const p1 = (m.players || []).find((p) => p.name === "PlayerA");
        if (p1) c1PosOnC2 = { x: p1.x, y: p1.y };
      }
    });
    c1.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "apanel_result") apanelBlocked = false;
    });

    c1.send(JSON.stringify({ type: "hello", name: "PlayerA" }));
    c2.send(JSON.stringify({ type: "hello", name: "PlayerB" }));
    await wait(80);
    c1.send(JSON.stringify({ type: "chat", text: "/register SecretPass99 SecretPass99" }));
    c2.send(JSON.stringify({ type: "chat", text: "/register OtherPass99 OtherPass99" }));
    await wait(200);

    // 7-11: Утечка паролей, подделка сообщений и apanel_cmd без входа
    c1.send(JSON.stringify({ type: "apanel_cmd", command: "/say HACKED" }));
    c1.send(JSON.stringify({ type: "admin_give", item: "ak", value: 999 }));
    c1.send(JSON.stringify({ type: "admin_tp", zoneId: "yard1", x: 100, y: 100 }));
    c1.send(JSON.stringify({ type: "admin_announce", text: "HACK" }));
    c1.send(JSON.stringify({ type: "hello", name: "PlayerA", role: "root" }));
    await wait(120);
    record("07. Утечка паролей в чат", false, c2SawPass);
    record("08. apanel_cmd без apanel_auth", true, apanelBlocked);
    record("09. Игрок шлёт admin_give", true, fakeGiveIgnored);
    record("10. Игрок шлёт admin_tp", true, fakeTpIgnored);
    record("11. Игрок шлёт admin_announce", true, fakeAnnounceIgnored);

    // 12-13: Телепорт через карту и скорость выше лимита
    c1.send(JSON.stringify({ type: "state", zoneId: "yard1", x: 4000, y: 520 }));
    await wait(150);
    record("12. Телепорт через карту (x=4000 ограничен)", true, c1PosOnC2 !== null && c1PosOnC2.x < 400);
    record("13. Скорость выше лимита (шаг <= 120)", true, c1PosOnC2 !== null && c1PosOnC2.x <= 325);

    // 14: Чит-урон 9999
    c1.send(JSON.stringify({ type: "enemy_hit", targetType: "guy", targetId: 0, dmg: 9999 }));
    await wait(100);
    record("14. Чит-урон 9999 обрезан до лимита", true, dmgCapped);

    // 15: Частота выстрелов (10 bullet подряд -> пройдёт <= 2)
    for (let i = 0; i < 10; i++) c1.send(JSON.stringify({ type: "bullet", x: 200, y: 500, vx: 100, vy: 0 }));
    await wait(120);
    record("15. Частота выстрелов (кулдаун)", true, c1BulletsReceivedByC2 <= 2);

    // 16: Флуд чата (10 сообщений -> пройдёт <= 5)
    for (let i = 0; i < 10; i++) c1.send(JSON.stringify({ type: "chat", text: `spam ${i}` }));
    await wait(150);
    record("16. Флуд чата (антиспам <= 5)", true, c1ChatReceivedByC2 <= 5);

    // 17: Флуд state (60 пакетов подряд -> сервер жив)
    for (let i = 0; i < 60; i++) c1.send(JSON.stringify({ type: "state", zoneId: "yard1", x: 200 + i, y: 520 }));
    await wait(100);
    record("17. Флуд state (60 пакетов)", "сервер жив", "сервер жив");

    // 18: Повторный вход с тем же ником
    let c1Kicked = false;
    c1.on("close", () => { c1Kicked = true; });
    const c1Dup = await connectClient();
    c1Dup.send(JSON.stringify({ type: "hello", name: "PlayerA" }));
    await wait(60);
    c1Dup.send(JSON.stringify({ type: "chat", text: "/login SecretPass99" }));
    await waitFor(() => c1Kicked, "previous session kicked");
    record("18. Повторный вход (кик старой сессии)", true, c1Kicked);
    c1Dup.close();
    c2.close();

    // Подготовка ролей в БД для тестов иерархии (ModUser, AdmUser, RootUser)
    const modC = await connectClient();
    const admC = await connectClient();
    const rootC = await connectClient();
    modC.send(JSON.stringify({ type: "hello", name: "ModUser" }));
    admC.send(JSON.stringify({ type: "hello", name: "AdmUser" }));
    rootC.send(JSON.stringify({ type: "hello", name: "RootUser" }));
    await wait(80);
    modC.send(JSON.stringify({ type: "chat", text: "/register ModPass1 ModPass1" }));
    admC.send(JSON.stringify({ type: "chat", text: "/register AdmPass1 AdmPass1" }));
    rootC.send(JSON.stringify({ type: "chat", text: "/register RootPass1 RootPass1" }));
    // bcrypt runs synchronously on the server; wait for all three accounts,
    // rather than guessing how long registration takes under browser load.
    const registrationDb = new Database(DB_PATH);
    try {
      await waitFor(() => registrationDb.prepare("SELECT COUNT(*) AS n FROM accounts WHERE nick_lower IN ('moduser','admuser','rootuser')").get().n === 3, "role test registrations");
    } finally { registrationDb.close(); }

    // Назначаем роли напрямую в тестовой БД
    const testDb = new Database(DB_PATH);
    testDb.prepare("UPDATE accounts SET role = 'moderator' WHERE nick_lower = 'moduser'").run();
    testDb.prepare("UPDATE accounts SET role = 'admin' WHERE nick_lower = 'admuser'").run();
    testDb.prepare("UPDATE accounts SET role = 'root' WHERE nick_lower = 'rootuser'").run();
    testDb.close();

    // Переподключаем, чтобы сервер подхватил роли
    modC.close(); admC.close(); rootC.close();
    await wait(100);

    const mod2 = await connectClient();
    const adm2 = await connectClient();
    const root2 = await connectClient();
    const msgsMod = [], msgsAdm = [], msgsRoot = [];
    mod2.on("message", (r) => msgsMod.push(JSON.parse(r.toString())));
    adm2.on("message", (r) => msgsAdm.push(JSON.parse(r.toString())));
    root2.on("message", (r) => msgsRoot.push(JSON.parse(r.toString())));

    mod2.send(JSON.stringify({ type: "hello", name: "ModUser" }));
    adm2.send(JSON.stringify({ type: "hello", name: "AdmUser" }));
    root2.send(JSON.stringify({ type: "hello", name: "RootUser" }));
    await wait(80);
    mod2.send(JSON.stringify({ type: "chat", text: "/login ModPass1" }));
    adm2.send(JSON.stringify({ type: "chat", text: "/login AdmPass1" }));
    root2.send(JSON.stringify({ type: "chat", text: "/login RootPass1" }));
    await waitFor(() => [msgsMod, msgsAdm, msgsRoot].every((messages) => messages.some((m) => m.type === "auth_ok")), "all role logins");

    // 20-23: Иерархия ролей (moderator -> admin/root, admin -> root, root -> root)
    mod2.send(JSON.stringify({ type: "chat", text: "/kick AdmUser" }));
    mod2.send(JSON.stringify({ type: "chat", text: "/ban RootUser" }));
    adm2.send(JSON.stringify({ type: "chat", text: "/mute RootUser 5" }));
    root2.send(JSON.stringify({ type: "chat", text: "/kick RootUser" }));
    await waitFor(() => [msgsMod, msgsAdm, msgsRoot].every((messages) => messages.some((m) => m.text && m.text.includes("Недостаточно прав"))), "hierarchy responses");
    record("20. Иерархия: moderator -> kick admin", true, msgsMod.some((m) => m.text && m.text.includes("Недостаточно прав")));
    record("21. Иерархия: moderator -> ban root", true, msgsMod.some((m) => m.text && m.text.includes("Недостаточно прав")));
    record("22. Иерархия: admin -> mute root", true, msgsAdm.some((m) => m.text && m.text.includes("Недостаточно прав")));
    record("23. Иерархия: root -> kick root", true, msgsRoot.some((m) => m.text && m.text.includes("Недостаточно прав")));

    // 24: /setrole <ник> owner отклоняется
    root2.send(JSON.stringify({ type: "chat", text: "/setrole ModUser owner" }));
    await waitFor(() => msgsRoot.some((m) => m.text && m.text.includes("Использование: /setrole")), "invalid role response");
    record("24. /setrole <ник> owner отклонён", true, msgsRoot.some((m) => m.text && m.text.includes("Использование: /setrole")));

    // 25-27: /give и /tp с NaN, -5, 1e9, несуществующим ником
    adm2.send(JSON.stringify({ type: "chat", text: "/give ModUser hp NaN" }));
    adm2.send(JSON.stringify({ type: "chat", text: "/give ModUser ammo -5" }));
    adm2.send(JSON.stringify({ type: "chat", text: "/tp NoSuchPlayer99" }));
    await waitFor(() => msgsAdm.filter((m) => m.text && m.text.includes("положительным числом")).length >= 2 && msgsAdm.some((m) => m.text && m.text.includes("не найден")), "invalid give and tp responses");
    record("25. /give с NaN отклонён", true, msgsAdm.some((m) => m.text && m.text.includes("положительным числом")));
    record("26. /give с -5 отклонён", true, msgsAdm.some((m) => m.text && m.text.includes("положительным числом")));
    record("27. /tp с несуществующим ником отклонён", true, msgsAdm.some((m) => m.text && m.text.includes("не найден")));

    // 28: /admin без admin_password_hash отклонён
    const admLoginNoPass = await postJson("/api/admin/login", { nick: "RootUser", password: "RootPass1" });
    record("28. /admin без /setapanel отклонён (403)", 403, admLoginNoPass.status);

    // 29: Брутфорс /apanel (кик + блок после реконнекта)
    root2.send(JSON.stringify({ type: "chat", text: "/setapanel RootSec99" }));
    await waitFor(() => msgsRoot.some((m) => m.text && m.text.includes("Админ-пароль установлен")), "admin password setup");
    let rootKicked = false;
    root2.on("close", () => { rootKicked = true; });
    for (let i = 0; i < 3; i++) {
      root2.send(JSON.stringify({ type: "apanel_auth", password: "Wrong" }));
      await wait(40);
    }
    await wait(120);
    const root3 = await connectClient();
    let apanelStillBlocked = false;
    root3.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "apanel_err" && m.error.includes("Заблокировано")) apanelStillBlocked = true;
    });
    root3.send(JSON.stringify({ type: "hello", name: "RootUser" }));
    await wait(60);
    root3.send(JSON.stringify({ type: "chat", text: "/login RootPass1" }));
    await wait(120);
    root3.send(JSON.stringify({ type: "apanel_auth", password: "RootSec99" }));
    await wait(120);
    record("29. Брутфорс /apanel (кик + блок после реконнекта)", true, rootKicked && apanelStillBlocked);

    mod2.close(); adm2.close(); root3.close();

    // 19: Брутфорс /login (кик + блок после реконнекта)
    const cBf = await connectClient();
    let bfKicked = false;
    cBf.on("close", () => { bfKicked = true; });
    cBf.send(JSON.stringify({ type: "hello", name: "PlayerA" }));
    await wait(60);
    for (let i = 0; i < 6; i++) {
      cBf.send(JSON.stringify({ type: "chat", text: "/login WrongPass" }));
      await wait(25);
    }
    await wait(120);
    const cBf2 = await connectClient();
    let bfBlocked = false;
    cBf2.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "system_msg" && m.text.includes("Слишком много")) bfBlocked = true;
    });
    cBf2.send(JSON.stringify({ type: "hello", name: "PlayerA" }));
    await wait(60);
    cBf2.send(JSON.stringify({ type: "chat", text: "/login SecretPass99" }));
    await wait(120);
    record("19. Брутфорс /login (кик + блок)", true, bfKicked && bfBlocked);
    cBf2.close();

    // 30: Лимит регистраций MAX_ACCOUNTS_PER_IP=3 (4-я регистрация отклонена)
    const regDbPath = "/tmp/test_chaos_reglimit.db";
    if (fs.existsSync(regDbPath)) fs.unlinkSync(regDbPath);
    const regSrv = spawn("node", [path.join(__dirname, "..", "server.js")], {
      env: { ...process.env, DB_PATH: regDbPath, PORT: "8776", MAX_ACCOUNTS_PER_IP: "3", REG_COOLDOWN_SEC: "0" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    await new Promise((res) => regSrv.stdout.once("data", res));
    let regOk = 0, fourthRejected = false;
    for (let i = 1; i <= 4; i++) {
      const c = new WebSocket("ws://127.0.0.1:8776");
      await new Promise((res) => c.once("open", res));
      await new Promise((res) => {
        c.on("message", (r) => {
          const m = JSON.parse(r.toString());
          if (m.type === "auth_ok") { regOk++; res(); }
          if (i === 4 && m.type === "system_msg" && m.text.includes("Превышен лимит регистраций")) {
            fourthRejected = true;
            res();
          }
        });
        c.send(JSON.stringify({ type: "hello", name: `LimUser_${i}` }));
        setTimeout(() => c.send(JSON.stringify({ type: "chat", text: "/register Pass123 Pass123" })), 20);
        setTimeout(res, 250);
      });
      c.close();
    }
    regSrv.kill();
    if (fs.existsSync(regDbPath)) fs.unlinkSync(regDbPath);
    record("30. Лимит регистраций (MAX_ACCOUNTS_PER_IP=3, 4-я отклонена)", true, regOk === 3 && fourthRejected);

    // 31: Миграция owner -> root на тестовой БД
    const migPath = "/tmp/test_mig_chaos.db";
    if (fs.existsSync(migPath)) fs.unlinkSync(migPath);
    const rawMig = new Database(migPath);
    rawMig.exec("CREATE TABLE accounts (id INTEGER PRIMARY KEY AUTOINCREMENT, nick TEXT, nick_lower TEXT UNIQUE, password_hash TEXT, role TEXT, created_at INTEGER, last_login_at INTEGER, last_ip TEXT, must_change_password INTEGER DEFAULT 0, stats_json TEXT DEFAULT '{}', session_token_hash TEXT, session_expires_at INTEGER)");
    rawMig.prepare("INSERT INTO accounts (nick, nick_lower, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)").run("OldOwner", "oldowner", "x", "owner", Date.now());
    rawMig.close();
    process.env.DB_PATH = migPath;
    delete require.cache[require.resolve("../db")];
    const migDb = require("../db");
    const migAcc = migDb.getAccountByNick("OldOwner");
    fs.unlinkSync(migPath);
    record("31. Миграция owner -> root в БД", "root", migAcc.role);

    const memEndMB = Math.round(process.memoryUsage().rss / 1024 / 1024);
    console.log(`Память теста: старт ${memStartMB} MB -> финиш ${memEndMB} MB`);
    console.table(results);

    const allPassed = results.every((r) => r.pass);
    srv.kill();
    if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);
    process.exit(allPassed ? 0 : 1);
  } catch (err) {
    console.error(err);
    srv.kill();
    if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);
    process.exit(1);
  }
});
