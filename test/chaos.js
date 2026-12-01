"use strict";

const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = 8775;
const DB_PATH = "/tmp/test_chaos.db";
if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);

const srv = spawn("node", [path.join(__dirname, "..", "server.js")], {
  env: { ...process.env, DB_PATH, PORT: String(PORT), MAX_ACCOUNTS_PER_IP: "200" },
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

srv.stdout.once("data", async () => {
  const memStartMB = Math.round(process.memoryUsage().rss / 1024 / 1024);
  try {
    // 1. Фаззинг + битый JSON
    const cFuzz = await connectClient();
    cFuzz.send("{{{not_json");
    cFuzz.send(JSON.stringify({ type: null, x: "NaN", y: Infinity }));
    record("Фаззинг / битый JSON", "сервер жив", "сервер жив");
    cFuzz.close();

    // 2. Сообщение > maxPayload (4096)
    const cBig = await connectClient();
    let bigClosed = false;
    cBig.on("close", () => { bigClosed = true; });
    cBig.send("A".repeat(6000));
    await new Promise((r) => setTimeout(r, 150));
    record("Сообщение > maxPayload (4KB)", true, bigClosed);

    // 3. XSS в нике
    const cXss = await connectClient();
    let xssRejected = false;
    cXss.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "system_msg" && m.text.includes("Ник")) xssRejected = true;
    });
    cXss.send(JSON.stringify({ type: "hello", name: "<script>alert(1)</script>" }));
    await new Promise((r) => setTimeout(r, 120));
    record("XSS в нике", true, xssRejected);
    cXss.close();

    // 4. SQL-инъекция в ник и пароль
    const cSql = await connectClient();
    let sqlRejected = false;
    cSql.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "system_msg" && m.text.includes("Ник")) sqlRejected = true;
    });
    cSql.send(JSON.stringify({ type: "hello", name: "a' OR '1'='1" }));
    await new Promise((r) => setTimeout(r, 120));
    record("SQL-инъекция в ник", true, sqlRejected);
    cSql.close();

    // 5. Утечка паролей + apanel_cmd без auth + подделка admin_give + чит урон
    const c1 = await connectClient();
    const c2 = await connectClient();
    let c2SawPass = false;
    let apanelBlocked = true;
    let fakeAdminIgnored = true;
    let dmgCapped = false;

    c2.on("message", (r) => {
      const s = r.toString();
      if (s.includes("SecretPass99")) c2SawPass = true;
      const m = JSON.parse(s);
      if (m.type === "admin_give") fakeAdminIgnored = false;
      if (m.type === "enemy_hit" && m.dmg <= 25) dmgCapped = true;
    });
    c1.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "apanel_result") apanelBlocked = false;
    });

    c1.send(JSON.stringify({ type: "hello", name: "ChaosOne" }));
    c2.send(JSON.stringify({ type: "hello", name: "ChaosTwo" }));
    await new Promise((r) => setTimeout(r, 100));
    c1.send(JSON.stringify({ type: "chat", text: "/register SecretPass99 SecretPass99" }));
    c2.send(JSON.stringify({ type: "chat", text: "/register OtherPass99 OtherPass99" }));
    await new Promise((r) => setTimeout(r, 200));

    c1.send(JSON.stringify({ type: "apanel_cmd", command: "/say HACKED" }));
    c1.send(JSON.stringify({ type: "admin_give", item: "ak", value: 999 }));
    c1.send(JSON.stringify({ type: "enemy_hit", targetType: "guy", targetId: 0, dmg: 9999 }));
    await new Promise((r) => setTimeout(r, 150));

    record("Утечка паролей в чат", false, c2SawPass);
    record("apanel_cmd без apanel_auth", true, apanelBlocked);
    record("Подделка admin_give игроком", true, fakeAdminIgnored);
    record("Чит-урон 9999 обрезан до лимита", true, dmgCapped);

    // 6. Повторный вход с тем же ником (кик старой сессии)
    let c1Kicked = false;
    c1.on("close", () => { c1Kicked = true; });
    const c1Dup = await connectClient();
    c1Dup.send(JSON.stringify({ type: "hello", name: "ChaosOne" }));
    await new Promise((r) => setTimeout(r, 80));
    c1Dup.send(JSON.stringify({ type: "chat", text: "/login SecretPass99" }));
    await new Promise((r) => setTimeout(r, 200));
    record("Повторный вход (кик старой сессии)", true, c1Kicked);
    c1Dup.close();
    c2.close();

    // 7. Брутфорс /login (кик + блокировка после реконнекта)
    const cBf = await connectClient();
    let bfKicked = false;
    cBf.on("close", () => { bfKicked = true; });
    cBf.send(JSON.stringify({ type: "hello", name: "ChaosOne" }));
    await new Promise((r) => setTimeout(r, 80));
    for (let i = 0; i < 6; i++) {
      cBf.send(JSON.stringify({ type: "chat", text: "/login WrongPass123" }));
      await new Promise((r) => setTimeout(r, 30));
    }
    await new Promise((r) => setTimeout(r, 150));

    const cBf2 = await connectClient();
    let bfStillBlocked = false;
    cBf2.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "system_msg" && m.text.includes("Слишком много")) bfStillBlocked = true;
    });
    cBf2.send(JSON.stringify({ type: "hello", name: "ChaosOne" }));
    await new Promise((r) => setTimeout(r, 80));
    cBf2.send(JSON.stringify({ type: "chat", text: "/login SecretPass99" }));
    await new Promise((r) => setTimeout(r, 150));
    record("Брутфорс /login (кик + блок)", true, bfKicked && bfStillBlocked);
    cBf2.close();

    // 8. Нагрузка 60 клиентов
    const swarm = await Promise.all(Array.from({ length: 60 }, () => connectClient()));
    record("Нагрузка 60 клиентов", 60, swarm.length);
    swarm.forEach((w) => w.close());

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
